import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import { Camera, useCameraDevices } from "react-native-vision-camera";
import { verifyFace } from "../services/api";
import { getUserId } from "../services/storage";
import { requestCameraPermission } from "../utils/permissions";
import { convertImageToBase64 } from "../utils/imageHelpers";

export default function FaceVerificationScreen() {
  const [hasPermission, setHasPermission] = useState(false);
  const [loading, setLoading] = useState(false);
  const camera = useRef(null);
  const devices = useCameraDevices();
  const device = devices.front;

  useEffect(() => {
    checkPermissions();
  }, []);

  const checkPermissions = async () => {
    const granted = await requestCameraPermission();
    setHasPermission(granted);
  };

  const captureAndVerify = async () => {
    if (!camera.current) return;

    setLoading(true);
    try {
      const photo = await camera.current.takePhoto({
        qualityPrioritization: "quality",
        enableAutoStabilization: true,
      });

      const imageBase64 = await convertImageToBase64(photo.path);
      const userId = await getUserId();

      const response = await verifyFace(userId, imageBase64);

      if (response.success && response.verified) {
        router.replace("/location");
      } else {
        Alert.alert(
          "Verification Failed",
          "Face not recognized. Please try again."
        );
      }
    } catch (error) {
      Alert.alert(
        "Verification Failed",
        error.response?.data?.message || "Please try again"
      );
    } finally {
      setLoading(false);
    }
  };

  if (!hasPermission) {
    return (
      <View style={styles.container}>
        <Text style={styles.permissionText}>Camera permission required</Text>
        <TouchableOpacity style={styles.button} onPress={checkPermissions}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={camera}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        photo={true}
      />

      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.title}>Verify Your Face</Text>
          <Text style={styles.subtitle}>Look at the camera</Text>
        </View>

        <View style={styles.faceFrame} />

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.captureButton, loading && styles.buttonDisabled]}
            onPress={captureAndVerify}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.captureButtonText}>Verify</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "center",
    alignItems: "center",
  },
  overlay: {
    flex: 1,
    justifyContent: "space-between",
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#e2e8f0",
    marginBottom: 20,
  },
  faceFrame: {
    alignSelf: "center",
    width: 250,
    height: 300,
    borderWidth: 3,
    borderColor: "#10b981",
    borderRadius: 150,
  },
  footer: {
    paddingBottom: 40,
    alignItems: "center",
  },
  captureButton: {
    backgroundColor: "#10b981",
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 50,
    minWidth: 150,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  captureButtonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
  permissionText: {
    fontSize: 18,
    color: "#fff",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
