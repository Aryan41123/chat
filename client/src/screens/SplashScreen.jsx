import React, { useEffect } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { COLORS } from "../constants/colors.js";
import { useAuth } from "../context/AuthContext.jsx";

export const SplashScreen = ({ navigation }) => {
  const { isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated) {
        navigation.replace("Chat");
      } else {
        navigation.replace("Login");
      }
    }
  }, [isLoading, isAuthenticated, navigation]);

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.logo}>💬</Text>
        <Text style={styles.title}>Chat App</Text>
        <Text style={styles.subtitle}>Real-Time Messaging</Text>
      </View>
      <ActivityIndicator size="large" color={COLORS.textLight} style={styles.loader} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    marginBottom: 36,
  },
  logo: {
    fontSize: 64,
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: "800",
    color: COLORS.textLight,
    letterSpacing: 0.5,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.primaryLight,
    marginTop: 6,
    fontWeight: "500",
  },
  loader: {
    marginTop: 24,
  },
});

export default SplashScreen;
