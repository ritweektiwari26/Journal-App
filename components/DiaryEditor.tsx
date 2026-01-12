
import React, { useState, useRef, useEffect } from 'react';
import { Mood, JournalEntry, User } from '../types';
import { analyzeEntry, generateVisualMemory, generateSpeech, decodeAudioData, resolveLocationPlaceName } from '../services/geminiService';

interface DiaryEditorProps {
  onSave: (entry: JournalEntry) => void;
  user: User;
}

const moodOptions = [
  { value: Mood.ECSTATIC, icon: '🌟' },
  { value: Mood.HAPPY, icon: '😊' },
  { value: Mood.CALM, icon: '🧘' },
  { value: Mood.TIRED, icon: '🥱' },
  { value: Mood.SAD, icon: '😔' },
  { value: Mood.STRESSED, icon: '🤯' },
  { value: Mood.ANGRY, icon: '😤' },
];

const DiaryEditor: React.FC<DiaryEditorProps> = ({ onSave, user }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedMood, setSelectedMood] = useState<Mood>(Mood.CALM);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [reflection, setReflection] = useState<string | null>(null);
  
  // Photo & Location state
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [locationName, setLocationName] = useState<string>('');
  const [coords, setCoords] = useState<{lat: number, lng: number} | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Audio recording state
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Attempt to get location on mount
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lng: longitude });
          const place = await resolveLocationPlaceName(latitude, longitude);
          setLocationName(place.trim());
        },
        (error) => console.debug("Location access denied or unavailable", error),
        { enableHighAccuracy: true }
      );
    }
  }, []);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);
        stream.getTracks().forEach(track => track.stop());
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Failed to start recording', err);
      alert('Could not access microphone.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    setIsAnalyzing(true);
    try {
      const analysis = await analyzeEntry(content);
      const visualMemory = await generateVisualMemory(content);
      
      // Fix: userId is required in JournalEntry type
      const newEntry: JournalEntry = {
        id: Date.now().toString(),
        userId: user.id,
        date: new Date().toISOString(),
        title: title.trim() || 'Untitled Reflection',
        content,
        mood: selectedMood,
        aiReflection: analysis.reflection,
        sentimentScore: analysis.score,
        visualMemoryUrl: visualMemory || undefined,
        audioUrl: audioUrl || undefined,
        photoUrl: photoUrl || undefined,
        location: locationName ? {
          name: locationName,
          coords: coords ? { latitude: coords.lat, longitude: coords.lng } : undefined
        } : undefined
      };

      setReflection(analysis.reflection);
      onSave(newEntry);
    } catch (error) {
      console.error("Failed to analyze entry:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const triggerSpeech = async (text: string) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }
    const ctx = audioContextRef.current;
    if (ctx.state === 'suspended') await ctx.resume();
    const audioData = await generateSpeech(text);
    if (audioData) {
      const audioBuffer = await decodeAudioData(audioData, ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = audioBuffer;
      source.connect(ctx.destination);
      source.start();
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <header className="mb-8 flex justify-between items-start">
        <div>
          <h2 className="text-4xl font-serif font-bold text-stone-800 mb-2">Reflect on your day</h2>
          <div className="flex items-center text-stone-500 space-x-2 text-sm">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>{locationName || "Detecting location..."}</span>
          </div>
        </div>
      </header>

      <div className="bg-white rounded-3xl p-8 border border-stone-200 shadow-sm space-y-8">
        <div className="group">
          <label className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2 transition-colors group-focus-within:text-stone-600">
            Entry Title
          </label>
          <input
            type="text"
            placeholder="Give your reflection a name..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-3xl font-serif bg-transparent border-b border-stone-100 focus:border-stone-800 focus:ring-0 pb-2 transition-all placeholder-stone-200 text-stone-800"
          />
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex-1">
            <label className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Mood & Media</label>
            <div className="flex flex-wrap gap-2">
              {moodOptions.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setSelectedMood(m.value)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all ${
                    selectedMood === m.value
                      ? 'bg-stone-800 border-stone-800 text-white shadow-md scale-105'
                      : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'
                  }`}
                >
                  <span>{m.icon}</span>
                  <span className="text-sm font-medium">{m.value}</span>
                </button>
              ))}
              
              <button
                onClick={() => fileInputRef.current?.click()}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full border transition-all ${photoUrl ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-stone-200 text-stone-600 hover:border-stone-400'}`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm font-medium">{photoUrl ? 'Photo Added' : 'Add Photo'}</span>
              </button>
              <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
            </div>
          </div>

          <div className="flex flex-col space-y-2">
            <label className="block text-xs font-bold uppercase tracking-widest text-stone-400">Voice Note</label>
            <div className="flex items-center space-x-3">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  className="flex items-center space-x-2 px-4 py-2 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-full text-sm font-semibold transition-colors"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                  </svg>
                  <span>{audioUrl ? 'Re-record' : 'Record'}</span>
                </button>
              ) : (
                <button
                  onClick={stopRecording}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-full text-sm font-semibold animate-pulse shadow-lg"
                >
                  <div className="w-2 h-2 bg-white rounded-full" />
                  <span>Stop Recording</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {photoUrl && (
          <div className="relative group rounded-2xl overflow-hidden border border-stone-200">
            <img src={photoUrl} alt="Uploaded preview" className="w-full h-48 object-cover" />
            <button 
              onClick={() => setPhotoUrl(null)}
              className="absolute top-2 right-2 bg-white/80 hover:bg-white p-1 rounded-full shadow-sm transition-all"
            >
              <svg className="w-5 h-5 text-stone-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        <div>
          <label className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Your Story</label>
          <textarea
            placeholder="What's on your mind? Capture the details of your day..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full min-h-[300px] text-lg leading-relaxed text-stone-700 bg-transparent border-none focus:ring-0 placeholder-stone-300 resize-none"
          />
        </div>

        {reflection && (
          <div className="p-6 bg-stone-50 rounded-2xl border border-stone-100 flex items-start space-x-4 animate-in fade-in slide-in-from-bottom-2">
            <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-stone-800 shadow-sm border border-stone-200 flex-shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <p className="text-stone-800 font-medium mb-1">AI Reflection</p>
              <p className="text-stone-600 text-sm leading-relaxed">{reflection}</p>
              <button 
                onClick={() => triggerSpeech(reflection)}
                className="mt-3 flex items-center space-x-2 text-stone-500 hover:text-stone-800 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                </svg>
                <span>Listen to reflection</span>
              </button>
            </div>
          </div>
        )}

        <div className="pt-4 flex items-center justify-between border-t border-stone-50">
          <p className="text-stone-400 text-xs italic">Privacy first: Entries are stored locally.</p>
          <button
            onClick={handleSave}
            disabled={isAnalyzing || !content.trim()}
            className={`px-8 py-3 rounded-full font-bold transition-all flex items-center space-x-2 ${
              isAnalyzing 
                ? 'bg-stone-200 text-stone-400 cursor-not-allowed'
                : 'bg-stone-800 text-white hover:bg-stone-900 shadow-lg hover:shadow-xl active:scale-95'
            }`}
          >
            {isAnalyzing ? (
              <>
                <svg className="animate-spin h-4 w-4 text-stone-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Save Reflection</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DiaryEditor;
