import React, { useState, useRef } from "react";
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Image, Platform } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../constants/colors.js";

export const MessageInput = ({ onSend, onTyping, onStopTyping }) => {
  const [text, setText] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const typingTimeoutRef = useRef(null);
  const insets = useSafeAreaInsets();

  const handleTextChange = (val) => {
    setText(val);

    if (onTyping) {
      onTyping();
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      if (onStopTyping) {
        onStopTyping();
      }
    }, 1500);
  };

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
    }
  };

  const handleSendPress = () => {
    if (!text.trim() && !selectedImage) return;

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    if (onStopTyping) {
      onStopTyping();
    }

    onSend({ text: text.trim(), imageUri: selectedImage });
    setText("");
    setSelectedImage(null);
  };

  const isSendDisabled = !text.trim() && !selectedImage;

  // Dynamically pad bottom so input bar sits safely ABOVE Android/iOS system navigation bar
  const safeBottomPadding = Math.max(insets.bottom + 8, Platform.OS === "android" ? 20 : 16);

  return (
    <View style={[styles.wrapper, { paddingBottom: safeBottomPadding }]}>
      {selectedImage && (
        <View style={styles.imagePreviewRow}>
          <Image source={{ uri: selectedImage }} style={styles.previewImage} />
          <TouchableOpacity onPress={() => setSelectedImage(null)} style={styles.removeImageBtn}>
            <Text style={styles.removeText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.container}>
        <TouchableOpacity onPress={handlePickImage} style={styles.attachBtn} activeOpacity={0.7}>
          <Text style={styles.attachIcon}>📷</Text>
        </TouchableOpacity>

        <TextInput
          style={styles.input}
          placeholder="Message..."
          placeholderTextColor={COLORS.textMuted}
          value={text}
          onChangeText={handleTextChange}
          multiline
          maxLength={1000}
        />

        <TouchableOpacity
          style={[styles.sendBtn, isSendDisabled ? styles.sendBtnDisabled : null]}
          onPress={handleSendPress}
          disabled={isSendDisabled}
          activeOpacity={0.8}
        >
          <Text style={[styles.sendIcon, isSendDisabled ? styles.sendIconDisabled : null]}>➤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: COLORS.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 14,
    paddingTop: 10,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.04,
        shadowRadius: 4,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  imagePreviewRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingLeft: 4,
  },
  previewImage: {
    width: 64,
    height: 64,
    borderRadius: 12,
  },
  removeImageBtn: {
    marginLeft: -14,
    marginTop: -44,
    backgroundColor: COLORS.error,
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.card,
  },
  removeText: {
    color: COLORS.textLight,
    fontSize: 11,
    fontWeight: "800",
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  attachBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.inputBg,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  attachIcon: {
    fontSize: 18,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.inputBg,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingTop: Platform.OS === "ios" ? 10 : 10,
    paddingBottom: Platform.OS === "ios" ? 10 : 10,
    maxHeight: 100,
    fontSize: 15.5,
    color: COLORS.text,
    marginRight: 8,
  },
  sendBtn: {
    backgroundColor: COLORS.primary,
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
  },
  sendBtnDisabled: {
    backgroundColor: COLORS.inputBg,
  },
  sendIcon: {
    color: COLORS.textLight,
    fontSize: 16,
    fontWeight: "700",
    marginLeft: 2,
  },
  sendIconDisabled: {
    color: COLORS.textMuted,
  },
});

export default MessageInput;
