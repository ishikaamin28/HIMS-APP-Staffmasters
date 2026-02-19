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
  ActivityIndicator,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { useTheme } from "../../hooks/";
import { Block, Button, Input, Switch, Text } from "../../components/";

import {
  createJobType,
  deleteJobType,
  forceDeleteJobType,
  getDeletedJobTypes,
  getJobTypes,
  restoreJobType,
  updateJobType,
} from "../../../api/jobType";

type Status = "Active" | "Inactive";

type JobTypeRow = {
  id: string;
  job_type_code: string;
  job_type_name: string;
  description?: string;
  status: Status;
  deleted_at?: string | null;
  display_order?: number | null;
};

function normName(v: string) {
  return v.trim().replace(/\s+/g, " ").toLowerCase();
}
function normCode(v: string) {
  return v.trim().replace(/\s+/g, "").toUpperCase();
}

export default function JobType() {
  const { colors, sizes } = useTheme();

  const [rows, setRows] = useState<JobTypeRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [headerHeight, setHeaderHeight] = useState(270);

  const [query, setQuery] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [jtName, setJtName] = useState("");
  const [jtCode, setJtCode] = useState("");
  const [desc, setDesc] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
  try {
    setLoading(true);

    // 1) Call backend deleted endpoint when toggle ON
    if (showDeleted) {
      const deletedData = await getDeletedJobTypes();

      const deletedMapped: JobTypeRow[] = (Array.isArray(deletedData) ? deletedData : []).map((r: any) => ({
        id: String(r.id),
        job_type_code: String(r.job_type_code ?? ""),
        job_type_name: String(r.job_type_name ?? ""),
        description: r.description ?? "",
        status: (r.status ?? "Active") as Status,
        deleted_at: r.deleted_at ?? null,
        display_order: r.display_order ?? null,
      }));

      // ✅ If backend returns correct deleted items, show them
      const onlyDeleted = deletedMapped.filter((x) => x.deleted_at);

      // ✅ Fallback: if backend is wrong and returns no deleted, try normal list and filter
      if (onlyDeleted.length > 0) {
        setRows(onlyDeleted);
        return;
      } else {
        const allData = await getJobTypes();
        const allMapped: JobTypeRow[] = (Array.isArray(allData) ? allData : []).map((r: any) => ({
          id: String(r.id),
          job_type_code: String(r.job_type_code ?? ""),
          job_type_name: String(r.job_type_name ?? ""),
          description: r.description ?? "",
          status: (r.status ?? "Active") as Status,
          deleted_at: r.deleted_at ?? null,
          display_order: r.display_order ?? null,
        }));

        setRows(allMapped.filter((x) => x.deleted_at));
        return;
      }
    }

    // 2) Normal (Active view)
    const data = await getJobTypes();
    const mapped: JobTypeRow[] = (Array.isArray(data) ? data : []).map((r: any) => ({
      id: String(r.id),
      job_type_code: String(r.job_type_code ?? ""),
      job_type_name: String(r.job_type_name ?? ""),
      description: r.description ?? "",
      status: (r.status ?? "Active") as Status,
      deleted_at: r.deleted_at ?? null,
      display_order: r.display_order ?? null,
    }));

    setRows(mapped.filter((x) => !x.deleted_at));
  } catch (e: any) {
    Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Failed to load Job Types");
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
          r.job_type_name.toLowerCase().includes(q) ||
          r.job_type_code.toLowerCase().includes(q) ||
          (r.description ?? "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (a.display_order ?? 9999) - (b.display_order ?? 9999));
  }, [rows, query]);

  const validate = (nameVal: string, codeVal: string, currentId: string | null) => {
    const n = nameVal.trim();
    if (!n) return "Job Type name is required.";
    if (n.length > 100) return "Job Type name must be 100 characters or less.";

    const c = normCode(codeVal);
    if (!c) return "Job Type code is required.";
    if (c.length > 20) return "Job Type code must be 20 characters or less.";

    // only check duplicates in active view
    if (!showDeleted) {
      const nNorm = normName(n);
      const dupName = rows.some((r) => {
        if (currentId && r.id === currentId) return false;
        return normName(r.job_type_name) === nNorm;
      });
      if (dupName) return "Job Type name already exists.";

      const dupCode = rows.some((r) => {
        if (currentId && r.id === currentId) return false;
        return normCode(r.job_type_code) === c;
      });
      if (dupCode) return "Job Type code already exists.";
    }

    return "";
  };

  const openAdd = () => {
    setEditingId(null);
    setJtName("");
    setJtCode("");
    setDesc("");
    setIsActive(true);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (row: JobTypeRow) => {
    setEditingId(row.id);
    setJtName(row.job_type_name);
    setJtCode(row.job_type_code);
    setDesc(row.description ?? "");
    setIsActive(row.status === "Active");
    setError("");
    setModalOpen(true);
  };

  const onSave = async () => {
    const msg = validate(jtName, jtCode, editingId);
    if (msg) {
      setError(msg);
      return;
    }

    const payload = {
      job_type_name: jtName.trim(),
      job_type_code: normCode(jtCode),
      description: desc.trim(),
      status: (isActive ? "Active" : "Inactive") as Status,
    };

    try {
      setLoading(true);

      if (!editingId) {
        await createJobType(payload);
      } else {
        await updateJobType(editingId, payload);
      }

      setModalOpen(false);
      await refresh();
    } catch (e: any) {
      const serverMsg =
        e?.response?.data?.message ||
        e?.response?.data?.error ||
        (typeof e?.response?.data === "string" ? e.response.data : null);

      Alert.alert("Error", serverMsg ?? e?.message ?? "Save failed");
    } finally {
      setLoading(false);
    }
  };

  const toggleStatus = async (row: JobTypeRow) => {
    if (showDeleted) return;

    try {
      setLoading(true);
      const nextStatus: Status = row.status === "Active" ? "Inactive" : "Active";

      await updateJobType(row.id, {
        job_type_name: row.job_type_name,
        job_type_code: row.job_type_code,
        description: row.description ?? "",
        status: nextStatus,
      });

      await refresh();
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Failed to update status");
    } finally {
      setLoading(false);
    }
  };

  const softDelete = async (row: JobTypeRow) => {
    Alert.alert("Confirm", `Delete "${row.job_type_name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setLoading(true);
            await deleteJobType(row.id);
            await refresh();
          } catch (e: any) {
            const serverMsg =
              e?.response?.data?.message ||
              e?.response?.data?.error ||
              (typeof e?.response?.data === "string" ? e.response.data : null);

            Alert.alert("Error", serverMsg ?? e?.message ?? "Delete failed");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  const restore = async (row: JobTypeRow) => {
    try {
      setLoading(true);
      await restoreJobType(row.id);
      await refresh();
    } catch (e: any) {
      Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Restore failed");
    } finally {
      setLoading(false);
    }
  };

  const hardDelete = async (row: JobTypeRow) => {
    Alert.alert("Confirm", `Permanently delete "${row.job_type_name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete Permanently",
        style: "destructive",
        onPress: async () => {
          try {
            setLoading(true);
            await forceDeleteJobType(row.id);
            await refresh();
          } catch (e: any) {
            Alert.alert("Error", e?.response?.data?.message ?? e?.message ?? "Force delete failed");
          } finally {
            setLoading(false);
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

  const renderRow = ({ item, index }: { item: JobTypeRow; index: number }) => {
    const isDeletedView = showDeleted;

    return (
      <View style={[styles.row, { backgroundColor: colors.white, borderColor: colors.gray, opacity: isDeletedView ? 0.65 : 1 }]}>
        <View style={{ width: 44 }}>
          <Text semibold>{index + 1}</Text>
        </View>

        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text semibold numberOfLines={1}>
            {item.job_type_name}
          </Text>
          <Text size={12} opacity={0.7} numberOfLines={1}>
            Code: {item.job_type_code}
            {item.description ? ` • ${item.description}` : ""}
          </Text>
          {isDeletedView ? (
            <Text size={12} opacity={0.7}>
              Deleted
            </Text>
          ) : null}
        </View>

        <View style={{ width: 110 }}>
          <StatusPill status={item.status} />
        </View>

        <View style={{ width: 120, flexDirection: "row", justifyContent: "flex-end" }}>
          {!isDeletedView ? (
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

              <TouchableOpacity style={styles.iconBtn} onPress={() => hardDelete(item)}>
                <MaterialIcons name="delete-forever" size={20} color={colors.danger} />
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <Block safe style={{ backgroundColor: colors.background, flex: 1 }}>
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
                Job Type Master
              </Text>
            </Block>

            <Button onPress={openAdd} primary paddingHorizontal={sizes.m} disabled={showDeleted}>
              <Text semibold color={colors.white} style={{ opacity: showDeleted ? 0.6 : 1 }}>
                + Add
              </Text>
            </Button>
          </Block>

          <Block row align="center" justify="space-between" marginBottom={sizes.s}>
            <Block flex={1} marginRight={sizes.s}>
              <Input placeholder="Search job type name/code..." value={query} onChangeText={setQuery} />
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
              Job Type
            </Text>
            <Text semibold style={{ width: 110 }}>
              Status
            </Text>
            <Text semibold style={{ width: 120, textAlign: "right" }}>
              Actions
            </Text>
          </View>

          {loading && (
            <View style={{ paddingTop: 10, flexDirection: "row", alignItems: "center" }}>
              <ActivityIndicator />
              <Text marginLeft={8} size={12} opacity={0.7}>
                Loading...
              </Text>
            </View>
          )}
        </Block>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderRow}
        contentContainerStyle={{
          paddingTop: headerHeight + 10,
          paddingHorizontal: sizes.m,
          paddingBottom: 140,
        }}
        onRefresh={refresh}
        refreshing={loading}
        ListEmptyComponent={
          <Block padding={sizes.m}>
            <Text>
              {loading
                ? "Loading..."
                : showDeleted
                ? "No deleted job types found. (Delete one record first, then open Show Deleted)"
                : "No job types available."}
            </Text>
          </Block>
        }
      />

      <RNModal visible={modalOpen} transparent animationType="slide" onRequestClose={() => setModalOpen(false)}>
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"}>
            <SafeAreaView>
              <View style={[styles.modalCard, { backgroundColor: colors.white }]}>
                <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 24 }}>
                  <View style={styles.modalHeader}>
                    <Text h5 semibold>
                      {editingId ? "Edit Job Type" : "Add Job Type"}
                    </Text>
                    <TouchableOpacity onPress={() => setModalOpen(false)}>
                      <MaterialIcons name="close" size={22} color={colors.text} />
                    </TouchableOpacity>
                  </View>

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Job Type Name
                  </Text>
                  <Input
                    placeholder="Enter Job Type Name"
                    value={jtName}
                    onChangeText={(v) => {
                      setJtName(v);
                      if (error) setError("");
                    }}
                    marginTop={8}
                  />

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Job Type Code
                  </Text>
                  <Input
                    placeholder="Enter Code (FT, INT, PRO)"
                    value={jtCode}
                    onChangeText={(v) => {
                      setJtCode(v);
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
