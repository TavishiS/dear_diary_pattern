import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { StatusBar } from "expo-status-bar";
import { Text, View, ActivityIndicator } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider, useAuth } from "./src/auth/AuthContext";
import LoginScreen from "./src/screens/LoginScreen";
import SignupScreen from "./src/screens/SignupScreen";
import TodayScreen from "./src/screens/TodayScreen";
import ComposeScreen from "./src/screens/ComposeScreen";
import HabitsScreen from "./src/screens/HabitsScreen";
import StatsScreen from "./src/screens/StatsScreen";

const Stack = createNativeStackNavigator();
const TodayStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TodayStackNavigator() {
  return (
    <TodayStack.Navigator>
      <TodayStack.Screen
        name="TodayList"
        component={TodayScreen}
        options={{ headerShown: false }}
      />
      <TodayStack.Screen
        name="Compose"
        component={ComposeScreen}
        options={{ title: "New entry", presentation: "modal" }}
      />
    </TodayStack.Navigator>
  );
}

function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: "#a8632c",
        headerStyle: { backgroundColor: "#fff" },
      }}
    >
      <Tab.Screen
        name="Today"
        component={TodayStackNavigator}
        options={{ headerShown: false, tabBarIcon: () => <Text>📔</Text> }}
      />
      <Tab.Screen
        name="Habits"
        component={HabitsScreen}
        options={{ tabBarIcon: () => <Text>✅</Text> }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsScreen}
        options={{ tabBarIcon: () => <Text>📊</Text> }}
      />
    </Tab.Navigator>
  );
}

function Root() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        <AppTabs />
      ) : (
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Signup" component={SignupScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AuthProvider>
          <StatusBar style="auto" />
          <Root />
        </AuthProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
