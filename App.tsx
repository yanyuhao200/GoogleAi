
import React, { useState, useEffect, useCallback } from 'react';
import { ViewType, HistoryItem, UserStats, TrainingResult } from './types';
import { ICONS, RANKS } from './constants';
import HomeView from './views/HomeView';
import HistoryView from './views/HistoryView';
import SettingsView from './views/SettingsView';
import TrainingFlow from './views/TrainingFlow';
import Toast from './components/Toast';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>(ViewType.HOME);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [stats, setStats] = useState<UserStats>({
    rank: '逻辑萌新',
    totalPractices: 0,
    todayDuration: 0,
    averageScore: 0
  });
  const [toast, setToast] = useState<{message: string, type: 'success' | 'error' | 'info'} | null>(null);

  useEffect(() => {
    const savedHistory = localStorage.getItem('training_history');
    if (savedHistory) {
      const parsed = JSON.parse(savedHistory);
      setHistory(parsed);
      updateStats(parsed);
    }
  }, []);

  const updateStats = (items: HistoryItem[]) => {
    if (items.length === 0) return;
    const avg = Math.round(items.reduce((acc, curr) => acc + curr.result.total_score, 0) / items.length);
    const rankLabel = RANKS.reverse().find(r => avg >= r.min)?.label || '逻辑萌新';
    
    setStats({
      rank: rankLabel,
      totalPractices: items.length,
      todayDuration: Math.floor(items.length * 5.2),
      averageScore: avg
    });
  };

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToast({ message, type });
  };

  const addHistory = (item: HistoryItem) => {
    const newHistory = [item, ...history];
    setHistory(newHistory);
    localStorage.setItem('training_history', JSON.stringify(newHistory));
    updateStats(newHistory);
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem('training_history');
    setStats({ rank: '逻辑萌新', totalPractices: 0, todayDuration: 0, averageScore: 0 });
    showToast('历史记录已清空', 'success');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-700">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setCurrentView(ViewType.HOME)}>
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white font-bold">L</div>
            <span className="text-slate-900 font-bold text-xl tracking-tight">逻辑演武场</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => setCurrentView(ViewType.HOME)}
              className={`font-medium transition-colors ${currentView === ViewType.HOME ? 'text-emerald-600' : 'text-slate-500 hover:text-emerald-600'}`}
            >
              首页
            </button>
            <button 
              onClick={() => setCurrentView(ViewType.HISTORY)}
              className={`font-medium transition-colors ${currentView === ViewType.HISTORY ? 'text-emerald-600' : 'text-slate-500 hover:text-emerald-600'}`}
            >
              历史
            </button>
            <button 
              onClick={() => setCurrentView(ViewType.SETTINGS)}
              className={`font-medium transition-colors ${currentView === ViewType.SETTINGS ? 'text-emerald-600' : 'text-slate-500 hover:text-emerald-600'}`}
            >
              设置
            </button>
          </div>

          <button className="md:hidden text-slate-600 text-2xl">
            <i className="fas fa-bars"></i>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8">
        {currentView === ViewType.HOME && (
          <HomeView stats={stats} onStart={() => setCurrentView(ViewType.TRAINING)} />
        )}
        {currentView === ViewType.HISTORY && (
          <HistoryView history={history} onBack={() => setCurrentView(ViewType.HOME)} />
        )}
        {currentView === ViewType.SETTINGS && (
          <SettingsView onBack={() => setCurrentView(ViewType.HOME)} onClear={clearHistory} />
        )}
        {currentView === ViewType.TRAINING && (
          <TrainingFlow 
            onFinish={addHistory} 
            onCancel={() => setCurrentView(ViewType.HOME)}
            showToast={showToast}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="py-8 bg-white border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 text-center space-y-4">
          <p className="text-slate-500 text-sm">© 2024 逻辑演武场 - AI 驱动的表达专家</p>
          <div className="flex flex-wrap justify-center gap-6 text-slate-400 text-sm">
            <span className="flex items-center gap-2">
              <i className="fas fa-envelope text-emerald-600"></i> 2499787198@QQ.com
            </span>
            <span className="flex items-center gap-2">
              <i className="fab fa-weixin text-emerald-600"></i> y-paloma
            </span>
            <span className="flex items-center gap-2">
              <i className="fas fa-phone text-emerald-600"></i> 18292021906
            </span>
          </div>
        </div>
      </footer>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
};

export default App;
