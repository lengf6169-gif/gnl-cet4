import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchVocabToday, reviewWord, masterWord, fetchVocabAll } from '../api/client';
import { BookOpen, CheckCircle2, Search, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';

export default function Vocabulary() {
  const [tab, setTab] = useState<'daily' | 'all'>('daily');
  const [today, setToday] = useState<any>(null);
  const [allWords, setAllWords] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);

  const loadToday = async () => {
    try { const d = await fetchVocabToday(); setToday(d); } catch (e) { console.error(e); }
  };
  const loadAll = async () => {
    try { setAllWords(await fetchVocabAll({ category, search, page })); } catch {}
  };

  useEffect(() => { setLoading(true); loadToday().finally(() => setLoading(false)); }, []);
  useEffect(() => { if (tab === 'all') loadAll(); }, [tab, category, search, page]);

  const handleReview = async (wordId: number) => { await reviewWord(wordId); loadToday(); };
  const handleMaster = async (wordId: number) => { await masterWord(wordId); loadToday(); };

  if (loading) return <div className="flex items-center justify-center h-40 text-white/40 animate-pulse">加载中...</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto" style={{ animation: 'fadeIn 0.3s ease-out, slideUp 0.5s ease-out' }}>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white tracking-wider flex items-center gap-3">
          <BookOpen size={24} className="text-brand-orange" /> 核心词汇
        </h1>
        <div className="flex gap-1 bg-white/5 rounded-xl p-1">
          <button onClick={() => setTab('daily')} className={`px-4 py-1.5 rounded-lg text-xs font-medium transition ${tab==='daily'?'bg-brand-orange text-white':'text-white/40 hover:text-white/70'}`}>每日任务</button>
          <button onClick={() => setTab('all')} className={`px-4 py-1.5 rounded-lg text-xs font-medium transition ${tab==='all'?'bg-brand-orange text-white':'text-white/40 hover:text-white/70'}`}>全部词汇</button>
        </div>
      </div>

      {tab === 'daily' ? <DailyVocab today={today} onReview={handleReview} onMaster={handleMaster} /> :
                        <AllVocab data={allWords} onMaster={handleMaster} search={search} setSearch={setSearch} category={category} setCategory={setCategory} page={page} setPage={setPage} />}
    </div>
  );
}

