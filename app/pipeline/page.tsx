import { getAllPipelineJobs } from '@/lib/db';
import { PipelineBoard } from '@/components/PipelineBoard';

export const dynamic = 'force-dynamic';

export default function PipelinePage() {
  const jobs = getAllPipelineJobs();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Pipeline</h1>
        <p className="text-sm text-gray-400 mt-1">拖动卡片或在详情页更新进度</p>
      </div>

      {jobs.length > 0 ? (
        <PipelineBoard jobs={jobs} />
      ) : (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
          <div className="text-4xl mb-3">📋</div>
          <p className="font-medium text-gray-700">Pipeline 为空</p>
          <p className="text-sm text-gray-400 mt-1">在职位详情页点击"标记状态"将职位加入 Pipeline</p>
        </div>
      )}
    </div>
  );
}
