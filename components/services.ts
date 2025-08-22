import { Platform, Alert, PermissionsAndroid, Share } from 'react-native';
import { startSpeechToText } from 'react-native-voice-to-text';
import { safeVibrate } from './utils';
import { TranscriptionEntry } from './types';

export const requestMicrophonePermission = async (): Promise<boolean> => {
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

export const handleSpeechRecognition = async (
  isListening: boolean,
  setIsListening: (value: boolean) => void,
  setIsCancelled: (value: boolean) => void,
  setError: (value: string) => void,
  setTranscriptionHistory: React.Dispatch<
    React.SetStateAction<TranscriptionEntry[]>
  >,
  setSessionCount: React.Dispatch<React.SetStateAction<number>>,
  sessionCount: number,
  animateNewEntry: () => void,
): Promise<void> => {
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
          newEntry.timestamp.getTime() - recentEntry.timestamp.getTime() < 2000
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
    setError(
      'Failed to start or process speech recognition. Please try again.',
    );
    safeVibrate(200);
  } finally {
    setIsListening(false);
    setIsCancelled(false);
  }
};

export const shareTranscriptionHistory = async (
  transcriptionHistory: TranscriptionEntry[],
) => {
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
