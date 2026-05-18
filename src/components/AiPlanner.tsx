import { useState } from 'react';
import { Sparkles, X, Loader2, CheckSquare, Square, Wand2, Settings } from 'lucide-react';
import { addTask, getAiConfig } from '../store';
import type { AiTask } from '../services/ai';
import { generateTasks } from '../services/ai';

interface Props {
  onClose: () => void;
  onAdded: () => void;
}

export default function AiPlanner({ onClose, onAdded }: Props) {
  const config = getAiConfig();
  const hasConfig = !!config.apiKey;

  const [input, setInput] = useState('');
  const [tasks, setTasks] = useState<AiTask[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!input.trim()) return;
    setLoading(true);
    setError('');
    setTasks([]);
    setSelected(new Set());
    try {
      const result = await generateTasks(input.trim());
      setTasks(result);
      setSelected(new Set(result.map((_, i) => i)));
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelect = (i: number) => {
    const next = new Set(selected);
    if (next.has(i)) next.delete(i);
    else next.add(i);
    setSelected(next);
  };

  const handleAddSelected = () => {
    const indices = Array.from(selected).sort();
    for (const i of indices) {
      const t = tasks[i];
      if (t?.content && t?.ifThen) {
        addTask(t.content, t.ifThen, t.energy || 'high', t.reward, t.subtasks);
      }
    }
    onAdded();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-card w-full max-w-md rounded-2xl border border-slate-700 shadow-2xl max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Sparkles className="text-primary" size={20} />
            <h2 className="text-lg font-bold">AI 帮我规划</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {!hasConfig && (
            <div className="bg-primary/10 border border-primary/30 rounded-xl px-4 py-3 text-sm text-primary flex items-start gap-3">
              <Settings size={16} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-medium mb-1">AI 尚未配置</p>
                <p className="text-slate-400">
                  请前往「设置」页面配置 API Key，即可使用 AI 规划功能。
                </p>
              </div>
            </div>
          )}

          {/* Input Area */}
          <div>
            <label className="text-xs text-slate-400 mb-1.5 block">描述今天的目标或状态</label>
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="例如：明天要交项目周报，但我还没开始写。今天还得去健身，感觉时间不够。"
              disabled={!hasConfig}
              className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50 resize-none h-24 disabled:opacity-40"
            />
            <button
              onClick={handleGenerate}
              disabled={!input.trim() || loading || !hasConfig}
              className="mt-2 w-full flex items-center justify-center gap-2 bg-primary text-white text-sm font-medium py-2.5 rounded-lg hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
              {loading ? 'AI 思考中…' : '生成今日计划'}
            </button>
          </div>

          {error && (
            <div className="bg-danger/10 border border-danger/30 rounded-lg px-3 py-2.5 text-sm text-danger">
              {error}
            </div>
          )}

          {/* Generated Tasks */}
          {tasks.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs text-slate-400 font-medium">AI 建议的任务（勾选要添加的）</p>
              {tasks.map((task, i) => (
                <button
                  key={i}
                  onClick={() => toggleSelect(i)}
                  className={`w-full text-left bg-slate-800 rounded-xl p-3.5 border transition-all ${
                    selected.has(i) ? 'border-primary ring-1 ring-primary/30' : 'border-slate-700 opacity-70'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 shrink-0 text-primary">
                      {selected.has(i) ? <CheckSquare size={18} /> : <Square size={18} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{task.content}</p>
                      <p className="text-xs text-slate-400 mt-1 flex items-start gap-1">
                        <span className="text-primary shrink-0">如果…那么：</span>
                        <span>{task.ifThen}</span>
                      </p>
                      <p className="text-[10px] mt-1 text-slate-500">
                        {task.energy === 'low' ? '🍵 低能量' : '🔥 高能量'}
                        {task.reward && ` · 🎁 ${task.reward}`}
                      </p>
                      {task.subtasks && task.subtasks.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {task.subtasks.map((s, i) => (
                            <span key={i} className="text-[10px] px-1.5 py-0.5 bg-slate-700/50 rounded text-slate-400">
                              {i + 1}. {s}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {tasks.length > 0 && (
          <div className="px-5 py-4 border-t border-slate-700">
            <button
              onClick={handleAddSelected}
              disabled={selected.size === 0}
              className="w-full bg-success text-white text-sm font-medium py-2.5 rounded-lg hover:bg-green-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              添加选中的 {selected.size} 个任务到今日
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
