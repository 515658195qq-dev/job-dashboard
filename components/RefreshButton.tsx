'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function RefreshButton() {
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const router = useRouter();

  async function refresh() {
    setLoading(true);
    setMsg('');
    try {
      const res = await fetch('/api/discover', { method: 'POST' });
      const data = await res.json() as { found?: number; scored?: number; error?: string };
      if (data.error) {
        setMsg(`错误：${data.error}`);
      } else {
        setMsg(`发现 ${data.found} 个职位，已评分 ${data.scored} 个`);
        router.refresh();
      }
    } catch {
      setMsg('网络错误，请重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        onClick={refresh} disabled={loading}
        className="px-4 py-2 text-sm font-medium rounded-lg bg-gray-900 text-white hover:bg-gray-700 disabled:opacity-50 transition-colors"
      >
        {loading ? '搜索中...' : '刷新今日职位'}
      </button>
      {msg && <p className="text-xs text-gray-400">{msg}</p>}
    </div>
  );
}
