export interface TranscriptionEntry {
  id: number;
  text: string;
  timestamp: Date;
  sessionNumber: number;
}

export interface ColorScheme {
  background: string;
  cardBackground: string;
  primary: string;
  secondary: string;
  danger: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  accent: string;
}
