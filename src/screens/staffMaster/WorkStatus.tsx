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
  createWorkStatus,
  deleteWorkStatus,
  forceDeleteWorkStatus,
  getDeletedWorkStatus,
  getWorkStatus,
  restoreWorkStatus,
  updateWorkStatus,
  type Status,
} from "../../../api/workStatus"; // ✅ adjust path if needed

type WorkStatusRow = {
  id: string;
  work_status_name: string;
  work_status_code: string;
  description?: string | null;
  status: Status;
  display_order?: number | null;
  created_by?: string | null;
  updated_by?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  deleted_at?: string | null;
};

function normName(v: string) {
  return v.trim().replace(/\s+/g, " ").toLowerCase();
}
function normCode(v: string) {
  return v.trim().replace(/\s+/g, "").toUpperCase();
}

// ✅ normalize backend row safely
function mapApiToRow(r: any): WorkStatusRow {
  return {
    id: String(r?.id ?? ""),
    work_status_code: String(r?.work_status_code ?? ""),
    work_status_name: String(r?.work_status_name ?? ""),
    description: r?.description ?? "",
    status: (r?.status ?? "Active") as Status,
    display_order: r?.display_order ?? null,
    created_by: r?.created_by ?? null,
    updated_by: r?.updated_by ?? null,
    created_at: r?.created_at ?? null,
    updated_at: r?.updated_at ?? null,
    deleted_at: r?.deleted_at ?? null,
  };
}

