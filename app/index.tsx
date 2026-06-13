// app/index.tsx
import { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { router } from "expo-router";
import { userApi } from "@/src/api/api";
import { getOrCreateGuest } from "@/src/api/utils/guest";

export default function Index() {
  useEffect(() => {
    (async () => {
      try {
        // ✅ 1. Ensure guestKey exists
        const guestKey = await getOrCreateGuest();

        // ✅ 2. Register guest device in backend
        await userApi("/user/guest", {
          method: "POST",
          body: { guestKey },
          auth: false,
        });

        // ✅ 3. Check login token
        const token = await AsyncStorage.getItem("token");

        if (token) {
          router.replace("/(tabs)/home");
        } else {
          router.replace("/(auth)/login");
        }

      } catch (error) {
        console.log("App initialization error:", error);
        router.replace("/(auth)/login");
      }
    })();
  }, []);

  return null;
}