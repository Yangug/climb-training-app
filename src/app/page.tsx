'use client';

import { useEffect, useRef, useState } from 'react';
import { audioPlayer } from '@/lib/audio-player';
import { classicRoles, themeRoles, getRoleById, getRandomProgressMessage, getRandomMotivationMessage } from '@/lib/voice-roles';
import { RoleSelector } from '@/components/role-selector';
import type { VoiceRole } from '@/lib/voice-roles';

// 阶段配置
const PHASE_CONFIGS: Record<number, Array<{
  id: string;
  title: string;
  subtitle: string;
  duration: number;
  grade: string;
  speed: string;
  desc: string;
}>> = {
  30: [
    { id: 'warmup', title: '热身阶段', subtitle: 'PHASE 1', duration: 5, grade: '5%', speed: '4 km/h', desc: '坡度: 3-8% | 速度: 3-5 km/h' },
    { id: 'burn', title: '燃脂阶段', subtitle: 'PHASE 2', duration: 20, grade: '12%', speed: '4.5 km/h', desc: '坡度: 10-15% | 速度: 4-5.5 km/h' },
    { id: 'rest', title: '休息阶段', subtitle: 'PHASE 3', duration: 5, grade: '3%', speed: '3 km/h', desc: '坡度: 0-5% | 速度: 3-4.5 km/h' }
  ],
  45: [
    { id: 'warmup', title: '热身阶段', subtitle: 'PHASE 1', duration: 8, grade: '5%', speed: '4 km/h', desc: '坡度: 3-8% | 速度: 3-5 km/h' },
    { id: 'burn', title: '燃脂阶段', subtitle: 'PHASE 2', duration: 30, grade: '12%', speed: '4.5 km/h', desc: '坡度: 10-15% | 速度: 4-5.5 km/h' },
    { id: 'rest', title: '休息阶段', subtitle: 'PHASE 3', duration: 7, grade: '3%', speed: '3 km/h', desc: '坡度: 0-5% | 速度: 3-4.5 km/h' }
  ],
  60: [
    { id: 'warmup', title: '热身阶段', subtitle: 'PHASE 1', duration: 10, grade: '5%', speed: '4 km/h', desc: '坡度: 3-8% | 速度: 3-5 km/h' },
    { id: 'burn', title: '燃脂阶段', subtitle: 'PHASE 2', duration: 40, grade: '12%', speed: '4.5 km/h', desc: '坡度: 10-15% | 速度: 4-5.5 km/h' },
    { id: 'rest', title: '休息阶段', subtitle: 'PHASE 3', duration: 10, grade: '3%', speed: '3 km/h', desc: '坡度: 0-5% | 速度: 3-4.5 km/h' }
  ]
};

// 状态类型
type State = {
  totalDuration: number;
  phases: typeof PHASE_CONFIGS[30];
  timeLeft: number;
  totalTimeElapsed: number;
  currentPhaseIndex: number;
  isRunning: boolean;
  isPaused: boolean;
};

type View = 'setup' | 'role-select' | 'training' | 'complete';