export default function WorkStatus() {
  const {colors, sizes} = useTheme();

  const [rows, setRows] = useState<WorkStatusRow[]>([]);
  const [loading, setLoading] = useState(true);

  // fixed header height
  const [headerHeight, setHeaderHeight] = useState(270);

  // UI
  const [query, setQuery] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);

  // modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [wsName, setWsName] = useState("");
  const [wsCode, setWsCode] = useState("");
  const [desc, setDesc] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    try {
      setLoading(true);

      const data = showDeleted ? await getDeletedWorkStatus() : await getWorkStatus();
      const mapped = (Array.isArray(data) ? data : []).map(mapApiToRow);

      // for safety: ensure toggle view matches deleted_at
      const finalRows = showDeleted ? mapped.filter((x) => x.deleted_at) : mapped.filter((x) => !x.deleted_at);
      setRows(finalRows);
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Failed to load work statuses");
    } finally {
      setLoading(false);
    }
  }, [showDeleted]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return rows
      .filter((r) => {
        if (!q) return true;
        return (
          r.work_status_name.toLowerCase().includes(q) ||
          r.work_status_code.toLowerCase().includes(q) ||
          String(r.description ?? "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.display_order ?? 9999) - (b.display_order ?? 9999));
  }, [rows, query]);

  const validate = (nameVal: string, codeVal: string, currentId: string | null) => {
    const n = nameVal.trim();
    if (!n) return "Work Status name is required.";
    if (n.length > 100) return "Work Status name must be 100 characters or less.";

    const c = normCode(codeVal);
    if (!c) return "Work Status code is required.";
    if (c.length > 50) return "Work Status code must be 50 characters or less.";

    // ✅ client-side uniqueness check (only inside current list view)
    const nNorm = normName(n);
    const dupName = rows.some((r) => {
      if (currentId && r.id === currentId) return false;
      return normName(r.work_status_name) === nNorm;
    });
    if (dupName) return "Work Status name already exists.";

    const dupCode = rows.some((r) => {
      if (currentId && r.id === currentId) return false;
      return normCode(r.work_status_code) === c;
    });
    if (dupCode) return "Work Status code already exists.";

    return "";
  };

  const openAdd = () => {
    setEditingId(null);
    setWsName("");
    setWsCode("");
    setDesc("");
    setIsActive(true);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (row: WorkStatusRow) => {
    setEditingId(row.id);
    setWsName(row.work_status_name);
    setWsCode(row.work_status_code);
    setDesc(String(row.description ?? ""));
    setIsActive(row.status === "Active");
    setError("");
    setModalOpen(true);
  };

  const onSave = async () => {
    const msg = validate(wsName, wsCode, editingId);
    if (msg) {
      setError(msg);
      return;
    }

    try {
      setLoading(true);

      const payload = {
        work_status_code: normCode(wsCode),
        work_status_name: wsName.trim(),
        description: desc?.trim() ?? "",
        status: (isActive ? "Active" : "Inactive") as Status,
      };

      if (!editingId) {
        await createWorkStatus(payload);
      } else {
        await updateWorkStatus(editingId, payload);
      }

      setModalOpen(false);
      await refresh();
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Failed to save work status");
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (row: WorkStatusRow) => {
    if (row.deleted_at) return;

    try {
      setLoading(true);
      await updateWorkStatus(row.id, {
        work_status_code: row.work_status_code, // ✅ keep existing
        work_status_name: row.work_status_name,
        description: String(row.description ?? ""),
        status: row.status === "Active" ? "Inactive" : "Active",
      });
      await refresh();
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const softDelete = async (row: WorkStatusRow) => {
    Alert.alert("Confirm", `Delete "${row.work_status_name}"?`, [
      {text: "Cancel", style: "cancel"},
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setLoading(true);
            await deleteWorkStatus(row.id);
            await refresh();
          } catch (e: any) {
            Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Failed to delete");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const restore = async (row: WorkStatusRow) => {
    try {
      setLoading(true);
      await restoreWorkStatus(row.id);
      await refresh();
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Failed to restore");
    } finally {
      setLoading(false);
    }
  };

  const permanentDelete = async (row: WorkStatusRow) => {
    Alert.alert("Permanent Delete", `Permanently delete "${row.work_status_name}"?`, [
      {text: "Cancel", style: "cancel"},
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setLoading(true);
            await forceDeleteWorkStatus(row.id);
            await refresh();
          } catch (e: any) {
            Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Failed to permanently delete");
          } finally {
            setLoading(false);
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

  const renderRow = ({item, index}: {item: WorkStatusRow; index: number}) => {
    const isDeleted = !!item.deleted_at;

    return (
      <View style={[styles.row, {backgroundColor: colors.white, borderColor: colors.gray, opacity: isDeleted ? 0.55 : 1}]}>
        <View style={{width: 44}}>
          <Text semibold>{index + 1}</Text>
        </View>

        <View style={{flex: 1, paddingRight: 8}}>
          <Text semibold numberOfLines={1}>
            {item.work_status_name}
          </Text>
          <Text size={12} opacity={0.7} numberOfLines={1}>
            Code: {item.work_status_code}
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

              <TouchableOpacity style={styles.iconBtn} onPress={() => softDelete(item)}>
                <MaterialIcons name="delete" size={20} color={colors.danger} />
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.iconBtn} onPress={() => restore(item)}>
                <MaterialIcons name="restore" size={20} color={colors.primary} />
              </TouchableOpacity>

              <TouchableOpacity style={styles.iconBtn} onPress={() => permanentDelete(item)}>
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
                Work Status Master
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
              <Input placeholder="Search work status name/code..." value={query} onChangeText={setQuery} />
            </Block>

            <Block row align="center">
              <Text size={12} marginRight={8}>
                Show Deleted
              </Text>
              <Switch
                checked={showDeleted}
                onPress={(v) => {
                  setShowDeleted(v);
                }}
              />
            </Block>
          </Block>

          <View style={[styles.tableHeader, {borderColor: colors.gray}]}>
            <Text semibold style={{width: 44}}>
              SL
            </Text>
            <Text semibold style={{flex: 1}}>
              Work Status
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
            <Text>
              {loading
                ? "Loading..."
                : showDeleted
                ? "No deleted work statuses."
                : "No work statuses available."}
            </Text>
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
                      {editingId ? "Edit Work Status" : "Add Work Status"}
                    </Text>
                    <TouchableOpacity onPress={() => setModalOpen(false)}>
                      <MaterialIcons name="close" size={22} color={colors.text} />
                    </TouchableOpacity>
                  </View>

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Work Status Name
                  </Text>
                  <Input
                    placeholder="Enter Work Status Name"
                    value={wsName}
                    onChangeText={(v) => {
                      setWsName(v);
                      if (error) setError("");
                    }}
                    marginTop={8}
                  />

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Work Status Code
                  </Text>
                  <Input
                    placeholder="Enter Code (ACT, RES, TER)"
                    value={wsCode}
                    onChangeText={(v) => {
                      setWsCode(v);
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
                    <Text p semibold>
                      Status
                    </Text>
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
