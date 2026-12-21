import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

const Stack=createNativeStackNavigator();
export default function AuthNavigator({onLoginSuccess}){
 return <Stack.Navigator screenOptions={{headerShown:false}}>
  <Stack.Screen name="Login">{({navigation})=><LoginScreen onLoginSuccess={onLoginSuccess} onRegisterPress={()=>navigation.navigate('Register')}/>}</Stack.Screen>
  <Stack.Screen name="Register">{({navigation})=><RegisterScreen onRegisterSuccess={onLoginSuccess} onLoginPress={()=>navigation.navigate('Login')}/>}</Stack.Screen>
 </Stack.Navigator>;
}
