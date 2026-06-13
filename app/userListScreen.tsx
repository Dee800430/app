import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  TextInput,
  Modal,
  Pressable,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { deleteUser, getusers } from "../src/api/userApi";

type UserLines = {
  userId: number;
  userName: string;
  email: string;
  userType?: string;
  userIdentityType?: string;
  createdDate?: string;
  isActive?: boolean;
};

function useDebouncedValue<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function UserListScreen() {
  const [users, setUsers] = useState<UserLines[]>([]);
  const [loading, setLoading] = useState(true);

  // search
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 250);

  // actions modal
  const [actionsOpen, setActionsOpen] = useState(false);
  const [activeUser, setActiveUser] = useState<UserLines | null>(null);

  const reload = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getusers();
      console.log("users" ,res)
      setUsers(Array.isArray(res) ? res : []);
    } catch (e) {
      console.log("Error loading users:", e);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const total = users.length;
  const activeCount = users.filter((u) => !!u?.isActive).length;

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return users;

    return users.filter((u) => {
      const blob = [
        u?.userName,
        u?.email,
        u?.userType,
        u?.userIdentityType,
        u?.createdDate,
        u?.isActive ? "active" : "inactive",
      ]
        .map((v) => String(v ?? ""))
        .join(" ")
        .toLowerCase();

      return blob.includes(q);
    });
  }, [users, debouncedQuery]);

  const openActions = (u: UserLines) => {
    setActiveUser(u);
    setActionsOpen(true);
  };

  const closeActions = () => {
    setActionsOpen(false);
    setActiveUser(null);
  };

  const goAdd = () => {
    router.push("/(tabs)/home");
  };

  const goBack = () => {
    router.back();
  };

  const editUser = (u: UserLines) => {
    router.push({
      pathname: "/(tabs)/you",
      params: { userId: String(u.userId) },
    });
    closeActions();
  };

  const confirmDelete = (u: UserLines) => {
    Alert.alert(
      "Delete User",
      `Are you sure you want to delete "${u.userName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteUser(u.userId || 0);
              await reload();
            } catch {
              Alert.alert("Error", "Failed to delete user");
            } finally {
              closeActions();
            }
          },
        },
      ]
    );
  };

  const assignRole = (u: UserLines) => {
    Alert.alert("Assign Role", `Role assignment is not connected yet for ${u.userName}.`);
    closeActions();
  };

  const renderUser = ({ item }: { item: UserLines }) => (
    <View style={styles.card}>
      <View style={styles.cardTopRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{item.userName || "-"}</Text>
          <Text style={styles.email}>{item.email || "-"}</Text>

          <View style={styles.chipsRow}>
            <Chip label={item.userType || "N/A"} />
            <Chip
              label={item.isActive ? "Active" : "Inactive"}
              variant={item.isActive ? "success" : "default"}
            />
            {!!item.userIdentityType && (
              <Chip label={item.userIdentityType} variant="outline" />
            )}
          </View>
        </View>

        <TouchableOpacity onPress={() => openActions(item)} style={styles.kebab}>
          <Ionicons name="ellipsis-vertical" size={18} color="#111" />
        </TouchableOpacity>
      </View>

      <View style={styles.divider} />

      <View style={styles.btnRow}>
        <Btn
          label="Edit"
          icon="create-outline"
          onPress={() => editUser(item)}
        />
        <Btn
          label="Delete"
          icon="trash-outline"
          danger
          onPress={() => confirmDelete(item)}
        />
        <Btn
          label="Assign Role"
          icon="shield-checkmark-outline"
          onPress={() => assignRole(item)}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Users</Text>
          <Text style={styles.subtitle}>Manage users, roles and access</Text>

          <View style={styles.statsRow}>
            <Chip label={`Total: ${total}`} />
            <Chip label={`Active: ${activeCount}`} variant="success" />
            <Chip label={`Showing: ${filtered.length}`} variant="primary" />
          </View>
        </View>

        <View style={styles.headerRight}>
          {showSearch && (
            <View style={styles.searchWrap}>
              <Ionicons name="search-outline" size={16} color="#666" />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search…"
                placeholderTextColor="#888"
                style={styles.searchInput}
              />
              {!!query && (
                <TouchableOpacity onPress={() => setQuery("")}>
                  <Ionicons name="close-circle" size={18} color="#666" />
                </TouchableOpacity>
              )}
            </View>
          )}

          <View style={styles.iconRow}>
            <TouchableOpacity
              onPress={() => setShowSearch((p) => !p)}
              style={styles.iconBtn}
            >
              <Ionicons name="search-outline" size={18} color="#111" />
            </TouchableOpacity>

            <TouchableOpacity onPress={reload} style={styles.iconBtn}>
              <Ionicons name="refresh-outline" size={18} color="#111" />
            </TouchableOpacity>

            <TouchableOpacity onPress={goBack} style={styles.outlineBtn}>
              <Ionicons name="arrow-back-outline" size={16} color="#111" />
              <Text style={styles.outlineBtnText}>Back</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={goAdd} style={styles.primaryBtn}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.primaryBtnText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* LIST */}
      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" />
        </View>
      ) : filtered.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No users found</Text>
          <Text style={styles.emptySub}>
            Try another search or add a new user.
          </Text>
          <TouchableOpacity onPress={goAdd} style={[styles.primaryBtn, { marginTop: 14 }]}>
            <Ionicons name="add" size={18} color="#fff" />
            <Text style={styles.primaryBtnText}>Add User</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.userId)}
          renderItem={renderUser}
          contentContainerStyle={{ padding: 14, paddingBottom: 30 }}
        />
      )}

      {/* ACTIONS MODAL */}
      <Modal transparent visible={actionsOpen} animationType="fade">
        <Pressable style={styles.modalBackdrop} onPress={closeActions}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>Actions</Text>
            <Text style={styles.sheetSub}>
              {activeUser?.userName || "-"}
            </Text>

            <SheetItem
              icon="create-outline"
              label="Edit"
              onPress={() => activeUser && editUser(activeUser)}
            />
            <SheetItem
              icon="trash-outline"
              label="Delete"
              danger
              onPress={() => activeUser && confirmDelete(activeUser)}
            />
            <SheetItem
              icon="shield-checkmark-outline"
              label="Assign Role"
              onPress={() => activeUser && assignRole(activeUser)}
            />
          </Pressable>
        </Pressable>
      </Modal>

    </View>
  );
}

/** Small UI helpers */
function Chip({
  label,
  variant = "default",
}: {
  label: string;
  variant?: "default" | "outline" | "success" | "primary";
}) {
  const style = [
    styles.chip,
    variant === "outline" && styles.chipOutline,
    variant === "success" && styles.chipSuccess,
    variant === "primary" && styles.chipPrimary,
  ];
  const textStyle = [
    styles.chipText,
    (variant === "success" || variant === "primary") && { color: "#fff" },
  ];
  return (
    <View style={style}>
      <Text style={textStyle}>{label}</Text>
    </View>
  );
}

function Btn({
  label,
  icon,
  onPress,
  danger,
}: {
  label: string;
  icon: any;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.smallBtn, danger && styles.smallBtnDanger]}
    >
      <Ionicons
        name={icon}
        size={14}
        color={danger ? "#b91c1c" : "#111"}
      />
      <Text style={[styles.smallBtnText, danger && { color: "#b91c1c" }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function SheetItem({
  icon,
  label,
  onPress,
  danger,
}: {
  icon: any;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <TouchableOpacity
      style={styles.sheetItem}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <Ionicons
        name={icon}
        size={18}
        color={danger ? "#b91c1c" : "#111"}
        style={{ marginRight: 10 }}
      />
      <Text style={[styles.sheetItemText, danger && { color: "#b91c1c" }]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
    gap: 10,
  },
  title: { fontSize: 18, fontWeight: "900", color: "#111" },
  subtitle: { marginTop: 2, color: "#666" },

  statsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },

  headerRight: { gap: 10 },
  iconRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, alignItems: "center" },

  iconBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },

  outlineBtn: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    paddingHorizontal: 10,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  outlineBtnText: { fontWeight: "800", color: "#111" },

  primaryBtn: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 10,
    backgroundColor: "#111827",
  },
  primaryBtnText: { color: "#fff", fontWeight: "900" },

  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 38,
  },
  searchInput: { flex: 1, color: "#111" },

  loadingWrap: { flex: 1, alignItems: "center", justifyContent: "center" },

  empty: { padding: 16 },
  emptyTitle: { fontSize: 16, fontWeight: "900", color: "#111" },
  emptySub: { marginTop: 6, color: "#666" },

  card: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 16,
    padding: 12,
    backgroundColor: "#fff",
    marginBottom: 12,
  },
  cardTopRow: { flexDirection: "row", gap: 10 },
  name: { fontSize: 15, fontWeight: "900", color: "#111" },
  email: { marginTop: 2, color: "#666" },

  chipsRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "#f3f4f6",
  },
  chipOutline: { backgroundColor: "transparent", borderWidth: 1, borderColor: "#e5e7eb" },
  chipSuccess: { backgroundColor: "#16a34a" },
  chipPrimary: { backgroundColor: "#2563eb" },
  chipText: { fontSize: 12, fontWeight: "800", color: "#111" },

  kebab: { padding: 6 },

  divider: { height: 1, backgroundColor: "#e5e7eb", marginVertical: 12 },

  btnRow: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  smallBtn: {
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  smallBtnDanger: { borderColor: "#fecaca", backgroundColor: "#fff5f5" },
  smallBtnText: { fontWeight: "800", color: "#111" },

  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: "#fff",
    padding: 14,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },
  sheetTitle: { fontSize: 16, fontWeight: "900", color: "#111" },
  sheetSub: { marginTop: 2, color: "#666" },

  sheetItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
    marginTop: 10,
  },
  sheetItemText: { fontSize: 14, fontWeight: "800", color: "#111" },
});
