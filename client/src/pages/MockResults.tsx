import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { fetchMockResults } from '../api/client';
import { TrendingUp, Plus, Target } from 'lucide-react';

export default function MockResults() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    fetchMockResults().then(setData);
  }, []);

  if (!data) return <div className="flex items-center justify-center h-full"><div className="text-white/40 animate-pulse">加载中...</div></div>;

  const { results, trend, latest_total, pass_probability } = data;

  return (
    <div className="space-y-6 animate-in max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white tracking-wider">模考成绩</h1>
        <Link
          to="/mock/new"
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-orange/15 border border-brand-orange/30 text-brand-orange text-sm font-medium hover:bg-brand-orange/20 transition"
        >
          <Plus size={16} /> 记录模考
        </Link>
      </div>

      {/* Pass Probability + Latest */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass p-5">
          <div className="text-xs text-white/30 mb-2">最新总分</div>
          <div className="text-3xl font-bold text-white">
            {latest_total ? latest_total : '--'}
          </div>
          <div className="text-xs text-white/20 mt-1">
            {latest_total && latest_total >= 425
              ? '✅ 已达到过线水平'
              : latest_total
              ? `距425分还差 ${425 - latest_total} 分`
              : '尚未模考'}
          </div>
        </div>
        <div className="glass p-5">
          <div className="text-xs text-white/30 mb-2">过线概率</div>
          <div className="text-3xl font-bold text-brand-orange">
            {pass_probability ? `${Math.round(pass_probability * 100)}%` : '--'}
          </div>
          <div className="text-xs text-white/20 mt-1">
            {pass_probability && pass_probability >= 0.7
              ? '📈 趋势良好'
              : '继续按计划执行'}
          </div>
        </div>
      </div>

      {/* Trend Chart (Simple SVG) */}
      {trend && trend.total.length > 1 && (
        <div className="glass p-5">
          <h3 className="text-sm font-medium text-white/50 mb-4 flex items-center gap-2">
            <TrendingUp size={14} /> 总分趋势
          </h3>
          <div className="h-48">
            <ScoreLineChart
              data={trend.total}
              dates={trend.dates}
              baseline={425}
            />
          </div>
          <div className="flex gap-4 mt-3 text-[10px]">
            <span className="flex items-center gap-1 text-white/30"><span className="w-3 h-0.5 bg-brand-orange inline-block" /> 总分</span>
            <span className="flex items-center gap-1 text-white/30"><span className="w-3 h-0.5 bg-brand-green inline-block" /> 425分线</span>
          </div>
        </div>
      )}

      {/* History List */}
      <div className="glass p-5">
        <h3 className="text-sm font-medium text-white/50 mb-4">历史记录</h3>
        {results.length === 0 ? (
          <p className="text-sm text-white/20 text-center py-8">还没有模考记录，点击右上角按钮开始</p>
        ) : (
          <div className="space-y-3">
            {results.map((r: any, i: number) => (
              <motion.div
                key={r.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`p-4 rounded-xl border ${
                  r.total_score >= 425 ? 'border-brand-green/20 bg-brand-green/5' : 'border-white/5 bg-white/[0.02]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-white/60">{r.exam_date}</span>
                  <span className={`text-lg font-bold ${r.total_score >= 425 ? 'text-brand-green' : 'text-brand-orange'}`}>
                    {r.total_score} 分
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {[
                    { label: '听力', score: r.listening_score, target: 149 },
                    { label: '阅读', score: r.reading_score, target: 149 },
                    { label: '写作', score: r.writing_score, target: 64 },
                    { label: '翻译', score: r.translation_score, target: 64 },
                  ].map(m => (
                    <div key={m.label} className="text-center">
                      <div className="text-[10px] text-white/30 mb-1">{m.label}</div>
                      <div className={`text-sm font-medium ${m.score >= m.target ? 'text-brand-green' : 'text-white/70'}`}>
                        {m.score}
                      </div>
                      <div className="text-[9px] text-white/15">{m.target}+</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreLineChart({ data, dates, baseline }: { data: number[]; dates: string[]; baseline: number }) {
  if (data.length < 2) return null;

  const maxVal = Math.max(...data, baseline) * 1.15;
  const minVal = Math.min(...data, baseline) * 0.85;
  const range = maxVal - minVal;
  const w = 700; const h = 160;
  const padX = 50; const padY = 20;
  const chartW = w - padX * 2; const chartH = h - padY * 2;

  const points = data.map((v, i) => ({
    x: padX + (i / (data.length - 1)) * chartW,
    y: padY + chartH - ((v - minVal) / range) * chartH,
  }));

  const pathD = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const baseY = padY + chartH - ((baseline - minVal) / range) * chartH;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map(f => {
        const y = padY + chartH * (1 - f);
        return (
          <g key={f}>
            <line x1={padX} y1={y} x2={w - padX} y2={y} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
            <text x={padX - 8} y={y + 4} textAnchor="end" className="text-[9px]" fill="rgba(255,255,255,0.2)">
              {Math.round(minVal + f * range)}
            </text>
          </g>
        );
      })}

      {/* Baseline */}
      <line x1={padX} y1={baseY} x2={w - padX} y2={baseY} stroke="#00C853" strokeWidth="1.5" strokeDasharray="6,3" />
      <text x={w - padX + 4} y={baseY + 4} className="text-[9px]" fill="#00C853">425</text>

      {/* Score line */}
      <path d={pathD} fill="none" stroke="#FF6B35" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Data points */}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={p.x} cy={p.y} r="4" fill="#FF6B35" />
          <circle cx={p.x} cy={p.y} r="8" fill="rgba(255,107,53,0.15)" />
          <text x={p.x} y={p.y - 10} textAnchor="middle" className="text-[9px] font-bold" fill="#FF6B35">
            {data[i]}
          </text>
        </g>
      ))}

      {/* X-axis labels */}
      {dates.map((d, i) => {
        const x = padX + (i / (dates.length - 1)) * chartW;
        return (
          <text key={i} x={x} y={h - 4} textAnchor="middle" className="text-[8px]" fill="rgba(255,255,255,0.15)">
            {d === 'baseline' ? '起点' : d.slice(5)}
          </text>
        );
      })}
    </svg>
  );
}
