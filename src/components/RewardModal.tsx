import { useState, useEffect, useRef } from 'react';
import { PartyPopper, Clock } from 'lucide-react';

interface Props {
  reward: string;
  onClose: () => void;
}

const REWARD_DURATION = 15 * 60; // 15 minutes in seconds

export default function RewardModal({ reward, onClose }: Props) {
  const [remaining, setRemaining] = useState(REWARD_DURATION);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    timerRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const minutes = Math.floor(remaining / 60);
  const seconds = remaining % 60;
  const progress = ((REWARD_DURATION - remaining) / REWARD_DURATION) * 100;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="relative bg-card w-full max-w-sm rounded-2xl border border-primary/30 shadow-2xl overflow-hidden">
        <div className="bg-primary/10 px-6 py-8 text-center">
          <PartyPopper className="mx-auto text-primary mb-3" size={40} />
          <h2 className="text-xl font-bold text-white mb-1">任务完成！</h2>
          <p className="text-sm text-slate-400">你解锁了今天的奖励</p>
        </div>

        <div className="px-6 py-6 text-center">
          <div className="bg-slate-800 rounded-xl px-4 py-4 mb-5">
            <p className="text-sm text-slate-400 mb-1">你的奖励</p>
            <p className="text-lg font-medium text-primary">{reward}</p>
          </div>

          <div className="flex items-center justify-center gap-2 text-slate-300 mb-2">
            <Clock size={16} />
            <span className="text-3xl font-mono font-bold">
              {minutes}:{seconds.toString().padStart(2, '0')}
            </span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-2 mb-6 overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-1000 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <p className="text-xs text-slate-500 mb-4">
            {remaining > 0
              ? '尽情享受这段时间，然后回到下一个任务吧'
              : '奖励时间结束，准备好继续了吗？'}
          </p>

          <button
            onClick={onClose}
            className="w-full bg-slate-700 text-white text-sm font-medium py-2.5 rounded-lg hover:bg-slate-600 transition-colors"
          >
            {remaining > 0 ? '提前结束奖励' : '关闭'}
          </button>
        </div>
      </div>
    </div>
  );
}
