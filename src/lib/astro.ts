import { astro } from 'iztro';

// 星曜中英对照表（iztro en-US locale 的内部名 → 展示名）
const STAR_NAME_MAP: Record<string, string> = {
  emperor: 'Emperor Star (紫微)',
  empress: 'Empress Star (天府)',
  sun: 'Sun Star (太阳)',
  moon: 'Moon Star (太阴)',
  wolf: 'Desire Star (贪狼)',
  general: 'General Star (七杀)',
  rebel: 'Pioneer Star (破军)',
  marshal: 'Warrior Star (武曲)',
  advisor: 'Strategist Star (天机)',
  fortunate: 'Harmony Star (天同)',
  advocator: 'Passion Star (廉贞)',
  sage: 'Sage Star (天梁)',
  minister: 'Minister Star (天相)',
  oracle: 'Oracle Star (巨门)',
  judge: 'Judge Star (巨门)',
};

// iztro en-US locale 的宫位英文名 → 展示用英文名 + 中文原名
const PALACE_MAP: Record<string, { enName: string; cnName: string }> = {
  soul: { enName: 'Life Palace', cnName: '命宫' },
  siblings: { enName: 'Siblings Palace', cnName: '兄弟' },
  spouse: { enName: 'Marriage Palace', cnName: '夫妻' },
  children: { enName: 'Children Palace', cnName: '子女' },
  wealth: { enName: 'Wealth Palace', cnName: '财帛' },
  health: { enName: 'Health Palace', cnName: '疾厄' },
  surface: { enName: 'Travel Palace', cnName: '迁移' },
  friends: { enName: 'Friends Palace', cnName: '交友' },
  career: { enName: 'Career Palace', cnName: '事业' },
  property: { enName: 'Property Palace', cnName: '田宅' },
  spirit: { enName: 'Spirit Palace', cnName: '福德' },
  parents: { enName: 'Parents Palace', cnName: '父母' },
};

// 时辰对照
const HOUR_LABELS = [
  'Zi (子时 23:00-01:00)',
  'Chou (丑时 01:00-03:00)',
  'Yin (寅时 03:00-05:00)',
  'Mao (卯时 05:00-07:00)',
  'Chen (辰时 07:00-09:00)',
  'Si (巳时 09:00-11:00)',
  'Wu (午时 11:00-13:00)',
  'Wei (未时 13:00-15:00)',
  'Shen (申时 15:00-17:00)',
  'You (酉时 17:00-19:00)',
  'Xu (戌时 19:00-21:00)',
  'Hai (亥时 21:00-23:00)',
];

export interface StarInfo {
  name: string;
  brightness?: string;
  mutagen?: string;
}

export interface PalaceInfo {
  name: string;
  enName: string;
  majorStars: StarInfo[];
  minorStars: string[];
}

export interface ChartData {
  solarDate: string;
  lunarDate: string;
  gender: string;
  birthHour: string;
  palaces: PalaceInfo[];
}

function formatStar(s: { name?: string; brightness?: string; mutagen?: string }): StarInfo {
  return {
    name: STAR_NAME_MAP[s.name || ''] || s.name || 'Unknown',
    brightness: s.brightness || undefined,
    mutagen: s.mutagen || undefined,
  };
}

export function generateChart(
  solarDate: string,
  hourIndex: number,
  gender: 'male' | 'female'
): ChartData {
  const genderCN = gender === 'male' ? '男' : '女';
  const chart = astro.astrolabeBySolarDate(solarDate, hourIndex, genderCN, true, 'en-US');

  // 按传统顺序排列十二宫（命宫在前）
  const PALACE_ORDER = ['soul', 'siblings', 'spouse', 'children', 'wealth', 'health', 'surface', 'friends', 'career', 'property', 'spirit', 'parents'];
  const palaceByName = new Map(chart.palaces.map((p: { name: string }) => [p.name, p]));
  const palaces: PalaceInfo[] = [];

  for (const key of PALACE_ORDER) {
    const p = palaceByName.get(key) as { name: string; majorStars?: { name?: string; brightness?: string; mutagen?: string }[]; minorStars?: { name?: string }[] } | undefined;
    const mapping = PALACE_MAP[key];
    if (p && mapping) {
      palaces.push({
        name: mapping.cnName,
        enName: mapping.enName,
        majorStars: (p.majorStars || []).map((s: { name?: string; brightness?: string; mutagen?: string }) => formatStar(s)),
        minorStars: (p.minorStars || []).map((s: { name?: string }) => s.name || ''),
      });
    }
  }

  return {
    solarDate: chart.solarDate,
    lunarDate: chart.lunarDate,
    gender: gender === 'male' ? 'Male' : 'Female',
    birthHour: HOUR_LABELS[hourIndex] || `Hour ${hourIndex}`,
    palaces,
  };
}

// 生成发送给AI的命盘摘要文本
export function chartToPromptText(chart: ChartData): string {
  let text = `Birth Date: ${chart.solarDate} (Lunar: ${chart.lunarDate})\n`;
  text += `Gender: ${chart.gender}\n`;
  text += `Birth Hour: ${chart.birthHour}\n\n`;
  text += `=== Twelve Palaces ===\n`;

  for (const palace of chart.palaces) {
    const stars = palace.majorStars.map(s => {
      let str = s.name;
      if (s.brightness) str += ` [${s.brightness}]`;
      if (s.mutagen) str += ` (${s.mutagen})`;
      return str;
    }).join(', ') || 'No major star';

    text += `${palace.enName}: ${stars}\n`;
  }

  return text;
}

// 生成免费概要的prompt
export function buildFreeReadingPrompt(chart: ChartData): string {
  const chartText = chartToPromptText(chart);
  const lifePalace = chart.palaces.find(p => p.name === '命宫');
  const mainStars = lifePalace?.majorStars.map(s => s.name).join(' and ') || 'unknown stars';

  return `Based on this Purple Star Astrology chart, write a compelling 3-sentence free preview:

${chartText}

Rules:
- Sentence 1: "Your chart is ruled by ${mainStars}..." + one striking personality insight
- Sentence 2: One specific thing about their 2026 energy
- Sentence 3: A teaser that makes them want the full reading (e.g., "Your chart reveals a critical turning point in [month]...")
- Be warm, specific, and intriguing. Make them think "I need to know more."
- Output ONLY the 3 sentences, nothing else.`;
}

// 生成完整报告的prompt
export function buildFullReadingPrompt(chart: ChartData): string {
  const chartText = chartToPromptText(chart);

  return `You are a warm, wise Purple Star Astrology reader. Below is a person's birth chart. Generate a complete personalized reading.

${chartText}

Write exactly this structure (800-1000 words total):

## 🌟 YOUR PURPLE STAR READING

### 1. WHO YOU ARE
Interpret Life Palace major stars → core personality. Mention Spirit Palace for inner world. ~150 words.

### 2. CAREER & MONEY
Analyze Career Palace + Wealth Palace. Give specific, actionable 2026 advice. ~150 words.

### 3. LOVE & RELATIONSHIPS
Analyze Marriage Palace. Describe patterns and 2026 love energy. ~150 words.

### 4. HEALTH & WELLNESS
Analyze Health Palace. Practical advice connected to star energies. ~100 words.

### 5. KEY DATES & ADVICE FOR 2026
2-3 key months. End with one powerful, memorable piece of advice. ~150 words.

Style: Use "You" second person. Never raw Chinese terms without explanation. Every insight must be ACTIONABLE. Warm but not cheesy. Use star names like "Emperor Star" for mystique. Make the reader feel "this is talking about ME."`;
}
