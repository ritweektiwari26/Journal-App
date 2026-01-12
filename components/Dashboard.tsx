
import React, { useMemo } from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  BarChart,
  Bar
} from 'recharts';
import { JournalEntry, Mood } from '../types';

interface DashboardProps {
  entries: JournalEntry[];
}

// More visually distinct and mood-appropriate colors
const MOOD_COLORS: Record<string, string> = {
  [Mood.ECSTATIC]: '#fbbf24', // Amber/Yellow
  [Mood.HAPPY]: '#22c55e',    // Green
  [Mood.CALM]: '#0ea5e9',     // Sky Blue
  [Mood.TIRED]: '#94a3b8',    // Slate/Gray
  [Mood.SAD]: '#6366f1',      // Indigo
  [Mood.STRESSED]: '#f97316', // Orange
  [Mood.ANGRY]: '#ef4444',    // Red
};

const Dashboard: React.FC<DashboardProps> = ({ entries }) => {
  const stats = useMemo(() => {
    const moodCounts: Record<string, number> = {};
    
    // Initialize all moods with 0 to ensure they appear in the bar chart
    Object.values(Mood).forEach(mood => {
      moodCounts[mood] = 0;
    });

    const timelineData = entries
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .map(e => ({
        date: new Date(e.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        sentiment: e.sentimentScore || 0,
        mood: e.mood
      }));

    entries.forEach(e => {
      moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    });

    const total = entries.length;
    const pieData = Object.entries(moodCounts)
      .filter(([_, value]) => value > 0)
      .map(([name, value]) => ({ 
        name, 
        value, 
        percentage: ((value / total) * 100).toFixed(0) 
      }));

    const barData = Object.entries(moodCounts).map(([name, value]) => ({
      name,
      count: value,
    }));

    return { pieData, barData, timelineData, totalEntries: total };
  }, [entries]);

  const handleExport = () => {
    if (entries.length === 0) return;

    const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    
    let content = `RT JOURNAL ARCHIVE\n`;
    content += `Exported on: ${new Date().toLocaleString()}\n`;
    content += `Total entries: ${entries.length}\n`;
    content += `==========================================\n\n`;

    sortedEntries.forEach((entry, index) => {
      content += `ENTRY #${entries.length - index}\n`;
      content += `TITLE: ${entry.title}\n`;
      content += `DATE: ${new Date(entry.date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}\n`;
      content += `MOOD: ${entry.mood}\n`;
      if (entry.location) content += `LOCATION: ${entry.location.name}\n`;
      if (entry.sentimentScore !== undefined) content += `SENTIMENT: ${(entry.sentimentScore * 100).toFixed(0)}%\n`;
      content += `\nCONTENT:\n${entry.content}\n`;
      if (entry.aiReflection) content += `\nAI REFLECTION:\n"${entry.aiReflection}"\n`;
      content += `\n------------------------------------------\n\n`;
    });

    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RT-Journal-Archive-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (entries.length === 0) {
    return (
      <div className="flex items-center justify-center py-40">
        <p className="text-stone-400 font-serif text-lg">Not enough data to generate insights yet.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-4xl font-serif font-bold text-stone-800">Your Emotional Landscape</h2>
          <p className="text-stone-500">Observe patterns in your thoughts and feelings over time.</p>
        </div>
        <button 
          onClick={handleExport}
          className="flex items-center space-x-2 px-6 py-3 bg-white border border-stone-200 text-stone-700 rounded-2xl hover:bg-stone-50 hover:border-stone-300 transition-all text-sm font-bold uppercase tracking-wider shadow-sm active:scale-95"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span>Export Archive</span>
        </button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Mood Distribution - Pie Chart */}
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm md:col-span-1">
          <h3 className="text-sm font-bold text-stone-400 uppercase tracking-widest mb-6">Mood Distribution</h3>
          <div className="h-64 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  animationBegin={0}
                  animationDuration={800}
                >
                  {stats.pieData.map((entry) => (
                    <Cell key={`cell-${entry.name}`} fill={MOOD_COLORS[entry.name]} stroke="rgba(255,255,255,0.2)" />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                   itemStyle={{ fontSize: '12px', fontWeight: '600' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          {/* Enhanced Legend */}
          <div className="grid grid-cols-1 gap-2 border-t border-stone-50 pt-4">
            {stats.pieData.map((d) => (
              <div key={d.name} className="flex items-center justify-between text-xs py-1">
                <div className="flex items-center space-x-2">
                  <div 
                    className="w-3 h-3 rounded-full shadow-sm" 
                    style={{ backgroundColor: MOOD_COLORS[d.name] }} 
                  />
                  <span className="text-stone-600 font-medium">{d.name}</span>
                </div>
                <div className="flex items-center space-x-2 text-stone-400">
                  <span className="font-bold text-stone-800">{d.value}</span>
                  <span className="w-8 text-right font-medium">{d.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sentiment Over Time - Line Chart */}
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm md:col-span-2">
          <h3 className="text-sm font-bold text-stone-400 uppercase tracking-widest mb-6">Sentiment Over Time</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.timelineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#a8a29e', fontSize: 12 }} 
                />
                <YAxis 
                  hide 
                  domain={[-1.1, 1.1]} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="sentiment" 
                  stroke="#292524" 
                  strokeWidth={3} 
                  dot={{ fill: '#292524', r: 4 }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  animationDuration={1000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-6 flex justify-between text-xs font-bold text-stone-400 uppercase tracking-widest border-t border-stone-50 pt-4">
             <span>More Negative</span>
             <span>Neutral</span>
             <span>More Positive</span>
          </div>
        </div>

        {/* Mood Frequency - Bar Chart */}
        <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-sm md:col-span-3">
          <h3 className="text-sm font-bold text-stone-400 uppercase tracking-widest mb-6">Mood Frequency</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f4" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#a8a29e', fontSize: 12 }} 
                />
                <YAxis 
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#a8a29e', fontSize: 12 }}
                />
                <Tooltip 
                  cursor={{ fill: '#f5f5f4' }}
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Bar 
                  dataKey="count" 
                  fill="#292524" 
                  radius={[8, 8, 0, 0]}
                  barSize={40}
                  animationDuration={1200}
                >
                  {stats.barData.map((entry) => (
                    <Cell key={`bar-cell-${entry.name}`} fill={MOOD_COLORS[entry.name]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Total Summary */}
        <div className="bg-stone-800 p-8 rounded-3xl text-white md:col-span-3 flex items-center justify-between">
           <div>
             <p className="text-stone-400 text-xs font-bold uppercase tracking-widest mb-1">Consistency Score</p>
             <h4 className="text-3xl font-serif">{stats.totalEntries} Total Reflections</h4>
             <p className="text-stone-400 text-sm mt-1">You're building a beautiful habit of mindfulness.</p>
           </div>
           <div className="hidden md:block">
              <div className="w-16 h-16 rounded-full border-4 border-stone-700 border-t-stone-200 flex items-center justify-center text-xl">
                 ✨
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
