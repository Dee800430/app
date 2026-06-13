import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ActivityIndicator,
  TextInput,
  ScrollView,
  Alert,
  useWindowDimensions,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

import { getAllItelLines, getLookups } from "../../src/api/itemApi";
import { allocateStock, viewCart } from "../../src/api/orderApi";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ItemDto } from "@/types/Item";
import { Order, OrderRequest } from "@/types/Order";



/** ===== UI: Category Chips ===== */
function CategoryChipsRN({
  categories,
  selectedId,
  onSelect,
}: {
  categories: any[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={s.chipsContent}
      style={s.chipsBar}
    >
      <Pressable
        onPress={() => onSelect(null)}
        style={[s.chip, selectedId === null ? s.chipActive : s.chipInactive]}
      >
        <Text style={selectedId === null ? s.chipTextActive : s.chipText}>
          All
        </Text>
      </Pressable>

      {categories.map((c: any) => {
        const id = Number(c.lookupId ?? c.id ?? c.value);
        const label = String(c.lookupName ?? c.name ?? c.label ?? "Category");
        const active = selectedId === id;

        return (
          <Pressable
            key={String(id)}
            onPress={() => onSelect(id)}
            style={[s.chip, active ? s.chipActive : s.chipInactive]}
          >
            <Text style={active ? s.chipTextActive : s.chipText}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** ===== UI: Product Card ===== */
function ProductCardRN({
  item,
  onAdd,
}: {
  item: ItemDto;
  onAdd: (p: ItemDto) => void;
}) {
  const price = item.saleRate ?? item.basicRate ?? 0;

  return (
    <View style={s.card}>
      <View style={s.cardTop}>
        <Text style={s.cardTitle} numberOfLines={2}>
          {item.itemName}
        </Text>
        <Text style={s.cardMeta} numberOfLines={1}>
          {item.itemNumber} • {item.uom}
        </Text>
        <Text style={s.cardMeta}>Stock: {item.balanceQty}</Text>
      </View>

      <View style={s.cardBottom}>
        <Text style={s.price}>₹ {price}</Text>
        <Pressable style={s.addBtn} onPress={() => onAdd(item)}>
          <Text style={s.addBtnText}>Add</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function HomeProductsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [categories1, setCategories1] = useState<any[]>([]);
  const [selectedCategory1, setSelectedCategory1] = useState<number | null>(
    null,
  );

  const [products, setProducts] = useState<ItemDto[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [cartCount, setCartCount] = useState(0);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => {
      const name = (p.itemName ?? "").toLowerCase();
      const num = (p.itemNumber ?? "").toLowerCase();
      return name.includes(q) || num.includes(q);
    });
  }, [products, search]);

  // load categories
  useEffect(() => {
    getLookups({ lookupType: "ItemCategory1" })
      .then((res: any) => setCategories1(res?.ItemCategory1 ?? []))
      .catch(console.log);
  }, []);

  const loadCartCount = useCallback(async (buyerId: number) => {
    try {
      
      const c = (await viewCart(buyerId)) as Order;
      console.log("byerId ----->" , buyerId)
      const items = Array.isArray(c?.items) ? c.items : [];
      setCartCount(items.length);
    } catch {
      // ignore
    }
  }, []);
  useEffect(() => {
    (async () => {
      const savedBuyerId = await AsyncStorage.getItem("buyerId");
      if (savedBuyerId) {
        await loadCartCount(Number(savedBuyerId));
      }
    })();
  }, [loadCartCount]);

  const loadItems = useCallback(
    async (cat1Id?: number) => {
      setLoading(true);
      try {
        const items = (await getAllItelLines(cat1Id)) as ItemDto[];
        setProducts(items ?? []);
      } catch (e) {
        console.log(e);
        Alert.alert("Error", "Failed to load items");
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    loadItems(selectedCategory1 ?? undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory1]);

  const handleAdd = useCallback(
    async (p: ItemDto) => {
      try {

        const req: OrderRequest = {
          buyerId: null, // ✅ backend will create temp user
          userId: 0, // ✅ temporary user id for guest
          sellerId: p.orgEntityId, // ✅ seller orgEntityId
          itemName: p.itemName,
          quantity: 1,
          price: p.saleRate ?? 0,
          entityItemLineId: p.entityItemLineId,
          entityItemLineStockId: p.entityItemLineStockId,
          siteId: 0,
        };

        const cart = (await allocateStock(req)) as Order;

        // ✅ store buyerId returned by backend
await AsyncStorage.setItem("buyerId", String(cart.buyerId));
await AsyncStorage.setItem("userId", String(cart.buyerId)); // so header auto works
   
        await loadCartCount(cart.buyerId);
        Alert.alert("Success", "Added to cart!");
      } catch (e) {
        console.log(e);
        Alert.alert("Error", "Failed to add to cart");
      }
    },
    [loadCartCount],
  );

  return (
    <View style={s.screen}>
      {/* Amazon-like top bar */}
      <View style={s.header}>
        <Text style={s.brand}>inventory</Text>

        <Pressable
          style={s.cartIconWrap}
          onPress={() => router.push("/(tabs)/cart")}
        >
          <Ionicons name="cart-outline" size={22} color="#111" />
          {cartCount > 0 && (
            <View style={s.badge}>
              <Text style={s.badgeText}>{cartCount}</Text>
            </View>
          )}
        </Pressable>
      </View>

      {/* Search */}
      <View style={s.searchWrap}>
        <Ionicons name="search-outline" size={18} color="#666" />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search products (name / item no.)"
          placeholderTextColor="#999"
          style={s.searchInput}
          autoCapitalize="none"
        />
      </View>

      {/* Categories */}
      <CategoryChipsRN
        categories={categories1}
        selectedId={selectedCategory1}
        onSelect={setSelectedCategory1}
      />

      {/* Products */}
      {loading ? (
        <View style={s.center}>
          <ActivityIndicator size="large" />
          <Text style={s.centerText}>Loading products...</Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(p) => String(p.entityItemLineId)}
          numColumns={isWide ? 4 : 2}
          columnWrapperStyle={{ gap: 10 }}
          contentContainerStyle={{ padding: 12, paddingBottom: 24 }}
          renderItem={({ item }) => (
            <ProductCardRN item={item} onAdd={handleAdd} />
          )}
          ListEmptyComponent={<Text style={s.empty}>No products found.</Text>}
          showsVerticalScrollIndicator={false}
        />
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { fontSize: 18, fontWeight: "900", color: "#111", letterSpacing: 0.2 },

  cartIconWrap: { padding: 8 },
  badge: {
    position: "absolute",
    right: 2,
    top: 2,
    minWidth: 16,
    height: 16,
    borderRadius: 999,
    backgroundColor: "#111",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: { color: "#fff", fontWeight: "900", fontSize: 10 },

  searchWrap: {
    margin: 12,
    backgroundColor: "#fff",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#eee",
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  searchInput: { flex: 1, fontWeight: "700", color: "#111" },

  chipsBar: { paddingTop: 4 },
  chipsContent: { paddingHorizontal: 12, paddingBottom: 10 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 8,
  },
  chipActive: { backgroundColor: "#111", borderColor: "#111" },
  chipInactive: { backgroundColor: "#fff", borderColor: "#e6e6e6" },
  chipTextActive: { color: "#fff", fontWeight: "900" },
  chipText: { color: "#111", fontWeight: "900" },

  center: { paddingTop: 40, alignItems: "center" },
  centerText: { marginTop: 8, fontWeight: "800", color: "#333" },
  empty: {
    textAlign: "center",
    marginTop: 20,
    fontWeight: "800",
    color: "#777",
  },

  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 12,
    marginBottom: 10,
    minHeight: 160,
    justifyContent: "space-between",
  },
  cardTop: { gap: 4 },
  cardTitle: { fontWeight: "900", color: "#111", fontSize: 14 },
  cardMeta: { color: "#666", fontWeight: "700", fontSize: 12 },

  cardBottom: { gap: 10 },
  price: { fontWeight: "900", color: "#111", fontSize: 14 },
  addBtn: {
    backgroundColor: "#111",
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "900" },
});
