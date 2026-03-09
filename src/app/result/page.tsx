'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import PayPalButton from '@/components/PayPalButton';

interface StarInfo {
  name: string;
  brightness?: string;
  mutagen?: string;
}

interface PalaceInfo {
  name: string;
  enName: string;
  majorStars: StarInfo[];
  minorStars: string[];
}

interface ChartResult {
  chart: {
    solarDate: string;
    lunarDate: string;
    gender: string;
    birthHour: string;
    palaces: PalaceInfo[];
  };
  mainStars: StarInfo[];
}

export default function ResultPage() {
  const router = useRouter();
  const [data, setData] = useState<ChartResult | null>(null);
  const [showPaywall, setShowPaywall] = useState(true);
  const [reading, setReading] = useState('');
  const [generating, setGenerating] = useState(false);
  const [payError, setPayError] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('chartData');
    if (!stored) {
      router.push('/');
      return;
    }
    setData(JSON.parse(stored));
  }, [router]);

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a1a] text-white">
        <div className="animate-spin text-2xl">✦</div>
      </div>
    );
  }

  const { chart, mainStars } = data;
  const lifePalace = chart.palaces.find(p => p.name === '命宫');
  const careerPalace = chart.palaces.find(p => p.name === '事业');
  const wealthPalace = chart.palaces.find(p => p.name === '财帛');
  const marriagePalace = chart.palaces.find(p => p.name === '夫妻');

  // 支付成功后生成报告
  const generateReading = useCallback(async () => {
    setGenerating(true);
    setShowPaywall(false);
    try {
      const res = await fetch('/api/reading', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chart }),
      });
      const result = await res.json();
      setReading(result.reading || 'Failed to generate reading. Please try again.');
    } catch {
      setReading('Failed to generate reading. Please try again.');
    } finally {
      setGenerating(false);
    }
  }, [chart]);

  // 生成免费概要（基于命盘数据的模板）
  const starNames = mainStars.map(s => s.name).join(' and ');
  const hasChemistry = mainStars.some(s => s.mutagen);
  const mutagenStar = mainStars.find(s => s.mutagen);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0a1a] via-[#1a1030] to-[#0a0a1a] text-white">
      <main className="mx-auto max-w-2xl px-6 py-12">
        {/* 返回按钮 */}
        <button
          onClick={() => router.push('/')}
          className="mb-8 text-sm text-zinc-500 hover:text-zinc-300 transition-colors"
        >
          ← New Reading
        </button>

        {/* 标题 */}
        <div className="mb-8 text-center">
          <div className="mb-3 text-3xl">✦</div>
          <h1 className="mb-2 text-3xl font-bold">Your Purple Star Chart</h1>
          <p className="text-zinc-400">
            {chart.solarDate} · {chart.birthHour} · {chart.gender}
          </p>
        </div>

        {/* 命宫主星展示 */}
        <div className="mb-8 rounded-2xl border border-purple-500/20 bg-purple-500/5 p-8 text-center">
          <p className="mb-2 text-sm uppercase tracking-wider text-purple-400">Your Ruling Stars</p>
          <h2 className="mb-4 text-2xl font-bold text-purple-300">
            {starNames}
          </h2>
          {mutagenStar && (
            <p className="text-sm text-amber-400">
              ✦ {mutagenStar.name} carries a special transformation energy this year
            </p>
          )}
        </div>

        {/* 免费概要 */}
        <div className="mb-8 rounded-2xl border border-white/10 bg-white/5 p-8">
          <h3 className="mb-4 text-lg font-semibold text-amber-300">Free Preview</h3>
          <div className="space-y-3 text-zinc-300 leading-relaxed">
            <p>
              Your chart is ruled by {starNames} — a combination that marks you as someone who
              {mainStars.some(s => s.name.includes('Strategist'))
                ? ' thinks three steps ahead and thrives on intellectual challenge'
                : mainStars.some(s => s.name.includes('Emperor'))
                ? ' naturally commands respect and gravitates toward leadership'
                : mainStars.some(s => s.name.includes('Sun'))
                ? ' radiates warmth and feels driven to make a meaningful impact'
                : ' possesses a rare blend of intuition and determination'}.
            </p>
            <p>
              2026 brings {hasChemistry ? 'amplified energy to your core strengths' : 'a period of important transitions'}.
              {marriagePalace?.majorStars.some(s => s.mutagen)
                ? ' Your relationship sector carries significant transformation energy this year — expect pivotal moments in love.'
                : careerPalace?.majorStars.length === 0
                ? ' Your career path this year depends heavily on the people and environment around you — choose your circle wisely.'
                : ' Career opportunities are highlighted, especially in months where your ruling star energy peaks.'}
            </p>
            <p className="text-amber-200 italic">
              Your chart reveals a critical window between{' '}
              {hasChemistry ? 'May and August' : 'September and November'}{' '}
              where decisions made will echo for years to come...
            </p>
          </div>
        </div>

        {/* 十二宫概览 */}
        <div className="mb-8">
          <h3 className="mb-4 text-lg font-semibold text-zinc-300">Your Twelve Palaces</h3>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {chart.palaces.map((palace) => (
              <div
                key={palace.name}
                className="rounded-xl border border-white/5 bg-white/5 p-4"
              >
                <p className="mb-1 text-xs text-zinc-500">{palace.enName}</p>
                <div className="space-y-1">
                  {palace.majorStars.length > 0 ? (
                    palace.majorStars.map((star, i) => (
                      <p key={i} className="text-sm text-purple-300">
                        {star.name.split(' (')[0]}
                        {star.mutagen && <span className="ml-1 text-amber-400">✦</span>}
                      </p>
                    ))
                  ) : (
                    <p className="text-sm text-zinc-600">—</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 付费墙 */}
        {showPaywall && (
          <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-b from-amber-500/10 to-purple-500/10 p-8 text-center">
            <h3 className="mb-2 text-2xl font-bold">Want the Full Picture?</h3>
            <p className="mb-6 text-zinc-400">
              Your complete reading includes personalized insights on career, love,
              health, and key dates for 2026.
            </p>

            <div className="mb-6 space-y-2 text-left text-sm text-zinc-300">
              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span> Deep personality analysis based on your ruling stars
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span> Career & financial forecast for 2026
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span> Love & relationship patterns revealed
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span> Health guidance tailored to your chart
              </div>
              <div className="flex items-center gap-2">
                <span className="text-green-400">✓</span> 3 key months to watch in 2026
              </div>
            </div>

            <p className="mb-4 text-lg font-bold text-amber-300">$3.99</p>

            <PayPalButton
              amount="3.99"
              onSuccess={generateReading}
              onError={(err) => setPayError(err)}
            />

            {payError && (
              <p className="mt-3 text-sm text-red-400">{payError}</p>
            )}

            <p className="mt-3 text-xs text-zinc-600">
              One-time payment · Instant access · No subscription
            </p>
          </div>
        )}

        {/* AI 生成中动画 */}
        {generating && (
          <div className="mb-8 rounded-2xl border border-purple-500/20 bg-purple-500/5 p-8 text-center">
            <div className="mb-4 animate-spin text-3xl">✦</div>
            <p className="text-purple-300">Reading the stars for you...</p>
            <p className="mt-2 text-sm text-zinc-500">This takes about 10 seconds</p>
          </div>
        )}

        {/* 完整报告 */}
        {reading && (
          <div className="mb-8 rounded-2xl border border-amber-500/20 bg-gradient-to-b from-amber-500/5 to-purple-500/5 p-8">
            <div className="prose prose-invert max-w-none text-zinc-300 leading-relaxed
              [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-amber-300 [&_h2]:mb-6 [&_h2]:mt-0
              [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-purple-300 [&_h3]:mb-3 [&_h3]:mt-6
              [&_p]:mb-3 [&_strong]:text-white">
              {reading.split('\n').map((line, i) => {
                if (line.startsWith('## ')) return <h2 key={i}>{line.replace('## ', '')}</h2>;
                if (line.startsWith('### ')) return <h3 key={i}>{line.replace('### ', '')}</h3>;
                if (line.trim() === '') return null;
                return <p key={i}>{line}</p>;
              })}
            </div>
          </div>
        )}

        {/* 底部 */}
        <div className="mt-12 text-center text-xs text-zinc-600">
          <p>Purple Star Astrology · For entertainment and self-discovery</p>
          <div className="mt-2 flex justify-center gap-4">
            <a href="#" className="hover:text-zinc-400">Terms</a>
            <a href="#" className="hover:text-zinc-400">Privacy</a>
            <a href="#" className="hover:text-zinc-400">Disclaimer</a>
          </div>
        </div>
      </main>
    </div>
  );
}
