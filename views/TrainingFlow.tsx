
import React, { useState, useEffect, useRef } from 'react';
import { TrainingStep, Strategy, TrainingResult, HistoryItem } from '../types';
import { ICONS, MOCK_TOPICS } from '../constants';
import { generateStrategies, evaluateEloquence } from '../services/geminiService';
import { CardSkeleton, FeedbackSkeleton } from '../components/Skeleton';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';

interface TrainingFlowProps {
  onFinish: (item: HistoryItem) => void;
  onCancel: () => void;
  showToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const TrainingFlow: React.FC<TrainingFlowProps> = ({ onFinish, onCancel, showToast }) => {
  const [step, setStep] = useState<TrainingStep>(TrainingStep.TOPIC);
  const [loading, setLoading] = useState(false);
  
  const [topic, setTopic] = useState('');
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy | null>(null);
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<TrainingResult | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);
  const [displayedComment, setDisplayedComment] = useState('');

  useEffect(() => {
    if (result) {
      let i = 0;
      const fullText = result.comment;
      const timer = setInterval(() => {
        setDisplayedComment(fullText.slice(0, i));
        i++;
        if (i > fullText.length) clearInterval(timer);
      }, 20);
      return () => clearInterval(timer);
    }
  }, [result]);

  const handleNextFromTopic = async () => {
    if (!topic.trim()) {
      showToast('请输入或随机抽取一个话题', 'error');
      return;
    }
    setLoading(true);
    setStep(TrainingStep.STRATEGY);
    try {
      const res = await generateStrategies(topic);
      setStrategies(res);
    } catch (e) {
      showToast('策略生成失败，请重试', 'error');
      setStep(TrainingStep.TOPIC);
    } finally {
      setLoading(false);
    }
  };

  const handleRandomTopic = () => {
    const random = MOCK_TOPICS[Math.floor(Math.random() * MOCK_TOPICS.length)];
    setTopic(random);
    showToast('已随机抽取新话题', 'info');
  };

