import React, { useCallback, useEffect, useMemo, useState } from "react";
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
import { MaterialIcons } from "@expo/vector-icons";

import { useTheme } from "../../hooks/";
import { Block, Button, Input, Switch, Text } from "../../components/";

import {
  getDepartments,
  getDeletedDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  restoreDepartment,
  forceDeleteDepartment,
} from "../../../api/department";

type Status = "Active" | "Inactive";

type DepartmentRow = {
  id: string;
  department_name: string;
  department_code: string;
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
  // backend: 1/0, "1"/"0", true/false, "Active"/"Inactive"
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

export default function Department() {
  const { colors, sizes } = useTheme();

  const [rows, setRows] = useState<DepartmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [headerHeight, setHeaderHeight] = useState(260);

  const [query, setQuery] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [deptName, setDeptName] = useState("");
  const [deptCode, setDeptCode] = useState("");
  const [desc, setDesc] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  /** ✅ Fetch Active OR Deleted (real backend endpoints) */
  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = showDeleted ? await getDeletedDepartments() : await getDepartments();
      const list = Array.isArray(res?.data) ? res.data : [];

      const mapped: DepartmentRow[] = list.map((r: any, i: number) => ({
        id: String(r.id),
        department_name: r.department_name ?? "",
        department_code: r.department_code ?? "",
        description: r.description ?? null,
        status: statusToUi(r.status),
        created_by: r.created_by ?? null,
        updated_by: r.updated_by ?? null,
        created_at: r.created_at ?? nowISO(),
        updated_at: r.updated_at ?? nowISO(),
        deleted_at: r.deleted_at ?? null,
        display_order: r.display_order ?? i + 1,
      }));

      setRows(mapped);
    } catch (err: any) {
      console.log("Department API Error:", err?.response?.data || err);
      Alert.alert("Error", extractBackendError(err));
    } finally {
      setLoading(false);
    }
  }, [showDeleted]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows
      .filter((r) => {
        if (!q) return true;
        return (
          (r.department_name || "").toLowerCase().includes(q) ||
          (r.department_code || "").toLowerCase().includes(q) ||
          (r.description || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.display_order ?? 9999) - (b.display_order ?? 9999));
  }, [rows, query]);

  const validate = (name: string, code: string) => {
    const n = name.trim();
    if (!n) return "Department name is required.";

    const c = normalizeCode(code);
    if (!c) return "Department code is required.";

    if (n.length > 100) return "Department name must be 100 characters or less.";
    if (c.length > 20) return "Department code must be 20 characters or less.";

    return "";
  };

  const openAdd = () => {
    setEditingId(null);
    setDeptName("");
    setDeptCode("");
    setDesc("");
    setIsActive(true);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (row: DepartmentRow) => {
    setEditingId(row.id);
    setDeptName(row.department_name);
    setDeptCode(row.department_code);
    setDesc(row.description ?? "");
    setIsActive(row.status === "Active");
    setError("");
    setModalOpen(true);
  };

  const onSave = async () => {
    const msg = validate(deptName, deptCode);
    if (msg) {
      setError(msg);
      return;
    }

    const payload = {
      department_name: normalizeName(deptName),
      department_code: normalizeCode(deptCode),
      description: desc?.trim() ? desc.trim() : null,
      status: isActive ? 1 : 0,
    };

    try {
      if (!editingId) {
        await createDepartment(payload);
      } else {
        await updateDepartment(editingId, payload);
      }

      setModalOpen(false);
      fetchList();
    } catch (err: any) {
      console.log("Department Save/Update Error:", err?.response?.data || err);
      Alert.alert("Error", extractBackendError(err));
    }
  };

  const toggleStatus = async (row: DepartmentRow) => {
    if (row.deleted_at) return;

    const nextStatus: Status = row.status === "Active" ? "Inactive" : "Active";

    const payload = {
      department_name: row.department_name,
      department_code: row.department_code,
      description: row.description ?? null,
      status: uiToStatusNumber(nextStatus),
    };

    try {
      await updateDepartment(row.id, payload);
      fetchList();
    } catch (err: any) {
      console.log("Department Toggle Error:", err?.response?.data || err);
      Alert.alert("Error", extractBackendError(err));
    }
  };

  /** ✅ Soft Delete */
  const onDelete = async (row: DepartmentRow) => {
    Alert.alert("Confirm", `Delete "${row.department_name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteDepartment(row.id);
            fetchList();
          } catch (err: any) {
            console.log("Department Delete Error:", err?.response?.data || err);
            Alert.alert("Error", extractBackendError(err));
          }
        },
      },
    ]);
  };

  /** ✅ Restore */
  const onRestore = async (row: DepartmentRow) => {
    Alert.alert("Confirm", `Restore "${row.department_name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Restore",
        onPress: async () => {
          try {
            await restoreDepartment(row.id);
            fetchList();
          } catch (err: any) {
            console.log("Department Restore Error:", err?.response?.data || err);
            Alert.alert("Error", extractBackendError(err));
          }
        },
      },
    ]);
  };

  /** ✅ Permanent Delete */
  const onForceDelete = async (row: DepartmentRow) => {
    Alert.alert("Confirm", `Permanently delete "${row.department_name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete Permanently",
        style: "destructive",
        onPress: async () => {
          try {
            await forceDeleteDepartment(row.id);
            fetchList();
          } catch (err: any) {
            console.log("Department Force Delete Error:", err?.response?.data || err);
            Alert.alert("Error", extractBackendError(err));
          }
        },
      },
    ]);
  };

  const StatusPill = ({ status }: { status: Status }) => (
    <View style={[styles.pill, { backgroundColor: status === "Active" ? colors.primary : colors.gray }]}>
      <Text size={12} color={colors.white} semibold>
        {status}
      </Text>
    </View>
  );

  const renderRow = ({ item, index }: { item: DepartmentRow; index: number }) => {
    const isDeleted = !!item.deleted_at;

    return (
      <View
        style={[
          styles.row,
          { backgroundColor: colors.white, borderColor: colors.gray, opacity: isDeleted ? 0.55 : 1 },
        ]}
      >
        <View style={{ width: 44 }}>
          <Text semibold>{index + 1}</Text>
        </View>

        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text semibold numberOfLines={1}>
            {item.department_name}
          </Text>
          <Text size={12} opacity={0.7} numberOfLines={1}>
            Code: {item.department_code}
            {item.description ? ` • ${item.description}` : ""}
          </Text>
          {isDeleted && (
            <Text size={12} opacity={0.7}>
              Deleted
            </Text>
          )}
        </View>

        <View style={{ width: 110 }}>
          <StatusPill status={item.status} />
        </View>

        <View style={{ width: 140, flexDirection: "row", justifyContent: "flex-end" }}>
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
                <MaterialIcons name="delete-forever" size={22} color={colors.danger} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <Block safe style={{ backgroundColor: colors.background, flex: 1 }}>
      {/* Fixed header */}
      <View
        style={[styles.headerFixed, { backgroundColor: colors.background }]}
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height;
          if (h && Math.abs(h - headerHeight) > 2) setHeaderHeight(h);
        }}
      >
        <Block padding={sizes.m} style={{ paddingTop: sizes.xl }}>
          <Block row align="center" justify="space-between" marginBottom={sizes.m}>
            <Block flex={1} marginRight={sizes.s}>
              <Text h4 semibold>
                Department Master
              </Text>
            </Block>

            <Button onPress={openAdd} primary paddingHorizontal={sizes.m}>
              <Text semibold color={colors.white}>
                + Add
              </Text>
            </Button>
          </Block>

          <Block row align="center" justify="space-between" marginBottom={sizes.s}>
            <Block flex={1} marginRight={sizes.s}>
              <Input placeholder="Search department name/code..." value={query} onChangeText={setQuery} />
            </Block>

            <Block row align="center">
              <Text size={12} marginRight={8}>
                Show Deleted
              </Text>
              <Switch checked={showDeleted} onPress={(v) => setShowDeleted(v)} />
            </Block>
          </Block>

          <View style={[styles.tableHeader, { borderColor: colors.gray }]}>
            <Text semibold style={{ width: 44 }}>
              SL
            </Text>
            <Text semibold style={{ flex: 1 }}>
              Department
            </Text>
            <Text semibold style={{ width: 110 }}>
              Status
            </Text>
            <Text semibold style={{ width: 140, textAlign: "right" }}>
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
            <Text>
              {loading ? "Loading..." : showDeleted ? "No deleted departments." : "No departments available."}
            </Text>
          </Block>
        }
      />

      {/* Modal */}
      <RNModal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <SafeAreaView>
              <View style={[styles.modalCard, { backgroundColor: colors.white }]}>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
                  <View style={styles.modalHeader}>
                    <Text h5 semibold>
                      {editingId ? "Edit Department" : "Add Department"}
                    </Text>
                    <TouchableOpacity onPress={() => setModalOpen(false)}>
                      <MaterialIcons name="close" size={22} color={colors.text} />
                    </TouchableOpacity>
                  </View>

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Department Name
                  </Text>
                  <Input
                    placeholder="Enter Department Name"
                    value={deptName}
                    onChangeText={(v) => {
                      setDeptName(v);
                      if (error) setError("");
                    }}
                    marginTop={8}
                  />

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Department Code
                  </Text>
                  <Input
                    placeholder="Enter Code (MED, NUR, ADM)"
                    value={deptCode}
                    onChangeText={(v) => {
                      setDeptCode(v);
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

                  <Block row justify="space-between" marginTop={sizes.l} style={{ paddingBottom: 10 }}>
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
