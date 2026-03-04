import { VoiceRole } from './voice-roles';

// 音频播放器工具类
class AudioPlayer {
  private audioElement: HTMLAudioElement | null = null;
  private isPlaying: boolean = false;
  private currentAudioUrl: string | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioElement = new Audio();
      this.audioElement.volume = 1.0;
    }
  }

  /**
   * 播放文本语音（支持角色配置）
   * @param text 要播放的文本
   * @param role 角色配置（可选）
   */
  async playText(text: string, role?: VoiceRole): Promise<void> {
    try {
      // 如果有正在播放的音频，先停止
      this.stop();

      // 调用后端API生成语音
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          speaker: role?.speaker || 'zh_female_vv_uranus_bigtts',
          speechRate: role?.speechRate || 0,
          loudnessRate: role?.loudnessRate || 0,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate speech');
      }

      const data = await response.json();

      // 设置音频源并播放
      if (this.audioElement) {
        this.currentAudioUrl = data.audioUri;
        this.audioElement.src = data.audioUri;

        // 返回Promise，确保音频开始播放
        return new Promise((resolve, reject) => {
          if (!this.audioElement) return reject(new Error('Audio element not initialized'));

          const onPlay = () => {
            this.isPlaying = true;
            this.audioElement?.removeEventListener('play', onPlay);
            this.audioElement?.removeEventListener('error', onError);
            resolve();
          };

          const onError = (error: ErrorEvent) => {
            this.isPlaying = false;
            this.audioElement?.removeEventListener('play', onPlay);
            this.audioElement?.removeEventListener('error', onError);
            reject(error);
          };

          const onEnded = () => {
            this.isPlaying = false;
          };

          this.audioElement.addEventListener('play', onPlay);
          this.audioElement.addEventListener('error', onError);
          this.audioElement.addEventListener('ended', onEnded);

          this.audioElement.play().catch(reject);
        });
      }
    } catch (error) {
      console.error('Audio playback error:', error);
      throw error;
    }
  }

  /**
   * 停止当前播放
   */
  stop(): void {
    if (this.audioElement && !this.audioElement.paused) {
      this.audioElement.pause();
      this.audioElement.currentTime = 0;
      this.isPlaying = false;
    }
  }

  /**
   * 设置音量
   * @param volume 音量值 (0-1)
   */
  setVolume(volume: number): void {
    if (this.audioElement) {
      this.audioElement.volume = Math.max(0, Math.min(1, volume));
    }
  }

  /**
   * 检查是否正在播放
   */
  isPlayingNow(): boolean {
    return this.isPlaying;
  }

  /**
   * 清理资源
   */
  destroy(): void {
    this.stop();
    this.audioElement = null;
  }
}

// 导出单例
export const audioPlayer = new AudioPlayer();
