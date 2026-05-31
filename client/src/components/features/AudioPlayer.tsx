import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, Volume2, ExternalLink, Headphones } from 'lucide-react';

interface AudioSection {
  title: string;
  audio_path: string;
}

interface Props {
  sections: AudioSection[];
}

const EXTERNAL_LINKS = [
  { label: '可可英语 (推荐)', url: 'https://www.kekebaby.com/category/13442-17688-17676' },
  { label: '喜马拉雅 FM', url: 'https://www.ximalaya.com/creation/61470480' },
  { label: '新东方在线', url: 'https://cet4.koolearn.com/20250514/920129.html' },
];

// Check if a URL is internal (starts with / or audio/)
function isInternalUrl(path: string): boolean {
  return !path.startsWith('http');
}

export default function AudioPlayer({ sections }: Props) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [audioError, setAudioError] = useState(false);
  const [showExternal, setShowExternal] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const getAudioUrl = (path: string) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    if (path.startsWith('audio/')) return '/' + path;
    return '/' + path;
  };

  const currentSection = sections[currentIdx];
  const audioUrl = currentSection?.audio_path ? getAudioUrl(currentSection.audio_path) : '';
  const isExternal = audioUrl.startsWith('http');

  const handleError = useCallback(() => {
    setAudioError(true);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    setAudioError(false);
    setCurrentTime(0);
    setDuration(0);
  }, [currentIdx]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => { setDuration(audio.duration); setAudioError(false); };
    const onEnded = () => {
      setIsPlaying(false);
      if (currentIdx < sections.length - 1) setCurrentIdx(i => i + 1);
    };

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('loadedmetadata', onLoadedMetadata);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('loadedmetadata', onLoadedMetadata);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [currentIdx, sections.length, handleError]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = playbackRate;
  }, [playbackRate]);

  const togglePlay = useCallback(() => {
    if (!audioRef.current || isExternal) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => setAudioError(true));
      setIsPlaying(true);
    }
  }, [isPlaying, isExternal]);

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (audioRef.current && duration > 0) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const rates = [0.75, 1, 1.25, 1.5];
  const fmtTime = (s: number) => {
    if (isNaN(s) || s < 0) return '0:00';
    return `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;
  };

  if (sections.length === 0) return null;

  return (
    <div className="glass p-4 space-y-3">
      {/* Hidden audio for internal files */}
      {!isExternal && <audio ref={audioRef} src={audioUrl} preload="auto" onError={handleError} />}

      {/* Section nav */}
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))}
          disabled={currentIdx === 0}
          className="p-1 rounded hover:bg-white/10 disabled:opacity-30 transition cursor-pointer"
        >
          <SkipBack size={16} />
        </button>

        <div className="flex-1 text-center text-white/80 font-medium text-xs">
          {currentSection?.title || ''}
        </div>

        <button
          onClick={() => setCurrentIdx(Math.min(sections.length - 1, currentIdx + 1))}
          disabled={currentIdx === sections.length - 1}
          className="p-1 rounded hover:bg-white/10 disabled:opacity-30 transition cursor-pointer"
        >
          <SkipForward size={16} />
        </button>
      </div>

      {/* Play controls or external link */}
      <div className="flex items-center gap-3">
        {isExternal ? (
          <a
            href={audioUrl} target="_blank" rel="noopener noreferrer"
            className="w-10 h-10 rounded-full bg-brand-orange flex items-center justify-center hover:bg-brand-orange/80 transition cursor-pointer"
          >
            <ExternalLink size={18} className="text-white" />
          </a>
        ) : (
          <button
            onClick={togglePlay}
            disabled={audioError}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition cursor-pointer ${
              audioError ? 'bg-white/10 cursor-not-allowed' : 'bg-brand-orange hover:bg-brand-orange/80'
            }`}
          >
            {isPlaying ? <Pause size={18} className="text-white" /> : <Play size={18} className={`${audioError ? 'text-white/30' : 'text-white'} ml-0.5`} />}
          </button>
        )}

        <div className="flex-1">
          <input type="range" min={0} max={duration || 100} value={currentTime}
            onChange={seek} disabled={audioError || duration === 0 || isExternal}
            className="w-full h-1.5 rounded-full appearance-none bg-white/10 cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-orange
              disabled:opacity-30 disabled:cursor-not-allowed" />
          <div className="flex justify-between text-[10px] text-white/30 mt-1">
            <span>{fmtTime(currentTime)}</span>
            <span>{duration > 0 ? fmtTime(duration) : '--:--'}</span>
          </div>
        </div>

        {!isExternal && (
          <div className="flex gap-1">
            {rates.map(rate => (
              <button key={rate} onClick={() => setPlaybackRate(rate)}
                className={`px-2 py-1 text-xs rounded-md transition cursor-pointer ${
                  playbackRate === rate
                    ? 'bg-brand-orange/20 text-brand-orange border border-brand-orange/40'
                    : 'text-white/40 hover:text-white/70 hover:bg-white/5 border border-transparent'
                }`}>{rate}x</button>
            ))}
          </div>
        )}

        <Volume2 size={16} className="text-white/30" />
      </div>

      {/* External listen links */}
      <div className="border-t border-white/5 pt-3">
        <button
          onClick={() => setShowExternal(!showExternal)}
          className="flex items-center gap-1.5 text-xs text-white/30 hover:text-brand-orange transition cursor-pointer"
        >
          <Headphones size={12} />
          <span>{showExternal ? '收起' : '在线收听真题音频 → 可可英语 / 喜马拉雅 / 新东方'}</span>
        </button>

        {showExternal && (
          <div className="flex flex-wrap gap-2 mt-2">
            {EXTERNAL_LINKS.map(link => (
              <a
                key={link.label}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-brand-orange/10 border border-white/10 hover:border-brand-orange/30 text-xs text-white/60 hover:text-brand-orange transition cursor-pointer"
              >
                {link.label}
                <ExternalLink size={10} />
              </a>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
