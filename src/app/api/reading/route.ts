import { NextRequest, NextResponse } from 'next/server';
import { generateTemplateReading } from '@/lib/reading-template';
import type { ChartData } from '@/lib/astro';

export async function POST(req: NextRequest) {
  try {
    const { chart } = (await req.json()) as { chart: ChartData };

    if (!chart || !chart.palaces) {
      return NextResponse.json({ error: 'Missing chart data' }, { status: 400 });
    }

    // 用模板引擎生成个性化报告（不依赖外部 API）
    // 后续可替换为 AI 生成
    const reading = generateTemplateReading(chart);

    return NextResponse.json({ reading });
  } catch (error) {
    console.error('Reading generation error:', error);
    return NextResponse.json({ error: 'Failed to generate reading' }, { status: 500 });
  }
}
