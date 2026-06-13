import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function WalletScreen() {
  return (
    <View style={s.screen}>
      <View style={s.header}>
        <Text style={s.title}>Wallet</Text>
        <Text style={s.sub}>Balance • Transactions • UPI</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: 24 }}>
        <View style={s.card}>
          <Text style={s.cardTitle}>Wallet Balance</Text>
          <Text style={s.amount}>₹ 0</Text>
          <Text style={s.note}>Connect your wallet API later.</Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Actions</Text>

          <Pressable style={s.row}>
            <Ionicons name="add-circle-outline" size={18} color="#111" />
            <Text style={s.rowText}>Add Money</Text>
          </Pressable>

          <Pressable style={s.row}>
            <Ionicons name="swap-horizontal-outline" size={18} color="#111" />
            <Text style={s.rowText}>Transactions</Text>
          </Pressable>

          <Pressable style={s.row}>
            <Ionicons name="qr-code-outline" size={18} color="#111" />
            <Text style={s.rowText}>UPI / QR</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#f5f6fa" },
  header: {
    paddingHorizontal: 12,
    paddingTop: Platform.OS === "ios" ? 54 : 18,
    paddingBottom: 10,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  title: { fontSize: 18, fontWeight: "900", color: "#111" },
  sub: { marginTop: 2, color: "#666", fontWeight: "800", fontSize: 12 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 12,
    marginBottom: 12,
  },
  cardTitle: { fontWeight: "900", color: "#111", fontSize: 14 },
  amount: { marginTop: 10, fontSize: 22, fontWeight: "900", color: "#111" },
  note: { marginTop: 6, color: "#666", fontWeight: "700" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
  rowText: { fontWeight: "900", color: "#111" },
});
