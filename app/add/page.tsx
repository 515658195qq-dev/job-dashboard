'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AddJobPage() {
  const router = useRouter();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim() }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? '添加失败，请稍后再试');
        return;
      }

      router.push(`/jobs/${data.job_id}`);
    } catch {
      setError('网络错误，请检查连接后重试');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900">手动添加职位</h1>
      <p className="text-sm text-gray-400 mt-1 mb-6">
        粘贴职位链接，Claude 会自动抓取并评分
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <input
            type="url"
            required
            placeholder="https://linkedin.com/jobs/view/..."
            value={url}
            onChange={e => setUrl(e.target.value)}
            disabled={loading}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-white text-sm
                       placeholder:text-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-900/10
                       disabled:opacity-50"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !url.trim()}
          className="w-full py-3 rounded-xl text-sm font-semibold transition-colors
                     bg-gray-900 text-white hover:bg-gray-700
                     disabled:bg-gray-200 disabled:text-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Claude 分析中...' : '分析此职位'}
        </button>
      </form>

      {error && (
        <div className="mt-4 px-4 py-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-600">
          {error}
        </div>
      )}

      {loading && (
        <p className="mt-4 text-center text-sm text-gray-400 animate-pulse">
          正在抓取页面并让 Claude 评分，大约需要 10-20 秒...
        </p>
      )}
    </div>
  );
}
