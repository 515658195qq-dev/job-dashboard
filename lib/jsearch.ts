import axios from 'axios';
import type { Job } from './types';
import { randomUUID } from 'crypto';

const BASE_URL = 'https://jsearch.p.rapidapi.com/search';
const HEADERS = {
  'X-RapidAPI-Key': process.env.RAPIDAPI_KEY!,
  'X-RapidAPI-Host': 'jsearch.p.rapidapi.com',
};

// Only 3 queries to conserve free tier (200 requests/month)
const SEARCH_QUERIES = [
  'Senior Product Designer',
  'Senior UX Designer',
  'Staff Product Designer',
];

interface RawJob {
  job_id: string;
  employer_name: string;
  job_title: string;
  job_city: string | null;
  job_state: string | null;
  job_country: string;
  job_is_remote: boolean;
  job_posted_at_datetime_utc: string;
  job_apply_link: string;
  job_description: string;
  job_min_salary: number | null;
  job_max_salary: number | null;
  job_salary_currency: string | null;
}

function isWithinSevenDays(postedAt: string): boolean {
  const posted = new Date(postedAt);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);
  return posted >= cutoff;
}

function formatSalary(min: number | null, max: number | null, currency: string | null): string | null {
  if (!min && !max) return null;
  const c = currency ?? 'USD';
  if (min && max) return `$${Math.round(min / 1000)}k–$${Math.round(max / 1000)}k`;
  if (min) return `$${Math.round(min / 1000)}k+ ${c}`;
  if (max) return `Up to $${Math.round(max / 1000)}k ${c}`;
  return null;
}

function buildLocation(r: RawJob): string {
  if (r.job_is_remote) return 'Remote, US';
  const parts = [r.job_city, r.job_state].filter(Boolean);
  return parts.join(', ') || r.job_country;
}

const EXCLUDED_TITLE_TERMS = ['graphic', 'marketing', 'visual design', 'junior', 'intern', 'entry level'];

function isTitleExcluded(title: string): boolean {
  const lower = title.toLowerCase();
  return EXCLUDED_TITLE_TERMS.some(term => lower.includes(term));
}

async function queryJSearch(query: string, location: string): Promise<RawJob[]> {
  try {
    const res = await axios.get(BASE_URL, {
      headers: HEADERS,
      params: { query: `${query} ${location}`, page: 1, num_pages: 1, date_posted: 'week' },
      timeout: 15000,
    });
    return (res.data?.data as RawJob[]) ?? [];
  } catch (err) {
    console.error(`JSearch failed for "${query} ${location}":`, (err as Error).message);
    return [];
  }
}

export async function fetchNewJobs(existingUrls: Set<string>): Promise<Job[]> {
  const results: Job[] = [];
  const seenUrls = new Set<string>(existingUrls);

  for (const query of SEARCH_QUERIES) {
    for (const location of ['remote United States', 'Atlanta Georgia United States']) {
      const raw = await queryJSearch(query, location);

      for (const r of raw) {
        if (!r.job_apply_link) continue;
        if (seenUrls.has(r.job_apply_link)) continue;
        if (!isWithinSevenDays(r.job_posted_at_datetime_utc)) continue;
        if (isTitleExcluded(r.job_title)) continue;

        seenUrls.add(r.job_apply_link);
        results.push({
          id: randomUUID(),
          title: r.job_title,
          company: r.employer_name,
          location: buildLocation(r),
          salary: formatSalary(r.job_min_salary, r.job_max_salary, r.job_salary_currency),
          url: r.job_apply_link,
          description: r.job_description,
          source: 'jsearch',
          raw_data: JSON.stringify(r),
          created_at: new Date().toISOString(),
        });
      }
    }
  }

  return results;
}
