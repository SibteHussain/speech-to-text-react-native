import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

import { ColorScheme } from './types';

interface ListeningIndicatorProps {
  isListening: boolean;
  colors: Pick<ColorScheme, 'primary'>;
  listeningFadeAnim: Animated.Value;
  listeningSlideAnim: Animated.Value;
}

const ListeningIndicator: React.FC<ListeningIndicatorProps> = ({
  isListening,
  colors,
  listeningFadeAnim,
  listeningSlideAnim,
}) => {
  if (!isListening) return null;

  return (
    <Animated.View
      style={[
        styles.listeningIndicator,
        {
          backgroundColor: colors.primary + '20',
          opacity: listeningFadeAnim,
          transform: [{ translateY: listeningSlideAnim }],
        },
      ]}
    >
      <View style={styles.listeningContent}>
        <View style={styles.waveContainer}>
          <View style={[styles.wave, { backgroundColor: colors.primary }]} />
          <View style={[styles.wave, { backgroundColor: colors.primary }]} />
          <View style={[styles.wave, { backgroundColor: colors.primary }]} />
        </View>
        <Text style={[styles.listeningText, { color: colors.primary }]}>
          Speak now... I'm listening! 👂
        </Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  listeningIndicator: {
    marginHorizontal: 4,
    marginBottom: 20,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
  },
  listeningContent: {
    alignItems: 'center',
  },
  waveContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 12,
  },
  wave: {
    width: 6,
    height: 20,
    borderRadius: 3,
  },
  listeningText: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default ListeningIndicator;
