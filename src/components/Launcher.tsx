import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Zap } from 'lucide-react';

const DURATION = 120; // 2 minutes in seconds

export default function Launcher() {
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(DURATION);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [showTip, setShowTip] = useState(true);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const start = () => {
    setRunning(true);
    setFinished(false);
    setShowTip(false);
    timerRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pause = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRunning(false);
  };

  const reset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setRunning(false);
    setRemaining(DURATION);
    setFinished(false);
    setShowTip(true);
  };

  const progress = ((DURATION - remaining) / DURATION) * 100;
  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <div className="pb-20 px-4 pt-6 max-w-md mx-auto min-h-[80vh] flex flex-col">
      <header className="mb-8">
        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <Zap className="text-primary" size={24} />
          2 分钟启动器
        </h1>
        <p className="text-slate-400 text-sm">只要开始 2 分钟，惯性会带你继续</p>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center">
        {showTip && !finished && (
          <div className="text-center mb-8 space-y-3">
            <p className="text-slate-300 text-lg">现在，选择一件你一直拖延的事</p>
            <p className="text-slate-500 text-sm">不要想太多，承诺只做 2 分钟</p>
          </div>
        )}

        {finished && (
          <div className="text-center mb-8 space-y-3 animate-pulse">
            <p className="text-success text-xl font-bold">🎉 2 分钟完成！</p>
            <p className="text-slate-300">你已经跨过了最难的一步——开始。</p>
            <p className="text-slate-500 text-sm">现在决定：继续深耕，还是满意地结束？</p>
          </div>
        )}

        <div className="relative w-64 h-64 flex items-center justify-center mb-10">
          {running && (
            <>
              <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
              <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary animate-spin duration-[2000ms]" />
              <div className="absolute inset-0 rounded-full animate-pulse-ring border-2 border-primary/30" />
            </>
          )}
          <div className="text-center z-10">
            <div className="text-6xl font-mono font-bold tracking-tighter">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </div>
            {running && (
              <p className="text-primary text-sm mt-2 font-medium">专注中…</p>
            )}
          </div>
        </div>

        <div className="w-full max-w-xs bg-slate-800 rounded-full h-2 mb-8 overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex gap-4">
          {!running && remaining === DURATION && !finished && (
            <button
              onClick={start}
              className="flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-full font-medium hover:bg-blue-600 transition-colors"
            >
              <Play size={20} fill="currentColor" />
              开始 2 分钟
            </button>
          )}

          {running && (
            <button
              onClick={pause}
              className="flex items-center gap-2 bg-card border border-slate-600 text-white px-8 py-3 rounded-full font-medium hover:bg-slate-700 transition-colors"
            >
              <Pause size={20} />
              暂停
            </button>
          )}

          {!running && remaining < DURATION && (
            <button
              onClick={start}
              className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-full font-medium hover:bg-blue-600 transition-colors"
            >
              <Play size={20} fill="currentColor" />
              继续
            </button>
          )}

          {(remaining < DURATION || finished) && (
            <button
              onClick={reset}
              className="flex items-center gap-2 bg-card border border-slate-600 text-slate-300 px-6 py-3 rounded-full font-medium hover:bg-slate-700 transition-colors"
            >
              <RotateCcw size={18} />
              重置
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
