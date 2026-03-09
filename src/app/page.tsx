'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const HOURS = [
  { value: 0, label: '23:00 - 01:00 (Zi 子)' },
  { value: 1, label: '01:00 - 03:00 (Chou 丑)' },
  { value: 2, label: '03:00 - 05:00 (Yin 寅)' },
  { value: 3, label: '05:00 - 07:00 (Mao 卯)' },
  { value: 4, label: '07:00 - 09:00 (Chen 辰)' },
  { value: 5, label: '09:00 - 11:00 (Si 巳)' },
  { value: 6, label: '11:00 - 13:00 (Wu 午)' },
  { value: 7, label: '13:00 - 15:00 (Wei 未)' },
  { value: 8, label: '15:00 - 17:00 (Shen 申)' },
  { value: 9, label: '17:00 - 19:00 (You 酉)' },
  { value: 10, label: '19:00 - 21:00 (Xu 戌)' },
  { value: 11, label: '21:00 - 23:00 (Hai 亥)' },
];

export default function Home() {
  const router = useRouter();
  const [birthday, setBirthday] = useState('');
  const [hour, setHour] = useState('0');
  const [gender, setGender] = useState('male');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/chart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ birthday, hour, gender }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Something went wrong');
      }

      const data = await res.json();
      // 存到 sessionStorage 传给结果页
      sessionStorage.setItem('chartData', JSON.stringify(data));
      router.push('/result');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a1a] via-[#1a1030] to-[#0a0a1a] text-white">
      <main className="mx-auto max-w-2xl px-6 py-16">
        {/* 标题 */}
        <div className="mb-12 text-center">
          <div className="mb-4 text-4xl">✦</div>
          <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl">
            <span className="bg-gradient-to-r from-purple-400 via-amber-300 to-purple-400 bg-clip-text text-transparent">
              Purple Star Astrology
            </span>
          </h1>
          <p className="text-lg text-zinc-400">
            Discover your destiny through the most sophisticated system of Chinese fortune analysis
          </p>
          <p className="mt-2 text-sm text-zinc-500">
            紫微斗数 · Zi Wei Dou Shu · Over 1,000 years of wisdom
          </p>
        </div>

        {/* 表单 */}
        <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-white/5 p-8 backdrop-blur-sm">
          <div className="space-y-6">
            {/* 生日 */}
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Date of Birth
              </label>
              <input
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
                required
                min="1920-01-01"
                max="2010-12-31"
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-zinc-500 focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
              />
            </div>

            {/* 时辰 */}
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Time of Birth (2-hour period)
              </label>
              <select
                value={hour}
                onChange={(e) => setHour(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-purple-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
              >
                {HOURS.map((h) => (
                  <option key={h.value} value={h.value} className="bg-zinc-900">
                    {h.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-zinc-500">
                Don&apos;t know your exact birth time? Choose the closest 2-hour window.
              </p>
            </div>

            {/* 性别 */}
            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Gender
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setGender('male')}
                  className={`flex-1 rounded-lg border px-4 py-3 text-center transition-all ${
                    gender === 'male'
                      ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                      : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/20'
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender('female')}
                  className={`flex-1 rounded-lg border px-4 py-3 text-center transition-all ${
                    gender === 'female'
                      ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                      : 'border-white/10 bg-white/5 text-zinc-400 hover:border-white/20'
                  }`}
                >
                  Female
                </button>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                In Purple Star Astrology, gender affects the direction of life cycles.
              </p>
            </div>

            {/* 错误提示 */}
            {error && (
              <div className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            {/* 提交按钮 */}
            <button
              type="submit"
              disabled={loading || !birthday}
              className="w-full rounded-lg bg-gradient-to-r from-purple-600 to-amber-600 px-6 py-4 text-lg font-semibold text-white transition-all hover:from-purple-500 hover:to-amber-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Reading the stars...
                </span>
              ) : (
                'Reveal My Chart ✦'
              )}
            </button>
          </div>
        </form>

        {/* 底部说明 */}
        <div className="mt-8 text-center text-xs text-zinc-600">
          <p>For entertainment and self-discovery purposes.</p>
          <p className="mt-1">Your data is not stored or shared.</p>
        </div>
      </main>
    </div>
  );
}
