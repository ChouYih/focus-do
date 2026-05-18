import { useState, useEffect, useRef, useCallback } from 'react';
import { Play, Pause, Square, CheckCircle2, Flame } from 'lucide-react';

const POMO_DURATION = 25 * 60; // 25 minutes

interface Props {
  taskId: string;
  taskName: string;
  onComplete: (taskId: string) => void;
  onGiveUp: (taskId: string) => void;
  onClose: () => void;
}

export default function PomodoroBar({ taskId, taskName, onComplete, onGiveUp, onClose }: Props) {
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(POMO_DURATION);
  const [finished, setFinished] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clear = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clear();
  }, [clear]);

  const start = () => {
    setRunning(true);
    timerRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          clear();
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const pause = () => {
    clear();
    setRunning(false);
  };

  const handleComplete = () => {
    clear();
    onComplete(taskId);
    onClose();
  };

  const handleGiveUp = () => {
    clear();
    onGiveUp(taskId);
    onClose();
  };

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;

  return (
    <>
      {/* Overlay dim */}
      <div className="fixed inset-0 bg-dark/70 z-40 pointer-events-none" />

      {/* Bar */}
      <div className="fixed bottom-16 left-0 right-0 z-50 px-4 pb-3">
        <div className="max-w-md mx-auto bg-card border border-slate-600 rounded-2xl shadow-2xl px-4 py-3 flex items-center gap-3">
          <div className="shrink-0">
            {finished ? (
              <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center text-success">
                <CheckCircle2 size={20} />
              </div>
            ) : running ? (
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary animate-pulse">
                <Flame size={20} />
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-slate-400">
                <Play size={18} />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-400 truncate">专注中：{taskName}</p>
            <p className={`text-xl font-mono font-bold leading-tight ${finished ? 'text-success' : 'text-white'}`}>
              {minutes}:{seconds.toString().padStart(2, '0')}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {!running && !finished && remaining === POMO_DURATION && (
              <button
                onClick={start}
                className="px-3 py-1.5 bg-primary text-white text-xs font-medium rounded-lg hover:bg-blue-600 transition-colors"
              >
                开始
              </button>
            )}

            {running && (
              <button
                onClick={pause}
                className="p-2 text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
              >
                <Pause size={16} />
              </button>
            )}

            {!running && remaining < POMO_DURATION && !finished && (
              <button
                onClick={start}
                className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors"
              >
                <Play size={16} fill="currentColor" />
              </button>
            )}

            {finished && (
              <button
                onClick={handleComplete}
                className="px-3 py-1.5 bg-success text-white text-xs font-medium rounded-lg hover:bg-green-600 transition-colors"
              >
                完成番茄
              </button>
            )}

            {!finished && (
              <button
                onClick={handleGiveUp}
                className="p-2 text-slate-500 hover:text-danger hover:bg-danger/10 rounded-lg transition-colors"
                title="放弃"
              >
                <Square size={14} />
              </button>
            )}

            {finished && (
              <button
                onClick={onClose}
                className="p-2 text-slate-500 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
              >
                <Square size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="max-w-md mx-auto h-1 bg-slate-800 rounded-full mt-1.5 overflow-hidden">
          <div
            className={`h-full transition-all duration-1000 ease-linear ${finished ? 'bg-success' : 'bg-primary'}`}
            style={{ width: `${((POMO_DURATION - remaining) / POMO_DURATION) * 100}%` }}
          />
        </div>
      </div>
    </>
  );
}
