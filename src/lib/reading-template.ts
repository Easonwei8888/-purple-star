import type { ChartData, PalaceInfo, StarInfo } from './astro';

// 每颗主星的性格/特质描述库
const STAR_TRAITS: Record<string, {
  personality: string;
  career: string;
  love: string;
  health: string;
  strength: string;
}> = {
  'Emperor Star (紫微)': {
    personality: 'You carry an innate sense of authority and dignity. People naturally look to you for guidance, and you have the rare ability to see the big picture while others get lost in details. You set high standards — sometimes impossibly high — and this drive pushes you toward extraordinary achievements.',
    career: 'Leadership roles suit you best. Whether you run your own venture or lead within an organization, you thrive when given autonomy and respect. 2026 favors strategic planning — plant seeds now for a harvest that comes in 2027.',
    love: 'You need a partner who respects your independence and matches your ambition. You express love through protection and providing, but remember: vulnerability is not weakness.',
    health: 'Watch for stress-related tension in the shoulders and upper back. Your tendency to carry everything alone manifests physically. Regular delegation — in work and life — is your best medicine.',
    strength: 'natural leadership and strategic vision',
  },
  'Empress Star (天府)': {
    personality: 'You are the stabilizer — warm, generous, and deeply reliable. Where others chase thrills, you build lasting foundations. Your emotional intelligence is remarkably high, and people trust you instinctively.',
    career: 'Finance, real estate, and management roles align with your energy. You excel at growing and protecting resources. 2026 is excellent for long-term investments and building passive income streams.',
    love: 'You create safe, nurturing relationships. Your partner feels deeply cared for. Be mindful not to over-give to the point of losing yourself — your needs matter equally.',
    health: 'Digestive health is your focus area. Stress tends to settle in your stomach. Mindful eating and reducing late-night meals will make a noticeable difference.',
    strength: 'stability, warmth, and financial acumen',
  },
  'Sun Star (太阳)': {
    personality: 'You radiate warmth and optimism like the sun itself. Generous to a fault, you light up every room and feel a deep responsibility to help others succeed. Your energy is outward-facing — you find meaning in contribution and impact.',
    career: 'Public-facing roles amplify your gifts. Teaching, media, leadership, and social enterprises align perfectly. 2026 brings opportunities for greater visibility — say yes to the stage, the podcast, the collaboration.',
    love: 'You love generously and openly, but can sometimes neglect your own emotional needs while caring for everyone else. This year, practice receiving as much as you give.',
    health: 'Eye health and cardiovascular fitness deserve extra attention. Your tendency to burn bright can lead to burnout — build recovery rituals into your weekly routine.',
    strength: 'charisma, generosity, and public influence',
  },
  'Moon Star (太阴)': {
    personality: 'You possess a rich inner world of intuition and emotional depth. Like the moon, your energy waxes and wanes — you are profoundly creative in quiet moments and deeply perceptive in social settings. You notice what others miss.',
    career: 'Creative fields, counseling, research, and anything requiring deep insight suit you. Your work improves dramatically when you honor your natural rhythms instead of forcing a 9-to-5 pattern.',
    love: 'You love deeply and are incredibly attuned to your partner\'s emotional state. Guard against absorbing others\' moods as your own. Healthy boundaries actually deepen intimacy.',
    health: 'Sleep quality directly impacts everything else in your life. Prioritize a consistent sleep routine and limit screen time before bed. Your nervous system needs gentleness.',
    strength: 'emotional intelligence and creative intuition',
  },
  'Desire Star (贪狼)': {
    personality: 'You are magnetic, versatile, and endlessly curious. Life is a feast and you want to taste everything. Your adaptability is your superpower — you can reinvent yourself faster than anyone and thrive in change.',
    career: 'Entertainment, sales, marketing, and any role requiring charm and persuasion suit you. 2026 rewards those who focus — pick your best opportunity and go deep rather than wide.',
    love: 'Romance is an adventure for you. You need intellectual stimulation as much as physical chemistry. This year, depth beats novelty — invest in one connection rather than keeping options open.',
    health: 'Moderation is your lesson. Your appetite for life can lead to excess — whether food, drink, or late nights. Small daily discipline yields massive health dividends.',
    strength: 'charisma, adaptability, and social magnetism',
  },
  'General Star (七杀)': {
    personality: 'You are a warrior spirit — bold, decisive, and unafraid of conflict. Where others hesitate, you act. You have an almost magnetic intensity that both attracts and intimidates. Life has tested you, and those tests have forged remarkable resilience.',
    career: 'Entrepreneurship, military, surgery, competitive sports, and crisis management call to your energy. 2026 is a year of breakthrough — the obstacles you\'ve been fighting will begin to clear.',
    love: 'You need a partner as strong as you are. Relationships challenge you to be vulnerable, which doesn\'t come naturally. This year, letting someone see your softer side creates unexpected magic.',
    health: 'Injuries from overexertion or accidents are your watch area. Channel your aggressive energy through structured physical training. Martial arts or high-intensity interval training serves you well.',
    strength: 'courage, decisiveness, and resilience under pressure',
  },
  'Pioneer Star (破军)': {
    personality: 'You are a natural disruptor — drawn to tear down the old and build something new. Convention bores you. You have the courage to start from zero and the creativity to see possibilities where others see ruins.',
    career: 'Innovation, startups, renovation, and transformation roles suit you. 2026 is ideal for launching new ventures or pivoting existing ones. Trust your instinct to break the mold.',
    love: 'Your relationships go through dramatic cycles. You crave intensity but can struggle with routine. Finding a partner who embraces growth and change alongside you is key.',
    health: 'Your joints and respiratory system need attention. Your high-intensity lifestyle creates wear — balance demolition energy with restoration practices like yoga or swimming.',
    strength: 'innovation, courage, and transformative vision',
  },
  'Warrior Star (武曲)': {
    personality: 'You are disciplined, principled, and refreshingly direct. You value results over words and have an extraordinary ability to turn plans into reality. Your integrity is rock-solid — people know exactly where they stand with you.',
    career: 'Finance, engineering, military, and executive roles match your energy. 2026 is strong for wealth accumulation — your disciplined approach to money pays off significantly this year.',
    love: 'You show love through actions, not words. Learning to express feelings verbally will transform your relationships. Your partner doesn\'t doubt your loyalty — they just need to hear it sometimes.',
    health: 'Lung and respiratory health deserve attention. Fresh air, breathing exercises, and avoiding polluted environments support your physical foundation.',
    strength: 'discipline, integrity, and financial wisdom',
  },
  'Strategist Star (天机)': {
    personality: 'Your mind is your greatest asset — quick, analytical, and always three steps ahead. You see patterns and connections that others miss entirely. Your intellectual curiosity drives you to constantly learn and evolve.',
    career: 'Technology, strategy, research, teaching, and advisory roles suit you. 2026 rewards your planning abilities — the strategies you design this year will produce results for years to come.',
    love: 'You analyze relationships like puzzles, which can sometimes create distance. This year, practice leading with your heart before your head. Not everything in love needs to be figured out.',
    health: 'Overthinking creates nervous tension and insomnia. Mental health practices — meditation, journaling, nature walks — are as important as physical exercise for you.',
    strength: 'strategic thinking and intellectual agility',
  },
  'Harmony Star (天同)': {
    personality: 'You are gentle, optimistic, and genuinely kind. You have a gift for finding joy in simple things and making others feel at ease. Your peaceful nature is not weakness — it takes great strength to remain soft in a hard world.',
    career: 'Helping professions — healthcare, education, social work, hospitality — align with your nature. 2026 asks you to step up and take more initiative. Your kindness combined with assertiveness becomes unstoppable.',
    love: 'You are a devoted, caring partner who creates harmony in relationships. Be careful not to avoid necessary conflicts — some tensions need to be addressed, not smoothed over.',
    health: 'Your kidneys and urinary system need support. Stay well-hydrated and reduce excessive cold or sugary drinks. Gentle, consistent exercise serves you better than intense workouts.',
    strength: 'empathy, optimism, and emotional warmth',
  },
  'Passion Star (廉贞)': {
    personality: 'You burn with intensity — passionate, ambitious, and uncompromising. You feel everything deeply and pursue your goals with fierce determination. When you believe in something, you become a force of nature.',
    career: 'Politics, law, entertainment, and entrepreneurship channel your fire. 2026 brings power struggles — navigate them with diplomacy rather than force, and you\'ll emerge on top.',
    love: 'Love is all-or-nothing for you. Jealousy and possessiveness are your shadows — awareness is the antidote. The right partner will match your intensity without triggering your insecurities.',
    health: 'Your heart and circulatory system reflect your emotional state. Managing stress through creative outlets — music, art, physical movement — keeps your fire healthy rather than destructive.',
    strength: 'passion, determination, and emotional intensity',
  },
  'Sage Star (天梁)': {
    personality: 'You are the wise counselor — mature beyond your years, principled, and deeply compassionate. You have a natural ability to see through surface problems to root causes. People seek you out when life gets difficult.',
    career: 'Medicine, law, consulting, teaching, and public service align with your energy. 2026 recognizes your expertise — expect to be called upon for bigger responsibilities.',
    love: 'You approach relationships with wisdom and patience. Sometimes you can be too parental with partners — remember to be playful and spontaneous alongside being the reliable one.',
    health: 'Your immune system and spleen area need support. You tend to absorb others\' emotional burdens, which weakens your physical defenses. Regular boundaries and self-care rituals are essential.',
    strength: 'wisdom, compassion, and principled leadership',
  },
  'Minister Star (天相)': {
    personality: 'You are diplomatic, refined, and naturally elegant. You have an exceptional ability to bring people together and smooth over conflicts. Your sense of fairness and propriety guides every decision.',
    career: 'Human resources, diplomacy, public relations, law, and fashion suit your refined nature. 2026 positions you as a key connector — your network becomes your greatest asset.',
    love: 'You create beautiful, balanced relationships but can sometimes prioritize appearance over authenticity. This year, choose real over perfect — vulnerability creates deeper bonds than elegance.',
    health: 'Your skin and respiratory system are sensitive to your emotional state. When inner harmony is disrupted, it shows physically. Prioritize peace of mind as a health practice.',
    strength: 'diplomacy, elegance, and social grace',
  },
  'Oracle Star (巨门)': {
    personality: 'You have a penetrating mind that questions everything. Your analytical ability is extraordinary — you can dissect arguments, expose hidden truths, and articulate complex ideas with precision.',
    career: 'Law, journalism, research, debate, teaching, and analysis suit your sharp mind. 2026 rewards you for speaking up — your voice carries more influence than you realize.',
    love: 'Your critical mind can create friction in relationships. Learning when to analyze and when to simply accept is your growth edge. Not every disagreement needs to be won.',
    health: 'Your throat and digestive system are connected to unexpressed emotions. Speak your truth — swallowing words creates physical tension. Singing, chanting, or voice work can be surprisingly healing.',
    strength: 'analytical precision and truth-seeking courage',
  },
  'Judge Star (巨门)': {
    personality: 'You have a penetrating mind that questions everything. Your analytical ability is extraordinary — you can dissect arguments, expose hidden truths, and articulate complex ideas with precision.',
    career: 'Law, journalism, research, debate, teaching, and analysis suit your sharp mind. 2026 rewards you for speaking up — your voice carries more influence than you realize.',
    love: 'Your critical mind can create friction in relationships. Learning when to analyze and when to simply accept is your growth edge. Not every disagreement needs to be won.',
    health: 'Your throat and digestive system are connected to unexpressed emotions. Speak your truth — swallowing words creates physical tension. Singing, chanting, or voice work can be surprisingly healing.',
    strength: 'analytical precision and truth-seeking courage',
  },
};

