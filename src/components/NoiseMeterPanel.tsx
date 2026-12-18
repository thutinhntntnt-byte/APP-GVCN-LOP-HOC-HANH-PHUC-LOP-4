import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  Star,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  Sparkles,
  Activity,
  CircleDot,
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';

interface NoiseMeterPanelProps {
  classNameText?: string;
  studentCount: number;
  onRewardWholeClass?: (points: number, reason: string) => void;
  isProjectorMode?: boolean;
  isFocused?: boolean;
}

type VisualizerMode = 'garden' | 'bubbles';

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  accent: string;
}

const BALL_PALETTE = [
  { color: '#4EBA96', accent: '#A7F3D0' },
  { color: '#38BDF8', accent: '#BAE6FD' },
  { color: '#FFC83B', accent: '#FEF08A' },
  { color: '#FF7D54', accent: '#FED7AA' },
  { color: '#F472B6', accent: '#FBCFE8' },
  { color: '#A78BFA', accent: '#DDD6FE' },
];

const THRESHOLD_PRESETS = [
  { label: 'Tự học', value: 35, desc: 'Yên lặng tuyệt đối' },
  { label: 'Thảo luận', value: 60, desc: 'Trao đổi nhóm nhỏ' },
  { label: 'Hoạt động', value: 80, desc: 'Trò chơi sôi nổi' },
];

