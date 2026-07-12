import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  RefreshControl,
} from "react-native";
import { COLORS } from "../constants/colors.js";
import { globalStyles } from "../styles/globalStyles.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useSocketContext } from "../context/SocketContext.jsx";
import {
  getContactsService,
  getMessagesService,
  sendMessageService,
  markMessageAsSeenService,
} from "../services/message.service.js";
import { formatTime } from "../utils/formatTime.js";
import { ChatHeader } from "../components/ChatHeader.jsx";
import { MessageBubble } from "../components/MessageBubble.jsx";
import { MessageInput } from "../components/MessageInput.jsx";
import { TypingIndicator } from "../components/TypingIndicator.jsx";
import { EmptyState } from "../components/EmptyState.jsx";
import { Loader } from "../components/Loader.jsx";
import { UserAvatar } from "../components/UserAvatar.jsx";

export const ChatScreen = ({ navigation }) => {
  const { user } = useAuth();
  const { isConnected, onlineUsers, lastMessage, typingData, seenEvent, emitEvent, getUserId } = useSocketContext();

  const [contacts, setContacts] = useState([]);
  const [unseenMap, setUnseenMap] = useState({});
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [typingUsers, setTypingUsers] = useState({});

  const flatListRef = useRef(null);

  const myId = String(user?._id || user?.id || "");

  const loadContacts = useCallback(async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoadingContacts(true);
      const data = await getContactsService();
      if (data && data.success) {
        setContacts(data.users || []);
        setUnseenMap(data.unseenMessage || {});
      }
    } catch (err) {
      console.log("Notice: Error loading contacts:", err.message);
      if (!isRefresh) {
        Alert.alert("Connection Notice", err.message || "Failed to fetch conversations.");
      }
    } finally {
      setLoadingContacts(false);
      if (isRefresh) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const loadConversation = useCallback(async (contact) => {
    if (!contact || !contact._id) return;
    try {
      setLoadingMessages(true);
      const data = await getMessagesService(contact._id);
      if (data && data.success) {
        setMessages(data.messages || []);
      }
    } catch (err) {
      console.log("Error loading messages:", err.message);
      Alert.alert("Error", "Could not load messages.");
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  const handleContactSelect = async (contact) => {
    setSelectedContact(contact);
    await loadConversation(contact);
    setUnseenMap((prev) => {
      const updated = { ...prev };
      delete updated[contact._id];
      return updated;
    });
    if (myId && contact._id) {
      emitEvent("markSeen", { senderId: contact._id, receiverId: myId });
    }
  };

  // React to new messages from socket context
  useEffect(() => {
    if (!lastMessage || !lastMessage._id) return;

    const senderIdObj = lastMessage.senderId;
    const senderIdStr = String(typeof senderIdObj === "object" ? senderIdObj?._id : senderIdObj);
    const receiverIdStr = String(lastMessage.receiverId || "");

    console.log("[ChatScreen] Processing lastMessage:", lastMessage._id, "sender:", senderIdStr, "receiver:", receiverIdStr, "selectedContact:", selectedContact?._id);

    // Update contacts list lastMessage dynamically and re-sort
    setContacts((prevContacts) => {
      const updated = prevContacts.map((c) => {
        if (String(c._id) === senderIdStr || String(c._id) === receiverIdStr) {
          return { ...c, lastMessage };
        }
        return c;
      });
      return updated.sort((a, b) => {
        const timeA = a.lastMessage?.createdAt ? new Date(a.lastMessage.createdAt).getTime() : 0;
        const timeB = b.lastMessage?.createdAt ? new Date(b.lastMessage.createdAt).getTime() : 0;
        return timeB - timeA || a.name.localeCompare(b.name);
      });
    });

    if (
      selectedContact &&
      (senderIdStr === String(selectedContact._id) || receiverIdStr === String(selectedContact._id))
    ) {
      setMessages((prev) => {
        const exists = prev.some((m) => String(m._id) === String(lastMessage._id));
        if (exists) return prev;
        console.log("[ChatScreen] Adding message to chat");
        return [...prev, lastMessage];
      });

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);

      if (senderIdStr === String(selectedContact._id)) {
        markMessageAsSeenService(lastMessage._id).catch(() => {});
        if (myId && selectedContact._id) {
          emitEvent("markSeen", { senderId: selectedContact._id, receiverId: myId, messageId: lastMessage._id });
        }
      }
    } else if (senderIdStr && senderIdStr !== myId) {
      setUnseenMap((prev) => ({
        ...prev,
        [senderIdStr]: (prev[senderIdStr] || 0) + 1,
      }));
    }
  }, [lastMessage]);

  // React to seen status updates from socket context
  useEffect(() => {
    if (!seenEvent) return;
    console.log("[ChatScreen] Processing seenEvent:", seenEvent);

    setMessages((prev) =>
      prev.map((m) => {
        const receiverIdObj = m.receiverId;
        const receiverIdStr = String(typeof receiverIdObj === "object" ? receiverIdObj?._id : receiverIdObj);
        const seenReceiverId = String(seenEvent.receiverId || "");

        if (seenEvent.messageId && String(m._id) === String(seenEvent.messageId)) {
          return { ...m, seen: true };
        }
        if (seenEvent.all && (receiverIdStr === seenReceiverId || !seenReceiverId)) {
          return { ...m, seen: true };
        }
        return m;
      })
    );
  }, [seenEvent]);

  // React to typing events from socket context
  useEffect(() => {
    if (!typingData || !typingData.senderId) return;

    const senderId = String(typingData.senderId);
    if (senderId === myId) return;

    if (typingData.type === "typing") {
      setTypingUsers((prev) => ({ ...prev, [senderId]: true }));
      setTimeout(() => {
        setTypingUsers((prev) => {
          const updated = { ...prev };
          delete updated[senderId];
          return updated;
        });
      }, 4000);
    } else {
      setTypingUsers((prev) => {
        const updated = { ...prev };
        delete updated[senderId];
        return updated;
      });
    }
  }, [typingData, myId]);

  const handleSendMessage = async ({ text, imageUri }) => {
    if (!selectedContact || (!text && !imageUri)) return;

    try {
      const data = await sendMessageService(selectedContact._id, { text, imageUri });

      if (data && data.success && data.message && data.message._id) {
        setMessages((prev) => {
          const exists = prev.some((m) => String(m._id) === String(data.message._id));
          if (exists) return prev;
          return [...prev, data.message];
        });

        setContacts((prevContacts) => {
          const updated = prevContacts.map((c) => {
            if (String(c._id) === String(selectedContact._id)) {
              return { ...c, lastMessage: data.message };
            }
            return c;
          });
          return updated.sort((a, b) => {
            const timeA = a.lastMessage?.createdAt ? new Date(a.lastMessage.createdAt).getTime() : 0;
            const timeB = b.lastMessage?.createdAt ? new Date(b.lastMessage.createdAt).getTime() : 0;
            return timeB - timeA || a.name.localeCompare(b.name);
          });
        });

        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      }
    } catch (err) {
      console.log("Send message error:", err.message);
      Alert.alert("Send Failed", err.message || "Failed to send message.");
    }
  };

  const emitTyping = useCallback((receiverId) => {
    if (myId && receiverId) {
      emitEvent("typing", { senderId: myId, receiverId: String(receiverId) });
    }
  }, [myId, emitEvent]);

  const emitStopTyping = useCallback((receiverId) => {
    if (myId && receiverId) {
      emitEvent("stop_typing", { senderId: myId, receiverId: String(receiverId) });
    }
  }, [myId, emitEvent]);

  if (!selectedContact) {
    return (
      <View style={globalStyles.container}>
        <ChatHeader
          appName="Chat App"
          currentUsername={user?.name}
          onlineCount={onlineUsers.length}
          isConnected={isConnected}
          onProfilePress={() => navigation.navigate("Profile")}
        />

        {loadingContacts ? (
          <Loader message="Loading conversations..." />
        ) : (
          <FlatList
            data={contacts}
            keyExtractor={(item) => item._id}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => {
                  setRefreshing(true);
                  loadContacts(true);
                }}
                colors={[COLORS.primary]}
              />
            }
            contentContainerStyle={contacts.length === 0 ? { flex: 1 } : styles.listPadding}
            ListEmptyComponent={
              <EmptyState
                message="No contacts found."
                subtext="Share your app with friends to start real-time messaging!"
              />
            }
            renderItem={({ item }) => {
              const isOnline = onlineUsers.includes(item._id);
              const unseenCount = unseenMap[item._id] || 0;

              let lastMsgText = item.bio || (isOnline ? "Online now" : "Offline");
              let timeStr = "";

              if (item.lastMessage && (item.lastMessage.text || item.lastMessage.image)) {
                const senderIdObj = item.lastMessage.senderId;
                const senderIdStr = String(typeof senderIdObj === "object" ? senderIdObj?._id : senderIdObj);
                const isMe = senderIdStr === myId;
                const prefix = isMe ? "You: " : "";
                if (item.lastMessage.text) {
                  lastMsgText = prefix + item.lastMessage.text;
                } else if (item.lastMessage.image) {
                  lastMsgText = prefix + "📷 Photo";
                }
                if (item.lastMessage.createdAt) {
                  timeStr = formatTime(item.lastMessage.createdAt);
                }
              }

              return (
                <TouchableOpacity
                  style={styles.contactItem}
                  onPress={() => handleContactSelect(item)}
                  activeOpacity={0.7}
                >
                  <UserAvatar uri={item.profilePic} name={item.name} size={50} isOnline={isOnline} />
                  <View style={styles.contactDetails}>
                    <View style={styles.contactHeaderRow}>
                      <Text style={styles.contactName} numberOfLines={1}>{item.name}</Text>
                      <View style={styles.contactHeaderRight}>
                        {timeStr ? <Text style={styles.contactTime}>{timeStr}</Text> : null}
                        {unseenCount > 0 && (
                          <View style={styles.unseenBadge}>
                            <Text style={styles.unseenText}>{unseenCount}</Text>
                          </View>
                        )}
                      </View>
                    </View>
                    <Text
                      style={[styles.contactBio, unseenCount > 0 ? styles.contactBioUnread : null]}
                      numberOfLines={1}
                    >
                      {lastMsgText}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }}
          />
        )}
      </View>
    );
  }

  const activeContactOnline = onlineUsers.includes(selectedContact._id);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={globalStyles.container}
      keyboardVerticalOffset={Platform.OS === "ios" ? 44 : 0}
    >
      <ChatHeader
        activeContact={{ ...selectedContact, isOnline: activeContactOnline }}
        onBack={() => setSelectedContact(null)}
      />

      <View style={styles.chatArea}>
        {loadingMessages ? (
          <Loader message={`Loading chat with ${selectedContact.name}...`} />
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item._id || Math.random().toString()}
            contentContainerStyle={messages.length === 0 ? { flex: 1 } : styles.messagesList}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            ListEmptyComponent={
              <EmptyState
                message="No messages yet."
                subtext={`Say hello to ${selectedContact.name} to start the conversation!`}
              />
            }
            renderItem={({ item }) => {
              const senderIdObj = item.senderId;
              const senderIdStr = typeof senderIdObj === "object" ? senderIdObj?._id : senderIdObj;
              const isMyMsg = String(senderIdStr) === myId;
              return <MessageBubble message={item} isMyMessage={isMyMsg} />;
            }}
          />
        )}

        <TypingIndicator
          username={typingUsers[selectedContact._id] ? selectedContact.name : null}
        />
      </View>

      <MessageInput
        onSend={handleSendMessage}
        onTyping={() => emitTyping(selectedContact._id)}
        onStopTyping={() => emitStopTyping(selectedContact._id)}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  listPadding: { paddingVertical: 8 },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.card,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  contactDetails: { flex: 1, marginLeft: 14 },
  contactHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  contactName: { fontSize: 16.5, fontWeight: "700", color: COLORS.text, flex: 1 },
  contactBio: { fontSize: 13.5, color: COLORS.textSecondary, fontWeight: "500" },
  contactBioUnread: { color: COLORS.text, fontWeight: "700" },
  contactHeaderRight: { flexDirection: "row", alignItems: "center" },
  contactTime: { fontSize: 11.5, color: COLORS.textMuted, marginRight: 6, fontWeight: "500" },
  unseenBadge: {
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    minWidth: 22,
    height: 22,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  unseenText: { color: COLORS.textLight, fontSize: 12, fontWeight: "700" },
  chatArea: { flex: 1, backgroundColor: COLORS.background },
  messagesList: { paddingVertical: 14, paddingHorizontal: 4 },
});

export default ChatScreen;
