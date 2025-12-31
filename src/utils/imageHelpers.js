import { Platform } from "react-native";
import RNFS from "react-native-fs";

export const convertImageToBase64 = async (imagePath) => {
  try {
    // Remove file:// prefix if present
    const path = imagePath.replace("file://", "");

    // Read file as base64
    const base64String = await RNFS.readFile(path, "base64");

    return base64String;
  } catch (error) {
    console.error("Error converting image to base64:", error);
    throw error;
  }
};

export const getImageDimensions = (imagePath) => {
  return new Promise((resolve, reject) => {
    if (Platform.OS === "ios") {
      // iOS implementation
      resolve({ width: 0, height: 0 });
    } else {
      // Android implementation
      resolve({ width: 0, height: 0 });
    }
  });
};
