import { useColorScheme } from 'react-native';
import { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

export const useColors = () => {
  const isDarkMode = useColorScheme() === 'dark';

  return {
    background: isDarkMode ? '#0f0f0f' : '#f8f9fa',
    cardBackground: isDarkMode ? '#1a1a1a' : '#ffffff',
    primary: isDarkMode ? '#8b5cf6' : '#7c3aed',
    secondary: isDarkMode ? '#06b6d4' : '#0891b2',
    danger: isDarkMode ? '#ef4444' : '#dc2626',
    text: isDarkMode ? '#ffffff' : '#1f2937',
    textSecondary: isDarkMode ? '#9ca3af' : '#6b7280',
    textMuted: isDarkMode ? '#6b7280' : '#9ca3af',
    accent: isDarkMode ? '#f59e0b' : '#d97706',
  };
};

export const useAnimations = () => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const listeningFadeAnim = useRef(new Animated.Value(0)).current;
  const listeningSlideAnim = useRef(new Animated.Value(0)).current;

  return {
    pulseAnim,
    fadeAnim,
    slideAnim,
    listeningFadeAnim,
    listeningSlideAnim,
  };
};

export const usePulseAnimation = (
  pulseAnim: Animated.Value,
  isListening: boolean,
) => {
  useEffect(() => {
    if (isListening) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0.9,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      Animated.spring(pulseAnim, {
        toValue: 1,
        useNativeDriver: true,
      }).start();
    }
  }, [isListening, pulseAnim]);
};

export const useListeningAnimation = (
  listeningFadeAnim: Animated.Value,
  listeningSlideAnim: Animated.Value,
  isListening: boolean,
) => {
  useEffect(() => {
    if (isListening) {
      // Animate listening indicator in
      listeningFadeAnim.setValue(0);
      listeningSlideAnim.setValue(30);
      Animated.parallel([
        Animated.timing(listeningFadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(listeningSlideAnim, {
          toValue: 0,
          tension: 100,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      // Animate listening indicator out
      Animated.parallel([
        Animated.timing(listeningFadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(listeningSlideAnim, {
          toValue: -30,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isListening, listeningFadeAnim, listeningSlideAnim]);
};
