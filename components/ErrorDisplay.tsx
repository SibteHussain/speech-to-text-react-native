import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { ColorScheme } from './types';

interface ErrorDisplayProps {
  error: string;
  colors: Pick<ColorScheme, 'danger'>;
}

const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ error, colors }) => {
  if (!error) return null;

  return (
    <View
      style={[styles.errorContainer, { backgroundColor: colors.danger + '20' }]}
    >
      <Text style={[styles.errorText, { color: colors.danger }]}>
        ⚠️ {error}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  errorContainer: {
    marginHorizontal: 4,
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
  },
  errorText: {
    fontSize: 14,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default ErrorDisplay;
