
import React from 'react';
import { UserStats } from '../types';
import { ICONS } from '../constants';

interface HomeViewProps {
  stats: UserStats;
  onStart: () => void;
}

const HomeView: React.FC<HomeViewProps> = ({ stats, onStart }) => {
  return (
    <div className="space-y-12 animate__animated animate__fadeIn">
      {/* Hero Section */}
      <section className="text-center py-16 space-y-6">
        <h1 className="text-4xl md:text-6xl font-bold text-slate-900 tracking-tight">
          用 AI 重塑你的 <span className="text-gradient-gold">表达逻辑</span>
        </h1>
        <p className="text-xl text-slate-600 max-w-2xl mx-auto">
          即兴演讲 · 逻辑辩论 · 深度复盘。在逻辑演武场，每一分钟的练习都在进化你的思维。
        </p>
        <div className="pt-8">
          <button 
            onClick={onStart}
            className="btn-gold text-white font-bold px-10 py-4 rounded-full text-xl flex items-center gap-3 mx-auto hover:-translate-y-1 active:scale-95 shadow-lg"
          >
            {ICONS.TRAINING} 开始特训
          </button>
        </div>
      </section>

      {/* Stats Cards */}
      <section className="grid md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow card-shadow-hover transition-all">
          <div className="text-emerald-600 font-semibold mb-2">{ICONS.RANK} 当前段位</div>
          <div className="text-2xl font-bold text-slate-900">{stats.rank}</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow card-shadow-hover transition-all">
          <div className="text-emerald-600 font-semibold mb-2">累计练习</div>
          <div className="text-2xl font-bold text-slate-900">{stats.totalPractices} 次</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow card-shadow-hover transition-all">
          <div className="text-emerald-600 font-semibold mb-2">今日时长</div>
          <div className="text-2xl font-bold text-slate-900">{stats.todayDuration} 分钟</div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow card-shadow-hover transition-all">
          <div className="text-emerald-600 font-semibold mb-2">平均得分</div>
          <div className="text-2xl font-bold text-slate-900">{stats.averageScore} 分</div>
        </div>
      </section>

      {/* Value Prop */}
      <section className="grid md:grid-cols-3 gap-8 pt-12">
        <div className="space-y-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 text-xl border border-emerald-100">
            <i className="fas fa-brain"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-900">多维策略生成</h3>
          <p className="text-slate-600">基于不同话题，AI实时生成多种逻辑拆解路径，帮你打破思维定式。</p>
        </div>
        <div className="space-y-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 text-xl border border-emerald-100">
            <i className="fas fa-microphone-lines"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-900">实时语音交互</h3>
          <p className="text-slate-600">模拟真实表达环境，支持语音实时转文字，记录最真实的临场反应。</p>
        </div>
        <div className="space-y-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600 text-xl border border-emerald-100">
            <i className="fas fa-chart-pie"></i>
          </div>
          <h3 className="text-xl font-bold text-slate-900">深度毒舌复盘</h3>
          <p className="text-slate-600">拒绝和稀泥，AI导师用最犀利的视角拆解你的逻辑漏洞，助力快速成长。</p>
        </div>
      </section>
    </div>
  );
};

export default HomeView;
