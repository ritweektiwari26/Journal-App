
export enum Mood {
  ECSTATIC = 'Ecstatic',
  HAPPY = 'Happy',
  CALM = 'Calm',
  TIRED = 'Tired',
  SAD = 'Sad',
  STRESSED = 'Stressed',
  ANGRY = 'Angry'
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface JournalEntry {
  id: string;
  userId: string;
  date: string;
  title: string;
  content: string;
  mood: Mood;
  aiReflection?: string;
  sentimentScore?: number; // -1 to 1
  visualMemoryUrl?: string; // AI generated
  photoUrl?: string; // User uploaded
  audioUrl?: string;
  location?: {
    name: string;
    coords?: {
      latitude: number;
      longitude: number;
    };
  };
}

export type View = 'timeline' | 'editor' | 'dashboard';

export interface SentimentAnalysis {
  score: number;
  label: string;
  reflection: string;
}
