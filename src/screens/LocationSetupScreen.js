import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import * as Location from "expo-location";
import { encode } from "base-64";

import { submitOnboardingInfo } from "../services/api";
import {
  getUserId,
  getPhone,
  setOnboardingComplete,
} from "../services/storage";
import { requestLocationPermission } from "../utils/permissions";

export default function LocationSetupScreen() {
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const getCurrentLocation = async () => {
    setLoading(true);
    try {
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      const { latitude, longitude } = position.coords;
      setLocation({ latitude, longitude });
    } catch (error) {
      Alert.alert("Location Error", "Unable to get location");
    } finally {
      setLoading(false);
    }
  };

  const completeOnboarding = async () => {
    if (!location) {
      Alert.alert("Location Required", "Please enable location access");
      return;
    }

    setLoading(true);
    try {
      const userId = await getUserId();
      const phone = await getPhone();

      const onboardingData = {
        userId,
        phone,
        location,
        timestamp: new Date().toISOString(),
      };

      // ✅ Correct base64 encoding for React Native
      const base64Data = encode(JSON.stringify(onboardingData));

      const response = await submitOnboardingInfo(base64Data);

      if (response?.success) {
        await setOnboardingComplete(true);
        router.replace("/home");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to complete onboarding");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Enable Location</Text>
        <Text style={styles.subtitle}>
          We need your location to track your work activities
        </Text>

        {location ? (
          <View style={styles.locationCard}>
            <Text style={styles.locationLabel}>Current Location</Text>
            <Text style={styles.locationText}>
              Latitude: {location.latitude.toFixed(6)}
            </Text>
            <Text style={styles.locationText}>
              Longitude: {location.longitude.toFixed(6)}
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.getLocationButton}
            onPress={getCurrentLocation}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#3b82f6" />
            ) : (
              <Text style={styles.getLocationButtonText}>Get My Location</Text>
            )}
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.continueButton,
            (!location || loading) && styles.buttonDisabled,
          ]}
          onPress={completeOnboarding}
          disabled={!location || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.continueButtonText}>Complete Setup</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 20,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 12,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  locationCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 12,
  },
  locationText: {
    fontSize: 16,
    color: "#1e293b",
    marginBottom: 4,
  },
  getLocationButton: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "#3b82f6",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 24,
  },
  getLocationButtonText: {
    color: "#3b82f6",
    fontSize: 16,
    fontWeight: "600",
  },
  continueButton: {
    backgroundColor: "#3b82f6",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  continueButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