const formatDuration = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const NoiseMeterPanel: React.FC<NoiseMeterPanelProps> = ({
  classNameText,
  studentCount,
  onRewardWholeClass,
  isProjectorMode = false,
  isFocused = false,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isSimMode, setIsSimMode] = useState(false);
  const [simLevel, setSimLevel] = useState(28);
  const [micError, setMicError] = useState<string | null>(null);

  const [level, setLevel] = useState(0); // 0 - 100
  const [peakLevel, setPeakLevel] = useState(0);
  const [threshold, setThreshold] = useState(60);
  const [sensitivity, setSensitivity] = useState(1.4);
  const [alertSoundEnabled, setAlertSoundEnabled] = useState(true);
  const [visualizerMode, setVisualizerMode] = useState<VisualizerMode>('garden');

  const [exceedCount, setExceedCount] = useState(0);
  const [quietStreakSec, setQuietStreakSec] = useState(0);
  const [rewardNotice, setRewardNotice] = useState('');

  // Refs for Web Audio & animation loop
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ballsRef = useRef<Ball[]>([]);

  // Live mutable refs so animation loop reads latest settings without restarting mic
  const smoothedLevelRef = useRef(0);
  const barsRef = useRef<number[]>(new Array(24).fill(0));
  const thresholdRef = useRef(threshold);
  const sensitivityRef = useRef(sensitivity);
  const alertSoundRef = useRef(alertSoundEnabled);
  const visualizerModeRef = useRef(visualizerMode);
  const isSimModeRef = useRef(isSimMode);
  const simLevelRef = useRef(simLevel);
  const isListeningRef = useRef(isListening);

  const wasOverThresholdRef = useRef(false);
  const lastAlertTimeRef = useRef(0);
  const lastUiSyncRef = useRef(0);

  useEffect(() => {
    thresholdRef.current = threshold;
  }, [threshold]);

  useEffect(() => {
    sensitivityRef.current = sensitivity;
  }, [sensitivity]);

  useEffect(() => {
    alertSoundRef.current = alertSoundEnabled;
  }, [alertSoundEnabled]);

  useEffect(() => {
    visualizerModeRef.current = visualizerMode;
  }, [visualizerMode]);

  useEffect(() => {
    isSimModeRef.current = isSimMode;
  }, [isSimMode]);

  useEffect(() => {
    simLevelRef.current = simLevel;
  }, [simLevel]);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  // Initialize physics balls once
  const ensureBalls = (w: number, h: number) => {
    if (ballsRef.current.length > 0) return;
    const balls: Ball[] = [];
    for (let i = 0; i < 18; i++) {
      const palette = BALL_PALETTE[i % BALL_PALETTE.length];
      const radius = 12 + (i % 4) * 4;
      balls.push({
        x: radius + Math.random() * Math.max(40, w - radius * 2),
        y: h - radius - Math.random() * 20,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 0,
        radius,
        color: palette.color,
        accent: palette.accent,
      });
    }
    ballsRef.current = balls;
  };

  // Quiet streak counter (ticks every 1s when listening or simulating and below threshold)
  useEffect(() => {
    if (!isListening && !isSimMode) return;
    const timer = window.setInterval(() => {
      if (smoothedLevelRef.current < thresholdRef.current) {
        setQuietStreakSec((prev) => prev + 1);
      } else {
        setQuietStreakSec(0);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isListening, isSimMode]);

  const stopMicrophone = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
    setIsListening(false);
    setIsSimMode(false);
    smoothedLevelRef.current = 0;
    barsRef.current = new Array(24).fill(0);
    setLevel(0);
    wasOverThresholdRef.current = false;
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  // Draw canvas visualizer frame
  const drawVisualizer = useCallback((currentLvl: number, spectrum: number[]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(240, Math.floor(rect.width));
    const height = Math.max(180, Math.floor(rect.height));

    if (canvas.width !== Math.floor(width * dpr) || canvas.height !== Math.floor(height * dpr)) {
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const thresh = thresholdRef.current;
    const ratio = thresh > 0 ? currentLvl / thresh : 0;
    const mode = visualizerModeRef.current;

    if (mode === 'garden') {
      // 1. Semicircular gauge arc + 24 bouncing acoustic spectrum bars
      const barCount = spectrum.length;
      const paddingX = 20;
      const barAreaWidth = width - paddingX * 2;
      const barGap = 4;
      const barWidth = Math.max(4, (barAreaWidth - barGap * (barCount - 1)) / barCount);
      const baseLineY = height - 16;
      const maxBarH = height * 0.42;

      // Threshold dashed horizontal guide on bar chart
      const threshY = baseLineY - (thresh / 100) * maxBarH;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(paddingX, threshY);
      ctx.lineTo(width - paddingX, threshY);
      ctx.stroke();
      ctx.restore();

      // Bars
      for (let i = 0; i < barCount; i++) {
        const val = Math.min(100, Math.max(4, spectrum[i]));
        const bh = (val / 100) * maxBarH;
        const bx = paddingX + i * (barWidth + barGap);
        const by = baseLineY - bh;

        let barColor = '#34D399';
        if (val >= thresh) barColor = '#F43F5E';
        else if (val >= thresh * 0.68) barColor = '#FBBF24';

        ctx.fillStyle = barColor;
        ctx.beginPath();
        ctx.roundRect(bx, by, barWidth, bh, [barWidth / 2, barWidth / 2, 2, 2]);
        ctx.fill();
      }

      // Top semicircular gauge arc
      const cx = width / 2;
      const cy = height * 0.52;
      const radius = Math.min(width * 0.34, height * 0.44);
      const startAngle = Math.PI * 0.92;
      const endAngle = Math.PI * 2.08;
      const totalArc = endAngle - startAngle;

      // Track background
      ctx.beginPath();
      ctx.arc(cx, cy, radius, startAngle, endAngle);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Active value arc
      const clampedVal = Math.min(100, Math.max(0, currentLvl));
      const valAngle = startAngle + (clampedVal / 100) * totalArc;
      const arcColor =
        ratio >= 1 ? '#E11D48' : ratio >= 0.65 ? '#D97706' : '#059669';

      if (clampedVal > 0.5) {
        ctx.beginPath();
        ctx.arc(cx, cy, radius, startAngle, valAngle);
        ctx.strokeStyle = arcColor;
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      // Threshold marker tick on the arc
      const threshAngle = startAngle + (thresh / 100) * totalArc;
      const innerX = cx + Math.cos(threshAngle) * (radius - 12);
      const innerY = cy + Math.sin(threshAngle) * (radius - 12);
      const outerX = cx + Math.cos(threshAngle) * (radius + 12);
      const outerY = cy + Math.sin(threshAngle) * (radius + 12);

      ctx.beginPath();
      ctx.moveTo(innerX, innerY);
      ctx.lineTo(outerX, outerY);
      ctx.strokeStyle = '#DC2626';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Center mascot circle reacting to volume
      const faceR = Math.min(34, radius * 0.42);
      const shakeX = ratio >= 1 ? (Math.random() - 0.5) * 4 : 0;
      const faceY = cy - radius * 0.22;

      ctx.save();
      ctx.translate(cx + shakeX, faceY);

      // Soft outer halo
      ctx.beginPath();
      ctx.arc(0, 0, faceR + 6, 0, Math.PI * 2);
      ctx.fillStyle =
        ratio >= 1
          ? 'rgba(225, 29, 72, 0.14)'
          : ratio >= 0.65
          ? 'rgba(217, 119, 6, 0.14)'
          : 'rgba(5, 150, 105, 0.14)';
      ctx.fill();

      // Face body
      ctx.beginPath();
      ctx.arc(0, 0, faceR, 0, Math.PI * 2);
      ctx.fillStyle =
        ratio >= 1 ? '#FFE4E6' : ratio >= 0.65 ? '#FEF3C7' : '#D1FAE5';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = arcColor;
      ctx.stroke();

      // Eyes & expression
      ctx.fillStyle = '#1E293B';
      if (ratio >= 1) {
        // Wide alert eyes & open 'O' mouth
        ctx.beginPath();
        ctx.arc(-faceR * 0.34, -faceR * 0.14, 3.6, 0, Math.PI * 2);
        ctx.arc(faceR * 0.34, -faceR * 0.14, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, faceR * 0.26, faceR * 0.22, 0, Math.PI * 2);
        ctx.strokeStyle = '#E11D48';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      } else if (ratio >= 0.65) {
        // Attentive eyes & slight curved straight mouth
        ctx.beginPath();
        ctx.arc(-faceR * 0.32, -faceR * 0.12, 3.2, 0, Math.PI * 2);
        ctx.arc(faceR * 0.32, -faceR * 0.12, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-faceR * 0.24, faceR * 0.24);
        ctx.quadraticCurveTo(0, faceR * 0.18, faceR * 0.24, faceR * 0.24);
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.stroke();
      } else {
        // Happy peaceful eyes & smile
        ctx.strokeStyle = '#065F46';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(-faceR * 0.32, -faceR * 0.08, 4.5, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(faceR * 0.32, -faceR * 0.08, 4.5, Math.PI * 1.1, Math.PI * 1.9);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, faceR * 0.08, faceR * 0.32, Math.PI * 0.15, Math.PI * 0.85);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // 2. Bouncing Balls Mode (Bong Bóng Nhảy Múa)
      ensureBalls(width, height);
      const balls = ballsRef.current;

      // Danger line across the tank proportional to threshold
      const dangerY = height - (thresh / 100) * (height - 32) - 16;

      // Subtle danger zone shading above threshold line
      ctx.fillStyle =
        ratio >= 1 ? 'rgba(244, 63, 94, 0.10)' : 'rgba(244, 63, 94, 0.04)';
      ctx.fillRect(0, 0, width, Math.max(0, dangerY));

      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = ratio >= 1 ? '#E11D48' : 'rgba(220, 38, 38, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, dangerY);
      ctx.lineTo(width - 12, dangerY);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#DC2626';
      ctx.font = '700 11px Nunito, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`Giới hạn ồn (${thresh})`, width - 16, Math.max(16, dangerY - 6));

      const gravity = 0.42;
      const energy = Math.min(1, currentLvl / 100);

      for (const b of balls) {
        // Apply upward acoustic impulse proportional to live audio energy
        if (energy > 0.08 && b.y >= height - b.radius - 6) {
          const jumpStrength = energy * (height * 0.095) * (0.65 + Math.random() * 0.7);
          b.vy = -jumpStrength;
          b.vx += (Math.random() - 0.5) * energy * 3.2;
        } else if (energy > 0.35) {
          b.vy -= energy * 0.25;
        }

        b.vy += gravity;
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.992;

        // Walls
        if (b.x - b.radius < 8) {
          b.x = 8 + b.radius;
          b.vx = Math.abs(b.vx) * 0.85;
        } else if (b.x + b.radius > width - 8) {
          b.x = width - 8 - b.radius;
          b.vx = -Math.abs(b.vx) * 0.85;
        }

        // Floor
        if (b.y + b.radius > height - 8) {
          b.y = height - 8 - b.radius;
          b.vy = -b.vy * 0.45;
          if (Math.abs(b.vy) < 0.6) b.vy = 0;
        }

        // Ceiling
        if (b.y - b.radius < 8) {
          b.y = 8 + b.radius;
          b.vy = Math.abs(b.vy) * 0.6;
        }

        // Draw ball
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
        ctx.fillStyle = b.color;
        ctx.fill();

        // Subtle highlight
        ctx.beginPath();
        ctx.arc(b.x - b.radius * 0.3, b.y - b.radius * 0.3, b.radius * 0.28, 0, Math.PI * 2);
        ctx.fillStyle = b.accent;
        ctx.fill();
      }
    }

    ctx.restore();
  }, []);

  // Main animation loop for live mic OR simulation mode
  const startLoop = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    const tick = (now: number) => {
      let rawLevel = 0;
      const nextBars = barsRef.current;

      if (isListeningRef.current && analyserRef.current) {
        const analyser = analyserRef.current;
        const timeData = new Uint8Array(analyser.fftSize);
        const freqData = new Uint8Array(analyser.frequencyBinCount);
        analyser.getByteTimeDomainData(timeData);
        analyser.getByteFrequencyData(freqData);

        // Compute RMS from time-domain waveform
        let sumSq = 0;
        for (let i = 0; i < timeData.length; i++) {
          const norm = (timeData[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / timeData.length);
        // Scale to friendly 0-100 classroom scale with sensitivity calibration
        rawLevel = Math.min(100, rms * 260 * sensitivityRef.current);

        // Build 24 frequency bars from speech-band bins (bins 1..49)
        const binStep = Math.max(1, Math.floor(48 / nextBars.length));
        for (let i = 0; i < nextBars.length; i++) {
          let sum = 0;
          for (let j = 0; j < binStep; j++) {
            sum += freqData[1 + i * binStep + j] || 0;
          }
          const avg = (sum / binStep / 255) * 100 * sensitivityRef.current;
          nextBars[i] = nextBars[i] * 0.65 + Math.min(100, avg) * 0.35;
        }
      } else if (isSimModeRef.current) {
        // Realistic organic acoustic jitter around simulated slider level
        const base = simLevelRef.current;
        const jitter = (Math.sin(now / 140) * 3.5 + (Math.random() - 0.5) * 6);
        rawLevel = Math.min(100, Math.max(0, base + jitter));
        for (let i = 0; i < nextBars.length; i++) {
          const wave = Math.sin(now / 180 + i * 0.45) * 0.25 + 0.85;
          const target = Math.min(100, Math.max(2, rawLevel * wave * (0.7 + Math.random() * 0.4)));
          nextBars[i] = nextBars[i] * 0.7 + target * 0.3;
        }
      } else {
        // Idle gentle decay
        rawLevel = 0;
        for (let i = 0; i < nextBars.length; i++) {
          nextBars[i] *= 0.85;
        }
      }

      // Smooth level transition
      smoothedLevelRef.current = smoothedLevelRef.current * 0.76 + rawLevel * 0.24;
      const current = smoothedLevelRef.current;

      // Threshold detection & rate-limited sound alert
      const isOver = current >= thresholdRef.current && (isListeningRef.current || isSimModeRef.current);
      if (isOver && !wasOverThresholdRef.current) {
        wasOverThresholdRef.current = true;
        setExceedCount((c) => c + 1);
        if (alertSoundRef.current && now - lastAlertTimeRef.current > 3500) {
          lastAlertTimeRef.current = now;
          playSound('noise_alert');
        }
      } else if (!isOver && current < thresholdRef.current - 5) {
        wasOverThresholdRef.current = false;
      }

      // Sync React display state at ~15fps to avoid unnecessary re-renders
      if (now - lastUiSyncRef.current > 65) {
        lastUiSyncRef.current = now;
        const rounded = Math.round(current);
        setLevel(rounded);
        if (rounded > 0) {
          setPeakLevel((prev) => (rounded > prev ? rounded : prev));
        }
      }

      drawVisualizer(current, nextBars);
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [drawVisualizer]);

  // Keep canvas rendered smoothly even in idle state (e.g. when switching visualizer theme or threshold)
  useEffect(() => {
    if (isListening || isSimMode) {
      startLoop();
    } else {
      drawVisualizer(0, new Array(24).fill(0));
    }
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [isListening, isSimMode, startLoop, drawVisualizer, visualizerMode, threshold]);

  const startMicrophone = async () => {
    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Trình duyệt không hỗ trợ truy cập Micro. Thầy/Cô có thể dùng chế độ Thử nghiệm bên dưới.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextClass();
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;
      source.connect(analyser);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;

      setIsSimMode(false);
      setIsListening(true);
      playSound('pop');
    } catch (err) {
      const name = err instanceof Error ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setMicError('Chưa được cấp quyền Micro. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ trình duyệt để cho phép Micro, hoặc bật Chế độ Thử nghiệm.');
      } else if (name === 'NotFoundError') {
        setMicError('Không tìm thấy thiết bị Micro trên máy tính này. Thầy/Cô có thể dùng Chế độ Thử nghiệm.');
      } else {
        setMicError('Không thể khởi động Micro lúc này. Thầy/Cô hãy kiểm tra thiết bị hoặc dùng Chế độ Thử nghiệm.');
      }
    }
  };

  const handleToggleSimMode = () => {
    if (isSimMode) {
      stopMicrophone();
    } else {
      if (isListening) stopMicrophone();
      setMicError(null);
      setIsSimMode(true);
      playSound('pop');
    }
  };

  const handleResetStats = () => {
    playSound('pop');
    setPeakLevel(0);
    setExceedCount(0);
    setQuietStreakSec(0);
  };

  const handleRewardClass = (points: number) => {
    if (!onRewardWholeClass) return;
    playSound('victory');
    triggerConfetti('stars');
    const reason =
      quietStreakSec >= 60
        ? `Giữ trật tự lớp học tốt (${formatDuration(quietStreakSec)} yên tĩnh)`
        : 'Giữ trật tự lớp học tốt qua Máy Đo Tiếng Ồn';
    onRewardWholeClass(points, reason);
    setRewardNotice(`Đã thưởng +${points} ⭐ cho cả lớp (${studentCount} học sinh)!`);
    window.setTimeout(() => setRewardNotice(''), 4000);
  };

  // Semantic state calculation (always paired with explicit text + icon)
  const isActive = isListening || isSimMode;
  const ratio = threshold > 0 ? level / threshold : 0;
  const statusInfo = !isActive
    ? {
        label: 'Chưa bật Micro',
        sublabel: 'Bấm "Bật Micro đo tiếng ồn" để bắt đầu theo dõi âm lượng lớp học',
        textClass: 'text-slate-600',
        surfaceClass: 'bg-slate-50 border-slate-200',
        icon: <MicOff className="w-4 h-4 text-slate-400 shrink-0" />,
      }
    : ratio >= 1
    ? {
        label: 'Quá ồn · Giữ trật tự nhé!',
        sublabel: 'Âm lượng đã vượt ngưỡng cho phép — cả lớp cùng hạ giọng nào',
        textClass: 'text-rose-700',
        surfaceClass: 'bg-rose-50 border-rose-200',
        icon: <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />,
      }
    : ratio >= 0.65
    ? {
        label: 'Hơi ồn · Chú ý nói nhỏ',
        sublabel: 'Âm lượng đang tiệm cận mức giới hạn, giữ giọng nói vừa đủ nghe',
        textClass: 'text-amber-700',
        surfaceClass: 'bg-amber-50 border-amber-200',
        icon: <Activity className="w-4 h-4 text-amber-600 shrink-0" />,
      }
    : {
        label: 'Yên tĩnh · Tập trung rất tốt',
        sublabel: 'Không gian lớp học dễ chịu, rất phù hợp để học tập hiệu quả',
        textClass: 'text-emerald-700',
        surfaceClass: 'bg-emerald-50 border-emerald-200',
        icon: <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />,
      };

  // Estimated approximate room dB display (30 dB ambient floor to ~95 dB loud classroom)
  const approxDb = isActive ? Math.round(30 + level * 0.65) : 0;

  return (
    <section className="bg-white rounded-3xl border border-emerald-100 shadow-sm p-5 sm:p-6 flex flex-col justify-between gap-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-black text-slate-800 tracking-tight">
            Máy Đo Tiếng Ồn Lớp Học
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {classNameText ? `${classNameText} · ` : ''}Theo dõi âm lượng trực tiếp qua Micro
          </p>
        </div>

        {/* Visualizer mode segmented switcher */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl shrink-0">
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setVisualizerMode('garden');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              visualizerMode === 'garden'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Đồng hồ sóng</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setVisualizerMode('bubbles');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
              visualizerMode === 'bubbles'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CircleDot className="w-3.5 h-3.5" />
            <span>Bong bóng</span>
          </button>
        </div>
      </div>

      {/* Live Status Banner (Dual-coded: Icon + Text + Color) */}
      <div className={`px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 transition-colors ${statusInfo.surfaceClass}`}>
        <div className="flex items-center gap-2.5 min-w-0">
          {statusInfo.icon}
          <div className="min-w-0">
            <div className={`text-sm font-black truncate ${statusInfo.textClass}`}>
              {statusInfo.label}
            </div>
            <div className="text-xs text-slate-500 truncate">{statusInfo.sublabel}</div>
          </div>
        </div>

        <div className="text-right shrink-0">
          <div className={`text-2xl sm:text-3xl font-black tabular-nums leading-none ${statusInfo.textClass}`}>
            {isActive ? `${level}` : '--'}
            <span className="text-xs font-bold text-slate-400 ml-0.5">/100</span>
          </div>
          <div className="text-[11px] font-semibold text-slate-500 tabular-nums mt-0.5">
            {isActive ? `~${approxDb} dB` : 'Chờ tín hiệu'}
          </div>
        </div>
      </div>

      {/* Interactive Live Canvas Stage */}
      <div
        className={`relative w-full rounded-2xl bg-[#F8FBF8] border border-slate-200/80 overflow-hidden ${
          isProjectorMode || isFocused ? 'h-72 sm:h-80' : 'h-56 sm:h-64'
        }`}
      >
        <canvas ref={canvasRef} className="w-full h-full block" />
      </div>

      {/* Microphone Error Notice (actionable) */}
      {micError && (
        <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{micError}</span>
        </div>
      )}

      {/* Primary Action Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        {!isListening ? (
          <button
            type="button"
            onClick={startMicrophone}
            className="flex-1 min-w-[180px] py-2.5 px-5 rounded-2xl bg-[#4EBA96] hover:bg-[#3da582] text-white font-black text-sm shadow-sm transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Mic className="w-4 h-4" />
            <span>Bật Micro đo tiếng ồn</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopMicrophone}
            className="flex-1 min-w-[180px] py-2.5 px-5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-black text-sm shadow-sm transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <MicOff className="w-4 h-4" />
            <span>Tắt Micro</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleSimMode}
          className={`py-2.5 px-4 rounded-2xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            isSimMode
              ? 'bg-amber-100 border-amber-300 text-amber-900'
              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
          }`}
          title="Chạy thử giao diện không cần Micro thật"
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>{isSimMode ? 'Tắt thử nghiệm' : 'Thử nghiệm'}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('pop');
            setAlertSoundEnabled((v) => !v);
          }}
          className={`py-2.5 px-3.5 rounded-2xl text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
            alertSoundEnabled
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-slate-50 border-slate-200 text-slate-500'
          }`}
          title={alertSoundEnabled ? 'Đang bật chuông nhắc khi quá ồn' : 'Đang tắt chuông nhắc khi quá ồn'}
        >
          {alertSoundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{alertSoundEnabled ? 'Chuông báo: Bật' : 'Chuông báo: Tắt'}</span>
        </button>
      </div>

      {/* Simulation Slider (only shown when Simulation Mode is active) */}
      {isSimMode && (
        <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-amber-900">
            <span>Thanh kéo mô phỏng độ ồn lớp học</span>
            <span className="tabular-nums font-black">{simLevel} / 100</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={simLevel}
            onChange={(e) => setSimLevel(Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>
      )}

      {/* Calibration & Threshold Settings */}
      <div className="pt-4 border-t border-slate-100 space-y-4">
        {/* Preset threshold selector */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-slate-700">Mức hoạt động lớp học:</span>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            {THRESHOLD_PRESETS.map((preset) => {
              const active = threshold === preset.value;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    playSound('pop');
                    setThreshold(preset.value);
                  }}
                  title={preset.desc}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-emerald-700 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {preset.label} · {preset.value}
                </button>
              );
            })}
          </div>
        </div>

        {/* Sliders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="noise-threshold-slider" className="font-bold text-slate-600">
                Ngưỡng cảnh báo ồn
              </label>
              <span className="font-black text-rose-600 tabular-nums">{threshold} / 100</span>
            </div>
            <input
              id="noise-threshold-slider"
              type="range"
              min={20}
              max={95}
              step={1}
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="mic-sensitivity-slider" className="font-bold text-slate-600">
                Độ nhạy Micro
              </label>
              <span className="font-black text-emerald-700 tabular-nums">{sensitivity.toFixed(1)}x</span>
            </div>
            <input
              id="mic-sensitivity-slider"
              type="range"
              min={0.5}
              max={3.0}
              step={0.1}
              value={sensitivity}
              onChange={(e) => setSensitivity(Number(e.target.value))}
              className="w-full accent-[#4EBA96] cursor-pointer"
            />
          </div>
        </div>

        {/* Clean Unboxed Session Stats + Whole-Class Star Reward */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            <span>
              Giữ trật tự:{' '}
              <strong className="text-emerald-700 font-black tabular-nums">
                {formatDuration(quietStreakSec)}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Đỉnh:{' '}
              <strong className="text-slate-800 font-black tabular-nums">{peakLevel}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>
            <span>
              Vượt ngưỡng:{' '}
              <strong className="text-rose-600 font-black tabular-nums">{exceedCount} lần</strong>
            </span>
            <button
              type="button"
              onClick={handleResetStats}
              className="text-slate-400 hover:text-slate-700 transition-colors cursor-pointer inline-flex items-center gap-1 font-semibold"
              title="Đặt lại thống kê phiên đo"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Xóa số liệu</span>
            </button>
          </div>

          {onRewardWholeClass && studentCount > 0 && (
            <button
              type="button"
              onClick={() => handleRewardClass(1)}
              className="py-2 px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs"
            >
              <Star className="w-3.5 h-3.5 fill-amber-950" />
              <span>Thưởng +1 ⭐ cả lớp trật tự</span>
            </button>
          )}
        </div>

        {rewardNotice && (
          <div className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>{rewardNotice}</span>
          </div>
        )}
      </div>
    </section>
  );
};
