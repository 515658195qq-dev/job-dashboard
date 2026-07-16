import Link from 'next/link';
import type { JobWithScore } from '@/lib/types';
import { ScoreRing } from './ScoreRing';
import { PriorityBadge } from './PriorityBadge';

export function JobCard({ job, rank }: { job: JobWithScore; rank: number }) {
  const s = job.score;
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-bold text-gray-300">#{rank}</span>
            {s && <PriorityBadge priority={s.priority} />}
          </div>
          <h3 className="font-semibold text-gray-900 truncate">{job.title}</h3>
          <p className="text-sm text-gray-500 font-medium truncate">{job.company}</p>
          <p className="text-xs text-gray-400 mt-0.5">
            {job.location}{job.salary && ` · ${job.salary}`}
          </p>
        </div>
        {s && <ScoreRing score={s.opportunity_score} size={68} label="机会分" />}
      </div>

      {s && (
        <div className="grid grid-cols-3 gap-2">
          {[
            { val: s.interview_probability, label: '面试概率', color: 'text-blue-600' },
            { val: s.fit_score, label: '匹配度', color: 'text-purple-600' },
            { val: s.ats_gain, label: 'ATS 增益', color: 'text-orange-500', prefix: '+' },
          ].map(({ val, label, color, prefix }) => (
            <div key={label} className="bg-gray-50 rounded-lg p-2 text-center">
              <p className={`text-base font-bold ${color}`}>{prefix}{val}</p>
              <p className="text-xs text-gray-400">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 mt-auto">
        <Link
          href={`/jobs/${job.id}`}
          className="flex-1 text-center text-sm font-medium py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors"
        >
          查看详情
        </Link>
        <a
          href={job.url} target="_blank" rel="noopener noreferrer"
          className="flex-1 text-center text-sm font-medium py-2 rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
        >
          前往投递 ↗
        </a>
      </div>
    </div>
  );
}
