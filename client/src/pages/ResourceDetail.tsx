import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchResourceDetail } from '../api/client';
import { ArrowLeft, Headphones } from 'lucide-react';
import AudioPlayer from '../components/features/AudioPlayer';

export default function ResourceDetail() {
  const { id } = useParams();
  const [resource, setResource] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetchResourceDetail(Number(id))
      .then(data => { setResource(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-full"><div className="text-white/40 animate-pulse">加载中...</div></div>;
  if (!resource) return <div className="flex items-center justify-center h-full"><div className="text-white/40">资源未找到</div></div>;

  const audioSections = (resource.contents || [])
    .filter((c: any) => c.audio_path)
    .map((c: any) => ({ title: c.title, audio_path: c.audio_path }));

  return (
    <div className="space-y-6 animate-in max-w-4xl mx-auto">
      {/* Back + Header */}
      <div className="flex items-center gap-4">
        <Link to="/resources" className="text-white/30 hover:text-white/60 transition">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-white tracking-wider">{resource.title}</h1>
          <p className="text-xs text-white/30 mt-0.5">
            {resource.module === 'listening' ? '🎧 听力' :
             resource.module === 'reading' ? '📖 阅读' :
             resource.module === 'writing' ? '✍️ 写作' : '🌏 翻译'}
            {resource.type === 'exam_paper' ? ` · ${resource.year}年${resource.exam_month}月真题` : ' · 解题技巧'}
          </p>
        </div>
      </div>

      {/* Audio Player */}
      {audioSections.length > 0 && <AudioPlayer sections={audioSections} />}

      {/* External Links */}
      {resource.links && resource.links.length > 0 && (
        <div className="glass p-4">
          <h3 className="text-xs font-medium text-white/40 mb-3 tracking-wider">
            {resource.type === 'technique' ? '📺 相关视频教程' : '📥 免费下载 & 在线查看'}
          </h3>
          <div className="flex flex-wrap gap-2">
            {(resource.links || []).map((link: any) => (
              <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer"
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  link.link_type === 'video' ? 'bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/15' :
                  link.link_type === 'audio' ? 'bg-purple-500/10 border border-purple-500/20 text-purple-400 hover:bg-purple-500/15' :
                  link.link_type === 'download' ? 'bg-brand-orange/10 border border-brand-orange/20 text-brand-orange hover:bg-brand-orange/15' :
                  'bg-white/5 border border-white/10 text-white/50 hover:bg-white/10'
                }`}>
                <span className="text-sm">{
                  link.link_type === 'video' ? '📺' : link.link_type === 'audio' ? '🔊' : link.link_type === 'download' ? '📥' : '🔗'
                }</span>
                {link.label}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Content Sections */}
      <div className="space-y-4">
        {(resource.contents || []).map((content: any) => (
          <div key={content.id} className="glass p-5">
            {content.title && (
              <h2 className="text-sm font-bold text-white/70 mb-3 pb-3 border-b border-white/5 flex items-center gap-2">
                {content.audio_path && <Headphones size={14} className="text-blue-400" />}
                {content.title}
              </h2>
            )}

            {content.content_type === 'markdown' ? (
              <div
                className="prose prose-invert prose-sm max-w-none text-white/60 leading-relaxed [&_h1]:text-white [&_h1]:text-lg [&_h1]:font-bold [&_h2]:text-white [&_h2]:text-base [&_h2]:font-bold [&_h3]:text-white/80 [&_h3]:text-sm [&_table]:w-full [&_td]:border [&_td]:border-white/10 [&_td]:p-2 [&_th]:border [&_th]:border-white/10 [&_th]:p-2 [&_code]:bg-white/5 [&_code]:px-1 [&_code]:rounded [&_blockquote]:border-l-2 [&_blockquote]:border-brand-orange [&_blockquote]:pl-4 [&_blockquote]:text-white/40 [&_strong]:text-white/80 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_li]:mb-1"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(content.content) }}
              />
            ) : (
              <pre className="text-sm text-white/60 leading-relaxed font-mono whitespace-pre-wrap">
                {content.content}
              </pre>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Simple markdown to HTML renderer
function renderMarkdown(md: string): string {
  return md
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/^(\d+)\. (.+)$/gm, '<li>$2</li>')
    .replace(/\|(.+)\|/g, (match) => {
      const cells = match.split('|').filter(c => c.trim());
      const isHeader = cells.every(c => /^[-:\s]+$/.test(c.trim()));
      if (isHeader) return '';
      const tag = match.includes('---') ? '' : 'td';
      return '<tr>' + cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('') + '</tr>';
    })
    .replace(/\n\n/g, '<br/><br/>')
    .replace(/<li>(.+?)<\/li>/g, (match, content) => {
      if (!match.includes('<ul>') && !match.includes('<ol>')) {
        return `<ul><li>${content}</li></ul>`;
      }
      return match;
    });
}
