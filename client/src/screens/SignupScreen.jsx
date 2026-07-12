import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { COLORS } from "../constants/colors.js";
import { globalStyles } from "../styles/globalStyles.js";
import { useAuth } from "../context/AuthContext.jsx";
import { validateEmail, validatePassword, validateUsername } from "../utils/validators.js";

export const SignupScreen = ({ navigation }) => {
  const { signup, updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bio, setBio] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Please allow photo gallery access to select a profile picture.");
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error picking image:", error);
    }
  };

  const handleSignup = async () => {
    setErrorMsg("");

    if (!validateUsername(name)) {
      setErrorMsg("Username/Name must be at least 2 characters.");
      return;
    }
    if (!validateEmail(email)) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (!validatePassword(password)) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    try {
      setLoading(true);
      // 1. Create account
      await signup({ name: name.trim(), email: email.trim(), password, bio: bio.trim() });

      // 2. If profile picture selected, upload via updateProfile (multipart/form-data to Cloudinary)
      if (selectedImage) {
        try {
          await updateProfile({ imageUri: selectedImage });
        } catch (imgErr) {
          console.log("Profile picture upload warning:", imgErr.message);
        }
      }

      navigation.replace("Chat");
    } catch (err) {
      setErrorMsg(err.message || "Signup failed. Please try again.");
      Alert.alert("Signup Error", err.message || "Signup failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={globalStyles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.headerBox}>
          <Text style={globalStyles.title}>Create Account</Text>
          <Text style={globalStyles.subtitle}>Join Chat App today</Text>
        </View>

        {errorMsg ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{errorMsg}</Text>
          </View>
        ) : null}

        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={handlePickImage} style={styles.avatarPicker}>
            {selectedImage ? (
              <Image source={{ uri: selectedImage }} style={styles.avatarImg} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.cameraIcon}>📷</Text>
                <Text style={styles.avatarHint}>Add Photo</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={globalStyles.inputGroup}>
          <Text style={globalStyles.label}>Full Name / Username</Text>
          <TextInput
            style={globalStyles.input}
            placeholder="e.g. Alice Johnson"
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={globalStyles.inputGroup}>
          <Text style={globalStyles.label}>Email Address</Text>
          <TextInput
            style={globalStyles.input}
            placeholder="e.g. alice@example.com"
            placeholderTextColor={COLORS.textMuted}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        <View style={globalStyles.inputGroup}>
          <Text style={globalStyles.label}>Password</Text>
          <TextInput
            style={globalStyles.input}
            placeholder="Min 6 characters"
            placeholderTextColor={COLORS.textMuted}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>

        <View style={globalStyles.inputGroup}>
          <Text style={globalStyles.label}>Bio (Optional)</Text>
          <TextInput
            style={[globalStyles.input, styles.bioInput]}
            placeholder="Tell us about yourself..."
            placeholderTextColor={COLORS.textMuted}
            value={bio}
            onChangeText={setBio}
            multiline
          />
        </View>

        <TouchableOpacity
          style={[globalStyles.button, loading ? globalStyles.buttonDisabled : null]}
          onPress={handleSignup}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.textLight} />
          ) : (
            <Text style={globalStyles.buttonText}>Sign Up</Text>
          )}
        </TouchableOpacity>

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={styles.linkText}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 36,
  },
  headerBox: {
    alignItems: "center",
    marginBottom: 20,
  },
  errorBox: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1,
    borderColor: "#EF4444",
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: "#B91C1C",
    fontSize: 14,
    textAlign: "center",
  },
  avatarSection: {
    alignItems: "center",
    marginBottom: 20,
  },
  avatarPicker: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.inputBg,
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
  avatarPlaceholder: {
    alignItems: "center",
  },
  cameraIcon: {
    fontSize: 28,
  },
  avatarHint: {
    fontSize: 11,
    fontWeight: "600",
    color: COLORS.primary,
    marginTop: 2,
  },
  bioInput: {
    height: 60,
    textAlignVertical: "top",
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },
  footerText: {
    fontSize: 15,
    color: COLORS.textSecondary,
  },
  linkText: {
    fontSize: 15,
    fontWeight: "700",
    color: COLORS.primary,
  },
});

export default SignupScreen;
