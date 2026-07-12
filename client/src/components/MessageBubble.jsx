import React from "react";
import { View, Text, Image, StyleSheet, Platform } from "react-native";
import { COLORS } from "../constants/colors.js";
import { formatTime } from "../utils/formatTime.js";

export const MessageBubble = ({ message, isMyMessage }) => {
  const timeText = formatTime(message?.createdAt || message?.updatedAt || Date.now());

  return (
    <View style={[styles.row, isMyMessage ? styles.rowRight : styles.rowLeft]}>
      <View style={[styles.bubble, isMyMessage ? styles.myBubble : styles.otherBubble]}>
        {message.image ? (
          <Image source={{ uri: message.image }} style={styles.imageContent} />
        ) : null}

        {message.text ? (
          <Text style={[styles.text, isMyMessage ? styles.myText : styles.otherText]}>
            {message.text}
          </Text>
        ) : null}

        <View style={styles.footer}>
          <Text style={[styles.timeLabel, isMyMessage ? styles.myTimeLabel : styles.otherTimeLabel]}>
            {timeText}
          </Text>
          {isMyMessage && (
            <Text style={[styles.seenIcon, message.seen ? styles.seenBlue : styles.seenGrey]}>
              {message.seen ? "✓✓" : "✓"}
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    marginVertical: 3,
    paddingHorizontal: 14,
  },
  rowRight: {
    justifyContent: "flex-end",
  },
  rowLeft: {
    justifyContent: "flex-start",
  },
  bubble: {
    maxWidth: "80%",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    ...Platform.select({
      ios: {
        shadowColor: COLORS.shadow,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  myBubble: {
    backgroundColor: COLORS.myBubble,
    borderBottomRightRadius: 4,
  },
  otherBubble: {
    backgroundColor: COLORS.otherBubble,
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  text: {
    fontSize: 15.5,
    lineHeight: 21,
  },
  myText: {
    color: COLORS.myBubbleText,
  },
  otherText: {
    color: COLORS.otherBubbleText,
  },
  imageContent: {
    width: 220,
    height: 160,
    borderRadius: 12,
    marginBottom: 6,
    resizeMode: "cover",
  },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginTop: 4,
  },
  timeLabel: {
    fontSize: 10.5,
    fontWeight: "500",
  },
  myTimeLabel: {
    color: "#E0F2FE",
  },
  otherTimeLabel: {
    color: COLORS.textMuted,
  },
  seenIcon: {
    fontSize: 12,
    marginLeft: 4,
    fontWeight: "700",
  },
  seenBlue: {
    color: "#93C5FD",
  },
  seenGrey: {
    color: "#BAE6FD",
  },
});

export default MessageBubble;
