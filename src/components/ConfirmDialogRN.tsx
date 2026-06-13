// components/ConfirmDialogRN.tsx
import React from "react";
import { Modal, View, Text, StyleSheet, Pressable } from "react-native";

type Props = {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={s.backdrop}>
        <View style={s.box}>
          <Text style={s.title}>{title}</Text>
          <Text style={s.msg}>{message}</Text>

          <View style={s.row}>
            <Pressable style={[s.btn, s.ghost]} onPress={onCancel}>
              <Text style={s.ghostText}>{cancelText}</Text>
            </Pressable>
            <Pressable style={[s.btn, s.danger]} onPress={onConfirm}>
              <Text style={s.dangerText}>{confirmText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center", padding: 16 },
  box: { width: "100%", maxWidth: 420, backgroundColor: "#fff", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#eee" },
  title: { fontWeight: "900", fontSize: 14, color: "#111" },
  msg: { marginTop: 8, color: "#666", fontWeight: "700" },
  row: { flexDirection: "row", gap: 10, marginTop: 14 },
  btn: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  ghost: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#eee" },
  ghostText: { fontWeight: "900", color: "#111" },
  danger: { backgroundColor: "#dc2626" },
  dangerText: { fontWeight: "900", color: "#fff" },
});