export default function Home() {
  const [state, setState] = useState<State>({
    totalDuration: 0,
    phases: [],
    timeLeft: 0,
    totalTimeElapsed: 0,
    currentPhaseIndex: -1,
    isRunning: false,
    isPaused: false,
  });
  const [currentView, setCurrentView] = useState<View>('role-select');
  const [selectedRole, setSelectedRole] = useState<VoiceRole | null>(null);
  const [currentMode, setCurrentMode] = useState<'classic' | 'theme'>('classic');
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const prevPhaseIndexRef = useRef<number>(-1);
  const progressMessageTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 清理定时器
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (progressMessageTimerRef.current) {
        clearInterval(progressMessageTimerRef.current);
      }
    };
  }, []);

  // 显示Toast
  const showToastMessage = (message: string) => {
    setToastMessage(message);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // 选择训练时长
  const selectDuration = (minutes: number) => {
    // 停止当前语音播放
    audioPlayer.stop();
    setState({
      totalDuration: minutes,
      phases: PHASE_CONFIGS[minutes],
      timeLeft: minutes * 60,
      totalTimeElapsed: 0,
      currentPhaseIndex: -1,
      isRunning: false,
      isPaused: false,
    });
    prevPhaseIndexRef.current = -1;
    showToastMessage('计划已生成，准备开始！');
    setCurrentView('training');
  };

  // 选择角色后进入时长选择
  const handleRoleSelected = (role: VoiceRole) => {
    // 停止当前语音播放
    audioPlayer.stop();
    setSelectedRole(role);
    setCurrentView('setup');
    showToastMessage(`已选择${role.name}模式`);
  };

  // 开始训练
  const startTraining = async () => {
    if (state.timeLeft <= 0) return;

    setState(prev => ({ ...prev, isRunning: true, isPaused: false }));

    // 立即检查并播放第一阶段语音
    updateTrainingState(true);

    // 开始计时
    timerRef.current = setInterval(() => {
      setState(prev => {
        const newTimeLeft = prev.timeLeft - 1;
        const newTotalTimeElapsed = prev.totalTimeElapsed + 1;

        // 训练完成
        if (newTimeLeft <= 0) {
          clearInterval(timerRef.current!);
          clearInterval(progressMessageTimerRef.current!);
          completeTraining();
          return { ...prev, timeLeft: 0, totalTimeElapsed: newTotalTimeElapsed };
        }

        // 更新训练状态（检查阶段切换）
        const newState = { ...prev, timeLeft: newTimeLeft, totalTimeElapsed: newTotalTimeElapsed };
        updateTrainingState(false, newState);
        return newState;
      });
    }, 1000);

    showToastMessage('训练开始！');
  };

  // 暂停训练
  const pauseTraining = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (progressMessageTimerRef.current) {
      clearInterval(progressMessageTimerRef.current);
      progressMessageTimerRef.current = null;
    }
    setState(prev => ({ ...prev, isRunning: false, isPaused: true }));
    audioPlayer.stop();
  };

  // 重置训练
  const resetTraining = () => {
    pauseTraining();
    setState(prev => ({
      ...prev,
      timeLeft: prev.totalDuration * 60,
      totalTimeElapsed: 0,
      currentPhaseIndex: -1,
      isPaused: false,
    }));
    prevPhaseIndexRef.current = -1;
    audioPlayer.stop();
    showToastMessage('计时器已重置');
  };

  // 完成训练
  const completeTraining = () => {
    pauseTraining();
    setState(prev => ({ ...prev, timeLeft: 0 }));
    setCurrentView('complete');

    // 播放完成语音
    const role = selectedRole || classicRoles[0];
    audioPlayer.playText(role.messages.complete, role);

    // 触发彩带效果
    if (typeof window !== 'undefined' && (window as any).confetti) {
      (window as any).confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  // 更新训练状态（检测阶段切换）
  const updateTrainingState = (forceSpeak: boolean = false, currentState?: State) => {
    const currentStateToUse = currentState || state;
    const totalSeconds = currentStateToUse.totalDuration * 60;
    const elapsed = totalSeconds - currentStateToUse.timeLeft;

    // 计算当前激活的阶段
    let activeIndex = 0;
    let accumulatedTime = 0;

    for (let i = 0; i < currentStateToUse.phases.length; i++) {
      accumulatedTime += currentStateToUse.phases[i].duration * 60;
      if (elapsed < accumulatedTime) {
        activeIndex = i;
        break;
      }
    }

    // 边界情况：elapsed超过总时长
    if (elapsed >= accumulatedTime && currentStateToUse.phases.length > 0) {
      activeIndex = currentStateToUse.phases.length - 1;
    }

    // 检测阶段切换
    const phaseChanged = activeIndex !== currentStateToUse.currentPhaseIndex;
    if (phaseChanged || forceSpeak) {
      const role = selectedRole || classicRoles[0];
      const phaseData = currentStateToUse.phases[activeIndex];

      // 根据阶段播放角色特定的语音
      let message = '';
      if (activeIndex === 0) {
        // 热身阶段
        message = role.messages.warmupStart;
      } else if (activeIndex === 1) {
        // 燃脂阶段
        message = role.messages.burnStart;
      } else {
        // 休息阶段
        message = role.messages.restStart;
      }

      // 播放语音
      audioPlayer.playText(message, role);

      // 播放阶段切换提醒（使用角色的消息）
      setTimeout(() => {
        const switchMessage = role.messages.phaseSwitch(
          phaseData.title,
          phaseData.grade,
          phaseData.speed
        );
        audioPlayer.playText(switchMessage, role);
      }, 4000);

      // 更新状态
      setState(prev => ({ ...prev, currentPhaseIndex: activeIndex }));
      prevPhaseIndexRef.current = activeIndex;

      // 开始定期播放进度提示（每30秒）
      if (currentStateToUse.isRunning) {
        startProgressMessages(activeIndex, role);
      }
    }
  };

  // 开始定期播放进度提示
  const startProgressMessages = (phaseIndex: number, role: VoiceRole) => {
    if (progressMessageTimerRef.current) {
      clearInterval(progressMessageTimerRef.current);
    }

    // 10秒后开始提示，每30秒一次
    let countdown = 10;
    progressMessageTimerRef.current = setInterval(() => {
      countdown--;
      if (countdown <= 0) {
        countdown = 30;

        const phaseData = state.phases[phaseIndex];
        let message = '';

        if (phaseIndex === 0) {
          // 热身阶段进度提示
          message = getRandomProgressMessage(role, 'warmup');
        } else if (phaseIndex === 1) {
          // 燃脂阶段进度提示
          message = getRandomProgressMessage(role, 'burn');
        } else {
          // 休息阶段进度提示
          message = getRandomProgressMessage(role, 'rest');
        }

        // 偶尔播放激励消息（燃脂阶段）
        if (phaseIndex === 1 && Math.random() > 0.5) {
          message = getRandomMotivationMessage(role, 'burn');
        }

        audioPlayer.playText(message, role);
      }
    }, 1000);
  };

  // 返回首页（角色选择页面）
  const returnHome = () => {
    // 停止当前语音播放
    audioPlayer.stop();
    // 直接切换视图，不需要重置训练状态
    setCurrentView('role-select');
  };

  // 返回角色选择
  const backToRoleSelect = () => {
    // 停止当前语音播放
    audioPlayer.stop();
    // 直接切换视图，不需要重置训练状态
    setCurrentView('role-select');
  };

  // 返回选择训练时间
  const returnToSetup = () => {
    // 停止当前语音播放
    audioPlayer.stop();
    // 直接切换视图，不需要重置训练状态
    setCurrentView('setup');
  };

  // 格式化时间
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // 计算进度百分比
  const progressPercent = state.totalDuration > 0
    ? ((state.totalDuration * 60 - state.timeLeft) / (state.totalDuration * 60)) * 100
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-md mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-blue-600">爬了么</h1>
            <p className="text-xs text-slate-500">科学定制 · 高效燃脂</p>
          </div>
          {selectedRole && (
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400 border border-slate-200 px-2 py-1 rounded">
                V 1.0
              </span>
              <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full bg-gradient-to-r ${selectedRole.color} text-white text-xs`}>
                <i className={`fa-solid ${selectedRole.icon}`}></i>
                <span className="hidden sm:inline">{selectedRole.name}</span>
              </div>
            </div>
          )}
          {!selectedRole && (
            <span className="text-xs font-mono text-slate-400 border border-slate-200 px-2 py-1 rounded">
              V 4.0
            </span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow flex flex-col items-center justify-start p-4 max-w-md mx-auto w-full relative">
        {/* View 1: Role Selection */}
        {currentView === 'role-select' && (
          <section className="w-full flex flex-col gap-6">
            <div className="text-center mt-8 mb-4">
              <div className="inline-block p-4 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 text-purple-600 mb-4">
                <i className="fa-solid fa-users text-4xl"></i>
              </div>
              <h2 className="text-2xl font-bold mb-2">选择你的训练伙伴</h2>
              <p className="text-slate-500 text-sm">不同的角色会给你带来不同的训练体验</p>
            </div>

            <RoleSelector
              roles={currentMode === 'classic' ? classicRoles : themeRoles}
              selectedRole={selectedRole}
              onSelect={handleRoleSelected}
              mode={currentMode}
              onModeChange={(newMode) => {
                // 停止当前语音播放
                audioPlayer.stop();
                setCurrentMode(newMode);
                setSelectedRole(null);
                showToastMessage(newMode === 'classic' ? '已切换到经典模式' : '已切换到主题模式');
              }}
            />
          </section>
        )}

        {/* View 2: Setup */}
        {currentView === 'setup' && (
          <section className="w-full flex flex-col gap-6">
            {selectedRole && (
              <div className={`bg-gradient-to-r ${selectedRole.color} text-white p-4 rounded-xl mb-4`}>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                    <i className={`fa-solid ${selectedRole.icon} text-xl`}></i>
                  </div>
                  <div>
                    <h3 className="font-bold">{selectedRole.name}</h3>
                    <p className="text-xs opacity-90">{selectedRole.personality}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="text-center mt-4 mb-4">
              <h2 className="text-2xl font-bold mb-2">选择训练时长</h2>
              <p className="text-slate-500 text-sm">根据您的体能状况选择合适的计划</p>
            </div>
            <div className="grid gap-4">
              {[30, 45, 60].map((minutes) => (
                <button
                  key={minutes}
                  onClick={() => selectDuration(minutes)}
                  className="duration-btn group relative overflow-hidden bg-white p-6 rounded-xl shadow-sm border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all text-left"
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="block text-2xl font-bold text-slate-700 group-hover:text-blue-600">
                        {minutes} 分钟
                      </span>
                      <span className="text-sm text-slate-500">
                        {minutes === 30 ? '适合初学者 · 快速体验' :
                         minutes === 45 ? '进阶训练 · 效果显著' :
                         '挑战自我 · 深度燃脂'}
                      </span>
                    </div>
                    <i className={`fa-solid ${
                      minutes === 30 ? 'fa-clock' :
                      minutes === 45 ? 'fa-fire' :
                      'fa-trophy'
                    } text-slate-300 group-hover:text-blue-400 text-2xl`}></i>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={backToRoleSelect}
              className="w-full py-3 text-slate-500 hover:text-slate-700 transition-colors flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-arrow-left"></i>
              重新选择角色
            </button>
          </section>
        )}

        {/* View 3: Training */}
        {currentView === 'training' && (
          <section className="w-full flex flex-col gap-4">
            {/* Timer Display */}
            <div className="bg-white rounded-2xl shadow-sm p-6 text-center border border-slate-100">
              <div className="text-sm text-slate-400 mb-1">剩余总时间</div>
              <div className="text-5xl font-mono font-bold text-slate-800 tracking-wider">
                {formatTime(state.timeLeft)}
              </div>
              <div className="text-sm font-medium text-blue-500 mt-2">
                {state.isRunning ? '训练进行中...' : state.isPaused ? '已暂停' : '准备开始'}
              </div>
            </div>

            {/* Phase Cards */}
            <div className="flex flex-col gap-3">
              {state.phases.map((phase, index) => (
                <div
                  key={phase.id}
                  id={`phase-card-${index}`}
                  className={`bg-white p-4 rounded-xl border shadow-sm transition-all duration-300 flex justify-between items-center ${
                    index === state.currentPhaseIndex
                      ? 'border-2 border-blue-500 bg-blue-50 opacity-100 transform -translate-y-0.5'
                      : 'border-slate-200 opacity-60'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                      index === state.currentPhaseIndex
                        ? 'bg-blue-500 text-white'
                        : 'bg-slate-100 text-slate-400'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-700">{phase.title}</h3>
                      <p className="text-xs text-slate-400">{phase.subtitle}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-blue-600">{phase.grade} / {phase.speed}</div>
                    <div className="text-xs text-slate-400">{phase.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Progress Slider */}
            <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 mt-2">
              <div className="flex justify-between text-xs text-slate-400 mb-2">
                <span>开始</span>
                <span>拖动滑块可跳转至任意训练阶段</span>
                <span>结束</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={progressPercent}
                onChange={(e) => {
                  const percent = parseFloat(e.target.value);
                  const totalSeconds = state.totalDuration * 60;
                  const newElapsed = (percent / 100) * totalSeconds;
                  setState(prev => ({
                    ...prev,
                    timeLeft: Math.round(totalSeconds - newElapsed),
                    totalTimeElapsed: Math.round(newElapsed),
                    currentPhaseIndex: -1,
                  }));
                  prevPhaseIndexRef.current = -1;
                }}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Controls */}
            <div className="grid grid-cols-2 gap-4 mt-4">
              <button
                onClick={state.isRunning ? pauseTraining : startTraining}
                className={`${
                  state.isRunning
                    ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-200'
                    : 'bg-blue-600 hover:bg-blue-700 shadow-blue-200'
                } text-white font-bold py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2`}
              >
                <i className={`fa-solid ${state.isRunning ? 'fa-pause' : 'fa-play'}`}></i>
                <span>{state.isRunning ? '暂停' : '开始训练'}</span>
              </button>
              <button
                onClick={resetTraining}
                className="bg-white hover:bg-slate-50 text-slate-600 font-bold py-4 rounded-xl border border-slate-200 transition-all flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-rotate-right"></i>
                <span>重置</span>
              </button>
            </div>

            {/* 返回按钮 */}
            <button
              onClick={returnToSetup}
              className="w-full mt-3 py-3 px-4 rounded-xl border border-slate-200 text-slate-500 hover:text-slate-700 hover:border-slate-300 hover:bg-slate-50 transition-all flex items-center justify-center gap-2 text-sm"
            >
              <i className="fa-solid fa-clock"></i>
              <span>返回选择训练时间</span>
            </button>
          </section>
        )}

        {/* View 4: Complete */}
        {currentView === 'complete' && (
          <section className="w-full flex flex-col items-center justify-center text-center mt-12">
            {selectedRole && (
              <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gradient-to-r ${selectedRole.color} text-white mb-6`}>
                <i className={`fa-solid ${selectedRole.icon}`}></i>
                <span>{selectedRole.name}</span>
              </div>
            )}
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6">
              <i className="fa-solid fa-check text-4xl text-green-500"></i>
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-2">
              恭喜！您已完成本次爬坡训练。
            </h2>
            <p className="text-slate-500 mb-8">坚持就是胜利，休息一下，喝口水吧！</p>
            <button
              onClick={returnHome}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-xl shadow-lg shadow-blue-200 transition-all"
            >
              返回首页
            </button>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-md mx-auto py-6 text-center">
          <p className="text-xs text-slate-400">© 2026 爬了么. 保持运动，享受健康。</p>
        </div>
      </footer>

      {/* Toast */}
      {showToast && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-slate-800 text-white px-6 py-3 rounded-lg shadow-lg animate-in fade-in slide-in-from-top-2">
            {toastMessage}
          </div>
        </div>
      )}

      {/* Font Awesome CDN */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
      />
    </div>
  );
}
