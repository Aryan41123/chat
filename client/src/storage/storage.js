import AsyncStorage from "@react-native-async-storage/async-storage";
import { CONFIG } from "../constants/config.js";

// Save JWT Token
export const saveToken = async (token) => {
  try {
    await AsyncStorage.setItem(CONFIG.STORAGE_KEYS.TOKEN, token);
  } catch (error) {
    console.error("Error saving token to AsyncStorage:", error);
  }
};

// Get JWT Token
export const getToken = async () => {
  try {
    return await AsyncStorage.getItem(CONFIG.STORAGE_KEYS.TOKEN);
  } catch (error) {
    console.error("Error getting token from AsyncStorage:", error);
    return null;
  }
};

// Remove JWT Token
export const removeToken = async () => {
  try {
    await AsyncStorage.removeItem(CONFIG.STORAGE_KEYS.TOKEN);
  } catch (error) {
    console.error("Error removing token from AsyncStorage:", error);
  }
};

// Save User Object
export const saveUser = async (user) => {
  try {
    await AsyncStorage.setItem(CONFIG.STORAGE_KEYS.USER, JSON.stringify(user));
  } catch (error) {
    console.error("Error saving user to AsyncStorage:", error);
  }
};

// Get User Object
export const getUser = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(CONFIG.STORAGE_KEYS.USER);
    return jsonValue != null ? JSON.parse(jsonValue) : null;
  } catch (error) {
    console.error("Error getting user from AsyncStorage:", error);
    return null;
  }
};

// Clear All Storage
export const clearStorage = async () => {
  try {
    await AsyncStorage.multiRemove([
      CONFIG.STORAGE_KEYS.TOKEN,
      CONFIG.STORAGE_KEYS.USER,
    ]);
  } catch (error) {
    console.error("Error clearing AsyncStorage:", error);
  }
};
