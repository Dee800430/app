// components/EmailAssignModalRN.tsx
import React, { useCallback, useEffect, useState } from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  FlatList,
  TextInput,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { EmailItem, UserAddress } from "@/types/UserAddress";
import { deleteEmail, getAllEmails, saveEmail } from "@/src/api/userApi";


type Props = {
  open: boolean;
  onClose: () => void;
  user: UserAddress | null;
  onAssigned: () => void;
};

export default function EmailAssignModal({ open, onClose, user, onAssigned }: Props) {
  const [email, setEmail] = useState("");
  const [emails, setEmails] = useState<EmailItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchEmails = useCallback(async () => {
    if (!user?.userAddrID) return;
    setLoading(true);
    try {
      const res = await getAllEmails(user.userAddrID);
      setEmails(res || []);
    } catch (e) {
      console.error(e);
      setEmails([]);
    } finally {
      setLoading(false);
    }
  }, [user?.userAddrID]);

  useEffect(() => {
    if (open) {
      fetchEmails();
      setEmail("");
    }
  }, [fetchEmails, open, user?.userAddrID]);

  const handleSave = async () => {
    if (!user?.userAddrID || !email.trim()) return;
    try {
      setSaving(true);
      await saveEmail({
        userAddrID: user.userAddrID,
        userID: user.userId,
        email: email.trim(),
        isPrimary: false,
        isActive: true,
        isDelete: false,
      });
      setEmail("");
      await fetchEmails();
      onAssigned();
    } catch (e: any) {
      console.error(e);
      Alert.alert("Error", e?.message || "Failed to register email.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteEmail(id);
      await fetchEmails();
      onAssigned();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Delete failed");
    }
  };

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={s.sheet}>
          <View style={s.topRow}>
            <Text style={s.title}>Emails • {user?.addressName || ""}</Text>
            <Pressable onPress={onClose} style={s.closeBtn}>
              <Ionicons name="close" size={18} color="#111" />
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator style={{ marginTop: 12 }} />
          ) : (
            <FlatList
              data={emails}
              keyExtractor={(it) => String(it.userAddrEmailID)}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              style={{ marginTop: 12, maxHeight: 260 }}
              renderItem={({ item }) => (
                <View style={s.rowCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.main}>{item.email}</Text>
                    <Text style={s.muted}>
                      {item.isPrimary ? "Primary" : item.isActive ? "Active" : "Inactive"}
                    </Text>
                  </View>

                  <Pressable onPress={() => handleDelete(item.userAddrEmailID!)} style={[s.iconBtn, { borderColor: "#fecaca" }]}>
                    <Ionicons name="trash-outline" size={16} color="#dc2626" />
                  </Pressable>
                </View>
              )}
              ListEmptyComponent={<Text style={[s.muted, { marginTop: 8 }]}>No emails registered yet.</Text>}
            />
          )}

          <Text style={[s.label, { marginTop: 12 }]}>Add New Email</Text>
          <TextInput
            style={s.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholder="Enter email"
          />

          <View style={s.btnRow}>
            <Pressable style={[s.btn, s.ghost]} onPress={onClose} disabled={saving}>
              <Text style={s.ghostText}>Cancel</Text>
            </Pressable>
            <Pressable style={[s.btn, s.primary]} onPress={handleSave} disabled={saving || !email.trim()}>
              {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.primaryText}>Save</Text>}
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" },
  sheet: { backgroundColor: "#fff", borderTopLeftRadius: 18, borderTopRightRadius: 18, padding: 12, borderWidth: 1, borderColor: "#eee" },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontWeight: "900", color: "#111" },
  closeBtn: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, borderColor: "#eee", alignItems: "center", justifyContent: "center" },

  rowCard: { flexDirection: "row", alignItems: "center", gap: 10, borderWidth: 1, borderColor: "#eee", borderRadius: 14, padding: 10 },
  main: { fontWeight: "900", color: "#111" },
  muted: { color: "#666", fontWeight: "700", fontSize: 12 },
  iconBtn: { width: 36, height: 36, borderRadius: 12, borderWidth: 1, alignItems: "center", justifyContent: "center" },

  label: { fontWeight: "900", color: "#111", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#eee", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontWeight: "700" },

  btnRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  ghost: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#eee" },
  ghostText: { fontWeight: "900", color: "#111" },
  primary: { backgroundColor: "#0284c7" },
  primaryText: { fontWeight: "900", color: "#fff" },
});
