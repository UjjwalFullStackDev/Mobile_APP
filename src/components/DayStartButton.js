import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import * as Location from "expo-location";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { markDayStart, markDayEnd } from "../services/attendanceService";
import { getUserId } from "../services/storage";

export default function DayStartButton({ onDayStartComplete }) {
  const [isDayStarted, setIsDayStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  useEffect(() => {
    checkDayStatus();
  }, []);

  const checkDayStatus = async () => {
    try {
      const status = await AsyncStorage.getItem("dayStarted");
      setIsDayStarted(status === "true");
    } catch (error) {
      console.error("Error checking day status:", error);
    } finally {
      setCheckingStatus(false);
    }
  };

  const handleDayAction = async () => {
    setLoading(true);

    try {
      // 1️⃣ Ask permission
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required");
        return;
      }

      // 2️⃣ Get location (CORRECT WAY)
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = position.coords;
      const userId = await getUserId();

      if (!isDayStarted) {
        // 🔵 DAY START
        await markDayStart(
          userId,
          latitude.toString(),
          longitude.toString(),
          "Current Location"
        );

        await AsyncStorage.setItem("dayStarted", "true");
        setIsDayStarted(true);
        Alert.alert("Success", "Day started successfully!");
        onDayStartComplete?.();
      } else {
        // 🔴 DAY END
        Alert.alert("End Day", "Are you sure you want to end your day?", [
          { text: "Cancel", style: "cancel" },
          {
            text: "Yes",
            onPress: async () => {
              await markDayEnd(
                userId,
                latitude.toString(),
                longitude.toString(),
                "Current Location"
              );

              await AsyncStorage.setItem("dayStarted", "false");
              setIsDayStarted(false);
              Alert.alert("Success", "Day ended successfully!");
            },
          },
        ]);
      }
    } catch (error) {
      console.error("Attendance error:", error);
      Alert.alert("Error", "Failed to update attendance");
    } finally {
      setLoading(false);
    }
  };

  if (checkingStatus) {
    return (
      <View style={styles.container}>
        <ActivityIndicator color="#3b82f6" />
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={[
        styles.button,
        isDayStarted ? styles.dayEndButton : styles.dayStartButton,
        loading && styles.buttonDisabled,
      ]}
      onPress={handleDayAction}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <>
          <Text style={styles.buttonIcon}>{isDayStarted ? "🌙" : "☀️"}</Text>
          <Text style={styles.buttonText}>
            {isDayStarted ? "Day End" : "Day Start"}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: "center",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    minWidth: 200,
  },
  dayStartButton: {
    backgroundColor: "#10b981",
  },
  dayEndButton: {
    backgroundColor: "#ef4444",
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "600",
  },
});
