import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../constants/colors.js";

export const EmptyState = ({ message = "No conversations yet.", subtext = "Send a message to start chatting!" }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{message}</Text>
      {subtext ? <Text style={styles.subtext}>{subtext}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 48,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: COLORS.textSecondary,
    textAlign: "center",
    marginBottom: 8,
  },
  subtext: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: "center",
  },
});

export default EmptyState;
