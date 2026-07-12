import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { COLORS } from "../constants/colors.js";
import { globalStyles } from "../styles/globalStyles.js";
import { useAuth } from "../context/AuthContext.jsx";
import { UserAvatar } from "../components/UserAvatar.jsx";

export const ProfileScreen = ({ navigation }) => {
  const { user, updateProfile, logout } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [selectedImage, setSelectedImage] = useState(null);
  const [loading, setLoading] = useState(false);

  const handlePickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Allow photo access to update your avatar.");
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
      console.error("Error picking profile image:", error);
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      Alert.alert("Validation Error", "Username/Name cannot be empty.");
      return;
    }

    try {
      setLoading(true);
      const updatedUser = await updateProfile({
        name: name.trim(),
        bio: bio.trim(),
        imageUri: selectedImage,
      });

      setSelectedImage(null);
      Alert.alert("Success", "Your profile has been updated successfully!");
    } catch (error) {
      Alert.alert("Update Failed", error.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log Out",
        style: "destructive",
        onPress: async () => {
          await logout();
          navigation.replace("Login");
        },
      },
    ]);
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back to Chat</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.avatarCard}>
        <TouchableOpacity onPress={handlePickImage} style={styles.avatarWrapper}>
          {selectedImage ? (
            <Image source={{ uri: selectedImage }} style={styles.previewImage} />
          ) : (
            <UserAvatar uri={user?.profilePic} name={user?.name || "User"} size={100} isOnline={true} />
          )}
          <View style={styles.editBadge}>
            <Text style={styles.editIcon}>✏️</Text>
          </View>
        </TouchableOpacity>
        <Text style={styles.userNameText}>{user?.name}</Text>
        <Text style={styles.userEmailText}>{user?.email}</Text>
      </View>

      <View style={[globalStyles.card, styles.formCard]}>
        <Text style={styles.sectionTitle}>Edit Profile Information</Text>

        <View style={globalStyles.inputGroup}>
          <Text style={globalStyles.label}>Full Name / Username</Text>
          <TextInput
            style={globalStyles.input}
            placeholder="Username"
            placeholderTextColor={COLORS.textMuted}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={globalStyles.inputGroup}>
          <Text style={globalStyles.label}>Bio</Text>
          <TextInput
            style={[globalStyles.input, styles.bioInput]}
            placeholder="Tell us something..."
            placeholderTextColor={COLORS.textMuted}
            value={bio}
            onChangeText={setBio}
            multiline
          />
        </View>

        <TouchableOpacity
          style={[globalStyles.button, loading ? globalStyles.buttonDisabled : null]}
          onPress={handleSaveProfile}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.textLight} />
          ) : (
            <Text style={globalStyles.buttonText}>Save Changes</Text>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out of Account</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    padding: 16,
  },
  topHeader: {
    marginBottom: 16,
  },
  backBtn: {
    paddingVertical: 6,
  },
  backText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.primary,
  },
  avatarCard: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatarWrapper: {
    position: "relative",
    marginBottom: 12,
  },
  previewImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  editBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: COLORS.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.card,
  },
  editIcon: {
    fontSize: 14,
  },
  userNameText: {
    fontSize: 22,
    fontWeight: "700",
    color: COLORS.text,
  },
  userEmailText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  formCard: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 16,
  },
  bioInput: {
    height: 70,
    textAlignVertical: "top",
  },
  logoutBtn: {
    backgroundColor: "#FEE2E2",
    borderRadius: 12,
    paddingVertical: 15,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#EF4444",
  },
  logoutText: {
    color: "#B91C1C",
    fontSize: 16,
    fontWeight: "700",
  },
});

export default ProfileScreen;
