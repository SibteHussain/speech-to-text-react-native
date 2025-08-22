import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import { ColorScheme } from './types';
import { getWordCount } from './utils';

interface HeaderProps {
  colors: ColorScheme;
  transcriptionHistory: Array<{ text: string }>;
}

const Header: React.FC<HeaderProps> = ({ colors, transcriptionHistory }) => {
  return (
    <View style={[styles.header, { backgroundColor: colors.cardBackground }]}>
      <View style={styles.headerContent}>
        <Text style={[styles.title, { color: colors.text }]}>
          🎙️ Voice Transcriber
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Transform your voice into text instantly
        </Text>
      </View>

      {/* Stats bar */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.primary }]}>
            {transcriptionHistory.length}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            Sessions
          </Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <Text style={[styles.statNumber, { color: colors.secondary }]}>
            {getWordCount(transcriptionHistory)}
          </Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>
            Words
          </Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  headerContent: {
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 20,
  },
});

export default Header;
