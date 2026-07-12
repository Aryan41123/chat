import { Platform } from "react-native";
import Constants from "expo-constants";

// Detect optimal backend URL based on platform & local network
// Checks all Expo Go / Dev Server manifest locations to extract the exact Wi-Fi LAN IP (e.g., 192.168.0.100)
export const getBaseUrl = () => {
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
  }

  // Try extracting IP from various Expo manifest properties available in SDK 54 / Expo Go
  const hostUri =
    Constants?.expoConfig?.hostUri ||
    Constants?.manifest2?.extra?.expoGo?.debuggerHost ||
    Constants?.manifest?.debuggerHost ||
    Constants?.manifest?.hostUri;

  if (hostUri) {
    const ip = typeof hostUri === "string" ? hostUri.split(":")[0] : "";
    if (ip && ip !== "localhost" && ip !== "127.0.0.1") {
      return `http://${ip}:5000`;
    }
  }

  // Fallback to live deployed Render cloud backend inside standalone APK builds
  return "https://chat-uqn7.onrender.com";
};

export const CONFIG = {
  get BASE_URL() {
    return getBaseUrl();
  },
  get API_URL() {
    return `${getBaseUrl()}/api`;
  },
  get SOCKET_URL() {
    return getBaseUrl();
  },
  STORAGE_KEYS: {
    TOKEN: "@antigravity_jwt_token",
    USER: "@antigravity_user_data",
  },
};

export default CONFIG;
