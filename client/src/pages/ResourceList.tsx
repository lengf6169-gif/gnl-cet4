import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useParams } from 'react-router-dom';
import { fetchResources } from '../api/client';
import { Headphones, BookOpen, PenLine, Globe, Filter, ChevronRight } from 'lucide-react';

const MODULE_CONFIG: Record<string, { icon: any; label: string; color: string }> = {
  listening: { icon: Headphones, label: '听力', color: 'text-blue-400' },
  reading: { icon: BookOpen, label: '阅读', color: 'text-brand-green' },
  writing: { icon: PenLine, label: '写作', color: 'text-yellow-400' },
  translation: { icon: Globe, label: '翻译', color: 'text-purple-400' },
};

export default function ResourceList() {
  const { module: filterModule } = useParams();
  const [data, setData] = useState<any>({ resources: [], modules: [], years: [] });
  const [filters, setFilters] = useState({ module: filterModule || 'all', year: 'all', type: 'all' });

  const load = async () => {
    const result = await fetchResources(
      filters.module === 'all' ? undefined : filters.module,
      filters.year === 'all' ? undefined : filters.year,
      filters.type === 'all' ? undefined : filters.type,
    );
    setData(result);
  };

  useEffect(() => { load(); }, [filters]);

  return (
    <div className="space-y-6 animate-in max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-white tracking-wider">学习资源</h1>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        {/* Module filter */}
        <div className="flex gap-1">
          {[{ key: 'all', label: '全部' }, ...Object.entries(MODULE_CONFIG).map(([k, v]) => ({ key: k, label: v.label }))].map(m => (
            <button
              key={m.key}
              onClick={() => setFilters(prev => ({ ...prev, module: m.key }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filters.module === m.key
                  ? 'bg-brand-orange/15 border border-brand-orange/40 text-brand-orange'
                  : 'bg-white/5 border border-white/10 text-white/40 hover:text-white/60'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Type filter */}
        <div className="flex gap-1 ml-auto">
          {[{ key: 'all', label: '全部类型' }, { key: 'exam_paper', label: '真题' }, { key: 'technique', label: '解题技巧' }].map(t => (
            <button
              key={t.key}
              onClick={() => setFilters(prev => ({ ...prev, type: t.key }))}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filters.type === t.key
                  ? 'bg-brand-orange/15 border border-brand-orange/40 text-brand-orange'
                  : 'bg-white/5 border border-white/10 text-white/40 hover:text-white/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.resources.map((resource: any) => {
          const config = MODULE_CONFIG[resource.module];
          const Icon = config?.icon || BookOpen;

          return (
            <motion.div
              key={resource.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02, y: -2 }}
            >
              <Link
                to={`/resources/${resource.module}/${resource.id}`}
                className="glass glass-hover p-5 block h-full"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={`p-2.5 rounded-xl bg-white/5 ${config?.color}`}>
                    <Icon size={20} />
                  </div>
                  <div className="flex gap-1.5">
                    {resource.type === 'exam_paper' && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-white/30">
                        {resource.year}年{resource.exam_month}月
                      </span>
                    )}
                    {resource.type === 'technique' && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-orange/10 text-brand-orange border border-brand-orange/20">
                        技巧
                      </span>
                    )}
                  </div>
                </div>

                <h3 className="text-sm font-medium text-white/80 mb-2 line-clamp-2">{resource.title}</h3>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-white/30">{config?.label}</span>
                  <div className="flex items-center gap-1.5">
                    {resource.has_audio ? <Headphones size={12} className="text-blue-400" /> : null}
                    <ChevronRight size={14} className="text-white/20" />
                  </div>
                </div>
              </Link>
            </motion.div>
          );
        })}

        {data.resources.length === 0 && (
          <div className="col-span-full glass p-12 text-center">
            <div className="text-4xl mb-4">📚</div>
            <p className="text-white/40">没有匹配的资源</p>
          </div>
        )}
      </div>
    </div>
  );
}
