import React, { useState, useEffect } from "react";
import { View, Text, Image, StyleSheet } from "react-native";
import { COLORS } from "../constants/colors.js";

export const UserAvatar = ({ uri, name = "?", size = 44, isOnline = false, style }) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [uri]);

  const isValidUri =
    uri &&
    typeof uri === "string" &&
    (uri.startsWith("http://") || uri.startsWith("https://") || uri.startsWith("data:image/"));

  const initial =
    name && typeof name === "string" && name.trim().length > 0
      ? name.trim().charAt(0).toUpperCase()
      : "?";

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    backgroundColor: "#DBEAFE",
  };

  const textStyle = {
    fontSize: Math.max(14, size * 0.44),
    fontWeight: "700",
    color: COLORS.primary,
  };

  const badgeSize = Math.max(12, size * 0.28);
  const badgeStyle = {
    width: badgeSize,
    height: badgeSize,
    borderRadius: badgeSize / 2,
    borderWidth: 2,
    borderColor: COLORS.card,
    backgroundColor: COLORS.online,
  };

  return (
    <View style={[styles.wrapper, { width: size, height: size }, style]}>
      {isValidUri && !imageError ? (
        <Image
          source={{ uri }}
          style={[styles.image, containerStyle]}
          onError={() => setImageError(true)}
        />
      ) : (
        <View style={[styles.placeholder, containerStyle]}>
          <Text style={textStyle}>{initial}</Text>
        </View>
      )}

      {isOnline === true && (
        <View style={[styles.badge, badgeStyle]} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  image: {
    resizeMode: "cover",
  },
  placeholder: {
    justifyContent: "center",
    alignItems: "center",
  },
  badge: {
    position: "absolute",
    bottom: 0,
    right: 0,
  },
});

export default UserAvatar;
