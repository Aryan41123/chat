import axiosInstance from "../api/axios.js";

// Signup with optional profile picture upload
export const signupService = async ({ name, email, password, profilePic, bio }) => {
  try {
    const response = await axiosInstance.post("/api/auth/signup", {
      name,
      email,
      password,
      profilePic: profilePic || "",
      bio: bio || "",
    });
    return response.data;
  } catch (error) {
    const errMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errMsg);
  }
};

// Login user
export const loginService = async ({ email, password }) => {
  try {
    const response = await axiosInstance.post("/api/auth/login", {
      email,
      password,
    });
    return response.data;
  } catch (error) {
    const errMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errMsg);
  }
};

// Check Auth Session
export const checkAuthService = async () => {
  try {
    const response = await axiosInstance.get("/api/auth/checkAuth");
    return response.data;
  } catch (error) {
    const errMsg = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errMsg);
  }
};
