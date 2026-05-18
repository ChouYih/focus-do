import { useState } from 'react';
import { Settings as SettingsIcon, Key, Globe, Cpu, Trash2, AlertTriangle } from 'lucide-react';
import { getAiConfig, saveAiConfig } from '../store';

export default function Settings() {
  const [config, setConfig] = useState(getAiConfig);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    saveAiConfig(config);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearData = () => {
    if (confirm('确定要清空所有本地数据吗？此操作不可恢复。')) {
      localStorage.removeItem('focus-do-data');
      localStorage.removeItem('focus-do-ai-config');
      window.location.reload();
    }
  };

  return (
    <div className="pb-20 px-4 pt-6 max-w-md mx-auto">
      <header className="mb-6">
        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <SettingsIcon className="text-primary" size={24} />
          设置
        </h1>
        <p className="text-slate-400 text-sm">管理你的 AI 配置和数据</p>
      </header>

      <div className="space-y-6">
        {/* AI API 配置 */}
        <div className="bg-card rounded-xl p-4 border border-slate-700">
          <div className="flex items-center gap-2 text-slate-200 mb-4">
            <Key size={18} className="text-primary" />
            <h2 className="text-sm font-bold uppercase tracking-wider">AI API 配置</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs text-slate-400 mb-1.5 flex items-center gap-1">
                <Globe size={12} />
                API Base URL
              </label>
              <input
                value={config.baseURL}
                onChange={(e) => setConfig({ ...config, baseURL: e.target.value })}
                placeholder="https://api.openai.com/v1"
                className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 mb-1.5 flex items-center gap-1">
                <Key size={12} />
                API Key
              </label>
              <input
                type="password"
                value={config.apiKey}
                onChange={(e) => setConfig({ ...config, apiKey: e.target.value })}
                placeholder="sk-..."
                className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <div>
              <label className="text-xs text-slate-400 mb-1.5 flex items-center gap-1">
                <Cpu size={12} />
                模型名
              </label>
              <input
                value={config.model}
                onChange={(e) => setConfig({ ...config, model: e.target.value })}
                placeholder="gpt-4o / moonshot-v1-8k / deepseek-chat"
                className="w-full bg-slate-800 rounded-lg px-3 py-2.5 text-sm placeholder-slate-500 outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <button
              onClick={handleSave}
              className={`w-full text-sm font-medium py-2.5 rounded-lg transition-colors ${
                saved
                  ? 'bg-success text-white'
                  : 'bg-primary text-white hover:bg-blue-600'
              }`}
            >
              {saved ? '✓ 已保存' : '保存配置'}
            </button>
          </div>

          <p className="text-[11px] text-slate-500 mt-3 leading-relaxed">
            支持所有 OpenAI 兼容格式 API（Kimi、DeepSeek、通义千问、OpenAI 等）。<br/>
            API Key 仅保存在本地浏览器，不会上传到任何服务器。
          </p>
        </div>

        {/* 数据管理 */}
        <div className="bg-card rounded-xl p-4 border border-slate-700">
          <div className="flex items-center gap-2 text-slate-200 mb-4">
            <AlertTriangle size={18} className="text-danger" />
            <h2 className="text-sm font-bold uppercase tracking-wider">数据管理</h2>
          </div>
          <p className="text-sm text-slate-400 mb-3">
            清空所有本地存储的任务记录和 API 配置。此操作不可恢复。
          </p>
          <button
            onClick={handleClearData}
            className="flex items-center gap-2 text-danger border border-danger/30 px-4 py-2 rounded-lg text-sm hover:bg-danger/10 transition-colors"
          >
            <Trash2 size={14} />
            清空所有数据
          </button>
        </div>
      </div>
    </div>
  );
}
