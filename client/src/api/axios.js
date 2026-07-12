import axios from "axios";
import { getBaseUrl } from "../constants/config.js";
import { getToken, clearStorage } from "../storage/storage.js";

// Create single Axios instance
const axiosInstance = axios.create({
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor: Attach dynamic Base URL & JWT Token automatically
axiosInstance.interceptors.request.use(
  async (reqConfig) => {
    // Dynamically evaluate base URL right before sending request
    reqConfig.baseURL = getBaseUrl();

    const token = await getToken();
    if (token) {
      // Our backend checks `req.headers.token` in authMiddleware
      reqConfig.headers.token = token;
      reqConfig.headers.Authorization = `Bearer ${token}`;
    }
    return reqConfig;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Handle unauthorized responses
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    // If unauthorized (401 / 403), clean up stored session
    if (error.response && (error.response.status === 401 || error.response.status === 403)) {
      await clearStorage();
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
