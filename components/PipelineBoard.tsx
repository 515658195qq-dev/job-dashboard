import Link from 'next/link';
import type { JobWithScore, PipelineStatus } from '@/lib/types';

const STAGES: { status: PipelineStatus; label: string; bg: string }[] = [
  { status: 'interested',     label: '感兴趣',   bg: 'bg-gray-50' },
  { status: 'applied',        label: '已投递',   bg: 'bg-blue-50' },
  { status: 'screen',         label: '初筛电话', bg: 'bg-indigo-50' },
  { status: 'hiring_manager', label: 'HM 面试',  bg: 'bg-purple-50' },
  { status: 'panel',          label: '技术面试', bg: 'bg-orange-50' },
  { status: 'final',          label: '终面',     bg: 'bg-amber-50' },
  { status: 'offer',          label: 'Offer 🎉', bg: 'bg-green-50' },
  { status: 'rejected',       label: '已拒绝',   bg: 'bg-red-50' },
];

export function PipelineBoard({ jobs }: { jobs: JobWithScore[] }) {
  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-3 min-w-max">
        {STAGES.map(stage => {
          const stageJobs = jobs.filter(j => j.pipeline?.status === stage.status);
          return (
            <div key={stage.status} className="w-52 flex-shrink-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-gray-700">{stage.label}</span>
                <span className="text-xs bg-white border border-gray-200 rounded-full px-2 py-0.5 text-gray-500">{stageJobs.length}</span>
              </div>
              <div className={`${stage.bg} rounded-xl p-2 min-h-24 space-y-2`}>
                {stageJobs.map(job => (
                  <Link key={job.id} href={`/jobs/${job.id}`}
                    className="block bg-white rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <p className="text-xs font-semibold text-gray-900 truncate">{job.title}</p>
                    <p className="text-xs text-gray-500 truncate">{job.company}</p>
                    {job.score && (
                      <p className="text-xs font-bold text-gray-600 mt-1">{job.score.opportunity_score} pts</p>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
