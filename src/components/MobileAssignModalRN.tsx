// components/MobileAssignModalRN.tsx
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
import { MobileItem, UserAddress } from "@/types/UserAddress";
import { deleteMobile, getAllMobiles, saveMobile, setPrimaryMobile } from "@/src/api/userApi";


type Props = {
  open: boolean;
  onClose: () => void;
  user: UserAddress | null;
  onAssigned: () => void;
};

export default function MobileAssignModal({ open, onClose, user, onAssigned }: Props) {
  const [mobileNo, setMobileNo] = useState("");
  const [mobiles, setMobiles] = useState<MobileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchMobiles = useCallback(async () => {
    if (!user?.userAddrID) return;
    setLoading(true);
    try {
      const res = await getAllMobiles(user.userAddrID);
      setMobiles(res || []);
    } catch (e) {
      console.error(e);
      setMobiles([]);
    } finally {
      setLoading(false);
    }
  }, [user?.userAddrID]);

  useEffect(() => {
    if (open) {
      fetchMobiles();
      setMobileNo("");
    }
  }, [fetchMobiles, open, user?.userAddrID]);

  const handleSave = async () => {
    if (!user?.userAddrID || !mobileNo.trim()) return;
    try {
      setSaving(true);
      await saveMobile({
        userAddrID: user.userAddrID,
        userID: user.userId,
        mobileNo: mobileNo.trim(),
        isPrimary: false,
        isActive: true,
        isDelete: false,
      });
      setMobileNo("");
      await fetchMobiles();
      onAssigned();
    } catch (e: any) {
      console.error(e);
      Alert.alert("Error", e?.message || "Failed to register mobile.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMobile(id);
      await fetchMobiles();
      onAssigned();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Delete failed");
    }
  };

  const handlePrimary = async (mobileId: number) => {
    if (!user?.userAddrID) return;
    try {
      setLoading(true);
      await setPrimaryMobile(user.userAddrID, mobileId);
      await fetchMobiles();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Failed to set primary");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <View style={s.sheet}>
          <View style={s.topRow}>
            <Text style={s.title}>Mobiles • {user?.addressName || ""}</Text>
            <Pressable onPress={onClose} style={s.closeBtn}>
              <Ionicons name="close" size={18} color="#111" />
            </Pressable>
          </View>

          {loading ? (
            <ActivityIndicator style={{ marginTop: 12 }} />
          ) : (
            <FlatList
              data={mobiles}
              keyExtractor={(it) => String(it.userAddressMobileId)}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              style={{ marginTop: 12, maxHeight: 260 }}
              renderItem={({ item }) => (
                <View style={s.rowCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.main}>{item.mobileNo}</Text>
                    <Text style={s.muted}>
                      {item.primary ? "Primary" : item.active ? "Active" : "Inactive"}
                    </Text>
                  </View>

                  <Pressable onPress={() => handlePrimary(item.userAddressMobileId!)} style={s.smallBtn}>
                    <Text style={s.smallBtnText}>Primary</Text>
                  </Pressable>

                  <Pressable onPress={() => handleDelete(item.userAddressMobileId!)} style={[s.iconBtn, { borderColor: "#fecaca" }]}>
                    <Ionicons name="trash-outline" size={16} color="#dc2626" />
                  </Pressable>
                </View>
              )}
              ListEmptyComponent={<Text style={[s.muted, { marginTop: 8 }]}>No mobile numbers registered yet.</Text>}
            />
          )}

          <Text style={[s.label, { marginTop: 12 }]}>Add New Mobile</Text>
          <TextInput
            style={s.input}
            value={mobileNo}
            onChangeText={setMobileNo}
            keyboardType="phone-pad"
            placeholder="Enter mobile number"
          />

          <View style={s.btnRow}>
            <Pressable style={[s.btn, s.ghost]} onPress={onClose} disabled={saving}>
              <Text style={s.ghostText}>Cancel</Text>
            </Pressable>
            <Pressable style={[s.btn, s.primary]} onPress={handleSave} disabled={saving || !mobileNo.trim()}>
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

  smallBtn: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 12, borderWidth: 1, borderColor: "#eee" },
  smallBtnText: { fontWeight: "900", color: "#111", fontSize: 12 },

  label: { fontWeight: "900", color: "#111", marginBottom: 6 },
  input: { borderWidth: 1, borderColor: "#eee", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontWeight: "700" },

  btnRow: { flexDirection: "row", gap: 10, marginTop: 12 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  ghost: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#eee" },
  ghostText: { fontWeight: "900", color: "#111" },
  primary: { backgroundColor: "#16a34a" },
  primaryText: { fontWeight: "900", color: "#fff" },
});
