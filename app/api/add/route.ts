import { NextRequest, NextResponse } from 'next/server';
import { scrapeJobUrl } from '@/lib/scraper';
import { scoreJob } from '@/lib/claude';
import { insertJob, insertScore, jobExistsByUrl } from '@/lib/db';

export async function POST(request: NextRequest) {
  const { url } = await request.json() as { url?: string };
  if (!url?.trim()) return NextResponse.json({ error: 'URL required' }, { status: 400 });

  if (jobExistsByUrl(url)) return NextResponse.json({ error: '该职位已存在' }, { status: 409 });

  const job = await scrapeJobUrl(url);
  if (!job) return NextResponse.json({ error: '无法解析该链接，请确认 URL 有效' }, { status: 422 });

  insertJob(job);
  const score = await scoreJob(job.id, job.title, job.company, job.location, job.salary, job.description);
  insertScore(score);

  return NextResponse.json({ job_id: job.id, score });
}
