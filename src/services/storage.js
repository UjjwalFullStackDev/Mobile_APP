import AsyncStorage from "@react-native-async-storage/async-storage";

export const setUserId = async (userId) => {
  await AsyncStorage.setItem("userId", userId.toString());
};

export const getUserId = async () => {
  return await AsyncStorage.getItem("userId");
};

export const setPhone = async (phone) => {
  await AsyncStorage.setItem("phone", phone);
};

export const getPhone = async () => {
  return await AsyncStorage.getItem("phone");
};

export const setOnboardingComplete = async (isComplete) => {
  await AsyncStorage.setItem("onboardingComplete", isComplete.toString());
};

export const isOnboardingComplete = async () => {
  const value = await AsyncStorage.getItem("onboardingComplete");
  return value === "true";
};

export const clearStorage = async () => {
  await AsyncStorage.clear();
};
