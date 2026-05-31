import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { postMockResult } from '../api/client';
import { ArrowLeft, Save } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MockForm() {
  const navigate = useNavigate();
  const today = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    exam_date: today,
    listening_score: '',
    reading_score: '',
    writing_score: '',
    translation_score: '',
    notes: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }));
  };

  const total = [form.listening_score, form.reading_score, form.writing_score, form.translation_score]
    .map(s => Number(s) || 0)
    .reduce((a, b) => a + b, 0);

  const handleSubmit = async () => {
    if (!form.exam_date || !form.listening_score || !form.reading_score || !form.writing_score || !form.translation_score) {
      setError('请填写所有分数');
      return;
    }
    setSaving(true);
    setError('');
    try {
      await postMockResult({
        exam_date: form.exam_date,
        listening_score: Number(form.listening_score),
        reading_score: Number(form.reading_score),
        writing_score: Number(form.writing_score),
        translation_score: Number(form.translation_score),
        notes: form.notes,
      });
      navigate('/mock');
    } catch (e: any) {
      setError(e.message || '保存失败');
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in max-w-xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/mock" className="text-white/30 hover:text-white/60 transition">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-white tracking-wider">记录模考成绩</h1>
      </div>

      <div className="glass p-6 space-y-5">
        {/* Date */}
        <div>
          <label className="text-xs text-white/30 mb-1.5 block">考试日期</label>
          <input
            type="date"
            value={form.exam_date}
            onChange={handleChange('exam_date')}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-orange/40 transition"
          />
        </div>

        {/* Scores */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { key: 'listening_score', label: '🎧 听力分数', hint: '目标 ≥ 149' },
            { key: 'reading_score', label: '📖 阅读分数', hint: '目标 ≥ 149' },
            { key: 'writing_score', label: '✍️ 写作分数', hint: '目标 ≥ 64' },
            { key: 'translation_score', label: '🌏 翻译分数', hint: '目标 ≥ 64' },
          ].map(field => (
            <div key={field.key}>
              <label className="text-xs text-white/30 mb-1.5 block">{field.label}</label>
              <input
                type="number"
                value={(form as any)[field.key]}
                onChange={handleChange(field.key)}
                placeholder={field.hint}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-orange/40 transition"
              />
            </div>
          ))}
        </div>

        {/* Auto-calculated total */}
        <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-sm text-white/40">自动计算总分</span>
            <span className={`text-2xl font-bold ${total >= 425 ? 'text-brand-green' : 'text-brand-orange'}`}>
              {total || '0'} 分
            </span>
          </div>
          <div className="text-xs text-white/20 mt-1">
            {total >= 425 ? '🎉 已过线！' : `距425分还差 ${425 - total} 分`}
          </div>
        </div>

        {/* Notes */}
        <div>
          <label className="text-xs text-white/30 mb-1.5 block">备注（可选）</label>
          <textarea
            value={form.notes}
            onChange={handleChange('notes')}
            placeholder="例如：2024年12月真题..."
            rows={2}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-brand-orange/40 transition resize-none"
          />
        </div>

        {error && <div className="text-xs text-red-400 bg-red-400/5 p-3 rounded-xl">{error}</div>}

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={saving}
          className="w-full py-3 rounded-xl bg-brand-orange text-white font-medium flex items-center justify-center gap-2 hover:bg-brand-orange/90 transition disabled:opacity-50"
        >
          <Save size={18} />
          {saving ? '保存中...' : '保存成绩'}
        </motion.button>
      </div>
    </div>
  );
}
