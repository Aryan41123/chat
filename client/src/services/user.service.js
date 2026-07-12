import axiosInstance from "../api/axios.js";

// Get current logged-in user details
export const getCurrentUserService = async () => {
  try {
    const response = await axiosInstance.get("/api/auth/checkAuth");
    return response.data;
  } catch (error) {
    const errMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errMsg);
  }
};

// Update Profile with multipart/form-data for image or text fields
export const updateUserProfileService = async ({ name, bio, imageUri }) => {
  try {
    const formData = new FormData();
    if (name) formData.append("name", name);
    if (bio !== undefined && bio !== null) formData.append("bio", bio);

    if (imageUri && !imageUri.startsWith("http")) {
      const filename = imageUri.split("/").pop() || `avatar_${Date.now()}.jpg`;
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : "image/jpeg";

      formData.append("profilePic", {
        uri: imageUri,
        name: filename,
        type,
      });
    }

    const response = await axiosInstance.put("/api/auth/updateProfile", formData, {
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
