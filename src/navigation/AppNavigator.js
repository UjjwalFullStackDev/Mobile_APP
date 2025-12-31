import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Import all screens
import LoginScreen from "../screens/LoginScreen";
import FaceRegistrationScreen from "../screens/FaceRegistrationScreen";
import FaceVerificationScreen from "../screens/FaceVerificationScreen";
import LocationSetupScreen from "../screens/LocationSetupScreen";
import HomeScreen from "../screens/HomeScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          gestureEnabled: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen
          name="FaceRegistration"
          component={FaceRegistrationScreen}
        />
        <Stack.Screen
          name="FaceVerification"
          component={FaceVerificationScreen}
        />
        <Stack.Screen name="LocationSetup" component={LocationSetupScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
