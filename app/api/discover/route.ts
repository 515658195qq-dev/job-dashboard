import { NextResponse } from 'next/server';
import { fetchNewJobs } from '@/lib/jsearch';
import { scoreJob } from '@/lib/claude';
import { getAllJobs, insertJob, insertScore, jobExistsByUrl } from '@/lib/db';

export async function POST() {
  try {
    const existing = getAllJobs();
    const existingUrls = new Set(existing.map(j => j.url));

    const newJobs = await fetchNewJobs(existingUrls);
    let scored = 0;
    const errors: string[] = [];

    for (const job of newJobs) {
      if (jobExistsByUrl(job.url)) continue;
      insertJob(job);
      try {
        const score = await scoreJob(job.id, job.title, job.company, job.location, job.salary, job.description);
        insertScore(score);
        scored++;
      } catch (err) {
        errors.push(`${job.company} — ${job.title}: ${(err as Error).message}`);
      }
    }

    return NextResponse.json({ found: newJobs.length, scored, errors: errors.slice(0, 3) });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
