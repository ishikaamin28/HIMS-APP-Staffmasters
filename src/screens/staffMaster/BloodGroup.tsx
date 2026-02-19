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

/** ✅ API IMPORTS */
import {
  getBloodGroups,
  createBloodGroup,
  updateBloodGroup,
  deleteBloodGroup,
  restoreBloodGroup,
  forceDeleteBloodGroup,
} from "../../../api/bloodGroup";

type Status = "Active" | "Inactive";

type BloodGroupRow = {
  id: string;
  blood_group_name: string;
  status: Status;
  display_order?: number;
  created_by: number;
  updated_by?: number;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
};

function nowISO() {
  return new Date().toISOString();
}
function normalize(v: string) {
  return v.trim().toUpperCase();
}
// Allowed: A+, A-, B+, B-, AB+, AB-, O+, O-
//function isValidBloodGroup(value: string) {
//  const v = normalize(value);
//  return /^(A|B|AB|O)[+-]$/.test(v);
//}

export default function BloodGroup() {
  const {colors, sizes} = useTheme();

  const [rows, setRows] = useState<BloodGroupRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Fixed header height
  const [headerHeight, setHeaderHeight] = useState(220);

  // UI
  const [query, setQuery] = useState("");
  const [showDeleted, setShowDeleted] = useState(false);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [error, setError] = useState("");

  /** ✅ FETCH FROM API */
  const fetchBloodGroupsFromAPI = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getBloodGroups(showDeleted);
      const apiRows: BloodGroupRow[] = (res?.data ?? []).map((r: any, i: number) => ({
        id: String(r.id),
        blood_group_name: r.blood_group_name ?? "",
        status: r.status === "Active" ? "Active" : "Inactive",
        display_order: r.display_order ?? i + 1,
        created_by: r.created_by ?? 1,
        updated_by: r.updated_by,
        created_at: r.created_at ?? nowISO(),
        updated_at: r.updated_at ?? nowISO(),
        deleted_at: r.deleted_at ?? null,
      }));
      setRows(apiRows);
    } catch (err: any) {
      console.log("BloodGroup API Error:", err?.response?.data || err?.message || err);
      Alert.alert("Error", "Failed to load blood groups.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [showDeleted]);

  useEffect(() => {
    fetchBloodGroupsFromAPI();
  }, [fetchBloodGroupsFromAPI]);

  const filtered = useMemo(() => {
    const q = normalize(query);
    const base = showDeleted ? rows.filter((r) => !!r.deleted_at) : rows.filter((r) => !r.deleted_at);

    return base
      .filter((r) => (q ? normalize(r.blood_group_name).includes(q) : true))
      .sort((a, b) => (a.display_order ?? 9999) - (b.display_order ?? 9999));
  }, [rows, query, showDeleted]);

  const validate = (nextName: string, currentId: string | null) => {
    const trimmed = nextName.trim();
    if (!trimmed) return "Blood Group is required.";

    const v = normalize(trimmed);
    if (v.length > 5) return "Blood Group must be 5 characters or less.";
    //if (!isValidBloodGroup(v)) return "Invalid blood group. Use A+, O-, AB+ format.";

    const dup = rows.some((r) => {
      if (r.deleted_at) return false;
      if (currentId && r.id === currentId) return false;
      return normalize(r.blood_group_name) === v;
    });
    if (dup) return "This blood group already exists (must be unique).";

    return "";
  };

  const openAdd = () => {
    setEditingId(null);
    setName("");
    setIsActive(true);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (row: BloodGroupRow) => {
    setEditingId(row.id);
    setName(row.blood_group_name);
    setIsActive(row.status === "Active");
    setError("");
    setModalOpen(true);
  };

  /** ✅ CREATE / UPDATE */
  const onSave = async () => {
    const msg = validate(name, editingId);
    if (msg) {
      setError(msg);
      return;
    }

    const finalName = normalize(name);
    const status: Status = isActive ? "Active" : "Inactive";

    try {
      setLoading(true);

      if (!editingId) {
        await createBloodGroup({blood_group_name: finalName, status});
      } else {
        await updateBloodGroup(editingId, {blood_group_name: finalName, status});
      }

      setModalOpen(false);
      await fetchBloodGroupsFromAPI();
    } catch (err: any) {
      console.log("Save BloodGroup API Error:", err?.response?.data || err?.message || err);
      Alert.alert("Error", err?.response?.data?.message || "Failed to save blood group.");
    } finally {
      setLoading(false);
    }
  };

  /** ✅ TOGGLE STATUS */
  const toggleStatus = async (row: BloodGroupRow) => {
    if (row.deleted_at) return;

    const nextStatus: Status = row.status === "Active" ? "Inactive" : "Active";

    try {
      setLoading(true);
      await updateBloodGroup(row.id, {blood_group_name: row.blood_group_name, status: nextStatus});
      await fetchBloodGroupsFromAPI();
    } catch (err: any) {
      console.log("Toggle Status API Error:", err?.response?.data || err?.message || err);
      Alert.alert("Error", "Unable to update status.");
    } finally {
      setLoading(false);
    }
  };

  /** ✅ SOFT DELETE */
  const softDelete = async (row: BloodGroupRow) => {
    Alert.alert("Confirm", `Delete "${row.blood_group_name}"?`, [
      {text: "Cancel", style: "cancel"},
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            setLoading(true);
            await deleteBloodGroup(row.id);
            await fetchBloodGroupsFromAPI();
          } catch (err: any) {
            console.log("Delete BloodGroup API Error:", err?.response?.data || err?.message || err);
            Alert.alert("Error", err?.response?.data?.message || "Unable to delete.");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  /** ✅ RESTORE */
  const restore = async (row: BloodGroupRow) => {
    Alert.alert("Confirm", `Restore "${row.blood_group_name}"?`, [
      {text: "Cancel", style: "cancel"},
      {
        text: "Restore",
        onPress: async () => {
          try {
            setLoading(true);
            await restoreBloodGroup(row.id);
            await fetchBloodGroupsFromAPI();
          } catch (err: any) {
            console.log("Restore BloodGroup API Error:", err?.response?.data || err?.message || err);
            Alert.alert("Error", err?.response?.data?.message || "Failed to restore.");
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  /** ✅ PERMANENT DELETE */
  const forceDelete = async (row: BloodGroupRow) => {
    Alert.alert(
      "Permanent Delete",
      `This will permanently delete "${row.blood_group_name}". This cannot be undone.`,
      [
        {text: "Cancel", style: "cancel"},
        {
          text: "Delete Permanently",
          style: "destructive",
          onPress: async () => {
            try {
              setLoading(true);
              await forceDeleteBloodGroup(row.id);
              await fetchBloodGroupsFromAPI();
            } catch (err: any) {
              console.log("Force Delete BloodGroup API Error:", err?.response?.data || err?.message || err);
              Alert.alert("Error", err?.response?.data?.message || "Failed to permanently delete.");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const StatusPill = ({status}: {status: Status}) => (
    <View style={[styles.pill, {backgroundColor: status === "Active" ? colors.primary : colors.gray}]}>
      <Text size={12} color={colors.white} semibold>
        {status}
      </Text>
    </View>
  );

  const renderRow = ({item, index}: {item: BloodGroupRow; index: number}) => {
    const isDeleted = !!item.deleted_at;

    return (
      <View style={[styles.row, {backgroundColor: colors.white, borderColor: colors.gray, opacity: isDeleted ? 0.55 : 1}]}>
        <View style={{width: 52}}>
          <Text semibold>{index + 1}</Text>
        </View>

        <View style={{flex: 1, paddingRight: 10}}>
          <Text semibold numberOfLines={1}>
            {item.blood_group_name}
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

              <TouchableOpacity style={styles.iconBtn} onPress={() => forceDelete(item)}>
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
                Blood Group Master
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
              <Input placeholder="Search blood group..." value={query} onChangeText={setQuery} />
            </Block>

            <Block row align="center">
              <Text size={12} marginRight={8}>
                Show Deleted
              </Text>
              <Switch checked={showDeleted} onPress={(v) => setShowDeleted(v)} />
            </Block>
          </Block>

          <View style={[styles.tableHeader, {borderColor: colors.gray}]}>
            <Text semibold style={{width: 52}}>
              SL
            </Text>
            <Text semibold style={{flex: 1}}>
              Blood Group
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
            <Text>{loading ? "Loading..." : showDeleted ? "No deleted records." : "No records found."}</Text>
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
                      {editingId ? "Edit Blood Group" : "Add Blood Group"}
                    </Text>
                    <TouchableOpacity onPress={() => setModalOpen(false)}>
                      <MaterialIcons name="close" size={22} color={colors.text} />
                    </TouchableOpacity>
                  </View>

                  <Text p marginTop={sizes.s} opacity={0.7}>
                    Blood Group
                  </Text>
                  <Input
                    placeholder="Enter Blood Group (e.g., A+, O-)"
                    value={name}
                    onChangeText={(v) => {
                      setName(v);
                      if (error) setError("");
                    }}
                    marginTop={8}
                    autoCapitalize="characters"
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
