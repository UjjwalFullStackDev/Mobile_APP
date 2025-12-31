import axios from "axios";

const API_BASE_URL = "http://192.168.1.45:5000/api";

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// API service methods
export const loginWithPhone = async (phone) => {
  const response = await apiClient.post("/engineer/login", { phone });
  return response.data;
};

export const registerFace = async (userId, imageBase64) => {
  const response = await apiClient.post("/register/face", {
    userId,
    imageBase64,
  });
  return response.data;
};

export const verifyFace = async (userId, imageBase64) => {
  const response = await apiClient.post("/verify/face", {
    userId,
    imageBase64,
  });
  return response.data;
};

export const submitOnboardingInfo = async (data) => {
  const response = await apiClient.post("/engineer/onboarding-info", { data });
  return response.data;
};

export default apiClient;
