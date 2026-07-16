import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getJobById } from '@/lib/db';
import { ScoreRing } from '@/components/ScoreRing';
import { PriorityBadge } from '@/components/PriorityBadge';
import { ATSKeywords } from '@/components/ATSKeywords';
import { PipelineStatusButton } from '@/components/PipelineStatusButton';

export const dynamic = 'force-dynamic';

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const job = getJobById(id);
  if (!job) notFound();
  const score = job.score;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <Link href="/" className="text-sm text-gray-400 hover:text-gray-600">← 返回首页</Link>

      {/* Header Card */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            {score && <div className="mb-2"><PriorityBadge priority={score.priority} /></div>}
            <h1 className="text-xl font-bold text-gray-900">{job.title}</h1>
            <p className="text-gray-600 font-medium">{job.company}</p>
            <p className="text-sm text-gray-400 mt-0.5">
              {job.location}{job.salary && ` · ${job.salary}`}
            </p>
          </div>
          {score && <ScoreRing score={score.opportunity_score} size={80} label="综合机会分" />}
        </div>
        <div className="flex gap-3 mt-4">
          <a
            href={job.url} target="_blank" rel="noopener noreferrer"
            className="flex-1 text-center text-sm font-medium py-2.5 rounded-lg bg-gray-900 text-white hover:bg-gray-700 transition-colors"
          >
            前往投递 ↗
          </a>
          <PipelineStatusButton jobId={job.id} currentStatus={job.pipeline?.status} />
        </div>
      </div>

      {score && (
        <>
          {/* 6 Scores */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: '面试概率',   val: score.interview_probability,  color: 'text-blue-600' },
              { label: '候选人匹配', val: score.fit_score,               color: 'text-purple-600' },
              { label: '赞助友好度', val: score.sponsorship_score,        color: 'text-teal-600' },
              { label: '当前 ATS',  val: score.ats_current,              color: 'text-gray-500' },
              { label: 'ATS 优化后', val: score.ats_potential,            color: 'text-orange-500' },
              { label: '申请 ROI',  val: score.roi_score,                color: 'text-rose-500' },
            ].map(({ label, val, color }) => (
              <div key={label} className="bg-white rounded-xl border border-gray-100 shadow-sm p-3 text-center">
                <p className={`text-2xl font-bold ${color}`}>{val}</p>
                <p className="text-xs text-gray-400 mt-0.5">{label}</p>
              </div>
            ))}
          </div>

          {/* Analysis */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
            <section>
              <h3 className="font-semibold text-gray-900 mb-2">面试概率分析</h3>
              <p className="text-sm text-gray-600 leading-relaxed">{score.reasoning}</p>
            </section>

            <section>
              <h3 className="font-semibold text-gray-900 mb-2">优势</h3>
              <ul className="space-y-1.5">
                {score.strengths.map((str) => (
                  <li key={str} className="flex gap-2 text-sm text-gray-600">
                    <span className="text-green-500 shrink-0">✓</span>{str}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="font-semibold text-gray-900 mb-2">风险 / 不确定因素</h3>
              <ul className="space-y-1.5">
                {score.risks.map((risk) => (
                  <li key={risk} className="flex gap-2 text-sm text-gray-600">
                    <span className="text-amber-500 shrink-0">⚠</span>{risk}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <h3 className="font-semibold text-gray-900 mb-2">
                ATS 关键词缺口
                <span className="ml-2 text-xs font-normal text-gray-400">投递前加入简历</span>
              </h3>
              <ATSKeywords keywords={score.ats_keywords} />
            </section>

            <section>
              <h3 className="font-semibold text-gray-900 mb-2">作品集推荐</h3>
              <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                <p className="text-sm font-semibold text-gray-800">推荐展示：{score.portfolio_rec.project}</p>
                <div>
                  <p className="text-xs text-gray-500 mb-1.5">面试谈资</p>
                  <ul className="space-y-1">
                    {score.portfolio_rec.talking_points.map((pt) => (
                      <li key={pt} className="flex gap-2 text-sm text-gray-600">
                        <span className="text-blue-400 shrink-0">→</span>{pt}
                      </li>
                    ))}
                  </ul>
                </div>
                {score.portfolio_rec.portfolio_weaknesses.length > 0 && (
                  <div>
                    <p className="text-xs text-gray-500 mb-1.5">作品集改进建议</p>
                    <ul className="space-y-1">
                      {score.portfolio_rec.portfolio_weaknesses.map((w) => (
                        <li key={w} className="flex gap-2 text-sm text-gray-400">
                          <span className="shrink-0">○</span>{w}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
