import React, { useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  useColorScheme,
  Alert,
  FlatList,
  Animated,
} from 'react-native';

import {
  Header,
  ActionButtons,
  ErrorDisplay,
  ListeningIndicator,
  TranscriptionHistory,
  useColors,
  useAnimations,
  usePulseAnimation,
  useListeningAnimation,
  handleSpeechRecognition,
  shareTranscriptionHistory,
  safeVibrate,
  TranscriptionEntry,
} from './components';
import { SafeAreaView } from 'react-native-safe-area-context';

function App() {
  const colors = useColors();
  const {
    pulseAnim,
    fadeAnim,
    slideAnim,
    listeningFadeAnim,
    listeningSlideAnim,
  } = useAnimations();
  console.log('colors', colors);

  const [isListening, setIsListening] = useState(false);
  const [transcriptionHistory, setTranscriptionHistory] = useState<
    TranscriptionEntry[]
  >([]);
  const [error, setError] = useState('');
  const [sessionCount, setSessionCount] = useState(0);
  const [_isCancelled, setIsCancelled] = useState(false);

  const flatListRef = useRef<FlatList<any>>(null);

  usePulseAnimation(pulseAnim, isListening);
  useListeningAnimation(listeningFadeAnim, listeningSlideAnim, isListening);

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

  const handleStart = async () => {
    await handleSpeechRecognition(
      isListening,
      setIsListening,
      setIsCancelled,
      setError,
      setTranscriptionHistory,
      setSessionCount,
      sessionCount,
      animateNewEntry,
    );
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
    await shareTranscriptionHistory(transcriptionHistory);
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <StatusBar
        barStyle={
          useColorScheme() === 'dark' ? 'light-content' : 'dark-content'
        }
      />

      <Header colors={colors} transcriptionHistory={transcriptionHistory} />

      <View style={styles.content}>
        <ActionButtons
          colors={colors}
          isListening={isListening}
          pulseAnim={pulseAnim}
          transcriptionHistory={transcriptionHistory}
          onStart={handleStart}
          onShare={shareHistory}
          onClear={clearHistory}
        />

        <ErrorDisplay error={error} colors={colors} />

        <ListeningIndicator
          isListening={isListening}
          colors={colors}
          listeningFadeAnim={listeningFadeAnim}
          listeningSlideAnim={listeningSlideAnim}
        />

        <TranscriptionHistory
          colors={colors}
          transcriptionHistory={transcriptionHistory}
          fadeAnim={fadeAnim}
          slideAnim={slideAnim}
          flatListRef={flatListRef}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 20 },
});

export default App;
