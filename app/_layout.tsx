import { DarkTheme, DefaultTheme, ThemeProvider } from "@react-navigation/native";
import { Stack } from 'expo-router';
import React from 'react';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { TaskProvider } from "../src/context/TaskContext";

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <TaskProvider>
        <Stack>
          {/* Tab group */}
          <Stack.Screen
            name="(tabs)"
            options={{ headerShown: false }}
          />
          {/* You can keep/remove this later */}
          <Stack.Screen
            name="modal"
            options={{ presentation: 'modal', title: 'Modal' }}
          />
        </Stack>
      </TaskProvider>
    </ThemeProvider>
  );
}