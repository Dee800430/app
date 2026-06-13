// app/you/addresses.tsx   (or app/(tabs)/you/addresses.tsx depending on your router structure)
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  FlatList,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Lookup, UserAddress } from "@/types/UserAddress";
import { deleteAddress, getAddressesByUser, getAllCities, getAllStates, getCustomLookUp, saveAddress } from "@/src/api/userApi";
import ConfirmDialog from "../../src/components/ConfirmDialogRN";
import MobileAssignModal from "../../src/components/MobileAssignModalRN";
import EmailAssignModal from "../../src/components/EmailAssignModalRN";

export default function AddressesScreen() {
  // ✅ Replace with your logged-in user id
  const userId = 1;

  const [loading, setLoading] = useState(false);

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [addressType, setAddressType] = useState<Lookup[]>([]);
  const [subAddressType, setSubAddressType] = useState<Lookup[]>([]);
  const [states, setStates] = useState<{ stateId: number; stateName: string }[]>([]);
  const [cities, setCities] = useState<{ cityId: number; cityIdName: string }[]>([]);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const [openMobileAssign, setOpenMobileAssign] = useState(false);
  const [openEmailAssign, setOpenEmailAssign] = useState(false);
  const [selectedAddr, setSelectedAddr] = useState<UserAddress | null>(null);

  const [address, setAddress] = useState<UserAddress>({
    userAddrID: null,
    addressName: "",
    address1: "",
    address2: "",
    stateId: 0,
    cityId: 0,
    state: "",
    city: "",
    userId,
    isActive: true,
    isDelete: false,
    addressTypeId: 0,
    subAddressTypeId: 0,
  });

  const resetForm = () => {
    setAddress({
      userAddrID: null,
      addressName: "",
      address1: "",
      address2: "",
      stateId: 0,
      cityId: 0,
      state: "",
      city: "",
      userId,
      isActive: true,
      isDelete: false,
      addressTypeId: 0,
      subAddressTypeId: 0,
    });
    setCities([]);
  };

  const fetchAddresses = async () => {
    try {
      setLoading(true);
      const res = await getAddressesByUser(userId);
      setAddresses(res || []);
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Failed to load addresses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await getCustomLookUp();
        setAddressType(res?.UserAddressType || []);
        setSubAddressType(res?.UserSubAddressType || []);
        const st = await getAllStates();
        setStates(st || []);
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  useEffect(() => {
    fetchAddresses();
  }, [userId]);

  const handleStateChange = async (stateId: number) => {
    setAddress((p) => ({ ...p, stateId, cityId: 0 }));
    if (!stateId) {
      setCities([]);
      return;
    }
    try {
      const allCities = await getAllCities(stateId);
      setCities(allCities || []);
    } catch (e) {
      console.error(e);
      setCities([]);
    }
  };

  const handleSubmit = async () => {
    // simple validations
    if (!address.addressTypeId || !address.subAddressTypeId) return Alert.alert("Required", "Select address type/sub-type");
    if (!address.addressName.trim()) return Alert.alert("Required", "Enter label/name");
    if (!address.stateId) return Alert.alert("Required", "Select state");
    if (!address.cityId) return Alert.alert("Required", "Select city");
    if (!(address.address1 ?? "").trim()) return Alert.alert("Required", "Enter street line 1");

    try {
      setLoading(true);
      await saveAddress({ ...address, userId });
      Alert.alert("Success", address.userAddrID ? "Address Updated" : "Address Created");
      await fetchAddresses();
      resetForm();
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Operation failed");
    } finally {
      setLoading(false);
    }
  };

  const onPressEdit = async (addr: UserAddress) => {
    setAddress(addr);
    // preload cities for selected state
    if (addr.stateId) {
      try {
        const allCities = await getAllCities(addr.stateId);
        setCities(allCities || []);
      } catch {
        setCities([]);
      }
    }
  };

  const stateNameById = useMemo(() => {
    const m = new Map<number, string>();
    states.forEach((s) => m.set(s.stateId, s.stateName));
    return (id?: number) => (id ? m.get(id) : undefined) || "—";
  }, [states]);

  return (
    <View style={s.screen}>
      <View style={s.header}>
        <Pressable onPress={() => router.back()} style={s.backBtn}>
          <Ionicons name="chevron-back" size={18} color="#111" />
          <Text style={s.backText}>Back</Text>
        </Pressable>
        <Text style={s.title}>User Locations</Text>
        <Text style={s.sub}>Manage physical addresses and contact assignments.</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: 24 }}>
        {/* Form Card */}
        <View style={s.card}>
          <Text style={s.cardTitle}>{address.userAddrID ? "Edit Address" : "Create Address"}</Text>

          {/* Address Type */}
          <Text style={s.label}>Address Classification *</Text>
          <View style={s.pickerWrap}>
            <Picker
              selectedValue={address.addressTypeId || 0}
              onValueChange={(v) => setAddress((p) => ({ ...p, addressTypeId: Number(v) }))}
            >
              <Picker.Item label="Select" value={0} />
              {addressType.map((o) => (
                <Picker.Item key={o.lookupID} label={o.lookupText} value={o.lookupID} />
              ))}
            </Picker>
          </View>

          {/* Sub Type */}
          <Text style={s.label}>Sub-Type *</Text>
          <View style={s.pickerWrap}>
            <Picker
              selectedValue={address.subAddressTypeId || 0}
              onValueChange={(v) => setAddress((p) => ({ ...p, subAddressTypeId: Number(v) }))}
            >
              <Picker.Item label="Select" value={0} />
              {subAddressType.map((o) => (
                <Picker.Item key={o.lookupID} label={o.lookupText} value={o.lookupID} />
              ))}
            </Picker>
          </View>

          <Text style={s.label}>Full Label / Name *</Text>
          <TextInput
            style={s.input}
            value={address.addressName}
            onChangeText={(t) => setAddress((p) => ({ ...p, addressName: t }))}
            placeholder="e.g. Headquarters"
          />

          <Text style={s.label}>State / Region *</Text>
          <View style={s.pickerWrap}>
            <Picker selectedValue={address.stateId || 0} onValueChange={(v) => handleStateChange(Number(v))}>
              <Picker.Item label="Select" value={0} />
              {states.map((st) => (
                <Picker.Item key={st.stateId} label={st.stateName} value={st.stateId} />
              ))}
            </Picker>
          </View>

          <Text style={s.label}>City *</Text>
          <View style={s.pickerWrap}>
            <Picker
              selectedValue={address.cityId || 0}
              onValueChange={(v) => setAddress((p) => ({ ...p, cityId: Number(v) }))}
            >
              <Picker.Item label="Select" value={0} />
              {cities.map((c) => (
                <Picker.Item key={c.cityId} label={c.cityIdName} value={c.cityId} />
              ))}
            </Picker>
          </View>

          <Text style={s.label}>Street Line 1 *</Text>
          <TextInput
            style={s.input}
            value={address.address1}
            onChangeText={(t) => setAddress((p) => ({ ...p, address1: t }))}
            placeholder="Street line 1"
          />

          <Text style={s.label}>Street Line 2</Text>
          <TextInput
            style={s.input}
            value={address.address2}
            onChangeText={(t) => setAddress((p) => ({ ...p, address2: t }))}
            placeholder="Street line 2"
          />

          <View style={s.btnRow}>
            <Pressable style={[s.btn, s.btnPrimary]} onPress={handleSubmit} disabled={loading}>
              {loading ? <ActivityIndicator /> : <Text style={s.btnPrimaryText}>{address.userAddrID ? "Save Changes" : "Create Address"}</Text>}
            </Pressable>

            <Pressable style={[s.btn, s.btnGhost]} onPress={resetForm} disabled={loading}>
              <Text style={s.btnGhostText}>Reset</Text>
            </Pressable>
          </View>
        </View>

        {/* List */}
        <Text style={s.sectionTitle}>Existing Addresses</Text>

        {loading && addresses.length === 0 ? (
          <ActivityIndicator style={{ marginTop: 12 }} />
        ) : (
          <FlatList
            data={addresses}
            keyExtractor={(it) => String(it.userAddrID)}
            scrollEnabled={false}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            renderItem={({ item }) => (
              <View style={s.listCard}>
                <View style={{ flex: 1 }}>
                  <Text style={s.listTitle}>{item.addressName}</Text>
                  <Text style={s.muted}>{item.isActive ? "Active" : "Inactive"}</Text>

                  <Text style={[s.muted, { marginTop: 6 }]}>{item.address1}</Text>
                  {!!item.address2 && <Text style={s.muted}>{item.address2}</Text>}

                  <Text style={[s.muted, { marginTop: 6 }]}>
                    {item.city || "—"} • {stateNameById(item.stateId)}
                  </Text>
                </View>

                <View style={s.actionsCol}>
                  <Pressable onPress={() => onPressEdit(item)} style={s.iconBtn}>
                    <Ionicons name="create-outline" size={18} color="#2563eb" />
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setSelectedAddr(item);
                      setOpenMobileAssign(true);
                    }}
                    style={s.iconBtn}
                  >
                    <Ionicons name="call-outline" size={18} color="#16a34a" />
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setSelectedAddr(item);
                      setOpenEmailAssign(true);
                    }}
                    style={s.iconBtn}
                  >
                    <Ionicons name="mail-outline" size={18} color="#0284c7" />
                  </Pressable>

                  <Pressable
                    onPress={() => {
                      setDeleteId(item.userAddrID!);
                      setConfirmOpen(true);
                    }}
                    style={s.iconBtn}
                  >
                    <Ionicons name="trash-outline" size={18} color="#dc2626" />
                  </Pressable>
                </View>
              </View>
            )}
          />
        )}
      </ScrollView>

      {/* Confirm Delete */}
      <ConfirmDialog
        open={confirmOpen}
        title="Delete Address"
        message="This action cannot be undone. Delete this address?"
        confirmText="Delete"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={async () => {
          if (!deleteId) return;
          try {
            setLoading(true);
            await deleteAddress(deleteId);
            await fetchAddresses();
            Alert.alert("Deleted", "Address removed successfully");
          } catch (e) {
            console.error(e);
            Alert.alert("Error", "Delete failed");
          } finally {
            setLoading(false);
            setConfirmOpen(false);
            setDeleteId(null);
          }
        }}
      />

      {/* Assign Modals */}
      <MobileAssignModal
        open={openMobileAssign}
        onClose={() => setOpenMobileAssign(false)}
        user={selectedAddr}
        onAssigned={fetchAddresses}
      />

      <EmailAssignModal
        open={openEmailAssign}
        onClose={() => setOpenEmailAssign(false)}
        user={selectedAddr}
        onAssigned={fetchAddresses}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f5f6fa" },
  header: {
    paddingHorizontal: 12,
    paddingTop: 18,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  backBtn: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 6, alignSelf: "flex-start" },
  backText: { fontWeight: "900", color: "#111" },
  title: { fontSize: 18, fontWeight: "900", color: "#111" },
  sub: { marginTop: 2, color: "#666", fontWeight: "700", fontSize: 12 },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 12,
    marginBottom: 12,
  },
  cardTitle: { fontWeight: "900", color: "#111", fontSize: 14, marginBottom: 10 },
  label: { fontWeight: "900", color: "#111", marginTop: 10, marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontWeight: "700",
    color: "#111",
  },
  pickerWrap: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#fff",
  },

  btnRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  btn: { paddingVertical: 12, paddingHorizontal: 12, borderRadius: 12, alignItems: "center", justifyContent: "center", flex: 1 },
  btnPrimary: { backgroundColor: "#111827" },
  btnPrimaryText: { color: "#fff", fontWeight: "900" },
  btnGhost: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#eee" },
  btnGhostText: { color: "#111", fontWeight: "900" },

  sectionTitle: { fontWeight: "900", color: "#111", fontSize: 14, marginTop: 8, marginBottom: 10 },

  listCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 12,
    flexDirection: "row",
    gap: 12,
  },
  listTitle: { fontWeight: "900", color: "#111" },
  muted: { color: "#666", fontWeight: "700", fontSize: 12 },
  actionsCol: { justifyContent: "space-between" },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
});
