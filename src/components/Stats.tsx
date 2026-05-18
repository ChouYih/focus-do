import { useMemo, useState } from 'react';
import { Flame, Target, TrendingUp, AlertTriangle, MessageSquare, Loader2, Wand2, Shield } from 'lucide-react';
import { getStreak, getHistory, getTodayRecord, getAiConfig, getFreezeState } from '../store';
import { generateReview } from '../services/ai';

export default function Stats() {
  const streak = getStreak();
  const history = useMemo(() => getHistory(14), []);
  const todayRecord = useMemo(() => getTodayRecord(), []);
  const hasAiConfig = !!getAiConfig().apiKey;
  const freezeState = getFreezeState();

  const [review, setReview] = useState('');
  const [loadingReview, setLoadingReview] = useState(false);
  const [reviewError, setReviewError] = useState('');

  const totalTasks = history.reduce((sum, d) => sum + d.tasks.length, 0);
  const completedTasks = history.reduce((sum, d) => sum + d.tasks.filter(t => t.completed).length, 0);
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const failCounts: Record<string, number> = {};
  history.forEach(d => {
    d.tasks.forEach(t => {
      if (t.failedReason) {
        failCounts[t.failedReason] = (failCounts[t.failedReason] || 0) + 1;
      }
    });
  });
  const allReasons = Object.keys(failCounts).sort((a, b) => failCounts[b] - failCounts[a]);
  const topFailReason = allReasons.length > 0 ? [allReasons[0], failCounts[allReasons[0]]] as [string, number] : null;

  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  const handleGenerateReview = async () => {
    setLoadingReview(true);
    setReviewError('');
    try {
      const result = await generateReview({
        tasks: todayRecord.tasks,
        streak,
        completionRate,
      });
      setReview(result);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : '复盘生成失败');
    } finally {
      setLoadingReview(false);
    }
  };

  return (
    <div className="pb-20 px-4 pt-6 max-w-md mx-auto">
      <header className="mb-6">
        <h1 className="text-2xl font-bold mb-1">执行复盘</h1>
        <p className="text-slate-400 text-sm">用数据看清自己的模式</p>
      </header>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-card rounded-xl p-4 border border-slate-700">
          <div className="flex items-center gap-2 text-orange-400 mb-2">
            <Flame size={18} />
            <span className="text-xs font-medium uppercase tracking-wider">连击天数</span>
          </div>
          <p className="text-3xl font-bold">{streak}<span className="text-sm text-slate-500 font-normal ml-1">天</span></p>
        </div>
        <div className="bg-card rounded-xl p-4 border border-slate-700">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Target size={18} />
            <span className="text-xs font-medium uppercase tracking-wider">两周完成率</span>
          </div>
          <p className="text-3xl font-bold">{completionRate}<span className="text-sm text-slate-500 font-normal ml-1">%</span></p>
        </div>
      </div>

      {/* Streak Freeze Status */}
      <div className="bg-card rounded-xl p-4 border border-slate-700 mb-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield size={18} className="text-yellow-400" />
          <div>
            <p className="text-sm font-medium text-slate-200">Streak 保护</p>
            <p className="text-xs text-slate-400">本周剩余保护次数</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {Array.from({ length: freezeState.count }).map((_, i) => (
            <Shield key={i} size={20} className="text-yellow-400 fill-yellow-400/30" />
          ))}
          {freezeState.count === 0 && (
            <span className="text-xs text-slate-500">已用完</span>
          )}
        </div>
      </div>

      {/* AI Review Section */}
      <div className="bg-card rounded-xl border border-slate-700 mb-6 overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-200">
            <MessageSquare size={16} className="text-primary" />
            <span className="text-sm font-medium">AI 晚间复盘</span>
          </div>
          {!review && !loadingReview && (
            <button
              onClick={handleGenerateReview}
              disabled={!hasAiConfig}
              className="flex items-center gap-1 text-xs px-3 py-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 disabled:opacity-30 transition-colors"
            >
              <Wand2 size={12} />
              {hasAiConfig ? '生成复盘' : '未配置 AI'}
            </button>
          )}
        </div>

        <div className="px-4 py-3">
          {loadingReview && (
            <div className="flex items-center gap-2 text-sm text-slate-400 py-4">
              <Loader2 size={16} className="animate-spin" />
              AI 正在分析今天的数据…
            </div>
          )}

          {reviewError && (
            <div className="text-sm text-danger py-2">{reviewError}</div>
          )}

          {review && (
            <div className="prose prose-invert prose-sm max-w-none">
              <div className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">
                {review}
              </div>
              <button
                onClick={() => { setReview(''); }}
                className="mt-3 text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                清除复盘
              </button>
            </div>
          )}

          {!review && !loadingReview && !reviewError && todayRecord.tasks.length === 0 && (
            <p className="text-sm text-slate-500 py-2">今天还没有任务记录，去「今日」添加任务后再来复盘。</p>
          )}

          {!review && !loadingReview && !reviewError && todayRecord.tasks.length > 0 && (
            <p className="text-sm text-slate-500 py-2">点击上方按钮，让 AI 基于今天的完成情况给出明日调整建议。</p>
          )}
        </div>
      </div>

      <div className="bg-card rounded-xl p-4 border border-slate-700 mb-6">
        <div className="flex items-center gap-2 text-slate-300 mb-4">
          <TrendingUp size={18} />
          <span className="text-sm font-medium">近 14 天热力图</span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {weekDays.map(d => (
            <div key={d} className="text-center text-xs text-slate-500 mb-1">{d}</div>
          ))}
          {history.map((day) => {
            const hasData = day.tasks.length > 0;
            const isFrozen = !!day.frozen;
            const allDone = hasData && day.tasks.every(t => t.completed);
            const someDone = hasData && day.tasks.some(t => t.completed) && !allDone;
            return (
              <div
                key={day.date}
                className={`aspect-square rounded-md flex items-center justify-center text-[10px] font-medium ${
                  isFrozen ? 'bg-yellow-500/30 text-yellow-400' :
                  allDone ? 'bg-success/80 text-slate-900' :
                  someDone ? 'bg-primary/40 text-white' :
                  hasData ? 'bg-danger/40 text-slate-300' :
                  'bg-slate-700/60 text-slate-600'
                }`}
                title={`${day.date} ${day.tasks.length} 项${isFrozen ? ' (已保护)' : ''}`}
              >
                {isFrozen ? '⚡' : day.tasks.length > 0 ? day.tasks.filter(t => t.completed).length : ''}
              </div>
            );
          })}
        </div>
        <div className="flex items-center justify-end gap-3 mt-3 text-[10px] text-slate-500 flex-wrap">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-success/80 inline-block"/> 完成</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-primary/40 inline-block"/> 部分</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-danger/40 inline-block"/> 未完成</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-yellow-500/30 inline-block"/> 保护</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-slate-700/60 inline-block"/> 无记录</span>
        </div>
      </div>

      {topFailReason && (
        <div className="bg-card rounded-xl p-4 border border-slate-700 mb-6">
          <div className="flex items-center gap-2 text-danger mb-3">
            <AlertTriangle size={18} />
            <span className="text-sm font-medium">最大阻力来源</span>
          </div>
          <p className="text-lg font-bold mb-1">{topFailReason[0]}</p>
          <p className="text-sm text-slate-400">
            过去 14 天里，你有 {topFailReason[1]} 次因为这个原因没有完成任务。
          </p>
        </div>
      )}

      <div className="bg-card rounded-xl p-4 border border-slate-700">
        <p className="text-sm font-medium mb-3 text-slate-300">未完成原因分布</p>
        <div className="space-y-2">
          {allReasons.length === 0 && (
            <p className="text-xs text-slate-500">暂无未完成原因记录</p>
          )}
          {allReasons.map((reason) => {
            const count = failCounts[reason];
            const max = Math.max(...Object.values(failCounts), 1);
            const pct = (count / max) * 100;
            return (
              <div key={reason} className="flex items-center gap-3">
                <span className="text-xs text-slate-400 shrink-0" style={{ minWidth: '3.5rem', maxWidth: '6rem' }}>{reason}</span>
                <div className="flex-1 h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-danger/70 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs text-slate-500 w-4 text-right">{count}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
