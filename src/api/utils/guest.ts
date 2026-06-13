// services/guest.ts

import AsyncStorage from "@react-native-async-storage/async-storage";
import { userApi } from "../api";

export async function getOrCreateGuest() {
  let guestKey = await AsyncStorage.getItem("guestKey");

  if (!guestKey) {
    guestKey = "guest-" + Date.now();
    await AsyncStorage.setItem("guestKey", guestKey);
  }

  const res = await userApi<{ userId: number }>("/user/guest", {
    method: "POST",
    body: { guestKey },
    auth: false, // ❗ Important → guest call should NOT require token
  });

  const userId = res.userId;

  await AsyncStorage.setItem("userId", String(userId));

  return userId;
}