import React from "react";
import { View, Text, StyleSheet, Pressable, ScrollView, Platform } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function MenuScreen() {
  return (
    <View style={s.screen}>
      <View style={s.header}>
        <Text style={s.title}>Menu</Text>
        <Text style={s.sub}>All options in one place</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 12, paddingBottom: 24 }}>
        <View style={s.card}>
          <Text style={s.cardTitle}>Shop</Text>

          <Pressable style={s.row}>
            <Ionicons name="pricetags-outline" size={18} color="#111" />
            <Text style={s.rowText}>Categories</Text>
          </Pressable>

          <Pressable style={s.row}>
            <Ionicons name="star-outline" size={18} color="#111" />
            <Text style={s.rowText}>Deals</Text>
          </Pressable>

          <Pressable style={s.row}>
            <Ionicons name="time-outline" size={18} color="#111" />
            <Text style={s.rowText}>Recently Viewed</Text>
          </Pressable>
        </View>

        <View style={s.card}>
          <Text style={s.cardTitle}>Support</Text>

          <Pressable style={s.row}>
            <Ionicons name="help-circle-outline" size={18} color="#111" />
            <Text style={s.rowText}>Help Center</Text>
          </Pressable>

          <Pressable style={s.row}>
            <Ionicons name="call-outline" size={18} color="#111" />
            <Text style={s.rowText}>Contact Us</Text>
          </Pressable>

          <Pressable style={s.row}>
            <Ionicons name="log-out-outline" size={18} color="#111" />
            <Text style={s.rowText}>Logout</Text>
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
  row: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 12 },
  rowText: { fontWeight: "900", color: "#111" },
});
