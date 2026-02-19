import React, {useMemo, useState} from "react";
import {FlatList, StyleSheet, TouchableOpacity, View} from "react-native";
import {MaterialIcons} from "@expo/vector-icons";

import {useTheme} from "../../hooks/";
import {Block, Input, Text} from "../../components/";

type MasterItem = {
  key: string;
  title: string;
  subtitle: string;
  icon: keyof typeof MaterialIcons.glyphMap;
  screen: string;
};

export default function StaffMasterHome({navigation}: any) {
  const {colors, sizes} = useTheme();
  const [query, setQuery] = useState("");

  const items: MasterItem[] = useMemo(
    () => [
      {
        key: "religion",
        title: "Religion",
        subtitle: "Manage religions (Active/Inactive, Soft delete)",
        icon: "account-balance",
        screen: "Religion",
      },
      {
        key: "bloodgroup",
        title: "Blood Group",
        subtitle: "A+, O-, AB+ etc (Unique + validation)",
        icon: "bloodtype",
        screen: "BloodGroup",
      },
      {
        key: "department",
        title: "Department",
        subtitle: "Department name & code (Unique)",
        icon: "apartment",
        screen: "Department",
      },
      {
        key: "designation",
        title: "Designation",
        subtitle: "Designation mapped to Department",
        icon: "badge",
        screen: "Designation",
      },
      {
        key: "jobtype",
        title: "Job Type",
        subtitle: "FT, PT, Contract etc",
        icon: "work-outline",
        screen: "JobType",
      },
      {
        key: "workstatus",
        title: "Work Status",
        subtitle: "Active, On Leave, Resigned etc",
        icon: "published-with-changes",
        screen: "WorkStatus",
      },
    ],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (x) =>
        x.title.toLowerCase().includes(q) || x.subtitle.toLowerCase().includes(q)
    );
  }, [items, query]);

  const renderCard = ({item}: {item: MasterItem}) => {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => navigation.navigate(item.screen)}
        style={[
          styles.card,
          {
            backgroundColor: colors.white,
            borderColor: colors.gray,
          },
        ]}
      >
        <View style={styles.cardTopRow}>
          <View
            style={[
              styles.iconWrap,
              {backgroundColor: "rgba(0,0,0,0.04)"},
            ]}
          >
            <MaterialIcons name={item.icon} size={22} color={colors.primary} />
          </View>

          <MaterialIcons name="chevron-right" size={22} color={colors.gray} />
        </View>

        <Text h5 semibold style={{marginTop: 10}}>
          {item.title}
        </Text>

        <Text size={12} opacity={0.7} style={{marginTop: 6}} numberOfLines={2}>
          {item.subtitle}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Block safe style={{flex: 1, backgroundColor: colors.background}}>
      {/* Header */}
      <Block padding={sizes.m} style={{paddingTop: sizes.xl}}>
        <Text h4 semibold>
          Staff Masters
        </Text>
        <Text p opacity={0.7} marginTop={4}>
          Manage staff master data used across Staff module
        </Text>

        {/* Search */}
        <Block marginTop={sizes.m}>
          <Input
            search
            placeholder="Search master (religion, department...)"
            value={query}
            onChangeText={setQuery}
          />
        </Block>
      </Block>

      {/* Grid */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.key}
        numColumns={2}
        renderItem={renderCard}
        columnWrapperStyle={{gap: 12, paddingHorizontal: sizes.m}}
        contentContainerStyle={{
          paddingBottom: 24,
          gap: 12,
        }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Block padding={sizes.m}>
            <Text>No masters found.</Text>
          </Block>
        }
      />
    </Block>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    minHeight: 120,
  },
  cardTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
});
