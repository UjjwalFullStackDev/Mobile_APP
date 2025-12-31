import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
import {
  findRealJob,
  proceedToJob,
  checkInJob,
  holdJob,
  resumeJob,
  backFromJob,
  closeJob,
} from "../services/attendanceService";
import { getUserId } from "../services/storage";

export default function JobDetailScreen() {
  const { jobId } = useLocalSearchParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    loadJobDetails();
  }, []);

  const loadJobDetails = async () => {
    try {
      const response = await findRealJob(jobId);
      setJob(response.job);
    } catch (error) {
      Alert.alert("Error", "Failed to load job details");
    } finally {
      setLoading(false);
    }
  };

  const getLocation = () => {
    return new Promise((resolve, reject) => {
      Location.getCurrentPositionAsync(
        (position) => {
          resolve({
            lat: position.coords.latitude.toString(),
            lon: position.coords.longitude.toString(),
          });
        },
        (error) => reject(error),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    });
  };

  const handleProceed = async () => {
    setActionLoading(true);
    try {
      const location = await getLocation();
      const userId = await getUserId();

      await proceedToJob(
        userId,
        jobId,
        job.jobType || "SERVICE",
        location.lat,
        location.lon,
        "En route to client"
      );

      Alert.alert("Success", "Proceeding to job location");
      loadJobDetails();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to proceed");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      const location = await getLocation();
      const userId = await getUserId();

      await checkInJob(
        userId,
        jobId,
        job.jobType || "SERVICE",
        location.lat,
        location.lon,
        "Client location",
        "0" // Will be calculated on backend
      );

      Alert.alert("Success", "Checked in successfully");
      loadJobDetails();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to check in");
    } finally {
      setActionLoading(false);
    }
  };

  const handleHold = async () => {
    Alert.prompt(
      "Hold Job",
      "Enter hold duration in minutes",
      async (duration) => {
        if (!duration) return;

        setActionLoading(true);
        try {
          const location = await getLocation();
          const userId = await getUserId();

          await holdJob(
            userId,
            jobId,
            job.jobType || "SERVICE",
            location.lat,
            location.lon,
            "Current location",
            duration
          );

          Alert.alert("Success", "Job put on hold");
          loadJobDetails();
        } catch (error) {
          Alert.alert("Error", error.message || "Failed to hold job");
        } finally {
          setActionLoading(false);
        }
      }
    );
  };

  const handleResume = async () => {
    setActionLoading(true);
    try {
      const location = await getLocation();
      const userId = await getUserId();

      await resumeJob(
        userId,
        jobId,
        job.jobType || "SERVICE",
        location.lat,
        location.lon,
        "Current location"
      );

      Alert.alert("Success", "Job resumed successfully");
      loadJobDetails();
    } catch (error) {
      Alert.alert("Error", error.message || "Failed to resume job");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBack = async () => {
    Alert.prompt(
      "Back from Job",
      "Enter reason for returning",
      async (reason) => {
        if (!reason) return;

        setActionLoading(true);
        try {
          const location = await getLocation();
          const userId = await getUserId();

          await backFromJob(
            userId,
            jobId,
            job.jobType || "SERVICE",
            location.lat,
            location.lon,
            "Office location",
            "0", // Will be calculated
            reason,
            ""
          );

          Alert.alert("Success", "Returned from job");
          router.back();
        } catch (error) {
          Alert.alert("Error", error.message || "Failed to return");
        } finally {
          setActionLoading(false);
        }
      }
    );
  };

  const handleClose = async () => {
    router.push(`/close-job/${jobId}`);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  if (!job) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Job not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.content}>
        {/* Job Info Card */}
        <View style={styles.card}>
          <View style={styles.jobHeader}>
            <Text style={styles.jobId}>Job #{job.id}</Text>
            <View style={[styles.statusBadge, getStatusStyle(job.status)]}>
              <Text style={styles.statusText}>{job.status}</Text>
            </View>
          </View>

          <Text style={styles.jobTitle}>{job.title || "Service Call"}</Text>
          <Text style={styles.jobType}>{job.jobType || "SERVICE"}</Text>

          <View style={styles.divider} />

          {job.clientName && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Client:</Text>
              <Text style={styles.infoValue}>{job.clientName}</Text>
            </View>
          )}

          {job.clientPhone && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Phone:</Text>
              <Text style={styles.infoValue}>{job.clientPhone}</Text>
            </View>
          )}

          {job.location && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Location:</Text>
              <Text style={styles.infoValue}>{job.location}</Text>
            </View>
          )}

          {job.scheduledDate && (
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Scheduled:</Text>
              <Text style={styles.infoValue}>{job.scheduledDate}</Text>
            </View>
          )}

          {job.description && (
            <>
              <View style={styles.divider} />
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.description}>{job.description}</Text>
            </>
          )}
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsCard}>
          <Text style={styles.sectionTitle}>Actions</Text>

          {job.status === "PENDING" && (
            <TouchableOpacity
              style={[styles.actionButton, styles.proceedButton]}
              onPress={handleProceed}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.actionButtonIcon}>🚀</Text>
                  <Text style={styles.actionButtonText}>Proceed to Job</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {job.status === "PROCEEDING" && (
            <TouchableOpacity
              style={[styles.actionButton, styles.checkInButton]}
              onPress={handleCheckIn}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.actionButtonIcon}>✓</Text>
                  <Text style={styles.actionButtonText}>Check In</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {job.status === "IN_PROGRESS" && (
            <>
              <TouchableOpacity
                style={[styles.actionButton, styles.holdButton]}
                onPress={handleHold}
                disabled={actionLoading}
              >
                <Text style={styles.actionButtonIcon}>⏸️</Text>
                <Text style={styles.actionButtonText}>Hold Job</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.closeButton]}
                onPress={handleClose}
                disabled={actionLoading}
              >
                <Text style={styles.actionButtonIcon}>✅</Text>
                <Text style={styles.actionButtonText}>Close Job</Text>
              </TouchableOpacity>
            </>
          )}

          {job.status === "HOLD" && (
            <TouchableOpacity
              style={[styles.actionButton, styles.resumeButton]}
              onPress={handleResume}
              disabled={actionLoading}
            >
              {actionLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <Text style={styles.actionButtonIcon}>▶️</Text>
                  <Text style={styles.actionButtonText}>Resume Job</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {(job.status === "IN_PROGRESS" || job.status === "PROCEEDING") && (
            <TouchableOpacity
              style={[styles.actionButton, styles.backButton]}
              onPress={handleBack}
              disabled={actionLoading}
            >
              <Text style={styles.actionButtonIcon}>↩️</Text>
              <Text style={styles.actionButtonText}>Back to Office</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const getStatusStyle = (status) => {
  switch (status) {
    case "PENDING":
      return { backgroundColor: "#fef3c7" };
    case "PROCEEDING":
      return { backgroundColor: "#bfdbfe" };
    case "IN_PROGRESS":
      return { backgroundColor: "#dbeafe" };
    case "COMPLETED":
      return { backgroundColor: "#dcfce7" };
    case "HOLD":
      return { backgroundColor: "#fee2e2" };
    default:
      return { backgroundColor: "#f1f5f9" };
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
    color: "#94a3b8",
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
  jobHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  jobId: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#1e293b",
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  jobType: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 16,
  },
  divider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    color: "#1e293b",
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: "#64748b",
    lineHeight: 20,
  },
  actionsCard: {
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
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  proceedButton: {
    backgroundColor: "#3b82f6",
  },
  checkInButton: {
    backgroundColor: "#10b981",
  },
  holdButton: {
    backgroundColor: "#f59e0b",
  },
  resumeButton: {
    backgroundColor: "#8b5cf6",
  },
  closeButton: {
    backgroundColor: "#10b981",
  },
  backButton: {
    backgroundColor: "#ef4444",
  },
  actionButtonIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  actionButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
