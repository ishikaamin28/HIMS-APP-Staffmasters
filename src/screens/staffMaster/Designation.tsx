import React, {useCallback, useEffect, useMemo, useState} from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal as RNModal,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import {MaterialIcons} from "@expo/vector-icons";

import {useTheme} from "../../hooks/";
import {Block, Button, Input, Switch, Text} from "../../components/";

import {
  getDesignations,
  createDesignation,
  updateDesignation,
  deleteDesignation,
  restoreDesignation,
  forceDeleteDesignation,
} from "../../../api/designation";

import {getDepartments} from "../../../api/department";

type Status = "Active" | "Inactive";

type DepartmentRow = {
  id: string;
  department_name: string;
  department_code: string;
  deleted_at?: string | null;
  status?: any;
};

type DesignationRow = {
  id: string;
  department_id: string;
  designation_name: string;
  designation_code?: string | null;
  description?: string | null;
  status: Status; // UI-friendly
  created_by?: string | null;
  updated_by?: string | null;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string | null;
  display_order?: number;
};

function nowISO() {
  return new Date().toISOString();
}

function normalizeName(v: string) {
  return v.trim().replace(/\s+/g, " ");
}
function normalizeCode(v: string) {
  return v.trim().replace(/\s+/g, "").toUpperCase();
}

function statusToUi(v: any): Status {
  if (v === 1 || v === "1" || v === true || v === "Active") return "Active";
  return "Inactive";
}
function uiToStatusNumber(v: Status): 1 | 0 {
  return v === "Active" ? 1 : 0;
}

function extractBackendError(err: any) {
  const data = err?.response?.data;
  const message = data?.message;
  const errors = data?.errors;

  if (errors && typeof errors === "object") {
    const firstKey = Object.keys(errors)[0];
    const firstMsg = Array.isArray(errors[firstKey]) ? errors[firstKey][0] : String(errors[firstKey]);
    return firstMsg || message || "Request failed.";
  }

  return message || err?.message || "Request failed.";
}

