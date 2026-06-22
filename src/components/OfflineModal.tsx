import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, Zap, Clock, CheckCircle2, X, Play, Pause, FastForward, SkipForward, Rewind, Settings2, Wrench } from 'lucide-react';
import { usePetStore } from '../store/petStore';
import { formatDuration, DECAY_SEGMENTS } from '../utils/decayEngine';

export function OfflineModal() {
  const {
    offlineSettlement,
    showOfflineModal,
    confirmOfflineSettlement,
    isPlayingBack,
    playbackIndex,
    playbackSpeed,
    playbackPaused,
    startPlayback,
    togglePlaybackPause,
    setPlaybackSpeed,
    advancePlayback,
    skipPlayback,
  } = usePetStore();

  const [showDebugPanel, setShowDebugPanel] = useState(false);
  const [debugHours, setDebugHours] = useState('24');
  const intervalRef = useRef<number | null>(null);

  if (!showOfflineModal || !offlineSettlement) return null;

  const s = offlineSettlement;
  const segments = DECAY_SEGMENTS;

  useEffect(() => {
    if (isPlayingBack && !playbackPaused) {
      const intervalMs = Math.max(30, 500 / playbackSpeed);
      intervalRef.current = window.setInterval(() => {
        advancePlayback();
      }, intervalMs);
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlayingBack, playbackPaused, playbackSpeed, advancePlayback]);

  const displayedSnapshots = useMemo(() => {
    if (isPlayingBack) {
      return s.snapshots.slice(0, playbackIndex + 1);
    }
    return s.snapshots;
  }, [s.snapshots, isPlayingBack, playbackIndex]);

  const currentSnapshot = useMemo(() => {
    if (displayedSnapshots.length === 0) return null;
    return displayedSnapshots[displayedSnapshots.length - 1];
  }, [displayedSnapshots]);

  const progressPoints = Math.min(displayedSnapshots.length, 40);
  const step = Math.max(1, Math.floor(displayedSnapshots.length / progressPoints));
  const chartPoints = displayedSnapshots.filter((_, i) => i % step === 0 || i === displayedSnapshots.length - 1);
  const maxSatiety = 100;
  const chartWidth = 100;
  const chartHeight = 60;

  const pathD = chartPoints.map((point, i) => {
    const x = (i / Math.max(1, chartPoints.length - 1)) * chartWidth;
    const y = chartHeight - (point.satiety / maxSatiety) * chartHeight;
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');

  const areaD = chartPoints.length > 0 ? `${pathD} L ${chartWidth} ${chartHeight} L 0 ${chartHeight} Z` : '';

  const currentSatietyDisplay = isPlayingBack
    ? (currentSnapshot?.satiety ?? s.snapshots[0]?.satiety ?? s.finalSatiety)
    : s.finalSatiety;

  const cumulativeSatietyDecay = isPlayingBack
    ? (s.snapshots[0] ? s.snapshots[0].satiety - (currentSnapshot?.satiety ?? s.snapshots[0].satiety) : 0)
    : s.satietyDecay;

  const cumulativeMutationDelta = useMemo(() => {
    if (!isPlayingBack) return s.mutationDelta;
    return displayedSnapshots.reduce((sum, snap) => sum + snap.mutationDelta, 0);
  }, [isPlayingBack, displayedSnapshots, s.mutationDelta]);

  const activeSegmentLabel = currentSnapshot?.segmentLabel;

  const initialSatiety = s.snapshots[0] ? s.snapshots[0].satiety - s.snapshots[0].satietyDelta : s.finalSatiety + s.satietyDecay;

  const initialMutation = (() => {
    const totalMutationFromSnapshots = s.snapshots.reduce((sum, snap) => sum + snap.mutationDelta, 0);
    let init = s.finalMutation - totalMutationFromSnapshots;
    if (s.adversityTriggered) init -= 5;
    return init;
  })();

  const currentMutationDisplay = useMemo(() => {
    if (!isPlayingBack) return s.finalMutation;
    return initialMutation + cumulativeMutationDelta;
  }, [isPlayingBack, s.finalMutation, initialMutation, cumulativeMutationDelta]);

  const handleApplyDebug = () => {
    const hours = parseFloat(debugHours);
    if (isNaN(hours) || hours < 0) return;
    try {
      const raw = localStorage.getItem('gene_pet_state_v1');
      if (!raw) return;
      const pet = JSON.parse(raw);
      pet.lastUpdateTime = Date.now() - Math.floor(hours * 3600000);
      localStorage.setItem('gene_pet_state_v1', JSON.stringify(pet));
      window.location.reload();
    } catch (e) {
      console.error('Debug apply failed:', e);
    }
  };

  const playbackProgress = s.snapshots.length > 1
    ? (playbackIndex / (s.snapshots.length - 1)) * 100
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
      <div className="glass-card rounded-3xl p-6 md:p-8 max-w-lg w-full relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-orange opacity-80" />

        <button
          onClick={confirmOfflineSettlement}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-white transition-colors"
        >
          <X size={16} />
        </button>

        <button
          onClick={() => setShowDebugPanel(!showDebugPanel)}
          className="absolute top-4 right-14 w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60 hover:text-neon-orange transition-colors"
          title="调试面板"
        >
          <Wrench size={14} />
        </button>

        {showDebugPanel && (
          <div className="absolute top-14 right-4 z-10 w-72 p-4 rounded-2xl bg-slate-900/95 border border-neon-orange/30 backdrop-blur-xl shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Settings2 size={14} className="text-neon-orange" />
                <span className="font-display text-sm text-white font-bold">调试面板</span>
              </div>
              <button
                onClick={() => setShowDebugPanel(false)}
                className="w-5 h-5 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/60"
              >
                <X size={12} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="font-mono text-xs text-white/50 mb-1 block">模拟离线小时数</label>
                <input
                  type="number"
                  value={debugHours}
                  onChange={(e) => setDebugHours(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-neon-orange/50"
                  min="0"
                  step="1"
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {['1', '6', '24', '48', '72', '96', '120', '168'].map((h) => (
                  <button
                    key={h}
                    onClick={() => setDebugHours(h)}
                    className={`py-1.5 rounded-lg text-[10px] font-mono transition-colors ${
                      debugHours === h
                        ? 'bg-neon-orange/20 text-neon-orange border border-neon-orange/30'
                        : 'bg-white/5 text-white/60 border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {h}h
                  </button>
                ))}
              </div>
              <button
                onClick={handleApplyDebug}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-neon-orange/80 to-neon-purple/80 text-white font-display font-bold text-sm hover:shadow-[0_0_20px_rgba(255,154,0,0.3)] transition-all"
              >
                应用并刷新
              </button>
              <p className="font-mono text-[10px] text-white/30 leading-relaxed">
                此操作会修改 localStorage 中 <code className="text-neon-orange/70">gene_pet_state_v1</code> 的 <code className="text-neon-orange/70">lastUpdateTime</code> 字段
              </p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-neon-cyan/15 flex items-center justify-center border border-neon-cyan/30">
            <Clock size={24} className="text-neon-cyan" />
          </div>
          <div>
            <h2 className="font-display font-bold text-xl text-white tracking-wider">唤醒基因宠</h2>
            <p className="font-mono text-sm text-white/50">检测到离线时长，正在结算状态...</p>
          </div>
        </div>

        <div className="space-y-5">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/10">
            <div>
              <p className="font-mono text-xs text-white/50 mb-1">离线时长</p>
              <p className="font-display font-bold text-2xl text-neon-cyan text-glow-cyan">
                {formatDuration(s.offlineHours)}
              </p>
            </div>
            <div className="w-px h-12 bg-white/10" />
            <div className="text-right">
              <p className="font-mono text-xs text-white/50 mb-1">衰减阶段</p>
              <div className="flex flex-wrap gap-1 justify-end max-w-[160px]">
                {segments.map((seg, i) => {
                  const active = isPlayingBack
                    ? (activeSegmentLabel === seg.label)
                    : (s.offlineHours > seg.fromHour);
                  const passed = s.offlineHours > seg.fromHour;
                  return (
                    <span key={i} className={`px-2 py-0.5 rounded-full text-[10px] font-mono transition-all duration-300 ${
                      active
                        ? 'bg-neon-cyan/25 text-neon-cyan border border-neon-cyan/40 shadow-[0_0_8px_rgba(0,240,255,0.2)]'
                        : passed
                          ? 'bg-neon-cyan/10 text-neon-cyan/60 border border-neon-cyan/20'
                          : 'bg-white/5 text-white/30 border border-white/10'
                    }`}>
                      {seg.label}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
            <div className="flex items-center justify-between mb-3">
              <p className="font-mono text-xs text-white/50">饱食度衰减曲线</p>
              {isPlayingBack && currentSnapshot && (
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-neon-purple/15 text-neon-purple text-[10px] font-mono border border-neon-purple/30">
                    第 {Math.ceil(currentSnapshot.hour)} 小时
                  </span>
                </div>
              )}
            </div>
            <div className="relative h-20 w-full">
              <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-full" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="satietyArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#00f0ff" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#00f0ff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {[0, 25, 50, 75, 100].map((v) => (
                  <line
                    key={v}
                    x1="0"
                    y1={chartHeight - (v / 100) * chartHeight}
                    x2={chartWidth}
                    y2={chartHeight - (v / 100) * chartHeight}
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="0.5"
                  />
                ))}
                {areaD && <path d={areaD} fill="url(#satietyArea)" />}
                {pathD && <path d={pathD} fill="none" stroke="#00f0ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 4px rgba(0,240,255,0.6))' }} />}
                {chartPoints.length > 0 && (() => {
                  const last = chartPoints[chartPoints.length - 1];
                  const lx = ((chartPoints.length - 1) / Math.max(1, chartPoints.length - 1)) * chartWidth;
                  const ly = chartHeight - (last.satiety / maxSatiety) * chartHeight;
                  return (
                    <g>
                      <circle cx={lx} cy={ly} r="2.5" fill="#00f0ff" style={{ filter: 'drop-shadow(0 0 6px rgba(0,240,255,0.8))' }} />
                      {isPlayingBack && chartPoints.length > 1 && (
                        <circle cx={lx} cy={ly} r="4" fill="none" stroke="#00f0ff" strokeWidth="0.8" opacity="0.5">
                          <animate attributeName="r" from="2.5" to="6" dur="1s" repeatCount="indefinite" />
                          <animate attributeName="opacity" from="0.6" to="0" dur="1s" repeatCount="indefinite" />
                        </circle>
                      )}
                    </g>
                  );
                })()}
              </svg>
              <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-[10px] font-mono text-white/30 -ml-1">
                <span>100</span>
                <span>50</span>
                <span>0</span>
              </div>
            </div>
            {isPlayingBack && (
              <div className="mt-3 h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-neon-cyan to-neon-purple rounded-full transition-all duration-100"
                  style={{ width: `${playbackProgress}%` }}
                />
              </div>
            )}
          </div>

          {isPlayingBack && (
            <div className="p-4 rounded-2xl bg-gradient-to-br from-neon-purple/10 to-transparent border border-neon-purple/20">
              <div className="flex items-center justify-between mb-3">
                <p className="font-mono text-xs text-white/50">结算回放控制</p>
                <div className="flex items-center gap-1">
                  {[1, 2, 4, 8].map((speed) => (
                    <button
                      key={speed}
                      onClick={() => setPlaybackSpeed(speed)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-mono transition-colors ${
                        playbackSpeed === speed
                          ? 'bg-neon-purple/25 text-neon-purple border border-neon-purple/40'
                          : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    if (isPlayingBack) skipPlayback();
                    else startPlayback();
                  }}
                  className="flex-1 py-3 rounded-xl bg-white/5 border border-white/10 text-white/70 font-mono text-xs flex items-center justify-center gap-1.5 hover:bg-white/10 transition-colors"
                >
                  <SkipForward size={14} />
                  {isPlayingBack ? '跳过' : '开始回放'}
                </button>
                <button
                  onClick={togglePlaybackPause}
                  className="flex-1 py-3 rounded-xl bg-neon-purple/15 border border-neon-purple/30 text-neon-purple font-mono text-xs flex items-center justify-center gap-1.5 hover:bg-neon-purple/25 transition-colors"
                >
                  {playbackPaused ? <Play size={14} /> : <Pause size={14} />}
                  {playbackPaused ? '继续' : '暂停'}
                </button>
                {!isPlayingBack && (
                  <button
                    onClick={startPlayback}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-neon-cyan/20 to-neon-purple/20 border border-neon-cyan/30 text-neon-cyan font-mono text-xs flex items-center justify-center gap-1.5 hover:from-neon-cyan/30 hover:to-neon-purple/30 transition-colors"
                  >
                    <FastForward size={14} />
                    快进回放
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-red-500/10 to-transparent border border-red-500/20">
              <p className="font-mono text-xs text-white/50 mb-1">饱食度{isPlayingBack ? '（当前）' : '下降'}</p>
              <p className="font-display font-bold text-2xl text-red-400">
                {isPlayingBack ? currentSatietyDisplay.toFixed(0) + '%' : '-' + s.satietyDecay.toFixed(1)}
              </p>
              <p className="font-mono text-xs text-white/40 mt-1">
                {isPlayingBack
                  ? `累计 -${Math.max(0, initialSatiety - currentSatietyDisplay).toFixed(1)}`
                  : `→ 当前 ${s.finalSatiety.toFixed(0)}%`}
              </p>
            </div>
            <div className={`p-4 rounded-2xl border ${
              (isPlayingBack ? cumulativeMutationDelta : s.mutationDelta) >= 0
                ? 'bg-gradient-to-br from-psy-400/10 to-transparent border-psy-400/20'
                : 'bg-gradient-to-br from-yellow-500/10 to-transparent border-yellow-500/20'
            }`}>
              <p className="font-mono text-xs text-white/50 mb-1">变异值{isPlayingBack ? '（当前）' : '变化'}</p>
              <p className={`font-display font-bold text-2xl ${
                (isPlayingBack ? cumulativeMutationDelta : s.mutationDelta) >= 0 ? 'text-psy-400' : 'text-yellow-400'
              }`}>
                {isPlayingBack
                  ? currentMutationDisplay.toFixed(0)
                  : `${s.mutationDelta >= 0 ? '+' : ''}${s.mutationDelta.toFixed(2)}`}
              </p>
              <p className="font-mono text-xs text-white/40 mt-1">
                {isPlayingBack
                  ? `${cumulativeMutationDelta >= 0 ? '+' : ''}${cumulativeMutationDelta.toFixed(2)}`
                  : `→ 当前 ${s.finalMutation.toFixed(0)}`}
              </p>
            </div>
          </div>

          {(s.warnings.length > 0 || s.adversityTriggered) && (
            <div className="space-y-2">
              {s.adversityTriggered && (!isPlayingBack || playbackIndex >= 72) && (
                <div className={`flex items-start gap-2 p-3 rounded-xl bg-psy-500/10 border border-psy-500/30 transition-all duration-500 ${
                  isPlayingBack && playbackIndex >= 72 && playbackIndex < 74 ? 'animate-pulse ring-2 ring-psy-400/50' : ''
                }`}>
                  <Zap size={16} className="text-psy-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-display text-sm text-psy-400 font-bold">逆境突变触发！</p>
                    <p className="font-mono text-xs text-white/50">极危饥饿超过24小时，变异值额外+5.0</p>
                  </div>
                </div>
              )}
              {s.warnings.filter(w => !w.includes('逆境')).map((w, i) => (
                <div key={i} className="flex items-start gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30">
                  <AlertTriangle size={16} className="text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="font-mono text-xs text-red-300">{w}</p>
                </div>
              ))}
            </div>
          )}

          {!isPlayingBack && s.snapshots.length > 1 && (
            <button
              onClick={startPlayback}
              className="w-full py-3 rounded-2xl bg-white/5 border border-neon-cyan/20 text-neon-cyan font-display font-bold tracking-wider text-sm flex items-center justify-center gap-2 hover:bg-neon-cyan/10 hover:border-neon-cyan/40 transition-all duration-300"
            >
              <Rewind size={16} />
              逐小时结算回放
            </button>
          )}
        </div>

        <button
          onClick={confirmOfflineSettlement}
          className="mt-6 w-full py-4 rounded-2xl bg-gradient-to-r from-neon-cyan to-neon-purple text-white font-display font-bold tracking-wider text-base transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,240,255,0.4)] hover:scale-[1.02] active:scale-[0.98] btn-press flex items-center justify-center gap-2"
        >
          <CheckCircle2 size={20} />
          确认唤醒
        </button>
      </div>
    </div>
  );
}
