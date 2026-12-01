'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const savedPassword = localStorage.getItem('admin-password') || 'admin';
    if (username === 'admin' && password === savedPassword) {
      localStorage.setItem('admin-token', 'authenticated');
      router.push('/admin');
    } else {
      setError('Username atau password salah');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-12">
      <div className="w-full max-w-md">
        {/* Header editorial */}
        <div className="text-center mb-10">
          <p className="eyebrow text-primary mb-4">Panel Admin</p>
          <h1 className="display-xl text-5xl sm:text-6xl text-secondary dark:text-white">JASPREK</h1>
          <div className="hairline mt-8" />
        </div>

        {error && (
          <div
            role="alert"
            className="border border-status-dibatalkan/40 bg-status-dibatalkan/10 text-status-dibatalkan dark:text-primary-light px-4 py-3 mb-6 text-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label htmlFor="username" className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
              required
              autoComplete="username"
            />
          </div>
          <div>
            <label htmlFor="password" className="eyebrow block text-gray-500 dark:text-gray-400 mb-2">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-11 px-0 py-2.5 bg-transparent border-b-2 border-secondary/25 dark:border-white/25 text-secondary dark:text-white focus:border-primary focus:outline-none transition-colors"
              required
              autoComplete="current-password"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn btn-solid w-full min-h-11 disabled:opacity-50"
          >
            {loading ? 'Masuk...' : 'Masuk'}
          </button>
        </form>

        <p className="eyebrow text-[0.6rem] text-gray-400 dark:text-gray-500 text-center mt-10">
          Jasa titip geprek &middot; Admin
        </p>
      </div>
    </div>
  );
}
