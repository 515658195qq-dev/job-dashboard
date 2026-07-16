import { NextRequest, NextResponse } from 'next/server';
import { upsertPipeline, getAllPipelineJobs } from '@/lib/db';
import type { PipelineStatus } from '@/lib/types';

export async function GET() {
  return NextResponse.json(getAllPipelineJobs());
}

export async function PUT(request: NextRequest) {
  const { job_id, status, notes } = await request.json() as {
    job_id?: string; status?: string; notes?: string;
  };
  if (!job_id || !status) return NextResponse.json({ error: 'job_id and status required' }, { status: 400 });
  upsertPipeline(job_id, status as PipelineStatus, notes);
  return NextResponse.json({ success: true });
}
