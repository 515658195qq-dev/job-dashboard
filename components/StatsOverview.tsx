interface Stats {
  todayCount: number;
  avgScore: number;
  predictedInterviews: number;
  appliedCount: number;
  activePipelines: number;
}

const ITEMS = [
  { key: 'todayCount' as const,          label: '今日新职位',    icon: '🔍' },
  { key: 'avgScore' as const,            label: '平均机会分',    icon: '⭐' },
  { key: 'predictedInterviews' as const, label: '预计面试机会',  icon: '🎯' },
  { key: 'appliedCount' as const,        label: '已投递',        icon: '📤' },
  { key: 'activePipelines' as const,     label: '进行中',        icon: '📊' },
];

export function StatsOverview({ stats }: { stats: Stats }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
      {ITEMS.map(({ key, label, icon }) => (
        <div key={key} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 text-center">
          <div className="text-2xl mb-1">{icon}</div>
          <div className="text-2xl font-bold text-gray-900">{stats[key]}</div>
          <div className="text-xs text-gray-400 mt-0.5">{label}</div>
        </div>
      ))}
    </div>
  );
}
