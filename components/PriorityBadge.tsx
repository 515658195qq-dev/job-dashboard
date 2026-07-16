import type { Priority } from '@/lib/types';

const MAP: Record<Priority, { label: string; cls: string }> = {
  apply_today: { label: '今日投递', cls: 'bg-green-100 text-green-800 border-green-200' },
  apply_week:  { label: '本周投递', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  optional:    { label: '可选',     cls: 'bg-gray-100 text-gray-600 border-gray-200' },
  avoid:       { label: '不推荐',   cls: 'bg-red-100 text-red-700 border-red-200' },
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  const cfg = MAP[priority] ?? MAP.optional;
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.cls}`}>
      {cfg.label}
    </span>
  );
}
