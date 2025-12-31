import { Alert, Linking } from "react-native";
import { Camera } from "react-native-vision-camera";
import * as Location from "expo-location";

/* ===================== CAMERA ===================== */

export const requestCameraPermission = async () => {
  const permission = await Camera.requestCameraPermission();

  if (permission !== "authorized") {
    Alert.alert(
      "Camera Permission Required",
      "Camera access is required for face recognition. Please enable it in settings.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]
    );
    return false;
  }

  return true;
};

export const checkCameraPermission = async () => {
  const status = await Camera.getCameraPermissionStatus();
  return status === "authorized";
};

/* ===================== LOCATION ===================== */

export const requestLocationPermission = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== "granted") {
    Alert.alert(
      "Location Permission Required",
      "Location access is required to continue. Please enable it in settings.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Open Settings", onPress: () => Linking.openSettings() },
      ]
    );
    return false;
  }

  return true;
};

export const checkLocationPermission = async () => {
  const { status } = await Location.getForegroundPermissionsAsync();
  return status === "granted";
};
