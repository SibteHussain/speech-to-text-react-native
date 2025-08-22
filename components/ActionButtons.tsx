import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';

import { ColorScheme } from './types';

interface ActionButtonsProps {
  colors: Pick<ColorScheme, 'primary' | 'secondary' | 'danger'>;
  isListening: boolean;
  pulseAnim: Animated.Value;
  transcriptionHistory: Array<any>;
  onStart: () => void;
  onShare: () => void;
  onClear: () => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  colors,
  isListening,
  pulseAnim,
  transcriptionHistory,
  onStart,
  onShare,
  onClear,
}) => {
  return (
    <View style={styles.actionContainer}>
      <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
        <TouchableOpacity
          style={[
            styles.micButton,
            {
              backgroundColor: isListening ? colors.danger : colors.primary,
              shadowColor: isListening ? colors.danger : colors.primary,
            },
          ]}
          onPress={onStart}
          activeOpacity={0.8}
        >
          <Text style={styles.micButtonText}>
            {isListening ? '⏹️ Stop Recording' : '🎤 Start Recording'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      <View style={styles.secondaryButtons}>
        {transcriptionHistory.length > 0 && (
          <>
            <TouchableOpacity
              style={[
                styles.secondaryButton,
                { backgroundColor: colors.secondary },
              ]}
              onPress={onShare}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>📤 Share</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.secondaryButton,
                { backgroundColor: colors.danger },
              ]}
              onPress={onClear}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryButtonText}>🗑️ Clear</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionContainer: {
    alignItems: 'center',
    marginBottom: 20,
  },
  micButton: {
    paddingHorizontal: 40,
    paddingVertical: 18,
    borderRadius: 50,
    minWidth: 220,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    marginBottom: 16,
  },
  micButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  secondaryButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  secondaryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ActionButtons;
