import { NextResponse } from 'next/server';
import { getAllJobs, getTopJobs } from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const top = searchParams.get('top');
  const jobs = top ? getTopJobs(Number(top)) : getAllJobs();
  return NextResponse.json(jobs);
}
