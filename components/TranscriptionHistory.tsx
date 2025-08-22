/*eslint-disable react-native/no-inline-styles*/
import React from 'react';
import { View, Text, StyleSheet, FlatList, Animated } from 'react-native';

import { TranscriptionEntry, ColorScheme } from './types';
import { formatTime } from './utils';

interface TranscriptionHistoryProps {
  colors: Pick<
    ColorScheme,
    | 'cardBackground'
    | 'text'
    | 'textMuted'
    | 'accent'
    | 'background'
    | 'primary'
  >;
  transcriptionHistory: TranscriptionEntry[];
  fadeAnim: Animated.Value;
  slideAnim: Animated.Value;
  flatListRef: React.RefObject<FlatList<any> | null>;
}

const TranscriptionHistory: React.FC<TranscriptionHistoryProps> = ({
  colors,
  transcriptionHistory,
  fadeAnim,
  slideAnim,
  flatListRef,
}) => {
  const renderHistoryItem = ({
    item,
    index,
  }: {
    item: TranscriptionEntry;
    index: number;
  }) => (
    <Animated.View
      style={[
        styles.historyItem,
        {
          backgroundColor:
            index === 0 ? colors.primary + '10' : colors.background,
          opacity: index === 0 ? fadeAnim : 1,
          transform: index === 0 ? [{ translateY: slideAnim }] : [],
        },
      ]}
    >
      <View style={styles.historyItemHeader}>
        <View style={styles.sessionBadge}>
          <Text style={[styles.sessionNumber, { color: colors.accent }]}>
            #{item.sessionNumber}
          </Text>
        </View>
        <Text style={[styles.timestamp, { color: colors.textMuted }]}>
          {formatTime(item.timestamp)}
        </Text>
      </View>

      <Text
        style={[styles.historyText, { color: colors.text }]}
        selectable={true}
      >
        {item.text}
      </Text>
    </Animated.View>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Text style={[styles.emptyStateText, { color: colors.textMuted }]}>
        No transcriptions yet
      </Text>
      <Text style={[styles.emptyStateSubtext, { color: colors.textMuted }]}>
        Tap the microphone button to start recording
      </Text>
    </View>
  );

  const keyExtractor = (item: TranscriptionEntry, index: number) =>
    `${item.id}-${index}`;

  return (
    <View
      style={[
        styles.historyContainer,
        { backgroundColor: colors.cardBackground },
      ]}
    >
      <Text style={[styles.historyTitle, { color: colors.text }]}>
        📝 Transcription History
      </Text>

      <FlatList
        ref={flatListRef}
        data={transcriptionHistory}
        renderItem={renderHistoryItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={renderEmptyState}
        style={styles.historyFlatList}
        contentContainerStyle={styles.historyContent}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={10}
        maxToRenderPerBatch={5}
        windowSize={10}
        removeClippedSubviews={true}
        bounces={false}
        overScrollMode="never"
        getItemLayout={(data, index) => ({
          length: 100,
          offset: 100 * index,
          index,
        })}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  historyContainer: {
    flex: 1,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    maxHeight: 500,
    minHeight: 300,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    padding: 20,
    paddingBottom: 12,
    textAlign: 'center',
  },
  historyFlatList: {
    flex: 1,
  },
  historyContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    flexGrow: 1,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  historyItem: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#8b5cf6',
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sessionBadge: {
    backgroundColor: '#f59e0b20',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  sessionNumber: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  timestamp: {
    fontSize: 12,
    fontWeight: '500',
  },
  historyText: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 12,
  },
});

export default TranscriptionHistory;
