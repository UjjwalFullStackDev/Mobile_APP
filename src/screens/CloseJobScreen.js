import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
import { closeJob } from "../services/attendanceService";
import { getUserId } from "../services/storage";

export default function CloseJobScreen() {
  const { jobId } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    actionReason: "",
    newImei: "",
    vehicleNumber: "",
    startLocation: "",
    endLocation: "",
    totalKm: "",
  });

  const [stockItems, setStockItems] = useState([
    { itemName: "", quantity: "", imei: "" },
  ]);

  const addStockItem = () => {
    setStockItems([...stockItems, { itemName: "", quantity: "", imei: "" }]);
  };

  const updateStockItem = (index, field, value) => {
    const updated = [...stockItems];
    updated[index][field] = value;
    setStockItems(updated);
  };

  const removeStockItem = (index) => {
    setStockItems(stockItems.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!formData.actionReason) {
      Alert.alert("Error", "Please enter action reason");
      return;
    }

    setLoading(true);
    try {
      const location = await new Promise((resolve, reject) => {
        Location.getCurrentPositionAsync(
          (position) =>
            resolve({
              lat: position.coords.latitude.toString(),
              lon: position.coords.longitude.toString(),
            }),
          reject,
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
      });

      const userId = await getUserId();
      const now = new Date().toISOString();

      const jobData = {
        userId,
        jobId,
        jobType: "SERVICE",
        lat: location.lat,
        lon: location.lon,
        location: formData.endLocation || "Client Location",
        start_location: formData.startLocation || "Office",
        start_time: now,
        end_location: formData.endLocation || "Client Site",
        end_time: now,
        total_km: formData.totalKm || "0",
        action_reason: formData.actionReason,
        new_imei: formData.newImei,
        vehicle_number: formData.vehicleNumber,
        stocks_used: stockItems.filter((item) => item.itemName),
      };

      await closeJob(jobData);

      Alert.alert("Success", "Job closed successfully", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to close job");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>Close Job #{jobId}</Text>

          {/* Action Reason */}
          <Text style={styles.label}>Action Reason *</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., Device Installed"
            value={formData.actionReason}
            onChangeText={(text) =>
              setFormData({ ...formData, actionReason: text })
            }
          />

          {/* New IMEI */}
          <Text style={styles.label}>New IMEI</Text>
          <TextInput
            style={styles.input}
            placeholder="123456789012345"
            value={formData.newImei}
            onChangeText={(text) => setFormData({ ...formData, newImei: text })}
            keyboardType="numeric"
            maxLength={15}
          />

          {/* Vehicle Number */}
          <Text style={styles.label}>Vehicle Number</Text>
          <TextInput
            style={styles.input}
            placeholder="DL01AB1234"
            value={formData.vehicleNumber}
            onChangeText={(text) =>
              setFormData({ ...formData, vehicleNumber: text })
            }
            autoCapitalize="characters"
          />

          {/* Start Location */}
          <Text style={styles.label}>Start Location</Text>
          <TextInput
            style={styles.input}
            placeholder="Office"
            value={formData.startLocation}
            onChangeText={(text) =>
              setFormData({ ...formData, startLocation: text })
            }
          />

          {/* End Location */}
          <Text style={styles.label}>End Location</Text>
          <TextInput
            style={styles.input}
            placeholder="Client Site"
            value={formData.endLocation}
            onChangeText={(text) =>
              setFormData({ ...formData, endLocation: text })
            }
          />

          {/* Total KM */}
          <Text style={styles.label}>Total KM</Text>
          <TextInput
            style={styles.input}
            placeholder="25.5"
            value={formData.totalKm}
            onChangeText={(text) => setFormData({ ...formData, totalKm: text })}
            keyboardType="decimal-pad"
          />
        </View>

        {/* Stocks Used */}
        <View style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Stocks Used</Text>
            <TouchableOpacity onPress={addStockItem} style={styles.addButton}>
              <Text style={styles.addButtonText}>+ Add Item</Text>
            </TouchableOpacity>
          </View>

          {stockItems.map((item, index) => (
            <View key={index} style={styles.stockItem}>
              <Text style={styles.stockLabel}>Item {index + 1}</Text>

              <TextInput
                style={styles.input}
                placeholder="Item Name (e.g., GPS Device)"
                value={item.itemName}
                onChangeText={(text) =>
                  updateStockItem(index, "itemName", text)
                }
              />

              <TextInput
                style={styles.input}
                placeholder="Quantity"
                value={item.quantity}
                onChangeText={(text) =>
                  updateStockItem(index, "quantity", text)
                }
                keyboardType="numeric"
              />

              <TextInput
                style={styles.input}
                placeholder="IMEI (if applicable)"
                value={item.imei}
                onChangeText={(text) => updateStockItem(index, "imei", text)}
                keyboardType="numeric"
              />

              {stockItems.length > 1 && (
                <TouchableOpacity
                  onPress={() => removeStockItem(index)}
                  style={styles.removeButton}
                >
                  <Text style={styles.removeButtonText}>Remove Item</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, loading && styles.buttonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>Close Job</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#475569",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: "#1e293b",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  addButton: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  stockItem: {
    backgroundColor: "#f8fafc",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  stockLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 12,
  },
  removeButton: {
    backgroundColor: "#fee2e2",
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    alignItems: "center",
  },
  removeButtonText: {
    color: "#dc2626",
    fontSize: 14,
    fontWeight: "600",
  },
  submitButton: {
    backgroundColor: "#10b981",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 40,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
