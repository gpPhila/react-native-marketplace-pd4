import React, { useEffect, useRef } from 'react';
import { View, ActivityIndicator, Pressable, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthProvider, useAuth } from './context/AuthProvider';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import ScannerScreen from './screens/ScannerScreen';
import IssuedProductsScreen from './screens/IssuedProductsScreen';

import { logout } from './services/authService';

const Stack = createNativeStackNavigator();



function HeaderActions({ showLogout = false }) {
    const { isDark, colors, toggleTheme } = useTheme();

    const rotation = useRef(new Animated.Value(isDark ? 1 : 0)).current;

    useEffect(() => {
        Animated.timing(rotation, {
            toValue: isDark ? 1 : 0,
            duration: 350,
            useNativeDriver: true,
        }).start();
    }, [isDark]);

    const rotate = rotation.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '180deg'],
    });

    return (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
            <Pressable onPress={toggleTheme}>
                <Animated.View style={{ transform: [{ rotate }] }}>
                    <Ionicons
                        name={isDark ? 'moon' : 'sunny'}
                        size={23}
                        color={colors.text}
                    />
                </Animated.View>
            </Pressable>

            {showLogout && (
                <Pressable onPress={logout}>
                    <Ionicons
                        name="log-out-outline"
                        size={24}
                        color={colors.text}
                    />
                </Pressable>
            )}
        </View>
    );
}

function AppNavigation() {
    const { user, loading } = useAuth();
    const { isDark, colors } = useTheme();

    if (loading) {
        return (
            <View style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: colors.background
            }}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    const navigationTheme = {
        ...(isDark ? DarkTheme : DefaultTheme),
        colors: {
            ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
            background: colors.background,
            card: colors.card,
            text: colors.text,
            border: colors.border,
            primary: colors.primary,
        },
    };

    return (
        <NavigationContainer theme={navigationTheme}>
            <Stack.Navigator
                screenOptions={{
                    headerStyle: { backgroundColor: colors.card },
                    headerTintColor: colors.text,
                    headerTitleStyle: { color: colors.text },
                    contentStyle: { backgroundColor: colors.background },
                    headerRight: () => <HeaderActions />,
                }}
            >
                {!user ? (
                    <>
                        <Stack.Screen
                            name="Login"
                            component={LoginScreen}
                            options={{ title: 'Employee Login' }}
                        />

                        <Stack.Screen
                            name="Register"
                            component={RegisterScreen}
                            options={{ title: 'Employee Registration' }}
                        />
                    </>
                ) : (
                    <>
                        <Stack.Screen
                            name="HomePage"
                            component={HomeScreen}
                            options={{
                                title: 'Warehouse',
                                headerRight: () => <HeaderActions showLogout />
                            }}
                        />

                        <Stack.Screen
                            name="Scanner"
                            component={ScannerScreen}
                            options={{ title: 'Scan Product' }}
                        />

                        <Stack.Screen
                            name="IssuedProducts"
                            component={IssuedProductsScreen}
                            options={{ title: 'Issued Products' }}
                        />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <ThemeProvider>
                <AppNavigation />
            </ThemeProvider>
        </AuthProvider>
    );
}