// ── Daily ──
function DailyVocab({ today, onReview, onMaster }: any) {
  if (!today) return <div className="glass p-8 text-center text-white/30">加载失败</div>;

  const newWords = today.new_words || [];
  const reviewWords = today.review_words || [];
  const stats = today.stats || {};

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-5 gap-3">
        <StatBox icon="📚" label="总词库" value={stats.total_words} />
        <StatBox icon="🧠" label="已学" value={stats.learned} />
        <StatBox icon="✅" label="已掌握" value={stats.mastered} />
        <StatBox icon="📝" label="待复习" value={today.review_count} />
        <StatBox icon="🆕" label="今日新" value={today.new_count} />
      </div>

      {/* New words */}
      <div className="glass p-5">
        <h2 className="text-sm font-bold text-white/70 mb-4 flex items-center gap-2">
          🆕 今日新词 <span className="text-brand-orange text-xs">{newWords.length} 个</span>
          {newWords.length > 0 && <span className="text-[10px] text-white/20 ml-auto">点击卡片显示释义</span>}
        </h2>
        {newWords.length === 0 ? (
          <p className="text-sm text-white/20 text-center py-6">{today.day_number >= 14 ? 'Day 14 纯复习日' : '今天没有新词分配'}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {newWords.map((w: any) => <WordCard key={w.id} word={w} isNew />)}
          </div>
        )}
      </div>

      {/* Review words */}
      <div className="glass p-5">
        <h2 className="text-sm font-bold text-white/70 mb-4 flex items-center gap-2">
          🔄 巩固复习 <span className="text-yellow-400 text-xs">{reviewWords.length} 个</span>
          <span className="text-[10px] text-white/20 ml-auto">艾宾浩斯遗忘曲线</span>
        </h2>
        {reviewWords.length === 0 ? (
          <p className="text-sm text-white/20 text-center py-6">暂无待复习词汇 — 明天会有！</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {reviewWords.map((w: any) => (
              <WordCard key={w.id} word={w} reviewCount={w.review_count} onReview={onReview} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── All Vocab Tab ──
function AllVocab({ data, onMaster, search, setSearch, category, setCategory, page, setPage }: any) {
  if (!data) return <div className="glass p-8 text-center text-white/30">加载中...</div>;
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="搜索单词或释义..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/20 focus:outline-none focus:border-brand-orange/40" />
        </div>
        <select value={category} onChange={e => { setCategory(e.target.value); setPage(1); }}
          className="bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white/60 focus:outline-none focus:border-brand-orange/40">
          <option value="all">全部分类</option>
          <option value="listening">🎧 听力场景</option>
          <option value="reading">📖 阅读高频</option>
          <option value="translation">🌏 翻译主题</option>
          <option value="writing">✍️ 写作提升</option>
        </select>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {(data.words || []).map((w: any) => <WordCard key={w.id} word={w} onMaster={onMaster} />)}
      </div>
      {data.total > 50 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button onClick={() => setPage(Math.max(1, page - 1))} disabled={page===1} className="p-2 rounded-lg bg-white/5 text-white/40 disabled:opacity-20 hover:bg-white/10 transition"><ChevronLeft size={16} /></button>
          <span className="text-white/30">{page} / {Math.ceil(data.total / 50)}</span>
          <button onClick={() => setPage(page + 1)} disabled={page * 50 >= data.total} className="p-2 rounded-lg bg-white/5 text-white/40 disabled:opacity-20 hover:bg-white/10 transition"><ChevronRight size={16} /></button>
        </div>
      )}
    </div>
  );
}

// ── Word Card ──
function WordCard({ word, isNew, reviewCount, onReview, onMaster }: any) {
  const [flipped, setFlipped] = useState(false);

  const freqColor = word.frequency >= 8 ? 'bg-red-500/15 text-red-400 border-red-500/20' :
                     word.frequency >= 5 ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                     'bg-white/5 text-white/20 border-white/5';

  return (
    <motion.div whileHover={{ scale: 1.01 }}
      className="glass p-3 cursor-pointer" onClick={() => setFlipped(!flipped)}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-white">{word.word}</span>
            {word.phonetic && <span className="text-[10px] text-white/20">{word.phonetic}</span>}
            {word.frequency > 0 && (
              <span className={`text-[9px] px-1.5 py-0.5 rounded border font-medium ${freqColor}`}>{word.frequency}次</span>
            )}
          </div>
          {flipped ? (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
              className="text-xs text-white/60 mt-1.5 leading-relaxed">{word.meaning}</motion.p>
          ) : (
            <p className="text-[10px] text-white/20 mt-1 truncate">点击显示释义</p>
          )}
          {flipped && word.example && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] text-white/30 mt-1 italic">{word.example}</motion.p>
          )}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {reviewCount !== undefined && (
            <span className="text-[10px] text-white/20">R{reviewCount}</span>
          )}
          {/* Review button — for daily review tasks */}
          {onReview && (
            <button onClick={e => { e.stopPropagation(); onReview(word.id); }}
              className="p-1.5 rounded-lg bg-brand-orange/15 text-brand-orange hover:bg-brand-orange/25 transition text-[10px] font-medium flex items-center gap-1">
              <RefreshCw size={12} /> 复习
            </button>
          )}
          {/* Master toggle */}
          {onMaster && (
            <button onClick={e => { e.stopPropagation(); onMaster(word.id); }}
              className={`p-1.5 rounded-lg transition ${word.mastered ? 'bg-brand-green/20 text-brand-green' : 'bg-white/5 text-white/20 hover:text-white/40'}`}>
              <CheckCircle2 size={14} /></button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

function StatBox({ icon, label, value }: any) {
  return (
    <div className="glass p-3 text-center">
      <div className="text-xl mb-1">{icon}</div>
      <div className="text-lg font-bold text-white">{value}</div>
      <div className="text-[10px] text-white/30">{label}</div>
    </div>
  );
}
