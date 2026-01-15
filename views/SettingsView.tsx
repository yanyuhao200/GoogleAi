
import React, { useState } from 'react';
import { ICONS } from '../constants';

interface SettingsViewProps {
  onBack: () => void;
  onClear: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ onBack, onClear }) => {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate__animated animate__fadeIn">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-colors font-medium">
        {ICONS.BACK} 返回首页
      </button>

      <h2 className="text-3xl font-bold text-slate-900">系统设置</h2>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">API Key 管理</h3>
          <p className="text-sm text-slate-500">系统已默认接入高效稳定的 Gemini 3 Pro 引擎。如需自定义 Key，请联系管理员。</p>
          <div className="relative">
            <input 
              type="text" 
              readOnly
              value="****************************"
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-400 focus:outline-none"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-emerald-600 text-xs font-bold bg-emerald-50 px-2 py-1 rounded border border-emerald-100">
              已启用
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">数据管理</h3>
          <p className="text-sm text-slate-500">清除所有本地存储的特训历史记录和统计数据。</p>
          {!showConfirm ? (
            <button 
              onClick={() => setShowConfirm(true)}
              className="border border-rose-500 text-rose-500 hover:bg-rose-50 px-6 py-2 rounded-lg transition-colors font-medium"
            >
              清除历史记录
            </button>
          ) : (
            <div className="flex items-center gap-4 animate__animated animate__headShake">
              <span className="text-rose-600 font-bold">确定要清除吗？此操作不可逆。</span>
              <button onClick={onClear} className="bg-rose-600 text-white px-4 py-2 rounded-lg hover:bg-rose-700 transition-colors">确定</button>
              <button onClick={() => setShowConfirm(false)} className="text-slate-500 font-medium">取消</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SettingsView;
