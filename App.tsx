/*eslint-disable react-native/no-inline-styles*/
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  useColorScheme,
  Alert,
  PermissionsAndroid,
  Platform,
  FlatList,
  Animated,
  Share,
  Vibration,
} from 'react-native';
import { startSpeechToText } from 'react-native-voice-to-text';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [isListening, setIsListening] = useState(false);
  type TranscriptionEntry = {
    id: number;
    text: string;
    timestamp: Date;
    sessionNumber: number;
  };

  const [transcriptionHistory, setTranscriptionHistory] = useState<
    TranscriptionEntry[]
  >([]);
  const [error, setError] = useState('');
  const [sessionCount, setSessionCount] = useState(0);
  const [isCancelled, setIsCancelled] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const listeningFadeAnim = useRef(new Animated.Value(0)).current;
  const listeningSlideAnim = useRef(new Animated.Value(0)).current;
  const flatListRef = useRef<FlatList>(null);

  const colors = {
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

  const animateNewEntry = () => {
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 100,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();

    setTimeout(() => {
      flatListRef.current?.scrollToOffset({ animated: true, offset: 0 });
    }, 100);
  };

  // Safe vibration function
  const safeVibrate = (pattern: number | number[]) => {
    try {
      if (Platform.OS === 'android') {
        Vibration.vibrate(pattern);
      }
    } catch (vibrationError) {
      // Silently fail if vibration permission is not available
      const message =
        vibrationError instanceof Error
          ? vibrationError.message
          : String(vibrationError);
      console.log('Vibration not available:', message);
    }
  };

  const requestMicrophonePermission = async () => {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        {
          title: '🎤 Microphone Permission',
          message:
            'This app needs access to your microphone to convert speech to text.',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        },
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      console.warn(err);
      return false;
    }
  };

  const handleStart = async () => {
    if (Platform.OS === 'ios') {
      Alert.alert(
        'Not Supported',
        'react-native-voice-to-text currently supports Android only.',
      );
      return;
    }

    if (isListening) {
      setIsCancelled(true);
      setIsListening(false);
      safeVibrate(100);
      setError('Recording stopped.');
      return;
    }

    const hasPermission = await requestMicrophonePermission();
    if (!hasPermission) {
      Alert.alert(
        'Permission Required',
        'Microphone permission is required for speech recognition.',
      );
      return;
    }

    try {
      setIsListening(true);
      setIsCancelled(false);
      setError('');
      safeVibrate(50);

      const result = await startSpeechToText();

      if (isCancelled) {
        return;
      }

      const transcribedText =
        typeof result === 'string' ? result : JSON.stringify(result);

      if (transcribedText.trim()) {
        const newEntry = {
          id: Date.now() + Math.random(),
          text: transcribedText.trim(),
          timestamp: new Date(),
          sessionNumber: sessionCount + 1,
        };

        setTranscriptionHistory(prevHistory => {
          const recentEntry = prevHistory[0];
          if (
            recentEntry &&
            recentEntry.text === newEntry.text &&
            newEntry.timestamp.getTime() - recentEntry.timestamp.getTime() <
              2000
          ) {
            return prevHistory;
          }
          return [newEntry, ...prevHistory];
        });
        setSessionCount(prev => prev + 1);
        animateNewEntry();
        safeVibrate([50, 100, 50]);
        setError('');
      } else {
        setError('No speech detected. Please try again.');
        safeVibrate(200);
      }
    } catch (e) {
      console.error(e);

      if (!isCancelled) {
        setError(
          'Failed to start or process speech recognition. Please try again.',
        );
        safeVibrate(200);
      }
    } finally {
      setIsListening(false);
      setIsCancelled(false);
    }
  };

  const clearHistory = () => {
    Alert.alert(
      'Clear History',
      'Are you sure you want to clear all transcriptions?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear',
          style: 'destructive',
          onPress: () => {
            setTranscriptionHistory([]);
            setError('');
            setSessionCount(0);
            safeVibrate(100);
          },
        },
      ],
    );
  };

  const shareHistory = async () => {
    if (transcriptionHistory.length === 0) {
      Alert.alert('No Content', 'There are no transcriptions to share.');
      return;
    }

    const content = [...transcriptionHistory]
      .reverse()
      .map(
        (item, index) =>
          `${index + 1}. ${
            item.text
          }\n   (${item.timestamp.toLocaleTimeString()})`,
      )
      .join('\n\n');

    try {
      await Share.share({
        message: `Speech-to-Text Transcriptions:\n\n${content}`,
        title: 'Speech-to-Text History',
      });
    } catch (shareErr) {
      console.error(shareErr);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getWordCount = () => {
    return transcriptionHistory.reduce(
      (count, item) => count + item.text.split(' ').length,
      0,
    );
  };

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
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />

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
              {getWordCount()}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Words
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.content}>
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
              onPress={handleStart}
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
                  onPress={shareHistory}
                  activeOpacity={0.8}
                >
                  <Text style={styles.secondaryButtonText}>📤 Share</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.secondaryButton,
                    { backgroundColor: colors.danger },
                  ]}
                  onPress={clearHistory}
                  activeOpacity={0.8}
                >
                  <Text style={styles.secondaryButtonText}>🗑️ Clear</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Error display */}
        {error ? (
          <View
            style={[
              styles.errorContainer,
              { backgroundColor: colors.danger + '20' },
            ]}
          >
            <Text style={[styles.errorText, { color: colors.danger }]}>
              ⚠️ {error}
            </Text>
          </View>
        ) : null}

        {/* Listening indicator - now always visible when listening */}
        {isListening && (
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
                <View
                  style={[styles.wave, { backgroundColor: colors.primary }]}
                />
                <View
                  style={[styles.wave, { backgroundColor: colors.primary }]}
                />
                <View
                  style={[styles.wave, { backgroundColor: colors.primary }]}
                />
              </View>
              <Text style={[styles.listeningText, { color: colors.primary }]}>
                Speak now... I'm listening! 👂
              </Text>
            </View>
          </Animated.View>
        )}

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
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
  actionContainer: { alignItems: 'center', marginBottom: 20 },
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
  historyContainer: {
    flex: 1,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    maxHeight: 500, // Limit maximum height
    minHeight: 300, // Ensure minimum height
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
    paddingBottom: 20,
    flexGrow: 1, // Allow content to grow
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
  historyItemFooter: {
    alignItems: 'flex-end',
  },
  wordCount: {
    fontSize: 11,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

export default App;
