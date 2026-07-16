'use client';
import { useState } from 'react';
import type { PipelineStatus } from '@/lib/types';

const STAGES: { value: PipelineStatus; label: string }[] = [
  { value: 'interested',    label: '感兴趣' },
  { value: 'applied',       label: '已投递' },
  { value: 'screen',        label: '初筛电话' },
  { value: 'hiring_manager',label: 'HM 面试' },
  { value: 'panel',         label: '技术面试' },
  { value: 'final',         label: '终面' },
  { value: 'offer',         label: 'Offer 🎉' },
  { value: 'rejected',      label: '已拒绝' },
];

export function PipelineStatusButton({ jobId, currentStatus }: { jobId: string; currentStatus?: PipelineStatus }) {
  const [status, setStatus] = useState<PipelineStatus>(currentStatus ?? 'interested');
  const [open, setOpen] = useState(false);

  async function update(next: PipelineStatus) {
    await fetch('/api/pipeline', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ job_id: jobId, status: next }),
    });
    setStatus(next);
    setOpen(false);
  }

  const current = STAGES.find(s => s.value === status);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="px-4 py-2 text-sm font-medium rounded-lg border border-gray-200 text-gray-700 hover:bg-gray-50 transition-colors"
      >
        {current?.label ?? '追踪状态'} ▾
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 bg-white rounded-xl border border-gray-100 shadow-lg z-20 py-1 w-44">
          {STAGES.map(s => (
            <button
              key={s.value} onClick={() => update(s.value)}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors ${s.value === status ? 'font-semibold text-gray-900' : 'text-gray-500'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
