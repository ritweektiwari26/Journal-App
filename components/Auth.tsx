
import React, { useState } from 'react';
import { User } from '../types';

interface AuthProps {
  onLogin: (user: User) => void;
}

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password || (!isLogin && !name)) {
      setError('Please fill in all fields.');
      return;
    }

    // Simulate Auth logic using localStorage
    const usersJson = localStorage.getItem('rt_journal_users') || '[]';
    const users: (User & { password?: string })[] = JSON.parse(usersJson);

    if (isLogin) {
      const user = users.find(u => u.email === email && u.password === password);
      if (user) {
        onLogin({ id: user.id, name: user.name, email: user.email });
      } else {
        setError('Invalid email or password.');
      }
    } else {
      if (users.find(u => u.email === email)) {
        setError('An account with this email already exists.');
        return;
      }
      const newUser: User & { password?: string } = {
        id: Math.random().toString(36).substr(2, 9),
        name,
        email,
        password
      };
      users.push(newUser);
      localStorage.setItem('rt_journal_users', JSON.stringify(users));
      onLogin({ id: newUser.id, name: newUser.name, email: newUser.email });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fcfcf9] px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-10">
          <h1 className="text-5xl font-serif font-bold text-stone-800 mb-3">RT Journal</h1>
          <p className="text-stone-500 font-medium">Your sanctuary for mindful reflection.</p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-xl border border-stone-100">
          <h2 className="text-2xl font-serif font-bold text-stone-800 mb-6 text-center">
            {isLogin ? 'Welcome Back' : 'Create Sanctuary'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            {!isLogin && (
              <div>
                <label className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-stone-50 border-stone-100 focus:border-stone-800 focus:ring-0 transition-all text-stone-800"
                  placeholder="John Doe"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-stone-50 border-stone-100 focus:border-stone-800 focus:ring-0 transition-all text-stone-800"
                placeholder="name@example.com"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-stone-400 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-stone-50 border-stone-100 focus:border-stone-800 focus:ring-0 transition-all text-stone-800"
                placeholder="••••••••"
              />
            </div>

            {error && <p className="text-red-500 text-xs font-medium text-center">{error}</p>}

            <button
              type="submit"
              className="w-full bg-stone-800 text-white font-bold py-4 rounded-xl shadow-lg hover:bg-stone-900 transition-all active:scale-[0.98]"
            >
              {isLogin ? 'Sign In' : 'Begin Journey'}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-stone-50 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-stone-500 text-sm hover:text-stone-800 transition-colors font-medium"
            >
              {isLogin ? "Don't have an account? Create one" : "Already have an account? Sign in"}
            </button>
          </div>
        </div>
        
        <p className="mt-8 text-center text-stone-400 text-xs">
          Private • Secure • Locally Stored
        </p>
      </div>
    </div>
  );
};

export default Auth;