  const startRecording = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('当前浏览器不支持语音转文字', 'error');
      return;
    }
    
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'zh-CN';

    recognitionRef.current.onresult = (event: any) => {
      let current = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        current += event.results[i][0].transcript;
      }
      setTranscript(prev => prev + ' ' + current);
    };

    recognitionRef.current.start();
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleSubmitSpeech = async () => {
    if (transcript.trim().length < 10) {
      showToast('内容太少啦，再多说两句吧', 'info');
      return;
    }
    setLoading(true);
    setStep(TrainingStep.FEEDBACK);
    try {
      const evalResult = await evaluateEloquence(topic, selectedStrategy?.title || '', transcript);
      setResult(evalResult);
    } catch (e) {
      showToast('测评生成失败，请稍后重试', 'error');
      setStep(TrainingStep.SPEAKING);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAndExit = () => {
    if (result) {
      onFinish({
        id: Date.now().toString(),
        date: new Date().toISOString(),
        topic,
        strategy: selectedStrategy?.title || '未选择',
        result,
        transcript
      });
      onCancel();
    }
  };

  const renderBreadcrumbs = () => {
    const steps = [
      { id: TrainingStep.TOPIC, label: '选题' },
      { id: TrainingStep.STRATEGY, label: '策略' },
      { id: TrainingStep.SPEAKING, label: '演练' },
      { id: TrainingStep.FEEDBACK, label: '报告' }
    ];
    return (
      <div className="flex items-center justify-center gap-4 mb-12">
        {steps.map((s, idx) => (
          <React.Fragment key={s.id}>
            <div className={`flex flex-col items-center gap-2 ${step === s.id ? 'text-emerald-600' : 'text-slate-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-colors ${step === s.id ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-white'}`}>
                <span className="text-sm font-bold">{idx + 1}</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider">{s.label}</span>
            </div>
            {idx < steps.length - 1 && <div className={`h-0.5 w-12 transition-colors ${idx < steps.findIndex(x => x.id === step) ? 'bg-emerald-600' : 'bg-slate-200'}`}></div>}
          </React.Fragment>
        ))}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto py-4">
      {renderBreadcrumbs()}

      {/* Step 1: Topic */}
      {step === TrainingStep.TOPIC && (
        <div className="space-y-8 animate__animated animate__fadeIn">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">选择一个训练话题</h2>
            <p className="text-slate-500 font-medium">你可以手动输入话题，也可以随机抽取。</p>
          </div>
          <div className="space-y-4">
            <textarea 
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="例如：人工智能的道德困境..."
              className="w-full h-40 bg-white border border-slate-200 rounded-2xl p-6 text-xl text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 focus:outline-none transition-all card-shadow"
            />
            <div className="flex gap-4">
              <button onClick={handleRandomTopic} className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all card-shadow">
                {ICONS.DICE} 随机抽题
              </button>
              <button onClick={handleNextFromTopic} className="flex-1 btn-gold text-white font-bold py-4 rounded-xl transition-all shadow-md">
                确定话题，下一步
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Step 2: Strategy */}
      {step === TrainingStep.STRATEGY && (
        <div className="space-y-8 animate__animated animate__fadeIn">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold text-slate-900">选择你的表达策略</h2>
            <p className="text-slate-500 font-medium">AI 为该话题定制了 3 种解法，请选其一。</p>
          </div>
          
          {loading ? (
            <div className="grid md:grid-cols-3 gap-6">
              <CardSkeleton /><CardSkeleton /><CardSkeleton />
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {strategies.map(s => (
                <div 
                  key={s.id}
                  onClick={() => setSelectedStrategy(s)}
                  className={`p-6 rounded-2xl border transition-all cursor-pointer hover:scale-[1.02] bg-white ${selectedStrategy?.id === s.id ? 'border-emerald-500 ring-1 ring-emerald-500/20 bg-emerald-50/30' : 'border-slate-200 hover:border-emerald-200 card-shadow'}`}
                >
                  <h3 className={`text-lg font-bold mb-2 ${selectedStrategy?.id === s.id ? 'text-emerald-700' : 'text-slate-900'}`}>{s.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{s.description}</p>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-4 pt-4">
            <button onClick={() => setStep(TrainingStep.TOPIC)} className="flex-1 border border-slate-200 text-slate-500 py-4 rounded-xl font-medium hover:bg-slate-50">上一步</button>
            <button 
              disabled={!selectedStrategy}
              onClick={() => setStep(TrainingStep.SPEAKING)}
              className={`flex-1 font-bold py-4 rounded-xl transition-all shadow-md ${selectedStrategy ? 'btn-gold text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'}`}
            >
              选好了，开始演练
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Speaking */}
      {step === TrainingStep.SPEAKING && (
        <div className="space-y-8 animate__animated animate__fadeIn">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 card-shadow mb-8">
            <div className="text-xs text-emerald-600 font-bold mb-2 uppercase tracking-widest">当前话题</div>
            <p className="text-slate-900 text-lg font-bold">{topic}</p>
            <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2">
              <span className="text-xs text-slate-500 font-medium">已选策略:</span>
              <span className="text-xs text-emerald-600 font-bold uppercase tracking-wider">{selectedStrategy?.title}</span>
            </div>
          </div>

          <div className="relative">
            <textarea 
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="请开始你的表达..."
              className="w-full h-64 bg-white border border-slate-200 rounded-3xl p-8 text-xl text-slate-800 focus:outline-none card-shadow focus:border-emerald-300"
            />
            
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-4">
              {isRecording && (
                <div className="flex items-center gap-1 h-8">
                  {[1,2,3,4,5,6].map(i => (
                    <div key={i} className="w-1 bg-emerald-500 waveform-bar" style={{animationDelay: `${i*0.1}s`}}></div>
                  ))}
                </div>
              )}
              
              <button 
                onClick={isRecording ? stopRecording : startRecording}
                className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl transition-all shadow-xl ${isRecording ? 'bg-rose-500 text-white animate-pulse' : 'bg-emerald-600 text-white hover:scale-110'}`}
              >
                {isRecording ? ICONS.STOP : ICONS.MICROPHONE}
              </button>
              <span className="text-xs text-slate-400 uppercase tracking-widest font-bold">
                {isRecording ? '正在录音...' : '点击麦克风开始说话'}
              </span>
            </div>
          </div>

          <div className="flex gap-4">
            <button onClick={() => setStep(TrainingStep.STRATEGY)} className="flex-1 border border-slate-200 text-slate-500 py-4 rounded-xl font-medium hover:bg-slate-50">上一步</button>
            <button 
              disabled={transcript.trim().length < 10}
              onClick={handleSubmitSpeech}
              className={`flex-1 font-bold py-4 rounded-xl transition-all shadow-md ${transcript.trim().length >= 10 ? 'btn-gold text-white' : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'}`}
            >
              {loading ? <i className="fas fa-spinner fa-spin"></i> : '提交测评'}
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Feedback */}
      {step === TrainingStep.FEEDBACK && (
        <div className="space-y-8 animate__animated animate__fadeIn">
          {loading ? (
            <FeedbackSkeleton />
          ) : result && (
            <>
              <div className="grid md:grid-cols-2 gap-8 items-center bg-white p-8 rounded-3xl border border-slate-200 card-shadow">
                <div className="h-64 bg-slate-50 rounded-2xl flex items-center justify-center p-4 border border-slate-100">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={[
                      { subject: '逻辑', value: result.scores.logic },
                      { subject: '策略', value: result.scores.strategy },
                      { subject: '流畅', value: result.scores.fluency },
                      { subject: '反应', value: result.scores.reaction },
                      { subject: '深度', value: result.scores.depth }
                    ]}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} />
                      <Radar name="得分" dataKey="value" stroke="#059669" fill="#10b981" fillOpacity={0.5} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>

                <div className="text-center md:text-left space-y-4">
                  <div className="inline-block px-4 py-1 bg-emerald-50 rounded-full border border-emerald-100">
                    <span className="text-emerald-700 font-bold tracking-widest uppercase text-xs">特训报告</span>
                  </div>
                  <div className="text-7xl font-bold">
                    <span className={`${result.total_score >= 80 ? 'text-amber-600' : result.total_score >= 60 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {result.total_score}
                    </span>
                    <span className="text-2xl text-slate-300 ml-2 font-normal">/ 100</span>
                  </div>
                  <p className="text-slate-500 font-medium">AI 导师已完成对你表达逻辑的深度拆解</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-white p-8 rounded-3xl border border-slate-200 card-shadow relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-rose-500"></div>
                  <i className="fas fa-quote-left absolute top-4 left-4 text-slate-100 text-6xl opacity-50 -z-10"></i>
                  <h3 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <i className="fas fa-user-ninja text-rose-500"></i> 毒舌导师点评
                  </h3>
                  <div className="text-slate-700 leading-relaxed text-lg italic whitespace-pre-wrap">
                    {displayedComment}
                    <span className="w-1.5 h-5 bg-emerald-600 inline-block ml-1 animate-pulse"></span>
                  </div>
                </div>

                <div className="bg-emerald-50 p-8 rounded-3xl border border-emerald-100 card-shadow">
                  <h3 className="text-lg font-bold text-emerald-800 mb-3 flex items-center gap-2">
                    <i className="fas fa-magic text-emerald-600"></i> 高手金句示范
                  </h3>
                  <p className="text-emerald-700 leading-relaxed font-medium italic">“{result.example}”</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 pt-6">
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(`话题：${topic}\n评分：${result.total_score}\n评价：${result.comment}`);
                    showToast('报告已复制到剪贴板', 'success');
                  }}
                  className="flex-1 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-4 rounded-xl flex items-center justify-center gap-2 card-shadow"
                >
                  {ICONS.COPY} 复制报告
                </button>
                <button onClick={handleSaveAndExit} className="flex-1 btn-gold text-white font-bold py-4 rounded-xl shadow-lg">
                  完成并保存
                </button>
                <button onClick={() => setStep(TrainingStep.TOPIC)} className="w-full text-slate-400 hover:text-emerald-600 transition-colors font-bold flex items-center justify-center gap-2 py-2">
                  再战一轮 {ICONS.SYNC}
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};

export default TrainingFlow;
