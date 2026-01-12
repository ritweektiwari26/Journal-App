
import React from 'react';
import { JournalEntry, Mood } from '../types';

interface EntryListProps {
  entries: JournalEntry[];
  onDelete: (id: string) => void;
}

const EntryList: React.FC<EntryListProps> = ({ entries, onDelete }) => {
  const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const handleShare = async (entry: JournalEntry) => {
    const shareData = {
      title: `RT Journal: ${entry.title}`,
      text: `Reflecting on my day: "${entry.title}"\n\n${entry.content.substring(0, 100)}${entry.content.length > 100 ? '...' : ''}\n\nFeeling: ${entry.mood}`,
      url: window.location.href,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.error('Error sharing:', err);
      }
    } else {
      // Fallback: Copy to clipboard or just alert
      const textToCopy = `${shareData.title}\n\n${shareData.text}`;
      try {
        await navigator.clipboard.writeText(textToCopy);
        alert('Entry summary copied to clipboard!');
      } catch (err) {
        alert(`Shared: ${entry.title}\n\n${entry.content.substring(0, 50)}...`);
      }
    }
  };

  const handleExportAll = () => {
    if (entries.length === 0) return;
    
    let content = `RT JOURNAL ARCHIVE\n`;
    content += `Exported on: ${new Date().toLocaleString()}\n\n`;
    
    sortedEntries.forEach((entry, index) => {
      content += `ENTRY: ${entry.title}\n`;
      content += `DATE: ${new Date(entry.date).toLocaleString()}\n`;
      content += `MOOD: ${entry.mood}\n`;
      content += `CONTENT: ${entry.content}\n`;
      if (entry.aiReflection) content += `REFLECTION: ${entry.aiReflection}\n`;
      content += `\n------------------------------------------\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RT-Journal-Timeline-${new Date().toISOString().split('T')[0]}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center text-stone-300 mb-6">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <h3 className="text-xl font-serif font-semibold text-stone-800">Your story starts here</h3>
        <p className="text-stone-500 max-w-xs mt-2">Write your first entry to begin your journey of self-reflection.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <header className="mb-10 flex items-end justify-between">
        <div>
          <h2 className="text-4xl font-serif font-bold text-stone-800">Journal Timeline</h2>
          <p className="text-stone-500">Revisit your past self, one memory at a time.</p>
        </div>
        <button 
          onClick={handleExportAll}
          title="Export all entries"
          className="p-3 text-stone-400 hover:text-stone-800 transition-colors bg-white border border-stone-100 rounded-xl shadow-sm hover:shadow-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        </button>
      </header>

      <div className="space-y-8">
        {sortedEntries.map((entry) => (
          <article key={entry.id} className="group bg-white rounded-3xl overflow-hidden border border-stone-200 transition-all hover:shadow-xl hover:border-stone-300">
            <div className="flex flex-col md:flex-row">
              {(entry.photoUrl || entry.visualMemoryUrl) && (
                <div className="md:w-1/3 h-64 md:h-auto overflow-hidden relative">
                  <img 
                    src={entry.photoUrl || entry.visualMemoryUrl} 
                    alt="Entry memory" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900/60 via-transparent to-transparent md:hidden" />
                  {entry.photoUrl && entry.visualMemoryUrl && (
                    <div className="absolute bottom-4 left-4 flex space-x-2">
                       <span className="bg-stone-900/50 text-white text-[10px] px-2 py-1 rounded-full backdrop-blur-sm">Photo</span>
                    </div>
                  )}
                </div>
              )}
              
              <div className="flex-1 p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{getMoodIcon(entry.mood)}</span>
                    <div>
                      <h4 className="font-serif text-2xl font-bold text-stone-800 leading-tight">{entry.title}</h4>
                      <div className="flex flex-col md:flex-row md:items-center md:space-x-4">
                        <time className="text-xs font-bold text-stone-400 uppercase tracking-widest">
                          {new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                        </time>
                        {entry.location && (
                          <div className="flex items-center text-xs text-stone-400 font-medium">
                            <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                            <span>{entry.location.name}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button 
                      onClick={() => handleShare(entry)}
                      title="Share entry"
                      className="p-2 text-stone-300 hover:text-stone-800 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                      </svg>
                    </button>
                    <button 
                      onClick={() => onDelete(entry.id)}
                      title="Delete entry"
                      className="p-2 text-stone-300 hover:text-red-400 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                {entry.audioUrl && (
                  <div className="mb-6 p-3 bg-stone-50 rounded-2xl flex items-center space-x-3 border border-stone-100">
                    <div className="w-8 h-8 rounded-full bg-stone-200 flex items-center justify-center text-stone-500">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
                      </svg>
                    </div>
                    <audio src={entry.audioUrl} controls className="h-8 flex-1" />
                  </div>
                )}

                <p className="text-stone-600 leading-relaxed mb-6 line-clamp-4 md:line-clamp-none whitespace-pre-wrap">
                  {entry.content}
                </p>

                {entry.aiReflection && (
                  <div className="mt-4 p-4 bg-stone-50 rounded-2xl border border-stone-100 flex items-start space-x-3">
                    <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-stone-400 border border-stone-200 flex-shrink-0">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-stone-400 uppercase tracking-wider mb-1">Reflection Insight</p>
                      <p className="text-stone-600 text-sm italic">"{entry.aiReflection}"</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

const getMoodIcon = (mood: Mood) => {
  switch (mood) {
    case Mood.ECSTATIC: return '🌟';
    case Mood.HAPPY: return '😊';
    case Mood.CALM: return '🧘';
    case Mood.TIRED: return '🥱';
    case Mood.SAD: return '😔';
    case Mood.STRESSED: return '🤯';
    case Mood.ANGRY: return '😤';
    default: return '😐';
  }
};

export default EntryList;
