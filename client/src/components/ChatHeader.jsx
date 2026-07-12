import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS } from "../constants/colors.js";
import { UserAvatar } from "./UserAvatar.jsx";

export const ChatHeader = ({
  appName = "Chat App",
  currentUsername,
  onlineCount = 0,
  isConnected = false,
  activeContact = null,
  onBack,
  onProfilePress,
}) => {
  const insets = useSafeAreaInsets();
  const safeTopPadding = Math.max(insets.top + (Platform.OS === "android" ? 10 : 6), Platform.OS === "android" ? 36 : 20);

  return (
    <View style={[styles.header, { paddingTop: safeTopPadding }]}>
      {activeContact ? (
        <View style={styles.contactRow}>
          {onBack && (
            <TouchableOpacity onPress={onBack} style={styles.backBtn} activeOpacity={0.7}>
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
          )}

          <UserAvatar
            uri={activeContact.profilePic}
            name={activeContact.name}
            size={40}
            isOnline={activeContact.isOnline}
          />

          <View style={styles.contactInfo}>
            <Text style={styles.contactName} numberOfLines={1}>
              {activeContact.name}
            </Text>
            <View style={styles.statusRow}>
              {activeContact.isOnline ? (
                <>
                  <View style={styles.onlineDot} />
                  <Text style={[styles.statusText, styles.online]}>Online now</Text>
                </>
              ) : (
                <Text style={[styles.statusText, styles.offline]}>Offline</Text>
              )}
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.topRow}>
          <View style={styles.titleInfo}>
            <Text style={styles.appTitle}>{appName}</Text>
            <View style={styles.statsRow}>
              <View style={[styles.dot, isConnected ? styles.dotConnected : styles.dotDisconnected]} />
              <Text style={styles.statusLabel}>
                {isConnected ? "Connected" : "Connecting..."} • {onlineCount} Online
              </Text>
            </View>
          </View>

          {onProfilePress && (
            <TouchableOpacity onPress={onProfilePress} style={styles.profileBox} activeOpacity={0.8}>
              <UserAvatar uri={null} name={currentUsername} size={40} isOnline={true} />
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 3,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleInfo: {
    flex: 1,
  },
  appTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.text,
    letterSpacing: -0.5,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  dotConnected: {
    backgroundColor: COLORS.online,
  },
  dotDisconnected: {
    backgroundColor: COLORS.error,
  },
  statusLabel: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: "600",
  },
  profileBox: {
    marginLeft: 12,
  },
  contactRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  backBtn: {
    paddingRight: 12,
    paddingVertical: 4,
  },
  backIcon: {
    fontSize: 22,
    fontWeight: "600",
    color: COLORS.primary,
  },
  contactInfo: {
    marginLeft: 12,
    flex: 1,
  },
  contactName: {
    fontSize: 16.5,
    fontWeight: "700",
    color: COLORS.text,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  onlineDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.online,
    marginRight: 5,
  },
  statusText: {
    fontSize: 12.5,
    fontWeight: "500",
  },
  online: {
    color: COLORS.online,
    fontWeight: "600",
  },
  offline: {
    color: COLORS.textMuted,
  },
});

export default ChatHeader;
