import { useEffect } from 'react';
import { RotateCcw, Github } from 'lucide-react';
import { TimeBar } from '../components/TimeBar';
import { PetDisplay } from '../components/PetDisplay';
import { StatusGauge } from '../components/StatusGauge';
import { FeedPanel } from '../components/FeedPanel';
import { OfflineModal } from '../components/OfflineModal';
import { usePetStore } from '../store/petStore';

export default function Home() {
  const { isInitialized, initializePet, resetPet } = usePetStore();

  useEffect(() => {
    if (!isInitialized) {
      initializePet();
    }
  }, [isInitialized, initializePet]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && isInitialized) {
        initializePet();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [isInitialized, initializePet]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-noise">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-neon-cyan/30 border-t-neon-cyan rounded-full animate-spin" />
          <p className="font-mono text-sm text-neon-cyan/70">正在初始化基因实验室...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden bg-noise">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, rgba(0,240,255,0.3) 0%, transparent 70%)' }}
        />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.4) 0%, transparent 70%)' }}
        />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full opacity-10"
          style={{ background: 'radial-gradient(circle, rgba(255,107,53,0.3) 0%, transparent 70%)' }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-6 flex flex-col min-h-screen gap-4 md:gap-6">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center font-display font-black text-cosmic-900 text-lg shadow-lg"
              style={{ boxShadow: '0 0 20px rgba(0,240,255,0.4)' }}
            >
              G
            </div>
            <div>
              <h1 className="font-display font-black text-lg md:text-xl tracking-wider text-white">
                GenePet <span className="gradient-text-ice">LAB</span>
              </h1>
              <p className="font-mono text-[10px] md:text-xs text-white/40 tracking-widest">
                基因宠物养成实验室 v1.0
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={resetPet}
              className="glass-card glass-card-hover rounded-xl px-3 py-2 flex items-center gap-2 text-white/70 hover:text-white btn-press"
              title="重置宠物"
            >
              <RotateCcw size={16} />
              <span className="hidden sm:inline font-mono text-xs">新胚胎</span>
            </button>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card glass-card-hover rounded-xl px-3 py-2 flex items-center gap-2 text-white/70 hover:text-white btn-press"
            >
              <Github size={16} />
            </a>
          </div>
        </header>

        <TimeBar />

        <main className="flex-1 flex flex-col lg:flex-row gap-4 md:gap-6">
          <div className="flex-1 glass-card rounded-3xl p-4 md:p-6 relative overflow-hidden min-h-[400px] lg:min-h-[500px]">
            <div className="absolute top-3 left-4 font-mono text-[10px] text-white/30 tracking-widest">
              // PET_CHAMBER_01
            </div>
            <div className="absolute top-3 right-4 flex gap-1.5">
              <div className="w-2 h-2 rounded-full bg-red-500/60" />
              <div className="w-2 h-2 rounded-full bg-yellow-500/60" />
              <div className="w-2 h-2 rounded-full bg-green-500/60 animate-pulse" />
            </div>

            <PetDisplay />
          </div>

          <div className="lg:w-[340px] xl:w-[380px] flex flex-col gap-4 md:gap-6">
            <StatusGauge />
          </div>
        </main>

        <FeedPanel />

        <footer className="text-center font-mono text-[10px] md:text-xs text-white/30 pb-2">
          <p>
            ⚡ 时间轴补偿算法已启用 · 分段衰减 · 逐小时积分结算 · 拒绝无脑进化 ·
            <span className="text-neon-cyan/50"> 离线也会精准结算</span>
          </p>
        </footer>
      </div>

      <OfflineModal />
    </div>
  );
}
