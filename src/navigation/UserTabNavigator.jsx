
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  House,
  Compass,
  Heart,
  Ticket,
  UserRound,
} from 'lucide-react-native';

import HomeScreen from '../screens/customer/HomeScreen';
import FarmhouseListScreen from '../screens/customer/FarmhouseListScreen';
import FarmhouseDetailsScreen from '../screens/customer/FarmhouseDetailsScreen';
import BookingCreateScreen from '../screens/customer/BookingCreateScreen';
import BookingResultScreen from '../screens/customer/BookingResultScreen';
import PaymentScreen from '../screens/customer/PaymentScreen';
import MyBookingsScreen from '../screens/customer/MyBookingsScreen';
import ProfileScreen from '../screens/customer/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const COLORS = {
  active: '#0788D1',
  inactive: '#62686B',
  activeBackground: '#EFF8FC',
  white: '#FFFFFF',
  border: '#E9ECEF',
};

// --------------------------------------
// EXPLORE STACK
// --------------------------------------

function ExploreStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="FarmhouseList"
        component={FarmhouseListScreen}
      />

      <Stack.Screen
        name="FarmhouseDetails"
        component={FarmhouseDetailsScreen}
      />

      <Stack.Screen
        name="BookingCreate"
        component={BookingCreateScreen}
      />

      <Stack.Screen
        name="Payment"
        component={PaymentScreen}
      />

      <Stack.Screen
        name="BookingResult"
        component={BookingResultScreen}
      />
    </Stack.Navigator>
  );
}

// --------------------------------------
// TEMPORARY WISHLIST SCREEN
// --------------------------------------

function WishlistScreen() {
  return (
    <View style={styles.emptyWishlist}>
      <Heart
        size={55}
        color={COLORS.active}
        strokeWidth={1.5}
      />

      <Text style={styles.wishlistTitle}>
        Your Wishlist
      </Text>

      <Text style={styles.wishlistDescription}>
        Save your favourite farmhouse stays here.
      </Text>
    </View>
  );
}

// --------------------------------------
// REUSABLE TAB ICON
// --------------------------------------

function TabIcon({ Icon, focused }) {
  return (
    <View style={styles.iconContainer}>
      <View
        style={[
          styles.iconBackground,
          focused && styles.activeIconBackground,
        ]}
      >
        <Icon
          size={23}
          color={focused ? COLORS.active : COLORS.inactive}
          strokeWidth={2}
          fill="none"
        />
      </View>
    </View>
  );
}

// --------------------------------------
// MAIN BOTTOM NAVIGATION
// --------------------------------------

export default function UserTabNavigator({ user, onLogout }) {
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: COLORS.active,
        tabBarInactiveTintColor: COLORS.inactive,

        tabBarShowLabel: true,

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 2,
          marginBottom: 3,
        },

        tabBarItemStyle: {
          justifyContent: 'center',
          alignItems: 'center',
        },

        tabBarStyle: {
          height: 72 + insets.bottom,
          paddingTop: 5,
          paddingBottom: Math.max(insets.bottom, 5),

          backgroundColor: COLORS.white,

          borderTopWidth: 0,
          elevation: 8,
        },

        tabBarHideOnKeyboard: true,
      }}
    >

      {/* HOME */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Home',

          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={House}
              focused={focused}
            />
          ),
        }}
      />

      {/* EXPLORE */}
      <Tab.Screen
        name="Explore"
        component={ExploreStack}
        options={{
          title: 'Explore',

          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={Compass}
              focused={focused}
            />
          ),
        }}
      />

      {/* WISHLIST */}
      <Tab.Screen
        name="Wishlist"
        component={WishlistScreen}
        options={{
          title: 'Wishlist',

          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={Heart}
              focused={focused}
            />
          ),
        }}
      />

      {/* BOOKINGS */}
      <Tab.Screen
        name="MyBookings"
        component={MyBookingsScreen}
        options={{
          title: 'Bookings',

          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={Ticket}
              focused={focused}
            />
          ),
        }}
      />

      {/* PROFILE */}
      <Tab.Screen
        name="Profile"
        options={{
          title: 'Profile',

          tabBarIcon: ({ focused }) => (
            <TabIcon
              Icon={UserRound}
              focused={focused}
            />
          ),
        }}
      >
        {() => (
          <ProfileScreen
            user={user}
            onLogout={onLogout}
          />
        )}
      </Tab.Screen>

    </Tab.Navigator>
  );
}

// --------------------------------------
// STYLES
// --------------------------------------

const styles = StyleSheet.create({

  iconContainer: {
    width: 44,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconBackground: {
    width: 40,
    height: 36,
    borderRadius: 12,

    alignItems: 'center',
    justifyContent: 'center',
  },

  activeIconBackground: {
    backgroundColor: COLORS.activeBackground,
  },

  emptyWishlist: {
    flex: 1,
    backgroundColor: COLORS.white,

    alignItems: 'center',
    justifyContent: 'center',

    padding: 25,
  },

  wishlistTitle: {
    color: '#242B30',
    fontSize: 20,
    fontWeight: '800',
    marginTop: 15,
  },

  wishlistDescription: {
    color: '#7A8389',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 7,
  },

});
