import axiosInstance from "../api/axios.js";

// Get list of contacts/users for sidebar
export const getContactsService = async () => {
  try {
    const response = await axiosInstance.get("/api/message/users");
    return response.data;
  } catch (error) {
    const errMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errMsg);
  }
};

// Get messages between current user and selected contact
export const getMessagesService = async (contactId) => {
  try {
    const response = await axiosInstance.get(`/api/message/${contactId}`);
    return response.data;
  } catch (error) {
    const errMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errMsg);
  }
};

// Send message (support text and optional image upload)
export const sendMessageService = async (receiverId, { text, imageUri }) => {
  try {
    const formData = new FormData();
    if (text) formData.append("text", text);

    if (imageUri) {
      const filename = imageUri.split("/").pop() || `chat_${Date.now()}.jpg`;
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : "image/jpeg";

      formData.append("image", {
        uri: imageUri,
        name: filename,
        type,
      });
    }

    const response = await axiosInstance.post(`/api/message/${receiverId}`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    const errMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errMsg);
  }
};

// Mark message as seen
export const markMessageAsSeenService = async (messageId) => {
  try {
    const response = await axiosInstance.get(`/api/message/mark/${messageId}`);
    return response.data;
  } catch (error) {
    const errMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errMsg);
  }
};
