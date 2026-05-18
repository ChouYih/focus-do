import { useState, useMemo } from 'react';
import {
  Plus, Trash2, CheckCircle2, Circle, AlertCircle, Sparkles, Flame, Coffee,
  Play, Gift, ChevronDown, ChevronUp, Shield, CheckSquare2, Square
} from 'lucide-react';
import {
  getTodayRecord, addTask, toggleTask, toggleSubTask, deleteTask, setFailedReason,
  getEnergyState, setEnergyState, incrementPomodoro, getFreezeState, freezeToday,
  FAILED_REASONS, type FailedReason, type EnergyState
} from '../store';
import AiPlanner from './AiPlanner';
import PomodoroBar from './PomodoroBar';
import RewardModal from './RewardModal';

export default function Today() {
  const [record, setRecord] = useState(getTodayRecord);
  const [energy, setEnergy] = useState<EnergyState>(getEnergyState);
  const [showAdd, setShowAdd] = useState(false);
  const [content, setContent] = useState('');
  const [ifThen, setIfThen] = useState('');
  const [newEnergy, setNewEnergy] = useState<'high' | 'low'>('high');
  const [reward, setReward] = useState('');
  const [subtasksInput, setSubtasksInput] = useState('');
  const [editingFailed, setEditingFailed] = useState<string | null>(null);
  const [customReason, setCustomReason] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [showAi, setShowAi] = useState(false);
  const [pomoTask, setPomoTask] = useState<string | null>(null);
  const [rewardTask, setRewardTask] = useState<string | null>(null);
  const [expandedTask, setExpandedTask] = useState<string | null>(null);
  const [showFreezePrompt, setShowFreezePrompt] = useState(false);

  const freezeState = getFreezeState();

  const refresh = () => {
    const r = getTodayRecord();
    setRecord(r);
    // Check if we should show freeze prompt
    const hasIncomplete = r.tasks.length > 0 && !r.tasks.every(t => t.completed);
    const alreadyFrozen = !!r.frozen;
    if (hasIncomplete && !alreadyFrozen && freezeState.count > 0) {
      setShowFreezePrompt(true);
    }
  };

  const handleEnergyChange = (state: EnergyState) => {
    setEnergyState(state);
    setEnergy(state);
  };

  const sortedTasks = useMemo(() => {
    const tasks = [...record.tasks];
    tasks.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const aMatch = a.energy === energy ? 1 : 0;
      const bMatch = b.energy === energy ? 1 : 0;
      return bMatch - aMatch;
    });
    return tasks;
  }, [record.tasks, energy]);

  const handleAdd = () => {
    if (!content.trim() || !ifThen.trim()) return;
    const subs = subtasksInput
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);
    addTask(content, ifThen, newEnergy, reward || undefined, subs.length > 0 ? subs : undefined);
    setContent('');
    setIfThen('');
    setNewEnergy('high');
    setReward('');
    setSubtasksInput('');
    setShowAdd(false);
    refresh();
  };

  const handleToggle = (id: string) => {
    toggleTask(id);
    const r = getTodayRecord();
    const task = r.tasks.find(t => t.id === id);
    if (task?.completed && task.reward) {
      setRewardTask(id);
    }
    refresh();
  };

  const handleToggleSub = (taskId: string, subId: string) => {
    toggleSubTask(taskId, subId);
    const r = getTodayRecord();
    const task = r.tasks.find(t => t.id === taskId);
    if (task?.completed && task.reward) {
      setRewardTask(taskId);
    }
    refresh();
  };

  const handleDelete = (id: string) => {
    deleteTask(id);
    refresh();
  };

  const handleFailReason = (taskId: string, reason: FailedReason) => {
    setFailedReason(taskId, reason);
    setEditingFailed(null);
    refresh();
  };

  const handlePomoComplete = (taskId: string) => {
    incrementPomodoro(taskId);
    refresh();
  };

  const handlePomoGiveUp = (taskId: string) => {
    setEditingFailed(taskId);
    refresh();
  };

  const handleUseFreeze = () => {
    freezeToday();
    setShowFreezePrompt(false);
    refresh();
  };

  const completedCount = record.tasks.filter(t => t.completed).length;
  const canAdd = record.tasks.length < 3;

  const activePomoTask = pomoTask ? record.tasks.find(t => t.id === pomoTask) : null;
  const activeRewardTask = rewardTask ? record.tasks.find(t => t.id === rewardTask) : null;

  return (
    <div className="pb-20 px-4 pt-6 max-w-md mx-auto">
      <header className="mb-4">
        <h1 className="text-2xl font-bold mb-1">今天最重要的事</h1>
        <p className="text-slate-400 text-sm">
          {record.date} · 完成 {completedCount}/{record.tasks.length}
          {record.frozen && (
            <span className="ml-2 text-yellow-400 text-xs">⚡ 已保护</span>
          )}
        </p>
      </header>

      {/* Freeze prompt */}
      {showFreezePrompt && (
        <div className="mb-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-3">
          <div className="flex items-start gap-3">
            <Shield className="text-yellow-400 shrink-0 mt-0.5" size={18} />
            <div className="flex-1">
              <p className="text-sm text-yellow-400 font-medium mb-1">今天还有未完成的任务</p>
              <p className="text-xs text-slate-400 mb-2">
                使用 Streak 保护可保住连击天数（本周还剩 {freezeState.count} 次）
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleUseFreeze}
                  className="text-xs px-3 py-1.5 bg-yellow-500/20 text-yellow-400 rounded-lg hover:bg-yellow-500/30 transition-colors"
                >
                  使用保护
                </button>
                <button
                  onClick={() => setShowFreezePrompt(false)}
                  className="text-xs px-3 py-1.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  不用
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Energy State Toggle */}
      {record.tasks.some(t => !t.completed) && (
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => handleEnergyChange('high')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
              energy === 'high'
                ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                : 'bg-slate-800 text-slate-500 border border-transparent'
            }`}
          >
            <Flame size={14} />
            状态好，做难的
          </button>
          <button
            onClick={() => handleEnergyChange('low')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${
              energy === 'low'
                ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                : 'bg-slate-800 text-slate-500 border border-transparent'
            }`}
          >
            <Coffee size={14} />
            有点累，做简单的
          </button>
        </div>
      )}

      {record.tasks.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <AlertCircle className="mx-auto mb-3 opacity-50" size={40} />
          <p className="text-lg mb-1">今天还没有计划</p>
          <p className="text-sm">最多设定 3 件事，保持聚焦</p>
        </div>
      )}

      <div className="space-y-3">
        {sortedTasks.map((task) => {
          const isExpanded = expandedTask === task.id;
          const subProgress = task.subtasks.length > 0
            ? task.subtasks.filter(s => s.completed).length / task.subtasks.length
            : task.completed ? 1 : 0;

          return (
            <div
              key={task.id}
              className={`bg-card rounded-xl p-4 border transition-all relative ${
                task.completed ? 'border-slate-700/50 opacity-60' : 'border-slate-700'
              } ${pomoTask === task.id ? 'ring-2 ring-primary/40' : ''}`}
            >
              <div className="flex items-start gap-3">
                <button
                  onClick={() => handleToggle(task.id)}
                  className="mt-0.5 shrink-0 text-primary"
                >
                  {task.completed ? <CheckCircle2 size={22} /> : <Circle size={22} />}
                </button>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className={`font-medium leading-snug ${task.completed ? 'line-through text-slate-500' : ''}`}>
                      {task.content}
                    </p>
                    {!task.completed && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium shrink-0 ${
                        task.energy === 'high'
                          ? 'bg-orange-500/10 text-orange-400'
                          : 'bg-teal-500/10 text-teal-400'
                      }`}>
                        {task.energy === 'high' ? '🔥 高能量' : '🍵 低能量'}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1.5 flex items-start gap-1">
                    <span className="text-primary shrink-0">如果…那么：</span>
                    <span>{task.ifThen}</span>
                  </p>

                  {/* Subtasks progress */}
                  {task.subtasks.length > 0 && (
                    <div className="mt-3">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${subProgress * 100}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-slate-500">
                          {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
                        </span>
                        <button
                          onClick={() => setExpandedTask(isExpanded ? null : task.id)}
                          className="text-slate-500 hover:text-slate-300"
                        >
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      </div>

                      {isExpanded && (
                        <div className="space-y-1.5 mt-2">
                          {task.subtasks.map((sub) => (
                            <button
                              key={sub.id}
                              onClick={() => handleToggleSub(task.id, sub.id)}
                              className="flex items-center gap-2 w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-800/50 transition-colors"
                            >
                              <span className={sub.completed ? 'text-primary' : 'text-slate-600'}>
                                {sub.completed ? <CheckSquare2 size={14} /> : <Square size={14} />}
                              </span>
                              <span className={`text-xs ${sub.completed ? 'line-through text-slate-500' : 'text-slate-300'}`}>
                                {sub.content}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Reward badge */}
                  {task.reward && !task.completed && (
                    <div className="mt-2 flex items-center gap-1 text-[10px] text-amber-400">
                      <Gift size={12} />
                      <span>奖励：{task.reward}</span>
                    </div>
                  )}

                  {/* Pomodoro count & focus button */}
                  {!task.completed && (
                    <div className="mt-3 flex items-center gap-2">
                      {task.pomodoros > 0 && (
                        <span className="text-xs text-orange-400 font-medium">
                          {'🍅'.repeat(Math.min(task.pomodoros, 5))}
                          {task.pomodoros > 5 && ` +${task.pomodoros - 5}`}
                        </span>
                      )}
                      <button
                        onClick={() => setPomoTask(task.id)}
                        disabled={!!pomoTask && pomoTask !== task.id}
                        className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-primary/10 text-primary hover:bg-primary/20 disabled:opacity-30 transition-colors"
                      >
                        <Play size={10} fill="currentColor" />
                        {pomoTask === task.id ? '专注中' : '专注'}
                      </button>
                    </div>
                  )}

                  {!task.completed && (
                    <div className="mt-2">
                      {editingFailed === task.id ? (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-2">
                            {FAILED_REASONS.map((r) => (
                              <button
                                key={r}
                                onClick={() => handleFailReason(task.id, r)}
                                className="text-xs px-2.5 py-1 rounded-full bg-slate-700 hover:bg-slate-600 transition-colors"
                              >
                                {r}
                              </button>
                            ))}
                            <button
                              onClick={() => setShowCustomInput(true)}
                              className="text-xs px-2.5 py-1 rounded-full bg-primary/20 text-primary hover:bg-primary/30 transition-colors"
                            >
                              + 自定义原因
                            </button>
                          </div>
                          {showCustomInput && (
                            <div className="flex gap-2">
                              <input
                                value={customReason}
                                onChange={(e) => setCustomReason(e.target.value)}
                                placeholder="输入你的原因…"
                                className="flex-1 bg-slate-800 rounded-lg px-3 py-1.5 text-xs placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50"
                                autoFocus
                              />
                              <button
                                onClick={() => {
                                  if (customReason.trim()) {
                                    handleFailReason(task.id, customReason.trim());
                                    setCustomReason('');
                                    setShowCustomInput(false);
                                  }
                                }}
                                disabled={!customReason.trim()}
                                className="px-3 py-1.5 bg-primary text-white text-xs rounded-lg hover:bg-blue-600 disabled:opacity-40 transition-colors"
                              >
                                确认
                              </button>
                              <button
                                onClick={() => { setShowCustomInput(false); setCustomReason(''); }}
                                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-colors"
                              >
                                取消
                              </button>
                            </div>
                          )}
                        </div>
                      ) : task.failedReason ? (
                        <button
                          onClick={() => setEditingFailed(task.id)}
                          className="text-xs text-danger flex items-center gap-1"
                        >
                          <AlertCircle size={12} />
                          未完成：{task.failedReason}
                        </button>
                      ) : (
                        <button
                          onClick={() => setEditingFailed(task.id)}
                          className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                        >
                          标记未完成原因…
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(task.id)}
                  className="text-slate-600 hover:text-danger transition-colors shrink-0"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {canAdd && !showAdd && (
        <button
          onClick={() => setShowAi(true)}
          className="mt-3 w-full flex items-center justify-center gap-2 py-3 bg-slate-800/60 border border-slate-700 rounded-xl text-slate-300 hover:border-primary/60 hover:text-primary transition-colors"
        >
          <Sparkles size={16} />
          <span className="text-sm font-medium">AI 帮我规划今日</span>
        </button>
      )}

      {showAdd ? (
        <div className="mt-4 bg-card rounded-xl p-4 border border-slate-700 space-y-3">
          <input
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="任务内容（如：写项目报告）"
            className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50"
            autoFocus
          />
          <input
            value={ifThen}
            onChange={(e) => setIfThen(e.target.value)}
            placeholder="执行意图：如果…那么…（如：如果吃完晚饭，那么打开笔记本写标题）"
            className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50"
          />

          {/* Subtasks */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">微步骤（每行一个，选填）</label>
            <textarea
              value={subtasksInput}
              onChange={(e) => setSubtasksInput(e.target.value)}
              placeholder="打开文档&#10;写标题&#10;写第一段"
              className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50 resize-none h-20"
            />
          </div>

          {/* Reward */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">完成奖励（诱惑捆绑）</label>
            <input
              value={reward}
              onChange={(e) => setReward(e.target.value)}
              placeholder="如：刷15分钟短视频 / 喝一杯奶茶 / 听一集播客"
              className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          {/* Energy selection */}
          <div className="flex gap-2">
            <button
              onClick={() => setNewEnergy('high')}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                newEnergy === 'high'
                  ? 'bg-orange-500/20 text-orange-400 border border-orange-500/30'
                  : 'bg-slate-800 text-slate-500'
              }`}
            >
              🔥 高能量
            </button>
            <button
              onClick={() => setNewEnergy('low')}
              className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                newEnergy === 'low'
                  ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30'
                  : 'bg-slate-800 text-slate-500'
              }`}
            >
              🍵 低能量
            </button>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleAdd}
              disabled={!content.trim() || !ifThen.trim()}
              className="flex-1 bg-primary text-white text-sm font-medium py-2.5 rounded-lg hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              添加任务
            </button>
            <button
              onClick={() => { setShowAdd(false); setContent(''); setIfThen(''); setNewEnergy('high'); setReward(''); setSubtasksInput(''); }}
              className="px-4 py-2.5 text-sm text-slate-400 hover:text-white transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      ) : canAdd ? (
        <button
          onClick={() => setShowAdd(true)}
          className="mt-4 w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-slate-700 rounded-xl text-slate-400 hover:border-primary hover:text-primary transition-colors"
        >
          <Plus size={18} />
          <span className="text-sm font-medium">添加今日任务（还剩 {3 - record.tasks.length} 个）</span>
        </button>
      ) : (
        <p className="mt-4 text-center text-sm text-slate-500">今日任务已满，先完成已有的</p>
      )}

      {showAi && (
        <AiPlanner onClose={() => setShowAi(false)} onAdded={refresh} />
      )}

      {activePomoTask && (
        <PomodoroBar
          taskId={activePomoTask.id}
          taskName={activePomoTask.content}
          onComplete={handlePomoComplete}
          onGiveUp={handlePomoGiveUp}
          onClose={() => setPomoTask(null)}
        />
      )}

      {activeRewardTask?.reward && (
        <RewardModal
          reward={activeRewardTask.reward}
          onClose={() => setRewardTask(null)}
        />
      )}
    </div>
  );
}
