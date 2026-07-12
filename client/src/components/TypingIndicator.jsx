import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS } from "../constants/colors.js";

export const TypingIndicator = ({ username }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (username) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, 4000); // automatically disappear after 4s of inactivity
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [username]);

  if (!visible || !username) return null;

  return (
    <View style={styles.container}>
      <View style={styles.bubble}>
        <Text style={styles.text}>{username} is typing...</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: "flex-start",
  },
  bubble: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  text: {
    fontSize: 12,
    fontStyle: "italic",
    color: COLORS.textSecondary,
  },
});

export default TypingIndicator;
