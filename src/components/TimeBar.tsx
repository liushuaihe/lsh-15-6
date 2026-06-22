import { useEffect, useState } from 'react';
import { Clock, Activity, Wifi } from 'lucide-react';
import { usePetStore } from '../store/petStore';
import { DECAY_SEGMENTS, getSegmentForHour } from '../utils/decayEngine';

export function TimeBar() {
  const { pet, tick } = usePetStore();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(new Date());
      tick();
    }, 5000);
    return () => clearInterval(interval);
  }, [tick]);

  const elapsedMs = now.getTime() - pet.lastUpdateTime;
  const elapsedHours = elapsedMs / 3600000;
  const currentSegment = getSegmentForHour(elapsedHours);
  const nextSegmentIndex = DECAY_SEGMENTS.findIndex(s => s.fromHour === currentSegment.toHour);
  const nextSegment = nextSegmentIndex >= 0 ? DECAY_SEGMENTS[nextSegmentIndex] : null;
  const hoursToNextSegment = nextSegment ? Math.max(0, nextSegment.fromHour - elapsedHours) : 0;

  const formatTime = (d: Date) => {
    return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  };

  const formatDate = (d: Date) => {
    return d.toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
  };

  return (
    <div className="glass-card rounded-full px-5 py-2.5 flex items-center justify-between gap-4 flex-wrap">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-neon-cyan/70" />
          <span className="font-mono text-xs text-white/70">
            {formatDate(now)} {formatTime(now)}
          </span>
        </div>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-2">
          <Activity size={14} className="text-neon-purple/70" />
          <span className="font-mono text-xs text-white/50">上次同步:</span>
          <span className="font-mono text-xs text-white/80">
            {formatTime(new Date(pet.lastUpdateTime))}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Wifi size={14} className="text-neon-cyan" />
            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </div>
          <span className="font-mono text-xs text-white/70">
            已运行 {elapsedHours < 1 ? `${Math.floor(elapsedHours * 60)}分钟` : `${elapsedHours.toFixed(1)}小时`}
          </span>
        </div>
        <div className="h-4 w-px bg-white/10" />
        <div className="flex items-center gap-2">
          <span className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold border ${
            currentSegment.label === '极危饥饿'
              ? 'bg-red-500/20 text-red-400 border-red-500/40 animate-pulse'
              : currentSegment.label === '重度饥饿'
              ? 'bg-orange-500/20 text-orange-400 border-orange-500/40'
              : currentSegment.label === '中度饥饿'
              ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40'
              : 'bg-green-500/20 text-green-400 border-green-500/40'
          }`}>
            {currentSegment.label}
          </span>
          {nextSegment && hoursToNextSegment > 0 && (
            <span className="font-mono text-[10px] text-white/40">
              → {nextSegment.label} {hoursToNextSegment < 1 ? `${Math.ceil(hoursToNextSegment * 60)}分` : `${hoursToNextSegment.toFixed(1)}时`}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
