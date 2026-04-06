import { Tabs } from "expo-router";
import React from "react";
import { Platform } from "react-native";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";

export default function TabLayout() {
  // Fix: Use direct string values or .val if extracting from config, 
  // but for safety in this raw usage, we use the strings we defined in config.
  const accentColor = "#F97316"; // Orange Accent
  const backgroundColor = "#141E30"; // Navbar specific navy
  const borderColor = "rgba(255,255,255,0.06)"; // Very subtle divider
  const inactiveColor = "#7E8798"; // Muted Blue-Gray

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: accentColor,
        tabBarInactiveTintColor: inactiveColor,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          backgroundColor: backgroundColor,
          borderTopColor: borderColor,
          borderTopWidth: 1, // Subtle divider line
          height: Platform.OS === 'ios' ? 60 : 56, // Compact height
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          marginTop: 4,
        },
        tabBarItemStyle: {
          // Ensure spacing is handled naturally
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          href: null,
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={24} name={focused ? "house.fill" : "house"} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="crew"
        options={{
          title: "Crew",
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={24} name="person.3" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="log"
        options={{
          title: "Log",
          href: null,
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={24} name="plus" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: "Stats",
          href: null,
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={24} name="chart.bar" color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: "Ranks",
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={24} name={focused ? "trophy.fill" : "trophy"} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, focused }) => (
            <IconSymbol size={24} name={focused ? "person.fill" : "person"} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
