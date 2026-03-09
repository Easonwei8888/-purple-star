import { NextRequest, NextResponse } from 'next/server';
import { generateChart, buildFreeReadingPrompt } from '@/lib/astro';

export async function POST(req: NextRequest) {
  try {
    const { birthday, hour, gender } = await req.json();

    if (!birthday || hour === undefined || !gender) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // 验证日期格式
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(birthday)) {
      return NextResponse.json({ error: 'Invalid date format' }, { status: 400 });
    }

    const hourIndex = parseInt(hour, 10);
    if (isNaN(hourIndex) || hourIndex < 0 || hourIndex > 11) {
      return NextResponse.json({ error: 'Invalid hour' }, { status: 400 });
    }

    // 生成命盘
    const chart = generateChart(birthday, hourIndex, gender as 'male' | 'female');

    // 生成免费概要prompt（前端可选择调用AI或使用模板）
    const freePrompt = buildFreeReadingPrompt(chart);

    // 获取命宫主星信息用于简单概要
    const lifePalace = chart.palaces.find(p => p.name === '命宫');
    const mainStars = lifePalace?.majorStars || [];

    return NextResponse.json({
      chart,
      mainStars,
      freePrompt,
    });
  } catch (error) {
    console.error('Chart generation error:', error);
    return NextResponse.json({ error: 'Failed to generate chart' }, { status: 500 });
  }
}
