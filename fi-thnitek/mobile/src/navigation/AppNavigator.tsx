import React from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createStackNavigator } from '@react-navigation/stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { useAuth } from '../context/AuthContext'
import { ActivityIndicator, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'

// Auth / Landing screens
import LandingScreen from '../screens/LandingScreen'
import LoginScreen from '../screens/LoginScreen'
import RegisterScreen from '../screens/RegisterScreen'
import VerifyOTPScreen from '../screens/VerifyOTPScreen'
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen'
import ResetPasswordScreen from '../screens/ResetPasswordScreen'
import SplashAnimation from '../components/SplashAnimation'

// Main screens
import HomeScreen from '../screens/HomeScreen'
import TripDetailScreen from '../screens/TripDetailScreen'
import PostTripScreen from '../screens/PostTripScreen'
import MyBookingsScreen from '../screens/MyBookingsScreen'
import ChatScreen from '../screens/ChatScreen'
import ProfileScreen from '../screens/ProfileScreen'
import NotificationsScreen from '../screens/NotificationsScreen'
import SettingsScreen from '../screens/SettingsScreen'

const Stack = createStackNavigator()
const Tab = createBottomTabNavigator()

function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{
      headerShown: false,
      tabBarStyle: {
        position: 'absolute',
        left: 20,
        right: 20,
        bottom: 24,
        height: 70,
        borderRadius: 35,
        backgroundColor: '#1E1714',
        borderTopWidth: 0,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.05)',
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 8 },
        elevation: 15,
      },
      tabBarItemStyle: { borderRadius: 30, marginHorizontal: 8, marginVertical: 8, paddingBottom: 4 },
      tabBarActiveBackgroundColor: 'rgba(222, 126, 81, 0.15)',
      tabBarActiveTintColor: '#E05A3A',
      tabBarInactiveTintColor: '#8A7A6E',
      tabBarLabelStyle: { fontSize: 10, fontWeight: '700', marginBottom: 2 },
      tabBarHideOnKeyboard: true,
    }}>
      <Tab.Screen name="Home" component={HomeScreen}
        options={{
          tabBarLabel: 'Search',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'search' : 'search-outline'} size={22} color={color} />,
        }} />
      <Tab.Screen name="PostTrip" component={PostTripScreen}
        options={{
          tabBarLabel: 'Post',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'car' : 'car-outline'} size={24} color={color} />,
        }} />
      <Tab.Screen name="MyBookings" component={MyBookingsScreen}
        options={{
          tabBarLabel: 'Bookings',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'calendar' : 'calendar-outline'} size={22} color={color} />,
        }} />
      <Tab.Screen name="Notifications" component={NotificationsScreen}
        options={{
          tabBarLabel: 'Alerts',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'notifications' : 'notifications-outline'} size={22} color={color} />,
        }} />
      <Tab.Screen name="Profile" component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, focused }) => <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={color} />,
        }} />
    </Tab.Navigator>
  )
}

export default function AppNavigator() {
  const { token, loading } = useAuth()

  if (loading) return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#18191C' }}>
      <ActivityIndicator size="large" color="#DE7E51" />
    </View>
  )

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!token ? (
          // ── Unauthenticated stack ──
          <>
            <Stack.Screen name="Landing" component={LandingScreen} />
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
          </>
        ) : (
          // ── Authenticated stack: default to Splash then Main tabs ──
          <>
            <Stack.Screen name="Splash" component={SplashAnimation} />
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="TripDetail" component={TripDetailScreen} />
            <Stack.Screen name="Chat" component={ChatScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="VerifyOTP" component={VerifyOTPScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  )
}
