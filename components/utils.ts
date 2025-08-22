import { Platform, Vibration } from 'react-native';

// Safe vibration function
export const safeVibrate = (pattern: number | number[]) => {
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

// Format time utility
export const formatTime = (date: Date) => {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Get word count utility
export const getWordCount = (transcriptionHistory: Array<{ text: string }>) => {
  return transcriptionHistory.reduce(
    (count, item) => count + item.text.split(' ').length,
    0,
  );
};
