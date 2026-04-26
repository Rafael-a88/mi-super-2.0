import { Tabs } from 'expo-router';
import React from 'react';
import { Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

// ✅ Archivos locales — fiables y limpios
const IconPrecios       = require('@/assets/images/tabs/precio.png');
const IconSupermercados = require('@/assets/images/tabs/supermercado.png');
const IconProductos     = require('@/assets/images/tabs/productos.png');
const IconComparar      = require('@/assets/images/tabs/comparar.png');
const IconLista         = require('@/assets/images/tabs/lista.png');

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        headerShown: false,
        tabBarButton: HapticTab,
        sceneStyle: {
          paddingTop: insets.top,
        },
      }}
    >
      {/* ── INICIO ── */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color }) => (
            <IconSymbol size={28} name="house.fill" color={color} />
          ),
        }}
      />

      {/* ── PRECIOS ── */}
      <Tabs.Screen
        name="precios"
        options={{
          title: 'Precios',
          tabBarIcon: ({ focused }) => (
            <Image
              source={IconPrecios}
              style={{ width: 28, height: 28, opacity: focused ? 1 : 0.4 }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* ── SUPERMERCADOS ── */}
      <Tabs.Screen
        name="supermercados"
        options={{
          title: 'Supermercados',
          tabBarIcon: ({ focused }) => (
            <Image
              source={IconSupermercados}
              style={{ width: 28, height: 28, opacity: focused ? 1 : 0.4 }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* ── PRODUCTOS ── */}
      <Tabs.Screen
        name="productos"
        options={{
          title: 'Productos',
          tabBarIcon: ({ focused }) => (
            <Image
              source={IconProductos}
              style={{ width: 28, height: 28, opacity: focused ? 1 : 0.4 }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* ── LISTA ── */}
      <Tabs.Screen
        name="lista"
        options={{
          title: 'Lista',
          tabBarIcon: ({ focused }) => (
            <Image
              source={IconLista}
              style={{ width: 28, height: 28, opacity: focused ? 1 : 0.4 }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* ── COMPARAR ── */}
      <Tabs.Screen
        name="comparar"
        options={{
          title: 'Comparar',
          tabBarIcon: ({ focused }) => (
            <Image
              source={IconComparar}
              style={{ width: 28, height: 28, opacity: focused ? 1 : 0.4 }}
              resizeMode="contain"
            />
          ),
        }}
      />

      {/* ── FAVORITOS (oculto) ── */}
      <Tabs.Screen
        name="favoritos"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
