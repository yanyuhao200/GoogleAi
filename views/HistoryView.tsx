
import React, { useState } from 'react';
import { HistoryItem } from '../types';
import { ICONS } from '../constants';

interface HistoryViewProps {
  history: HistoryItem[];
  onBack: () => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ history, onBack }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  if (history.length === 0) {
    return (
      <div className="text-center py-20 space-y-6 animate__animated animate__fadeIn">
        <div className="text-6xl text-slate-200">
          <i className="fas fa-folder-open"></i>
        </div>
        <p className="text-slate-500 font-medium">暂无特训记录，快去开始第一次训练吧！</p>
        <button onClick={onBack} className="text-emerald-600 font-bold hover:underline">返回首页</button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate__animated animate__fadeIn">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-slate-900">特训历程</h2>
        <button onClick={onBack} className="text-slate-500 hover:text-emerald-600 transition-colors font-medium">
          {ICONS.BACK} 返回
        </button>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {history.map((item) => (
          <div 
            key={item.id}
            className={`bg-white border transition-all rounded-2xl overflow-hidden cursor-pointer card-shadow-hover ${expandedId === item.id ? 'border-emerald-500 ring-1 ring-emerald-500/10' : 'border-slate-200'}`}
            onClick={() => setExpandedId(expandedId === item.id ? null : item.id)}
          >
            <div className="p-6 space-y-4">
              <div className="flex justify-between items-start">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">{new Date(item.date).toLocaleString()}</span>
                <span className={`text-xl font-bold ${item.result.total_score >= 80 ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {item.result.total_score}分
                </span>
              </div>
              <h3 className="text-lg font-bold text-slate-900 line-clamp-1">{item.topic}</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-medium border border-slate-200">策略: {item.strategy}</span>
              </div>
              
              {expandedId === item.id && (
                <div className="pt-4 border-t border-slate-100 space-y-4 animate__animated animate__fadeIn">
                  <div>
                    <h4 className="text-emerald-700 text-sm font-bold mb-2">导师点评</h4>
                    <p className="text-sm text-slate-600 italic leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">{item.result.comment.replace(/[#*]/g, '')}</p>
                  </div>
                  <div>
                    <h4 className="text-emerald-700 text-sm font-bold mb-2">你的原话</h4>
                    <p className="text-sm text-slate-500 line-clamp-3">{item.transcript}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryView;
