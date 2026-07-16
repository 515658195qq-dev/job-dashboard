import { getTopJobs, getStats } from '@/lib/db';
import { JobCard } from '@/components/JobCard';
import { StatsOverview } from '@/components/StatsOverview';
import { RefreshButton } from '@/components/RefreshButton';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const topJobs = getTopJobs(5);
  const stats = getStats();

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">今日求职机会</h1>
          <p className="text-sm text-gray-400 mt-1">
            {new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' })}
          </p>
        </div>
        <RefreshButton />
      </div>

      <StatsOverview stats={stats} />

      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Top 5 今日推荐</h2>
        {topJobs.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {topJobs.map((job, i) => (
              <JobCard key={job.id} job={job} rank={i + 1} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <div className="text-4xl mb-3">🎯</div>
            <p className="font-medium text-gray-700">还没有职位数据</p>
            <p className="text-sm text-gray-400 mt-1">点击右上角"刷新今日职位"开始获取推荐</p>
          </div>
        )}
      </div>
    </div>
  );
}
