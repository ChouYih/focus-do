import { ListTodo, Rocket, BarChart3, Settings } from 'lucide-react';

interface Props {
  active: 'today' | 'launcher' | 'stats' | 'settings';
  onChange: (tab: 'today' | 'launcher' | 'stats' | 'settings') => void;
}

export default function NavBar({ active, onChange }: Props) {
  const tabs = [
    { key: 'today' as const, label: '今日', icon: ListTodo },
    { key: 'launcher' as const, label: '启动器', icon: Rocket },
    { key: 'stats' as const, label: '统计', icon: BarChart3 },
    { key: 'settings' as const, label: '设置', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/90 backdrop-blur border-t border-slate-700 z-50">
      <div className="max-w-md mx-auto flex justify-around items-center h-16">
        {tabs.map((tab) => {
          const isActive = active === tab.key;
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              onClick={() => onChange(tab.key)}
              className={`flex flex-col items-center gap-1 px-3 py-2 transition-colors ${
                isActive ? 'text-primary' : 'text-slate-400'
              }`}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[11px] font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
