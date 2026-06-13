// app/(tabs)/cart.tsx  (or wherever your CartScreen lives)
import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  Pressable,
  ActivityIndicator,
  Alert,
  Platform,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "expo-router";

import {
  placeInvoiceOrder,
  removeFromCart,
  updateQuantity,
  viewCart,
} from "../../src/api/orderApi";
import { sendOtp, verifyOtp } from "@/src/api/authApi";
import type { Order, OrderItem, OrderRequest } from "@/types/Order"; // ✅ keep your shared types

function CartRow({
  item,
  tempQty,
  onTempQtyChange,
  onApply,
  onRemove,
}: {
  item: OrderItem;
  tempQty: number;
  onTempQtyChange: (id: number, qty: number) => void;
  onApply: (id: number, qty: number) => void;
  onRemove: (id: number) => void;
}) {
  const id = item.orderLineItemId;
  const name = item.itemName ?? "Item";
  const price = Number(item.salePrice ?? 0);

  return (
    <View style={s.row}>
      <Text style={s.rowTitle} numberOfLines={1}>
        {name}
      </Text>

      <Text style={s.rowMeta}>
        ₹ {price} • Current Qty: {item.itemQty}
      </Text>

      <View style={s.qtyWrap}>
        <TextInput
          value={String(tempQty)}
          onChangeText={(t) => {
            const only = t.replace(/[^0-9]/g, "");
            const n = Number(only);
            onTempQtyChange(id, Number.isFinite(n) && n > 0 ? n : 1);
          }}
          keyboardType={Platform.OS === "ios" ? "number-pad" : "numeric"}
          style={s.qtyInput}
          placeholder="Qty"
          placeholderTextColor="#999"
        />

        <Pressable style={s.smallBtn} onPress={() => onApply(id, tempQty)}>
          <Text style={s.smallBtnText}>Apply</Text>
        </Pressable>

        <Pressable style={[s.smallBtn, s.dangerBtn]} onPress={() => onRemove(id)}>
          <Text style={s.smallBtnText}>Remove</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function CartScreen() {
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<Order | null>(null);

  const [tempQtyMap, setTempQtyMap] = useState<Record<number, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "UPI" | null>(null);

  // OTP modal state
  const [otpOpen, setOtpOpen] = useState(false);
  const [mobile, setMobile] = useState("");
  const [otp, setOtp] = useState("");
  const [otpStep, setOtpStep] = useState<"MOBILE" | "OTP">("MOBILE");
  const [otpLoading, setOtpLoading] = useState(false);

  // If user clicked "Complete Payment" and OTP is pending
  const [pendingPlaceOrder, setPendingPlaceOrder] = useState(false);

  const cartItems = useMemo(() => {
    const items = cart?.items;
    return Array.isArray(items) ? items.filter(Boolean) : [];
  }, [cart]);

  const syncQtyMap = useCallback((c: Order | null) => {
    const items = Array.isArray(c?.items) ? c!.items : [];
    const next: Record<number, number> = {};
    for (const it of items) {
      if (it?.orderLineItemId) next[it.orderLineItemId] = it.itemQty ?? 1;
    }
    setTempQtyMap(next);
  }, []);

  // ✅ Load cart always by buyerId (guest flow). If you later want /cart/me, add it separately.
  const loadCart = useCallback(async () => {
    setLoading(true);
    try {
      const buyerIdStr = await AsyncStorage.getItem("buyerId");
      const buyerId = Number(buyerIdStr || 0);

      if (!buyerId) {
        setCart(null);
        setTempQtyMap({});
        return;
      }

      const c = (await viewCart(buyerId)) as Order;
      setCart(c);
      syncQtyMap(c);
    } catch (e: any) {
      console.log("loadCart error =", e?.message || e);
      setCart(null);
      setTempQtyMap({});
    } finally {
      setLoading(false);
    }
  }, [syncQtyMap]);

  useFocusEffect(
    useCallback(() => {
      loadCart();
    }, [loadCart]),
  );

  const onTempQtyChange = useCallback((id: number, qty: number) => {
    setTempQtyMap((prev) => ({ ...prev, [id]: Math.max(1, qty || 1) }));
  }, []);

  const onApplyQty = useCallback(
    async (id: number, qty: number) => {
      try {
        await updateQuantity(id, qty);
        await loadCart();
        Alert.alert("Success", "Quantity updated!");
      } catch (e) {
        console.log(e);
        Alert.alert("Error", "Failed to update quantity");
      }
    },
    [loadCart],
  );

  const onRemove = useCallback(
    async (orderLineItemId: number) => {
      if (!cart) return;

      try {
        const selected = cartItems.find((i) => i.orderLineItemId === orderLineItemId);
        if (!selected) return;

        // NOTE: your backend removeFromCart expects buyerId + orderLineItemId + quantity (+ user check)
        const req: OrderRequest = {
          buyerId: cart.buyerId,
          sellerId: cart.sellerId,
          itemName: "",
          quantity: selected.itemQty,
          price: 0,
          entityItemLineId: 0,
          entityItemLineStockId: 0,
          userId: cart.buyerId,
          siteId: 0,
          orderLineItemId,
        };

        await removeFromCart(req);
        await loadCart();
        Alert.alert("Success", "Item removed!");
      } catch (e) {
        console.log(e);
        Alert.alert("Error", "Failed to remove item");
      }
    },
    [cart, cartItems, loadCart],
  );

  const ensureOtpLogin = useCallback(async () => {
    const token = await AsyncStorage.getItem("token");
    if (token) return true;

    setOtpOpen(true);
    setOtpStep("MOBILE");
    setOtp("");
    return false;
  }, []);

  const onSendOtp = useCallback(async () => {
    const m = mobile.trim();
    if (m.length < 10) return Alert.alert("Error", "Enter valid mobile number");

    try {
      setOtpLoading(true);
      await sendOtp(m);
      setOtpStep("OTP");
      Alert.alert("OTP Sent", "Please enter OTP");
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "Failed to send OTP");
    } finally {
      setOtpLoading(false);
    }
  }, [mobile]);

  const doPlaceOrderAfterLogin = useCallback(async () => {
    if (!paymentMethod) return;
    if (!cart?.orderId) return Alert.alert("Error", "Cart not found");

    const guestKey = (await AsyncStorage.getItem("guestKey")) || "";
    if (!guestKey) return Alert.alert("Error", "guestKey missing");

    // ✅ backend controller supports guestKey fallback
    const payload = {
      modifiedBy: cart.buyerId,
      comments: `Order placed using ${paymentMethod}`,
      isComment: false,
      workflowName: "ORDER_WORKFLOW",
      sourceOrderId: cart.orderId,
      guestKey,
    };

    await placeInvoiceOrder(payload);

    Alert.alert("Success", "Order placed successfully!");
    setPaymentMethod(null);
    setTempQtyMap({});
    await loadCart();
  }, [paymentMethod, cart, loadCart]);

  const onVerifyOtp = useCallback(async () => {
    const m = mobile.trim();
    const o = otp.trim();

    if (m.length < 10) return Alert.alert("Error", "Enter valid mobile number");
    if (o.length < 4) return Alert.alert("Error", "Enter valid OTP");

    try {
      setOtpLoading(true);

      const guestKey = (await AsyncStorage.getItem("guestKey")) || "";
      if (!guestKey) return Alert.alert("Error", "guestKey missing");

      // verify otp -> token (+ userId)
      const res: any = await verifyOtp(m, o, guestKey);
      const token = res?.token || res?.data?.token;
      const userId = res?.userId || res?.data?.userId;

      if (!token) return Alert.alert("Error", "Token not received");

      await AsyncStorage.setItem("token", token);
      if (userId) await AsyncStorage.setItem("userId", String(userId));

      setOtpOpen(false);
      Alert.alert("Success", "Mobile verified!");

      if (pendingPlaceOrder) {
        setPendingPlaceOrder(false);
        await doPlaceOrderAfterLogin();
      } else {
        await loadCart();
      }
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "OTP verification failed");
    } finally {
      setOtpLoading(false);
    }
  }, [mobile, otp, pendingPlaceOrder, doPlaceOrderAfterLogin, loadCart]);

  const placeOrder = useCallback(async () => {
    if (!cartItems.length) return Alert.alert("Error", "Cart is empty");
    if (!paymentMethod) return Alert.alert("Select payment", "Please select Cash or UPI");

    try {
      const loggedIn = await ensureOtpLogin();
      if (!loggedIn) {
        setPendingPlaceOrder(true);
        return;
      }

      await doPlaceOrderAfterLogin();
    } catch (e: any) {
      console.log(e);
      Alert.alert("Error", e?.message || "Failed to place order");
    }
  }, [cartItems.length, paymentMethod, ensureOtpLogin, doPlaceOrderAfterLogin]);

  const grandTotal = Number(cart?.grandAmt ?? 0);

  return (
    <View style={s.screen}>
      {/* OTP Modal */}
      <Modal transparent visible={otpOpen} animationType="fade">
        <View style={s.modalOverlay}>
          <View style={s.modalCard}>
            <Text style={s.modalTitle}>Login with OTP</Text>

            <TextInput
              value={mobile}
              onChangeText={setMobile}
              placeholder="Mobile number"
              keyboardType="phone-pad"
              style={s.modalInput}
              placeholderTextColor="#999"
            />

            {otpStep === "OTP" && (
              <TextInput
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter OTP"
                keyboardType="number-pad"
                style={s.modalInput}
                placeholderTextColor="#999"
              />
            )}

            <View style={s.modalBtnRow}>
              <Pressable
                onPress={() => {
                  setOtpOpen(false);
                  setPendingPlaceOrder(false);
                }}
                style={s.modalBtnOutline}
                disabled={otpLoading}
              >
                <Text style={s.modalBtnOutlineText}>Cancel</Text>
              </Pressable>

              {otpStep === "MOBILE" ? (
                <Pressable
                  onPress={onSendOtp}
                  style={s.modalBtnPrimary}
                  disabled={otpLoading || mobile.trim().length < 10}
                >
                  <Text style={s.modalBtnPrimaryText}>
                    {otpLoading ? "Sending..." : "Send OTP"}
                  </Text>
                </Pressable>
              ) : (
                <Pressable
                  onPress={onVerifyOtp}
                  style={s.modalBtnPrimary}
                  disabled={otpLoading || otp.trim().length < 4}
                >
                  <Text style={s.modalBtnPrimaryText}>
                    {otpLoading ? "Verifying..." : "Verify"}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        </View>
      </Modal>

      <View style={s.header}>
        <Text style={s.title}>Cart</Text>
        <Text style={s.subTitle}>{cartItems.length ? `${cartItems.length} items` : ""}</Text>
      </View>

      {loading ? (
        <View style={s.center}>
          <ActivityIndicator size="large" />
          <Text style={s.centerText}>Loading cart...</Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={{ padding: 12, paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}
        >
          {cartItems.length ? (
            cartItems.map((it) => {
              const id = it.orderLineItemId;
              const temp = tempQtyMap[id] ?? it.itemQty ?? 1;
              return (
                <CartRow
                  key={String(id)}
                  item={it}
                  tempQty={temp}
                  onTempQtyChange={onTempQtyChange}
                  onApply={onApplyQty}
                  onRemove={onRemove}
                />
              );
            })
          ) : (
            <Text style={s.empty}>No items in cart.</Text>
          )}

          <View style={s.summary}>
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Grand Total</Text>
              <Text style={s.totalValue}>₹ {grandTotal}</Text>
            </View>

            <Text style={s.section}>Payment Method</Text>

            <View style={s.payRow}>
              <Pressable
                onPress={() => setPaymentMethod("CASH")}
                style={[
                  s.payBtn,
                  paymentMethod === "CASH" ? s.payBtnActive : s.payBtnInactive,
                ]}
              >
                {/* ✅ Text gets ONLY text styles */}
                <Text
                  style={[
                    s.payText,
                    paymentMethod === "CASH" ? s.payTextActive : s.payTextInactive,
                  ]}
                >
                  Cash
                </Text>
              </Pressable>

              <Pressable
                onPress={() => setPaymentMethod("UPI")}
                style={[
                  s.payBtn,
                  paymentMethod === "UPI" ? s.payBtnActive : s.payBtnInactive,
                ]}
              >
                <Text
                  style={[
                    s.payText,
                    paymentMethod === "UPI" ? s.payTextActive : s.payTextInactive,
                  ]}
                >
                  UPI
                </Text>
              </Pressable>
            </View>

            <Pressable
              disabled={!cartItems.length}
              onPress={placeOrder}
              style={[s.primaryBtn, !cartItems.length && { opacity: 0.5 }]}
            >
              <Text style={s.primaryBtnText}>Complete Payment</Text>
            </Pressable>
          </View>
        </ScrollView>
      )}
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
  subTitle: { marginTop: 2, color: "#666", fontWeight: "800", fontSize: 12 },

  center: { paddingTop: 40, alignItems: "center" },
  centerText: { marginTop: 8, fontWeight: "800", color: "#333" },

  empty: {
    textAlign: "center",
    marginTop: 20,
    fontWeight: "800",
    color: "#777",
  },

  row: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 12,
    marginBottom: 10,
  },
  rowTitle: { fontWeight: "900", color: "#111" },
  rowMeta: { marginTop: 4, color: "#666", fontWeight: "700", fontSize: 12 },

  qtyWrap: {
    flexDirection: "row",
    gap: 8,
    marginTop: 10,
    alignItems: "center",
  },
  qtyInput: {
    width: 64,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontWeight: "900",
    color: "#111",
    backgroundColor: "#fff",
  },
  smallBtn: {
    backgroundColor: "#111",
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  dangerBtn: { backgroundColor: "#b00020" },
  smallBtnText: { color: "#fff", fontWeight: "900", fontSize: 12 },

  summary: {
    marginTop: 6,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontWeight: "900", color: "#111" },
  totalValue: { fontWeight: "900", color: "#111" },

  section: {
    marginTop: 10,
    marginBottom: 8,
    color: "#666",
    fontWeight: "900",
    fontSize: 12,
  },

  payRow: { flexDirection: "row", gap: 10 },

  // ✅ View styles for button
  payBtn: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
  },
  payBtnActive: { backgroundColor: "#111", borderColor: "#111" },
  payBtnInactive: { backgroundColor: "#fff", borderColor: "#ddd" },

  // ✅ Text styles ONLY for Text
  payText: { fontWeight: "900" },
  payTextActive: { color: "#fff" },
  payTextInactive: { color: "#111" },

  primaryBtn: {
    marginTop: 12,
    backgroundColor: "#111",
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryBtnText: { color: "#fff", fontWeight: "900" },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    padding: 16,
  },
  modalCard: { backgroundColor: "#fff", borderRadius: 16, padding: 16 },
  modalTitle: { fontWeight: "900", fontSize: 16, color: "#111" },
  modalInput: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    padding: 12,
    marginTop: 12,
    fontWeight: "900",
    color: "#111",
  },
  modalBtnRow: { flexDirection: "row", gap: 10, marginTop: 12 },

  modalBtnOutline: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    alignItems: "center",
  },
  modalBtnOutlineText: { fontWeight: "900", color: "#111" },

  modalBtnPrimary: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#111",
    alignItems: "center",
  },
  modalBtnPrimaryText: { color: "#fff", fontWeight: "900" },
});