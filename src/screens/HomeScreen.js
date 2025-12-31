import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getUserId, getPhone, clearStorage } from "../services/storage";
import DayStartButton from "../components/DayStartButton";

export default function HomeScreen() {
  const [userData, setUserData] = useState({ userId: "", phone: "" });
  const [isDayStarted, setIsDayStarted] = useState(false);
  const [activeTab, setActiveTab] = useState("dayStart");

  useEffect(() => {
    loadUserData();
    checkDayStatus();
  }, []);

  const loadUserData = async () => {
    const userId = await getUserId();
    const phone = await getPhone();
    setUserData({ userId, phone });
  };

  const checkDayStatus = async () => {
    const status = await AsyncStorage.getItem("dayStarted");
    setIsDayStarted(status === "true");
  };

  const handleDayStartComplete = () => {
    setIsDayStarted(true);
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await clearStorage();
          router.replace("/login");
        },
      },
    ]);
  };

  const tabs = [
    { id: "jobs", label: "Jobs", icon: "💼", enabled: isDayStarted },
    { id: "leaves", label: "Leaves", icon: "🏖️", enabled: true },
    { id: "ta", label: "TA", icon: "🚗", enabled: isDayStarted },
    { id: "holdJobs", label: "Hold Jobs", icon: "⏸️", enabled: isDayStarted },
    { id: "holidays", label: "Holidays", icon: "📅", enabled: true },
  ];

  const handleTabPress = (tabId) => {
    if (tabId === "jobs" && !isDayStarted) {
      Alert.alert(
        "Day Not Started",
        "Please start your day first to access jobs"
      );
      return;
    }

    if (tabId === "ta" && !isDayStarted) {
      Alert.alert(
        "Day Not Started",
        "Please start your day first to access TA"
      );
      return;
    }

    if (tabId === "holdJobs" && !isDayStarted) {
      Alert.alert(
        "Day Not Started",
        "Please start your day first to access hold jobs"
      );
      return;
    }

    setActiveTab(tabId);

    // Navigate to specific screens
    if (tabId === "jobs") {
      router.push("/jobs");
    } else if (tabId === "leaves") {
      router.push("/leaves");
    } else if (tabId === "ta") {
      router.push("/ta");
    } else if (tabId === "holdJobs") {
      router.push("/hold-jobs");
    } else if (tabId === "holidays") {
      router.push("/holidays");
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Engineer Dashboard</Text>
          <Text style={styles.headerSubtitle}>Welcome back!</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutIcon}>
          <Text style={styles.logoutIconText}>🚪</Text>
        </TouchableOpacity>
      </View>

      {/* Tab Navigation */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabContainer}
      >
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[
              styles.tab,
              activeTab === tab.id && styles.activeTab,
              !tab.enabled && styles.disabledTab,
            ]}
            onPress={() => handleTabPress(tab.id)}
            disabled={!tab.enabled}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.id && styles.activeTabLabel,
                !tab.enabled && styles.disabledTabLabel,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Content Area */}
      <ScrollView style={styles.content}>
        {activeTab === "dayStart" && (
          <View style={styles.contentCard}>
            <Text style={styles.contentTitle}>Start Your Day</Text>
            <Text style={styles.contentDescription}>
              Click the button below to mark your day start and enable all
              features
            </Text>
            <DayStartButton onDayStartComplete={handleDayStartComplete} />

            {isDayStarted && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>
                  ✅ Day started! You can now access Jobs, TA, and other
                  features.
                </Text>
              </View>
            )}
          </View>
        )}

        {/* User Info Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Your Profile</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>User ID:</Text>
            <Text style={styles.infoValue}>{userData.userId}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Phone:</Text>
            <Text style={styles.infoValue}>{userData.phone}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Status:</Text>
            <Text
              style={[styles.infoValue, isDayStarted && styles.activeStatus]}
            >
              {isDayStarted ? "🟢 Active" : "🔴 Inactive"}
            </Text>
          </View>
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
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
    paddingTop: 60,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1e293b",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#64748b",
    marginTop: 4,
  },
  logoutIcon: {
    padding: 8,
  },
  logoutIconText: {
    fontSize: 24,
  },
  tabContainer: {
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 12,
    height: 60,
  },
  tab: {
    width: 80,
    height: 90,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 6,
    borderRadius: 18,
    backgroundColor: "#f1f5f9",
  },
  activeTab: {
    backgroundColor: "#3b82f6",
    transform: [{ scale: 1.05 }],
  },
  disabledTab: {
    opacity: 0.4,
  },
  tabIcon: {
    fontSize: 20,
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 12,
    color: "#64748b",
    fontWeight: "500",
  },
  activeTabLabel: {
    color: "#fff",
    fontWeight: "600",
  },
  disabledTabLabel: {
    color: "#94a3b8",
  },
  content: {
    flex: 1,
    padding: 16,
  },
  contentCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    marginBottom: 16,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  contentTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1e293b",
    marginBottom: 8,
  },
  contentDescription: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 20,
  },
  infoBox: {
    backgroundColor: "#dcfce7",
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
    width: "100%",
  },
  infoText: {
    color: "#166534",
    fontSize: 14,
    textAlign: "center",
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
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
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
  },
  activeStatus: {
    color: "#10b981",
  },
});
