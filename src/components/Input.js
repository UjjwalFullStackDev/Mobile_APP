import { TextInput, View, Text } from "react-native";

export default function Input({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
  secureTextEntry = false,
  maxLength,
  error,
  style,
}) {
  return (
    <View style={{ marginBottom: 16 }}>
      {label && (
        <Text style={{ marginBottom: 6, fontSize: 14, color: "#333" }}>
          {label}
        </Text>
      )}

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        maxLength={maxLength}
        style={{
          borderWidth: 1,
          borderColor: error ? "red" : "#ccc",
          borderRadius: 6,
          padding: 12,
          fontSize: 16,
          ...style,
        }}
      />

      {error && (
        <Text style={{ color: "red", marginTop: 4, fontSize: 12 }}>
          {error}
        </Text>
      )}
    </View>
  );
}
