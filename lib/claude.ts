import Anthropic from '@anthropic-ai/sdk';
import type { Score } from './types';
import { CANDIDATE_PROFILE } from './profile';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function buildPrompt(
  title: string,
  company: string,
  location: string,
  salary: string | null,
  description: string
): string {
  const loc = location.toLowerCase();
  const locationBonus =
    loc.includes('atlanta') ? 10
    : loc.includes('georgia') || loc.includes(', ga') ? 7
    : loc.includes('east coast') || loc.includes('new york') || loc.includes('boston') ? 4
    : 0;

  return `
CANDIDATE PROFILE:
${CANDIDATE_PROFILE}

JOB OPPORTUNITY:
Title: ${title}
Company: ${company}
Location: ${location}${locationBonus > 0 ? ` [LOCATION BONUS: +${locationBonus} to opportunity_score]` : ''}
Salary: ${salary ?? 'Not specified'}
Description:
${description.slice(0, 4000)}

TASK: Score this job for the candidate. The PRIMARY metric is interview_probability — how likely will this specific candidate get an interview, based on genuine experience match NOT keyword overlap.

Return ONLY valid JSON (no markdown fences, no explanation). Use this exact structure:

{
  "opportunity_score": <integer 0-100: weighted formula = (interview_probability×0.40) + (fit_score×0.25) + (ats_gain×0.15) + (sponsorship_score×0.10) + (location_preference×0.10 where Atlanta=100, GA=70, EastCoast=40, Remote=60, Other=30), round to integer, add ${locationBonus} if location bonus applies>,
  "fit_score": <integer 0-100: genuine domain experience alignment — Enterprise SaaS, Marketplace, AI, Platform, Design Systems carry heavy weight; keyword presence alone does NOT>,
  "interview_probability": <integer 0-100: PRIMARY METRIC — likelihood of getting interview considering: candidate's 6yr seniority vs role level, company hiring culture, B2B/enterprise experience relevance, AI product experience, portfolio relevance. Be realistic, not optimistic>,
  "ats_current": <integer 0-100: current resume match to this JD's ATS requirements without any changes>,
  "ats_potential": <integer 0-100: projected match after targeted keyword tailoring — cap gain at realistic +15>,
  "ats_gain": <integer: ats_potential minus ats_current>,
  "sponsorship_score": <integer 0-100: H1B friendliness — large global tech companies score 60-80, small US-only startups score 20-40, known H1B sponsors score 80+>,
  "roi_score": <integer 0-100: (interview_probability × career_growth_potential × compensation_potential) / competition_level, normalized>,
  "priority": <"apply_today" if opportunity_score>=80 | "apply_week" if opportunity_score 65-79 | "optional" if 50-64 | "avoid" if <50>,
  "strengths": [<exactly 3 concrete reasons this role fits — be specific, not generic>],
  "risks": [<1-2 honest concerns or gaps — be direct>],
  "ats_keywords": [<5-8 keywords present in JD that are NOT already prominent in candidate's standard resume>],
  "portfolio_rec": {
    "project": "<single most relevant project on zklwork.com for this specific role>",
    "talking_points": ["<specific talking point 1 connecting portfolio to this JD>", "<talking point 2>"],
    "portfolio_weaknesses": ["<1 gap in portfolio for this specific role>"]
  },
  "reasoning": "<2-3 sentences: why interview_probability is this score — cite specific experience matches or gaps>"
}
  `.trim();
}

export async function scoreJob(
  jobId: string,
  title: string,
  company: string,
  location: string,
  salary: string | null,
  description: string
): Promise<Score> {
  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: 'You are an expert hiring strategist and senior Product Design recruiter. You score job opportunities based on genuine candidate fit, not keyword matching. Always respond with only valid JSON.',
    messages: [{ role: 'user', content: buildPrompt(title, company, location, salary, description) }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text.trim() : '';
  const clean = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(clean);
  } catch {
    throw new Error(`Claude returned invalid JSON for ${company} — ${title}: ${text.slice(0, 300)}`);
  }

  return {
    job_id: jobId,
    opportunity_score: Number(parsed.opportunity_score) || 0,
    fit_score: Number(parsed.fit_score) || 0,
    interview_probability: Number(parsed.interview_probability) || 0,
    ats_current: Number(parsed.ats_current) || 0,
    ats_potential: Number(parsed.ats_potential) || 0,
    ats_gain: Number(parsed.ats_gain) || 0,
    sponsorship_score: Number(parsed.sponsorship_score) || 0,
    roi_score: Number(parsed.roi_score) || 0,
    priority: (parsed.priority as Score['priority']) || 'optional',
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths as string[] : [],
    risks: Array.isArray(parsed.risks) ? parsed.risks as string[] : [],
    ats_keywords: Array.isArray(parsed.ats_keywords) ? parsed.ats_keywords as string[] : [],
    portfolio_rec: (parsed.portfolio_rec as Score['portfolio_rec']) || {
      project: '',
      talking_points: [],
      portfolio_weaknesses: [],
    },
    reasoning: String(parsed.reasoning || ''),
    scored_at: new Date().toISOString(),
  };
}
