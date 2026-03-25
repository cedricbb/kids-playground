import React, { useRef } from 'react';
import {
  View,
  Pressable,
  Text,
  Animated,
  StyleSheet,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Map, List, PlusCircle, Heart, User, LucideIcon } from 'lucide-react-native';
import { KIDS_THEME } from '../../constants/theme';

const TAB_BAR_HEIGHT = 64;
const FAB_SIZE = 48;
const ICON_SIZE = 24;
const FAB_ICON_SIZE = 28;
const INDICATOR_SIZE = 4;
const ACTIVE_COLOR = KIDS_THEME.colors.primary;
const INACTIVE_COLOR = '#94A3B8';

type TabConfig = {
  name: string;
  label: string;
  icon: LucideIcon;
  isFAB: boolean;
};

const TAB_CONFIG: TabConfig[] = [
  { name: 'index', label: 'Explorer', icon: Map, isFAB: false },
  { name: 'directory', label: 'Liste', icon: List, isFAB: false },
  { name: 'add-playground', label: 'Ajouter', icon: PlusCircle, isFAB: true },
  { name: 'favorites', label: 'Favoris', icon: Heart, isFAB: false },
  { name: 'profile', label: 'Profil', icon: User, isFAB: false },
];

type TabItemProps = {
  config: TabConfig;
  isActive: boolean;
  onPress: () => void;
  fabScale: Animated.Value;
};

function TabItem({ config, isActive, onPress, fabScale }: TabItemProps) {
  const IconComponent = config.icon;

  if (config.isFAB) {
    return (
      <View style={styles.fabContainer}>
        <Pressable
          onPress={onPress}
          onPressIn={() => {
            Animated.spring(fabScale, { toValue: 0.95, useNativeDriver: true }).start();
          }}
          onPressOut={() => {
            Animated.spring(fabScale, { toValue: 1, useNativeDriver: true }).start();
          }}
          accessibilityLabel="Ajouter une aire de jeux"
          accessibilityRole="button"
          style={styles.fabPressable}
        >
          <Animated.View style={[styles.fabAnimated, { transform: [{ scale: fabScale }] }]}>
            <LinearGradient
              colors={[KIDS_THEME.colors.primary, KIDS_THEME.colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.fabGradient}
            >
              <IconComponent
                size={FAB_ICON_SIZE}
                color="#FFFFFF"
                strokeWidth={2}
                accessibilityElementsHidden
              />
            </LinearGradient>
          </Animated.View>
        </Pressable>
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      style={styles.tabItem}
      accessibilityRole="tab"
      accessibilityState={{ selected: isActive }}
    >
      <IconComponent
        size={ICON_SIZE}
        color={isActive ? ACTIVE_COLOR : INACTIVE_COLOR}
        strokeWidth={isActive ? 2.5 : 2}
        accessibilityElementsHidden
      />
      <Text style={[styles.tabLabel, { color: isActive ? ACTIVE_COLOR : INACTIVE_COLOR }]}>
        {config.label}
      </Text>
      {isActive && <View style={styles.indicator} />}
    </Pressable>
  );
}

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const fabScale = useRef(new Animated.Value(1)).current;

  const activeRoute = state.routes[state.index]?.name;
  if (activeRoute === 'playground/[id]') {
    return null;
  }

  const isIOS = process.env.EXPO_OS === 'ios';

  const containerStyle = [
    styles.container,
    { paddingBottom: insets.bottom, height: TAB_BAR_HEIGHT + insets.bottom },
  ];

  const tabsContent = TAB_CONFIG.map((config, index) => {
    const route = state.routes.find(r => r.name === config.name);
    const isActive = route ? state.routes[state.index]?.name === config.name : false;

    const onPress = () => {
      if (!route) return;
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });
      if (!isActive && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    return (
      <TabItem
        key={config.name}
        config={config}
        isActive={isActive}
        onPress={onPress}
        fabScale={fabScale}
      />
    );
  });

  if (isIOS) {
    return (
      <BlurView intensity={20} tint="light" style={containerStyle}>
        <View style={styles.borderTop} />
        <View style={styles.tabsRow}>{tabsContent}</View>
      </BlurView>
    );
  }

  return (
    <View style={[containerStyle, styles.androidBackground]}>
      <View style={styles.borderTop} />
      <View style={styles.tabsRow}>{tabsContent}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: KIDS_THEME.colors.tabBarBg,
  },
  androidBackground: {
    backgroundColor: KIDS_THEME.colors.surface,
  },
  borderTop: {
    height: 1,
    backgroundColor: KIDS_THEME.colors.tabBarBorder,
  },
  tabsRow: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
  },
  tabItem: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 44,
  },
  tabLabel: {
    fontSize: KIDS_THEME.typography.sm,
    marginTop: 2,
  },
  indicator: {
    width: INDICATOR_SIZE,
    height: INDICATOR_SIZE,
    borderRadius: INDICATOR_SIZE / 2,
    backgroundColor: ACTIVE_COLOR,
    marginTop: 4,
  },
  fabContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: TAB_BAR_HEIGHT,
  },
  fabPressable: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -16,
  },
  fabAnimated: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: KIDS_THEME.borderRadius.full,
    shadowColor: 'rgba(45,212,168,0.5)',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 8,
  },
  fabGradient: {
    width: FAB_SIZE,
    height: FAB_SIZE,
    borderRadius: KIDS_THEME.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