// 默认描述（兜底）
const DEFAULT_TRAITS = {
  personality: 'You possess a unique blend of qualities that sets you apart. Your chart suggests hidden depths and untapped potential waiting to be discovered.',
  career: 'Your professional path is influenced by subtle energies this year. Stay open to unexpected opportunities and trust your instincts when making career decisions.',
  love: 'Your relationship patterns are evolving. 2026 brings clarity about what you truly need in a partner.',
  health: 'Pay attention to your body\'s signals this year. Small, consistent health habits will create the biggest transformation.',
  strength: 'unique adaptability and hidden potential',
};

function getStarTraits(star: StarInfo) {
  return STAR_TRAITS[star.name] || DEFAULT_TRAITS;
}

function getPalace(chart: ChartData, cnName: string): PalaceInfo | undefined {
  return chart.palaces.find(p => p.name === cnName);
}

// 根据命盘数据生成完整报告
export function generateTemplateReading(chart: ChartData): string {
  const lifePalace = getPalace(chart, '命宫');
  const careerPalace = getPalace(chart, '事业');
  const wealthPalace = getPalace(chart, '财帛');
  const marriagePalace = getPalace(chart, '夫妻');
  const healthPalace = getPalace(chart, '疾厄');
  const spiritPalace = getPalace(chart, '福德');

  const mainStars = lifePalace?.majorStars || [];
  const starNames = mainStars.map(s => s.name).join(' and ') || 'mysterious stars';
  const primaryStar = mainStars[0];
  const secondaryStar = mainStars[1];
  const primaryTraits = primaryStar ? getStarTraits(primaryStar) : DEFAULT_TRAITS;
  const secondaryTraits = secondaryStar ? getStarTraits(secondaryStar) : null;

  // 检查哪些宫位有化忌/化禄等四化
  const hasMutagen = (palace?: PalaceInfo) => palace?.majorStars.some(s => s.mutagen);
  const careerStarNames = careerPalace?.majorStars.map(s => s.name).join(' and ') || 'subtle influences';
  const marriageStarNames = marriagePalace?.majorStars.map(s => s.name).join(' and ') || 'gentle energies';
  const healthStarNames = healthPalace?.majorStars.map(s => s.name).join(' and ') || 'background forces';
  const spiritStarNames = spiritPalace?.majorStars.map(s => s.name).join(' and ') || 'quiet wisdom';

  // 生成关键月份（基于是否有四化）
  const hasLifeMutagen = hasMutagen(lifePalace);
  const hasCareerMutagen = hasMutagen(careerPalace);
  const hasMarriageMutagen = hasMutagen(marriagePalace);

  let sections: string[] = [];

  // === Section 1: WHO YOU ARE ===
  let whoYouAre = `## YOUR PURPLE STAR READING\n\n### 1. WHO YOU ARE\n\n`;
  whoYouAre += `Your Life Palace is illuminated by ${starNames} — and this combination tells a powerful story about who you are at your core.\n\n`;
  whoYouAre += primaryTraits.personality + '\n\n';
  if (secondaryTraits) {
    whoYouAre += `The presence of ${secondaryStar!.name} adds another dimension: ${secondaryTraits.strength}. Together, these stars create someone who is both ${primaryTraits.strength.split(' and ')[0]} and ${secondaryTraits.strength.split(' and ')[0]} — a rare and compelling combination.\n\n`;
  }
  if (spiritPalace && spiritPalace.majorStars.length > 0) {
    const spiritTraits = getStarTraits(spiritPalace.majorStars[0]);
    whoYouAre += `Your Spirit Palace, governed by ${spiritStarNames}, reveals your inner world: ${spiritTraits.strength} guides your private thoughts and deepest aspirations.\n\n`;
  }
  sections.push(whoYouAre);

  // === Section 2: CAREER & MONEY ===
  let career = `### 2. CAREER & MONEY\n\n`;
  if (careerPalace && careerPalace.majorStars.length > 0) {
    const careerTraits = getStarTraits(careerPalace.majorStars[0]);
    career += `Your Career Palace holds ${careerStarNames}, pointing toward ${careerTraits.strength} as your professional superpowers.\n\n`;
    career += careerTraits.career + '\n\n';
  } else {
    career += `Your Career Palace is currently empty of major stars — this doesn't mean weakness, but rather that your career success depends heavily on the people and environments you choose. You are a mirror that amplifies whatever energy surrounds you, so choose your professional circle wisely in 2026.\n\n`;
  }
  if (wealthPalace && wealthPalace.majorStars.length > 0) {
    const wealthTraits = getStarTraits(wealthPalace.majorStars[0]);
    career += `Your Wealth Palace, influenced by ${wealthPalace.majorStars.map(s => s.name).join(' and ')}, suggests: ${wealthTraits.career}\n\n`;
  } else {
    career += `With an empty Wealth Palace, your financial success flows through your relationships and career rather than through independent wealth-building. Focus on maximizing your earning power through skill development and strategic positioning.\n\n`;
  }
  if (hasCareerMutagen) {
    career += `**Important:** Your Career Palace carries transformation energy this year — expect pivotal career moments, especially between March and July.\n\n`;
  }
  sections.push(career);

  // === Section 3: LOVE & RELATIONSHIPS ===
  let love = `### 3. LOVE & RELATIONSHIPS\n\n`;
  if (marriagePalace && marriagePalace.majorStars.length > 0) {
    const loveTraits = getStarTraits(marriagePalace.majorStars[0]);
    love += `Your Marriage Palace is governed by ${marriageStarNames}, revealing deep patterns in how you love and connect.\n\n`;
    love += loveTraits.love + '\n\n';
  } else {
    love += `Your Marriage Palace has no major stars — this suggests your relationship path is shaped more by personal choices than by destiny. You have unusual freedom in love, but also unusual responsibility. Choose consciously.\n\n`;
  }
  if (hasMarriageMutagen) {
    love += `**2026 Alert:** Powerful transformation energy activates your relationship sector this year. Whether single or partnered, expect significant shifts in how you understand love and partnership. The period between May and September is especially charged.\n\n`;
  } else {
    love += `In 2026, your love life benefits from patience and intentionality. The most meaningful connections develop slowly — rushing leads nowhere worth going.\n\n`;
  }
  sections.push(love);

  // === Section 4: HEALTH & WELLNESS ===
  let health = `### 4. HEALTH & WELLNESS\n\n`;
  if (healthPalace && healthPalace.majorStars.length > 0) {
    const healthTraits = getStarTraits(healthPalace.majorStars[0]);
    health += `With ${healthStarNames} in your Health Palace: ${healthTraits.health}\n\n`;
  } else {
    health += `Your Health Palace is quiet this year — generally a positive sign. Maintain your current health routines and pay extra attention during seasonal transitions.\n\n`;
  }
  health += primaryTraits.health + '\n\n';
  sections.push(health);

  // === Section 5: KEY DATES ===
  let keyDates = `### 5. KEY DATES & ADVICE FOR 2026\n\n`;
  keyDates += `Based on the transformation energies in your chart, here are the months to watch:\n\n`;

  if (hasLifeMutagen) {
    keyDates += `**March - April:** Your personal energy peaks. Major decisions made now carry extra weight. Trust your instincts — they are sharper than usual.\n\n`;
  }
  if (hasCareerMutagen) {
    keyDates += `**May - July:** Career transformation window. Be ready to seize unexpected opportunities. The moves you make during this period define the next three years.\n\n`;
  }
  if (hasMarriageMutagen) {
    keyDates += `**June - September:** Relationship intensity rises. Whether it's a new connection or a deepening of an existing one, love demands your full attention.\n\n`;
  }
  if (!hasLifeMutagen && !hasCareerMutagen && !hasMarriageMutagen) {
    keyDates += `**April - May:** A window of clarity opens. Use this time for important decisions — your judgment is unusually sharp.\n\n`;
    keyDates += `**August - September:** Social energy peaks. New connections made now can become long-term allies.\n\n`;
  }
  keyDates += `**October - November:** A period of consolidation. Review what you've built and prepare for the year ahead.\n\n`;

  keyDates += `**Your One Piece of Advice:** With ${starNames} guiding your chart, remember this — your greatest power lies in ${primaryTraits.strength}. When in doubt this year, lean into that gift. The stars have already shown you who you are. Now it's time to live it fully.`;

  sections.push(keyDates);

  return sections.join('');
}
