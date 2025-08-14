import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NavigationContainer } from '@react-navigation/native';


import SplashScreen from '../screens/SplashScreen';
import DetailViewScreen from '../screens/DetailViewScreen';

// Tab Navigation
import TabNavigation from './TabNavigation';
import UserProfileScreen from '../screens/UserProfileScreen';
import ProfileUpdateScreen from '../screens/ProfileUpdateScreen';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ProfileSetupScreen from '../screens/ProfileSetupScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false, }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} /> 
        <Stack.Screen name="Register" component={RegisterScreen} /> 
        <Stack.Screen name="SetUp" component={ProfileSetupScreen} /> 
        <Stack.Screen name="Tabs" component={TabNavigation} /> 
        <Stack.Screen name="Detail" component={DetailViewScreen} />
        <Stack.Screen name="Author" component={UserProfileScreen} />
        <Stack.Screen name="UpdateProfile" component={ProfileUpdateScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
