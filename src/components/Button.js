import { TouchableOpacity, Text, ActivityIndicator } from "react-native";

export default function Button({
  title,
  onPress,
  loading = false,
  disabled = false,
  style,
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={{
        backgroundColor: disabled ? "#999" : "#2563eb",
        paddingVertical: 14,
        borderRadius: 6,
        alignItems: "center",
        justifyContent: "center",
        ...style,
      }}
    >
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}
