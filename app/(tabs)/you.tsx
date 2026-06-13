import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

export default function YouScreen() {
  return (
    <View style={s.screen}>
      <View style={s.header}>
        <Text style={s.title}>You</Text>
        <Text style={s.sub}>Profile • Orders • Settings</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: 24 }}>
        <View style={s.card}>
          <Text style={s.cardTitle}>Hello 👋</Text>
          <Text style={s.cardText}>Show user name/email here after login.</Text>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Quick Actions</Text>

          <Pressable style={s.row}>
            <Ionicons name="receipt-outline" size={18} color="#111" />
            <Text style={s.rowText}>Your Orders</Text>
          </Pressable>

          <Pressable style={s.row} onPress={() => router.push("/(tabs)/addresses")}>
            <Ionicons name="location-outline" size={18} color="#111" />
            <Text style={s.rowText}>Your Address</Text>
          </Pressable>

          <Pressable style={s.row}>
            <Ionicons name="settings-outline" size={18} color="#111" />
            <Text style={s.rowText}>Account Settings</Text>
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
  cardText: { marginTop: 6, color: "#666", fontWeight: "700" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
  rowText: { fontWeight: "900", color: "#111" },
});