export default function Designation() {
  const {colors, sizes} = useTheme();

  const [rows, setRows] = useState<DesignationRow[]>([]);
  const [departments, setDepartments] = useState<DepartmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [headerHeight, setHeaderHeight] = useState(285);

  const [query, setQuery] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [deptId, setDeptId] = useState<string>("");
  const [designationName, setDesignationName] = useState("");
  const [designationCode, setDesignationCode] = useState("");
  const [desc, setDesc] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  const deptMap = useMemo(() => {
    const m = new Map<string, DepartmentRow>();
    departments.forEach((d) => m.set(String(d.id), d));
    return m;
  }, [departments]);

  const fetchDepartmentsFromAPI = useCallback(async () => {
    try {
      const res = await getDepartments(false); // returns {success,message,data:[...]} in your dept.ts
      const apiRows: DepartmentRow[] = (res?.data ?? []).map((r: any) => ({
        id: String(r.id),
        department_name: r.department_name ?? "",
        department_code: r.department_code ?? "",
        deleted_at: r.deleted_at ?? null,
        status: r.status,
      }));

      // ✅ only non-deleted departments for selection
      const activeDepts = apiRows.filter((d) => !d.deleted_at);
      setDepartments(activeDepts);

      // set default department if empty
      if (!deptId && activeDepts.length > 0) setDeptId(activeDepts[0].id);
    } catch (err: any) {
      console.log("Department list error:", err?.response?.data || err);
      Alert.alert("Error", extractBackendError(err));
    }
  }, [deptId]);

  const fetchDesignationsFromAPI = useCallback(async (deletedOnly: boolean) => {
    setLoading(true);
    try {
      const res = await getDesignations(deletedOnly); // {success,message,data:[...]}
      const apiRows: DesignationRow[] = (res?.data ?? []).map((r: any, i: number) => ({
        id: String(r.id),
        department_id: String(r.department_id ?? ""),
        designation_name: r.designation_name ?? "",
        designation_code: r.designation_code ?? null,
        description: r.description ?? null,
        status: statusToUi(r.status),
        created_by: r.created_by ?? null,
        updated_by: r.updated_by ?? null,
        created_at: r.created_at ?? nowISO(),
        updated_at: r.updated_at ?? nowISO(),
        deleted_at: r.deleted_at ?? null,
        display_order: r.display_order ?? i + 1,
      }));

      // double safety filter
      const finalRows = deletedOnly ? apiRows.filter((x) => !!x.deleted_at) : apiRows.filter((x) => !x.deleted_at);
      setRows(finalRows);
    } catch (err: any) {
      console.log("Designation list error:", err?.response?.data || err);
      Alert.alert("Error", extractBackendError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDepartmentsFromAPI();
  }, [fetchDepartmentsFromAPI]);

  useEffect(() => {
    fetchDesignationsFromAPI(showDeleted);
  }, [showDeleted, fetchDesignationsFromAPI]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (!q) return true;
        const dept = deptMap.get(r.department_id);
        const deptText = dept ? `${dept.department_name} ${dept.department_code}`.toLowerCase() : "";
        return (
          (r.designation_name || "").toLowerCase().includes(q) ||
          (r.designation_code || "").toLowerCase().includes(q) ||
          deptText.includes(q)
        );
      })
      .sort((a, b) => (a.display_order ?? 9999) - (b.display_order ?? 9999));
  }, [rows, query, deptMap]);

  const validate = (deptIdVal: string, nameVal: string, codeVal: string) => {
    if (!deptIdVal) return "Department is required.";

    const n = nameVal.trim();
    if (!n) return "Designation name is required.";
    if (n.length > 100) return "Designation name must be 100 characters or less.";

    const c = codeVal.trim() ? normalizeCode(codeVal) : "";
    if (c && c.length > 20) return "Designation code must be 20 characters or less.";

    return "";
  };

  const openAdd = () => {
    setEditingId(null);
    setDeptId(departments[0]?.id ?? "");
    setDesignationName("");
    setDesignationCode("");
    setDesc("");
    setIsActive(true);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (row: DesignationRow) => {
    setEditingId(row.id);
    setDeptId(row.department_id);
    setDesignationName(row.designation_name);
    setDesignationCode(row.designation_code ?? "");
    setDesc(row.description ?? "");
    setIsActive(row.status === "Active");
    setError("");
    setModalOpen(true);
  };

  const onSave = async () => {
    const msg = validate(deptId, designationName, designationCode);
    if (msg) {
      setError(msg);
      return;
    }

    const payload = {
      department_id: deptId,
      designation_name: normalizeName(designationName),
      designation_code: designationCode.trim() ? normalizeCode(designationCode) : "",
      description: desc?.trim() ? desc.trim() : null,
      status: uiToStatusNumber(isActive ? "Active" : "Inactive"), // ✅ 1/0
    };

    try {
      if (!editingId) {
        await createDesignation(payload);
      } else {
        await updateDesignation(editingId, payload);
      }

      setModalOpen(false);
      fetchDesignationsFromAPI(showDeleted);
    } catch (err: any) {
      console.log("Designation Save/Update Error:", err?.response?.data || err);
      Alert.alert("Error", extractBackendError(err));
    }
  };

  const toggleStatus = async (row: DesignationRow) => {
    if (row.deleted_at) return;

    const nextStatus: Status = row.status === "Active" ? "Inactive" : "Active";

    const payload = {
      department_id: row.department_id,
      designation_name: row.designation_name,
      designation_code: row.designation_code ?? "",
      description: row.description ?? null,
      status: uiToStatusNumber(nextStatus),
    };

    try {
      await updateDesignation(row.id, payload);
      fetchDesignationsFromAPI(showDeleted);
    } catch (err: any) {
      console.log("Designation Toggle Error:", err?.response?.data || err);
      Alert.alert("Error", extractBackendError(err));
    }
  };

  const onDelete = async (row: DesignationRow) => {
    Alert.alert("Confirm", `Delete "${row.designation_name}"?`, [
      {text: "Cancel", style: "cancel"},
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDesignation(row.id); // ✅ soft delete
            fetchDesignationsFromAPI(showDeleted);
          } catch (err: any) {
            console.log("Designation Delete Error:", err?.response?.data || err);
            Alert.alert("Error", extractBackendError(err));
          }
        },
      },
    ]);
  };

  const onRestore = async (row: DesignationRow) => {
    try {
      await restoreDesignation(row.id);
      fetchDesignationsFromAPI(showDeleted);
    } catch (err: any) {
      console.log("Designation Restore Error:", err?.response?.data || err);
      Alert.alert("Error", extractBackendError(err));
    }
  };

  const onForceDelete = async (row: DesignationRow) => {
    Alert.alert("Confirm", `Permanently delete "${row.designation_name}"?`, [
      {text: "Cancel", style: "cancel"},
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await forceDeleteDesignation(row.id);
            fetchDesignationsFromAPI(showDeleted);
          } catch (err: any) {
            console.log("Designation Force Delete Error:", err?.response?.data || err);
            Alert.alert("Error", extractBackendError(err));
          }
        },
      },
    ]);
  };

  const StatusPill = ({status}: {status: Status}) => (
    <View style={[styles.pill, {backgroundColor: status === "Active" ? colors.primary : colors.gray}]}>
      <Text size={12} color={colors.white} semibold>
        {status}
      </Text>
    </View>
  );

  const renderRow = ({item, index}: {item: DesignationRow; index: number}) => {
    const isDeleted = !!item.deleted_at;
    const dept = deptMap.get(item.department_id);
    const deptLabel = dept ? `${dept.department_name} (${dept.department_code})` : "Unknown Department";

    return (
      <View
        style={[
          styles.row,
          {backgroundColor: colors.white, borderColor: colors.gray, opacity: isDeleted ? 0.55 : 1},
        ]}
      >
        <View style={{width: 44}}>
          <Text semibold>{index + 1}</Text>
        </View>

        <View style={{flex: 1, paddingRight: 8}}>
          <Text semibold numberOfLines={1}>
            {item.designation_name}
          </Text>
          <Text size={12} opacity={0.7} numberOfLines={2}>
            {deptLabel}
            {item.designation_code ? ` • Code: ${item.designation_code}` : ""}
            {item.description ? ` • ${item.description}` : ""}
          </Text>

          {isDeleted && (
            <Text size={12} opacity={0.7}>
              Deleted
            </Text>
          )}
        </View>

        <View style={{width: 110}}>
          <StatusPill status={item.status} />
        </View>

        <View style={{width: 140, flexDirection: "row", justifyContent: "flex-end"}}>
          {!isDeleted ? (
            <>
              <TouchableOpacity style={styles.iconBtn} onPress={() => openEdit(item)}>
                <MaterialIcons name="edit" size={20} color={colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.iconBtn} onPress={() => toggleStatus(item)}>
                <MaterialIcons name="sync" size={20} color={colors.text} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(item)}>
                <MaterialIcons name="delete" size={20} color={colors.danger} />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.iconBtn} onPress={() => onRestore(item)}>
                <MaterialIcons name="restore" size={20} color={colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => onForceDelete(item)}>
                <MaterialIcons name="delete-forever" size={20} color={colors.danger} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <Block safe style={{backgroundColor: colors.background, flex: 1}}>
      {/* Fixed header */}
      <View
        style={[styles.headerFixed, {backgroundColor: colors.background}]}
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
          if (h && Math.abs(h - headerHeight) > 2) setHeaderHeight(h);
        }}
      >
        <Block padding={sizes.m} style={{paddingTop: sizes.xl}}>
          <Block row align="center" justify="space-between" marginBottom={sizes.m}>
            <Block flex={1} marginRight={sizes.s}>
              <Text h4 semibold>
                Designation Master
              </Text>
            </Block>

            <Button onPress={openAdd} primary paddingHorizontal={sizes.m} disabled={departments.length === 0}>
              <Text semibold color={colors.white}>
                + Add
              </Text>
            </Button>
          </Block>

          {departments.length === 0 ? (
            <Block marginBottom={sizes.s} padding={sizes.s} style={{borderWidth: 1, borderColor: colors.warning, borderRadius: 12}}>
              <Text color={colors.warning} semibold>
                No departments found. Please add Department first.
              </Text>
            </Block>
          ) : null}

          <Block row align="center" justify="space-between" marginBottom={sizes.s}>
            <Block flex={1} marginRight={sizes.s}>
              <Input placeholder="Search designation/department/code..." value={query} onChangeText={setQuery} />
            </Block>

            <Block row align="center">
              <Text size={12} marginRight={8}>
                Show Deleted
              </Text>
              <Switch checked={showDeleted} onPress={(v) => setShowDeleted(v)} />
            </Block>
          </Block>

          <View style={[styles.tableHeader, {borderColor: colors.gray}]}>
            <Text semibold style={{width: 44}}>
              SL
            </Text>
            <Text semibold style={{flex: 1}}>
              Designation
            </Text>
            <Text semibold style={{width: 110}}>
              Status
            </Text>
            <Text semibold style={{width: 140, textAlign: "right"}}>
              Actions
            </Text>
          </View>
        </Block>
      </View>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderRow}
        contentContainerStyle={{
          paddingTop: headerHeight + 10,
          paddingHorizontal: sizes.m,
          paddingBottom: 140,
        }}
        ListEmptyComponent={
          <Block padding={sizes.m}>
            <Text>{loading ? "Loading..." : showDeleted ? "No deleted designations." : "No designations available."}</Text>
          </Block>
        }
      />

      {/* Modal */}
      <RNModal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <SafeAreaView>
              <View style={[styles.modalCard, {backgroundColor: colors.white}]}>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{paddingBottom: 24}}>
                  <View style={styles.modalHeader}>
                    <Text h5 semibold>
                      {editingId ? "Edit Designation" : "Add Designation"}
                    </Text>
                    <TouchableOpacity onPress={() => setModalOpen(false)}>
                      <MaterialIcons name="close" size={22} color={colors.text} />
                    </TouchableOpacity>
                  </View>

                  {/* Department Picker */}
                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Department
                  </Text>

                  <View style={{marginTop: 8}}>
                    {departments.map((d) => {
                      const selected = deptId === d.id;
                      return (
                        <TouchableOpacity
                          key={d.id}
                          onPress={() => setDeptId(d.id)}
                          style={[
                            styles.pickRow,
                            {
                              borderColor: selected ? colors.primary : colors.gray,
                              backgroundColor: selected ? "rgba(0,0,0,0.03)" : "transparent",
                            },
                          ]}
                        >
                          <Text semibold>{d.department_name}</Text>
                          <Text size={12} opacity={0.7}>
                            {d.department_code}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Designation Name
                  </Text>
                  <Input
                    placeholder="Enter Designation Name"
                    value={designationName}
                    onChangeText={(v) => {
                      setDesignationName(v);
                      if (error) setError("");
                    }}
                    marginTop={8}
                  />

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Designation Code (Optional)
                  </Text>
                  <Input
                    placeholder="Enter code (DOC, NUR, ADM)"
                    value={designationCode}
                    onChangeText={(v) => {
                      setDesignationCode(v);
                      if (error) setError("");
                    }}
                    autoCapitalize="characters"
                    marginTop={8}
                  />

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Description (Optional)
                  </Text>
                  <Input
                    placeholder="Enter description"
                    value={desc}
                    onChangeText={setDesc}
                    marginTop={8}
                    multiline
                    numberOfLines={3}
                  />

                  <Block row align="center" justify="space-between" marginTop={sizes.m}>
                    <Text p semibold>Status</Text>
                    <Block row align="center">
                      <Text p opacity={0.7} marginRight={8}>
                        {isActive ? "Active" : "Inactive"}
                      </Text>
                      <Switch checked={isActive} onPress={(v) => setIsActive(v)} />
                    </Block>
                  </Block>

                  {!!error && (
                    <Text marginTop={sizes.s} color={colors.danger}>
                      {error}
                    </Text>
                  )}

                  <Block row justify="space-between" marginTop={sizes.l} style={{paddingBottom: 10}}>
                    <Button gray onPress={() => setModalOpen(false)} paddingHorizontal={sizes.l}>
                      <Text semibold>Cancel</Text>
                    </Button>
                    <Button primary onPress={onSave} paddingHorizontal={sizes.l}>
                      <Text semibold color={colors.white}>
                        {editingId ? "Update" : "Save"}
                      </Text>
                    </Button>
                  </Block>
                </ScrollView>
              </View>
            </SafeAreaView>
          </KeyboardAvoidingView>
        </View>
      </RNModal>
    </Block>
  );
}

const styles = StyleSheet.create({
  headerFixed: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 999,
    elevation: 12,
  },
  tableHeader: {
    flexDirection: "row",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 12,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderRadius: 14,
    marginBottom: 12,
  },
  iconBtn: {
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  pill: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    alignSelf: "flex-start",
  },
  pickRow: {
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 10,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.35)",
  },
  modalCard: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
