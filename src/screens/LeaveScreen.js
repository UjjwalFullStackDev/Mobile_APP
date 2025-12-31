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
import { router } from "expo-router";
import { applyLeave } from "../services/attendanceService";
import { getUserId } from "../services/storage";

export default function LeaveScreen() {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    reason: "",
    customReason: "",
    leaveDays: "1",
  });

  const leaveReasons = [
    "Medical Emergency",
    "Personal Work",
    "Family Function",
    "Sick Leave",
    "Casual Leave",
    "Other",
  ];

  const handleSubmit = async () => {
    if (!formData.reason) {
      Alert.alert("Error", "Please select a reason");
      return;
    }

    if (formData.reason === "Other" && !formData.customReason) {
      Alert.alert("Error", "Please enter custom reason");
      return;
    }

    setLoading(true);
    try {
      const userId = await getUserId();

      await applyLeave(
        userId,
        formData.reason,
        formData.customReason,
        formData.leaveDays
      );

      Alert.alert("Success", "Leave application submitted", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to apply leave");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        <View style={styles.card}>
          <Text style={styles.title}>Apply for Leave</Text>

          <Text style={styles.label}>Number of Days</Text>
          <TextInput
            style={styles.input}
            placeholder="1"
            value={formData.leaveDays}
            onChangeText={(text) =>
              setFormData({ ...formData, leaveDays: text })
            }
            keyboardType="numeric"
          />

          <Text style={styles.label}>Reason</Text>
          {leaveReasons.map((reason) => (
            <TouchableOpacity
              key={reason}
              style={[
                styles.reasonOption,
                formData.reason === reason && styles.selectedReason,
              ]}
              onPress={() => setFormData({ ...formData, reason })}
            >
              <Text
                style={[
                  styles.reasonText,
                  formData.reason === reason && styles.selectedReasonText,
                ]}
              >
                {reason}
              </Text>
            </TouchableOpacity>
          ))}

          {formData.reason === "Other" && (
            <>
              <Text style={styles.label}>Custom Reason</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter your reason"
                value={formData.customReason}
                onChangeText={(text) =>
                  setFormData({ ...formData, customReason: text })
                }
                multiline
                numberOfLines={4}
              />
            </>
          )}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>Submit Leave</Text>
            )}
          </TouchableOpacity>
        </View>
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
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    color: "#1e293b",
  },
  textArea: {
    height: 100,
    textAlignVertical: "top",
  },
  reasonOption: {
    padding: 16,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    marginBottom: 8,
  },
  selectedReason: {
    backgroundColor: "#3b82f6",
    borderColor: "#3b82f6",
  },
  reasonText: {
    fontSize: 14,
    color: "#1e293b",
  },
  selectedReasonText: {
    color: "#fff",
    fontWeight: "600",
  },
  submitButton: {
    backgroundColor: "#3b82f6",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 24,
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
