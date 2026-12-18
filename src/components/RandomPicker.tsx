import React, { useState, useEffect, useRef } from 'react';
import { Student, Team } from '../types';
import { 
  Dices, 
  RotateCw, 
  Sparkles, 
  Trophy, 
  Star, 
  Users, 
  Target, 
  Flame, 
  Volume2, 
  Check, 
  Play, 
  Award,
  Crown,
  ChevronRight,
  Filter,
  Zap,
  ArrowRight
} from 'lucide-react';
import { playSound } from '../utils/audio';
import { triggerConfetti } from '../utils/confetti';

interface RandomPickerProps {
  students: Student[];
  teams: Team[];
  onRewardWinner: (studentId: string, points?: number, reason?: string) => void;
  className?: string;
}

type GameMode = 'wheel' | 'duck' | 'archery';

export const RandomPicker: React.FC<RandomPickerProps> = ({
  students,
  teams,
  onRewardWinner,
  className = 'Lớp Học',
}) => {
  const [activeGame, setActiveGame] = useState<GameMode>('wheel');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<number | 'all'>('all');
  const [pickedHistory, setPickedHistory] = useState<Student[]>([]);
  const [excludeAlreadyPicked, setExcludeAlreadyPicked] = useState(false);

  // Filter students based on team filter & exclusion
  const eligibleCandidates = students.filter((s) => {
    const matchTeam = selectedTeamFilter === 'all' || s.teamId === selectedTeamFilter;
    const notAlreadyPicked = !excludeAlreadyPicked || !pickedHistory.some((h) => h.id === s.id);
    return matchTeam && notAlreadyPicked;
  });

  // Global winner modal/card
  const [winner, setWinner] = useState<Student | null>(null);
  const [winnerGameType, setWinnerGameType] = useState<string>('');

  // ----------------------------------------------------
  // 1. GAME: VÒNG QUAY MAY MẮN (LUCKY WHEEL)
  // ----------------------------------------------------
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isWheelSpinning, setIsWheelSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const wheelAnimRef = useRef<number | null>(null);

  // Wheel slice colors (bright friendly palette)
  const wheelColors = [
    '#4EBA96', '#FF7D54', '#38BDF8', '#FFC83B', 
    '#A855F7', '#EC4899', '#10B981', '#F97316', 
    '#06B6D4', '#EAB308', '#8B5CF6', '#F43F5E'
  ];

  // Draw the lucky wheel on canvas
  const drawWheel = (currentAngle: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(centerX, centerY) - 15;

    ctx.clearRect(0, 0, width, height);

    const candidates = eligibleCandidates.length > 0 ? eligibleCandidates : students;
    const totalSegments = candidates.length;
    if (totalSegments === 0) return;

    const segmentAngle = (2 * Math.PI) / totalSegments;

    // Draw Wheel Segments
    for (let i = 0; i < totalSegments; i++) {
      const startAngle = currentAngle + i * segmentAngle;
      const endAngle = startAngle + segmentAngle;
      const color = wheelColors[i % wheelColors.length];

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Text drawing
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(startAngle + segmentAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = totalSegments > 25 ? 'bold 10px Nunito, sans-serif' : totalSegments > 15 ? 'bold 12px Nunito, sans-serif' : 'bold 14px Nunito, sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.4)';
      ctx.shadowBlur = 3;

      // Truncate long name
      const name = candidates[i].name;
      const shortName = name.length > 14 ? name.substring(0, 12) + '…' : name;
      ctx.fillText(shortName, radius - 20, 4);
      ctx.restore();
    }

    // Outer decorative rim
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    // Outer gold border ring
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius + 4, 0, 2 * Math.PI);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#F59E0B';
    ctx.stroke();

    // Center Hub
    ctx.beginPath();
    ctx.arc(centerX, centerY, 32, 0, 2 * Math.PI);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#F59E0B';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, centerY, 22, 0, 2 * Math.PI);
    ctx.fillStyle = '#FF7D54';
    ctx.fill();

    // Center star icon
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⭐', centerX, centerY);
  };

  useEffect(() => {
    drawWheel(wheelRotation);
  }, [eligibleCandidates, wheelRotation]);

  const spinLuckyWheel = () => {
    if (isWheelSpinning || eligibleCandidates.length === 0) return;

    setIsWheelSpinning(true);
    setWinner(null);
    playSound('whoosh');

    const totalSegments = eligibleCandidates.length;
    const segmentAngle = (2 * Math.PI) / totalSegments;

    // Pick a random target index
    const winningIndex = Math.floor(Math.random() * totalSegments);
    const chosenStudent = eligibleCandidates[winningIndex];

    // Calculate total rotation
    // Pointer is at the TOP (angle = 3 * Math.PI / 2 or -Math.PI / 2)
    const extraSpins = (5 + Math.floor(Math.random() * 4)) * 2 * Math.PI;
    const segmentCenter = winningIndex * segmentAngle + segmentAngle / 2;
    // To align winning segment with top pointer (270 deg or -90 deg):
    const targetAngle = extraSpins + (1.5 * Math.PI - segmentCenter);

    const startAngle = wheelRotation % (2 * Math.PI);
    const totalDelta = targetAngle - startAngle;
    const duration = 4500; // 4.5 seconds
    const startTime = performance.now();
    let lastTickAngle = startAngle;

    const animateSpin = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out cubic
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentAngle = startAngle + totalDelta * easeOut;

      setWheelRotation(currentAngle);
      drawWheel(currentAngle);

      // Play tick sound when passing segments
      if (Math.abs(currentAngle - lastTickAngle) >= segmentAngle * 0.7) {
        playSound('tick');
        lastTickAngle = currentAngle;
      }

      if (progress < 1) {
        wheelAnimRef.current = requestAnimationFrame(animateSpin);
      } else {
        setIsWheelSpinning(false);
        setWinner(chosenStudent);
        setWinnerGameType('Vòng Quay May Mắn');
        setPickedHistory((prev) => [chosenStudent, ...prev.filter((s) => s.id !== chosenStudent.id)]);
        playSound('victory');
        triggerConfetti('firework');
      }
    };

    wheelAnimRef.current = requestAnimationFrame(animateSpin);
  };

  // ----------------------------------------------------
  // 2. GAME: ĐUA VỊT (DUCK RACE)
  // ----------------------------------------------------
  interface DuckRacer {
    student: Student;
    progress: number; // 0 to 100
    lane: number;
    speed: number;
    color: string;
    quackTimer: number;
    isFinished: boolean;
    finishRank?: number;
  }

  const duckColors = ['#F59E0B', '#EF4444', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];
  const [duckRacers, setDuckRacers] = useState<DuckRacer[]>([]);
  const [isDuckRacing, setIsDuckRacing] = useState(false);
  const [duckRaceFinished, setDuckRaceFinished] = useState(false);
  const [duckPodium, setDuckPodium] = useState<Student[]>([]);
  const duckIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Setup racers for Duck Race (Max 6-8 racers per heat from candidates)
  const setupDuckRace = () => {
    const pool = [...eligibleCandidates];
    // Shuffle pool
    const shuffled = pool.sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, Math.min(6, shuffled.length));

    const initialRacers: DuckRacer[] = selected.map((s, idx) => ({
      student: s,
      progress: 2,
      lane: idx + 1,
      speed: 0.8 + Math.random() * 0.6,
      color: duckColors[idx % duckColors.length],
      quackTimer: 0,
      isFinished: false,
    }));

    setDuckRacers(initialRacers);
    setDuckPodium([]);
    setDuckRaceFinished(false);
    setWinner(null);
  };

  useEffect(() => {
    if (activeGame === 'duck' && duckRacers.length === 0) {
      setupDuckRace();
    }
  }, [activeGame, eligibleCandidates]);

  const startDuckRace = () => {
    if (isDuckRacing || duckRacers.length === 0) return;

    // Reset racers to starting line
    const resetRacers = duckRacers.map((d) => ({
      ...d,
      progress: 2,
      isFinished: false,
      finishRank: undefined,
    }));
    setDuckRacers(resetRacers);
    setDuckPodium([]);
    setDuckRaceFinished(false);
    setIsDuckRacing(true);
    setWinner(null);

    playSound('splash');
    playSound('quack');

    let finishedList: Student[] = [];

    if (duckIntervalRef.current) clearInterval(duckIntervalRef.current);

    duckIntervalRef.current = setInterval(() => {
      setDuckRacers((prevRacers) => {
        let updatedPodium = [...finishedList];

        const updated = prevRacers.map((racer) => {
          if (racer.isFinished) return racer;

          // Random speed variations & sudden bursts
          const randomBoost = Math.random() < 0.15 ? 1.4 : Math.random() < 0.05 ? 2.2 : 0.6;
          const delta = (racer.speed + (Math.random() - 0.45) * 0.8) * randomBoost;
          const nextProgress = Math.min(100, racer.progress + delta);

          // Random quack sound occasionally
          if (Math.random() < 0.03) {
            playSound('quack');
          }

          if (nextProgress >= 100 && !racer.isFinished) {
            finishedList.push(racer.student);
            return {
              ...racer,
              progress: 100,
              isFinished: true,
              finishRank: finishedList.length,
            };
          }

          return {
            ...racer,
            progress: nextProgress,
          };
        });

        // Check if all finished or 1st place reached
        const allDone = updated.every((r) => r.isFinished);
        if (allDone || (finishedList.length >= 3 && updated.filter((r) => !r.isFinished).length <= 1)) {
          if (duckIntervalRef.current) clearInterval(duckIntervalRef.current);
          setIsDuckRacing(false);
          setDuckRaceFinished(true);

          if (finishedList.length > 0) {
            const firstPlace = finishedList[0];
            setDuckPodium(finishedList.slice(0, 3));
            setWinner(firstPlace);
            setWinnerGameType('Đua Vịt Mầm Xanh (Về Nhất)');
            setPickedHistory((prev) => [firstPlace, ...prev.filter((s) => s.id !== firstPlace.id)]);
            playSound('victory');
            triggerConfetti('firework');
          }
        }

        return updated;
      });
    }, 60);
  };

  // ----------------------------------------------------
  // 3. GAME: BẮN TÊN (ARCHERY / BALLOON TARGET SHOOT)
  // ----------------------------------------------------
  interface ArcheryTarget {
    student: Student;
    x: number; // percentage
    y: number; // percentage
    color: string;
    isHit: boolean;
  }

  const [targets, setTargets] = useState<ArcheryTarget[]>([]);
  const [isAiming, setIsAiming] = useState(false);
  const [arrowFlying, setArrowFlying] = useState(false);
  const [arrowPos, setArrowPos] = useState({ x: 50, y: 85 });
  const [targetHit, setTargetHit] = useState<ArcheryTarget | null>(null);

  const setupArcheryRange = () => {
    const pool = [...eligibleCandidates];
    const shuffled = pool.sort(() => 0.5 - Math.random()).slice(0, Math.min(8, pool.length));

    // Place targets in a friendly arc grid
    const initialTargets: ArcheryTarget[] = shuffled.map((s, idx) => {
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      return {
        student: s,
        x: 15 + col * 24 + (row % 2 === 1 ? 12 : 0),
        y: 18 + row * 28,
        color: wheelColors[idx % wheelColors.length],
        isHit: false,
      };
    });

    setTargets(initialTargets);
    setTargetHit(null);
    setArrowFlying(false);
    setArrowPos({ x: 50, y: 85 });
    setWinner(null);
  };

  useEffect(() => {
    if (activeGame === 'archery' && targets.length === 0) {
      setupArcheryRange();
    }
  }, [activeGame, eligibleCandidates]);

  const shootArrow = (chosenTargetIndex?: number) => {
    if (arrowFlying || targets.length === 0) return;

    setIsAiming(true);
    playSound('pop');

    const targetIdx = chosenTargetIndex !== undefined 
      ? chosenTargetIndex 
      : Math.floor(Math.random() * targets.length);
    const target = targets[targetIdx];

    setTimeout(() => {
      setIsAiming(false);
      setArrowFlying(true);
      playSound('whoosh');

      // Animate arrow moving towards target
      setArrowPos({ x: target.x + 5, y: target.y + 8 });

      setTimeout(() => {
        setArrowFlying(false);
        playSound('hit');
        playSound('star');
        
        // Mark target as hit
        setTargets((prev) =>
          prev.map((t, idx) => (idx === targetIdx ? { ...t, isHit: true } : t))
        );
        setTargetHit(target);
        setWinner(target.student);
        setWinnerGameType('Bắn Tên Hồng Tâm');
        setPickedHistory((prev) => [target.student, ...prev.filter((s) => s.id !== target.student.id)]);
        triggerConfetti('flower');
      }, 550);
    }, 400);
  };

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (wheelAnimRef.current) cancelAnimationFrame(wheelAnimRef.current);
      if (duckIntervalRef.current) clearInterval(duckIntervalRef.current);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 rounded-3xl p-5 sm:p-7 text-white shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-200 text-xs font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Mini-Game Giảng Dạy & Tương Tác Sôi Nổi</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Gọi Tên Học Sinh Ngẫu Nhiên
            </h2>
            <p className="text-xs text-purple-100 mt-0.5">
              3 trò chơi hấp dẫn: Vòng Quay May Mắn • Đua Vịt Mầm Non • Bắn Tên Hồng Tâm
            </p>
          </div>

          {/* Quick Scope Filter Pill */}
          <div className="bg-black/25 backdrop-blur-md p-2 rounded-2xl border border-white/20 flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-amber-300 ml-1 shrink-0" />
            <select
              value={selectedTeamFilter}
              onChange={(e) => {
                playSound('pop');
                setSelectedTeamFilter(e.target.value === 'all' ? 'all' : Number(e.target.value));
              }}
              className="bg-transparent text-white text-xs font-bold outline-none cursor-pointer pr-2"
            >
              <option value="all" className="text-slate-900 font-bold">
                🌟 Toàn thể {className} ({students.length} bạn)
              </option>
              {teams.map((t) => (
                <option key={t.id} value={t.id} className="text-slate-900 font-bold">
                  {t.mascot} {t.name} ({students.filter((s) => s.teamId === t.id).length} bạn)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 3 Game Mode Selector Tabs */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 mt-5">
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setActiveGame('wheel');
              setWinner(null);
            }}
            className={`p-3 rounded-2xl text-left transition-all cursor-pointer flex items-center gap-3 border ${
              activeGame === 'wheel'
                ? 'bg-white text-purple-950 border-white shadow-lg scale-102 font-black'
                : 'bg-white/15 text-white border-white/20 hover:bg-white/25 font-bold'
            }`}
          >
            <span className="text-2xl">🎡</span>
            <div>
              <div className="text-xs sm:text-sm font-black leading-tight">Vòng Quay</div>
              <div className={`text-[10px] ${activeGame === 'wheel' ? 'text-purple-700' : 'text-purple-200'}`}>
                Quay số may mắn
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setActiveGame('duck');
              setWinner(null);
            }}
            className={`p-3 rounded-2xl text-left transition-all cursor-pointer flex items-center gap-3 border ${
              activeGame === 'duck'
                ? 'bg-white text-amber-950 border-white shadow-lg scale-102 font-black'
                : 'bg-white/15 text-white border-white/20 hover:bg-white/25 font-bold'
            }`}
          >
            <span className="text-2xl">🦆</span>
            <div>
              <div className="text-xs sm:text-sm font-black leading-tight">Đua Vịt</div>
              <div className={`text-[10px] ${activeGame === 'duck' ? 'text-amber-700' : 'text-amber-200'}`}>
                Bơi lội vui nhộn
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setActiveGame('archery');
              setWinner(null);
            }}
            className={`p-3 rounded-2xl text-left transition-all cursor-pointer flex items-center gap-3 border ${
              activeGame === 'archery'
                ? 'bg-white text-pink-950 border-white shadow-lg scale-102 font-black'
                : 'bg-white/15 text-white border-white/20 hover:bg-white/25 font-bold'
            }`}
          >
            <span className="text-2xl">🏹</span>
            <div>
              <div className="text-xs sm:text-sm font-black leading-tight">Bắn Tên</div>
              <div className={`text-[10px] ${activeGame === 'archery' ? 'text-pink-700' : 'text-pink-200'}`}>
                Bắn trúng hồng tâm
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* 2. Main Arena Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-slate-100 shadow-sm space-y-6">
        
        {/* ================= MODE 1: VÒNG QUAY MAY MẮN ================= */}
        {activeGame === 'wheel' && (
          <div className="flex flex-col lg:flex-row items-center justify-center gap-8 py-2">
            {/* Wheel Canvas Stage */}
            <div className="relative flex items-center justify-center">
              {/* Top Pointer Needle */}
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-20 w-8 h-10 flex items-center justify-center filter drop-shadow-md">
                <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[22px] border-t-amber-400" />
              </div>

              {/* Canvas Wheel */}
              <canvas
                ref={canvasRef}
                width={380}
                height={380}
                className="max-w-full w-[320px] sm:w-[380px] h-auto drop-shadow-xl rounded-full transition-transform"
              />
            </div>

            {/* Controls & Candidates count */}
            <div className="max-w-sm w-full space-y-4 text-center lg:text-left">
              <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-black text-purple-900">
                  <span>Số bạn tham gia quay:</span>
                  <span className="text-sm bg-purple-200 text-purple-950 px-2.5 py-0.5 rounded-full font-black">
                    {eligibleCandidates.length} bạn
                  </span>
                </div>
                <p className="text-[11px] text-purple-700">
                  Phù hợp gọi trả lời bài cũ, phát biểu xây dựng bài hoặc chỉ định nhiệm vụ bất ngờ.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs font-bold text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={excludeAlreadyPicked}
                    onChange={(e) => setExcludeAlreadyPicked(e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500"
                  />
                  <span>Không gọi lặp lại bạn đã được gọi</span>
                </label>
              </div>

              <button
                type="button"
                disabled={isWheelSpinning || eligibleCandidates.length === 0}
                onClick={spinLuckyWheel}
                className={`w-full py-4 px-6 rounded-2xl text-sm font-black text-white flex items-center justify-center gap-2.5 shadow-xl transition-all transform active:scale-95 cursor-pointer ${
                  isWheelSpinning
                    ? 'bg-slate-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:from-purple-700 hover:to-amber-600 shadow-purple-200'
                }`}
              >
                <RotateCw className={`w-5 h-5 ${isWheelSpinning ? 'animate-spin' : ''}`} />
                <span>{isWheelSpinning ? 'Đang Quay Hồi Hộp...' : 'BẮT ĐẦU QUAY VÒNG MAY MẮN'}</span>
              </button>
            </div>
          </div>
        )}

        {/* ================= MODE 2: ĐUA VỊT (DUCK RACE) ================= */}
        {activeGame === 'duck' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-black">
                  🦆
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800">Đường Đua Bơi Lội Mầm Xanh</h3>
                  <p className="text-[11px] text-slate-500">Các chú vịt mang avatar của các bạn sẽ tranh tài về đích!</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={setupDuckRace}
                  disabled={isDuckRacing}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Đổi Lượt Thi Đấu
                </button>
                <button
                  type="button"
                  disabled={isDuckRacing || duckRacers.length === 0}
                  onClick={startDuckRace}
                  className="px-4 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white text-xs font-black rounded-xl shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>{isDuckRacing ? 'Đang Đua Sôi Nổi...' : 'XUẤT PHÁT!'}</span>
                </button>
              </div>
            </div>

            {/* Water Racetrack Canvas / Container */}
            <div className="bg-gradient-to-b from-sky-400 via-sky-500 to-teal-600 rounded-3xl p-4 sm:p-6 border-4 border-sky-300 shadow-inner space-y-3 relative overflow-hidden">
              {/* Water Wave Effect */}
              <div className="absolute inset-0 opacity-15 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />

              {/* Finish Line Checkered Tape */}
              <div className="absolute top-0 bottom-0 right-14 w-6 bg-[repeating-conic-gradient(#000_0_90deg,#fff_0_180deg)] [background-size:12px_12px] opacity-40 z-0" />
              <div className="absolute top-2 right-4 text-[11px] font-black text-amber-200 tracking-wider flex items-center gap-1 z-10 drop-shadow">
                <span>ĐÍCH</span>
                <Trophy className="w-3.5 h-3.5" />
              </div>

              {/* Duck Lanes */}
              {duckRacers.map((racer, index) => {
                return (
                  <div
                    key={racer.student.id}
                    className="relative bg-sky-600/40 backdrop-blur-xs p-2 rounded-2xl border border-sky-300/30 h-16 flex items-center"
                  >
                    {/* Lane Number */}
                    <div className="absolute left-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/20 text-white text-[11px] font-black flex items-center justify-center">
                      {index + 1}
                    </div>

                    {/* Duck & Student Floating Element */}
                    <div
                      className="absolute transition-all duration-75 flex items-center gap-2 z-10"
                      style={{
                        left: `${Math.min(85, Math.max(8, racer.progress))}%`,
                        transform: 'translateX(-50%)',
                      }}
                    >
                      {/* Animated Duck */}
                      <div className="relative group flex flex-col items-center">
                        {/* Name badge */}
                        <div className="bg-white/90 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-black text-slate-800 shadow-sm border border-slate-200 whitespace-nowrap mb-0.5">
                          {racer.student.name.split(' ').slice(-2).join(' ')}
                        </div>

                        <div className={`relative flex items-center justify-center transition-transform ${
                          isDuckRacing ? 'animate-bounce' : ''
                        }`}>
                          <span className="text-3xl filter drop-shadow">🦆</span>
                          <img
                            src={racer.student.avatar}
                            alt=""
                            className="w-5 h-5 rounded-full border border-white absolute -top-1 -right-1 bg-white"
                          />
                        </div>

                        {/* Finish Rank Badge */}
                        {racer.finishRank && (
                          <div className="absolute -top-3 -right-2 bg-amber-400 text-amber-950 text-[10px] font-black px-1.5 py-0.2 rounded-full shadow-md animate-bounce">
                            #{racer.finishRank}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Podium Display when finished */}
            {duckPodium.length > 0 && (
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex items-center justify-between flex-wrap gap-3 animate-fade-in">
                <div className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-amber-600" />
                  <span className="text-xs font-black text-amber-900">
                    Bảng Vinh Danh Đường Đua:
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  {duckPodium.map((st, i) => (
                    <div key={st.id} className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                      <span>{i === 0 ? '🥇' : i === 1 ? '🥈' : '🥉'}</span>
                      <span>{st.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ================= MODE 3: BẮN TÊN (ARCHERY TARGET) ================= */}
        {activeGame === 'archery' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center font-black">
                  🎯
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-800">Trường Bắn Cung Hồng Tâm</h3>
                  <p className="text-[11px] text-slate-500">
                    Bấm vào từng mục tiêu để bắn tên hoặc bấm "BẮN NGẪU NHIÊN"!
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={setupArcheryRange}
                  disabled={arrowFlying || isAiming}
                  className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Đổi Mục Tiêu
                </button>
                <button
                  type="button"
                  disabled={arrowFlying || isAiming || targets.length === 0}
                  onClick={() => shootArrow()}
                  className="px-4 py-1.5 bg-gradient-to-r from-pink-500 via-rose-500 to-purple-600 hover:from-pink-600 hover:to-purple-700 text-white text-xs font-black rounded-xl shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Zap className="w-3.5 h-3.5 fill-white" />
                  <span>{arrowFlying ? 'Mũi Tên Đang Bay...' : 'BẮN NGẪU NHIÊN!'}</span>
                </button>
              </div>
            </div>

            {/* Archery Range Field */}
            <div className="relative bg-gradient-to-b from-emerald-50 via-teal-50 to-emerald-100 rounded-3xl p-6 border-2 border-emerald-200 h-[360px] overflow-hidden">
              {/* Range Grass & Ring Patterns */}
              <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px]" />

              {/* Target Balloons / Targets Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 relative z-10">
                {targets.map((target, idx) => {
                  return (
                    <button
                      key={target.student.id}
                      type="button"
                      disabled={arrowFlying || isAiming}
                      onClick={() => shootArrow(idx)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer group flex flex-col items-center justify-center text-center relative ${
                        target.isHit
                          ? 'bg-amber-100 border-amber-400 ring-4 ring-amber-300 scale-105 shadow-lg'
                          : 'bg-white/90 hover:bg-white hover:scale-105 border-slate-200 shadow-sm'
                      }`}
                    >
                      {/* Target Rings Icon */}
                      <div className="relative mb-2">
                        <div className="w-14 h-14 rounded-full border-4 border-rose-500 bg-white flex items-center justify-center p-1 relative shadow-inner">
                          <div className="w-9 h-9 rounded-full border-2 border-sky-400 bg-amber-100 flex items-center justify-center overflow-hidden">
                            <img
                              src={target.student.avatar}
                              alt=""
                              className="w-full h-full object-contain"
                            />
                          </div>
                        </div>

                        {/* Hit Badge / Bullseye Arrow */}
                        {target.isHit ? (
                          <div className="absolute -top-2 -right-2 text-2xl animate-bounce">
                            🎯
                          </div>
                        ) : (
                          <div className="absolute -top-1 -right-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity bg-rose-500 text-white rounded-full w-4 h-4 flex items-center justify-center">
                            🏹
                          </div>
                        )}
                      </div>

                      <div className="text-xs font-black text-slate-800 truncate max-w-[110px]">
                        {target.student.name}
                      </div>
                      <div className="text-[10px] text-slate-400 font-bold">
                        Tổ {target.student.teamId}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Bow and Arrow at Bottom */}
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none">
                <div className={`text-4xl transition-transform ${isAiming ? 'scale-125 -translate-y-2' : ''}`}>
                  🏹
                </div>
              </div>

              {/* Flying Arrow Animation */}
              {arrowFlying && (
                <div
                  className="absolute text-2xl transition-all duration-500 pointer-events-none z-30 filter drop-shadow-md"
                  style={{
                    left: `${arrowPos.x}%`,
                    top: `${arrowPos.y}%`,
                    transform: 'translate(-50%, -50%) rotate(-45deg)',
                  }}
                >
                  🏹
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3. Global Winner Spotlight & Reward Awarding Popup / Card */}
      {winner && (
        <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 rounded-3xl p-6 text-white shadow-2xl animate-fade-in space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={winner.avatar}
                  alt={winner.name}
                  className="w-16 h-16 rounded-2xl bg-white/20 p-1 border-2 border-amber-300 shadow-md object-contain"
                />
                <div className="absolute -top-2 -right-2 text-xl">👑</div>
              </div>

              <div>
                <div className="inline-flex items-center gap-1 bg-white/20 px-2.5 py-0.5 rounded-full text-[11px] font-black text-amber-200 mb-1">
                  <Trophy className="w-3 h-3" />
                  <span>{winnerGameType || 'Bạn May Mắn Lượt Này'}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-white">
                  {winner.name}
                </h3>
                <p className="text-xs text-emerald-100">
                  Tổ {winner.teamId} • {winner.role} • Điểm hiện có: <strong>{winner.stars}</strong> ⭐
                </p>
              </div>
            </div>

            {/* Quick Reward Buttons (+2, +5, +10 stars) */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => {
                  playSound('star');
                  onRewardWinner(winner.id, 2, `Phát biểu đúng (${winnerGameType})`);
                  setWinner(null);
                }}
                className="px-3.5 py-2 bg-white/20 hover:bg-white/30 text-white font-black text-xs rounded-xl backdrop-blur-md border border-white/30 cursor-pointer transform active:scale-95 flex items-center gap-1"
              >
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                <span>+2 Sao</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('star');
                  onRewardWinner(winner.id, 5, `Trả lời xuất sắc (${winnerGameType})`);
                  setWinner(null);
                }}
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs rounded-xl shadow-md cursor-pointer transform active:scale-95 flex items-center gap-1"
              >
                <Star className="w-4 h-4 fill-amber-900 text-amber-900" />
                <span>+5 Sao (Phát biểu hay)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('victory');
                  onRewardWinner(winner.id, 10, `Chiến thắng rực rỡ (${winnerGameType})`);
                  setWinner(null);
                }}
                className="px-4 py-2 bg-gradient-to-r from-orange-400 to-amber-500 hover:from-orange-500 hover:to-amber-600 text-white font-black text-xs rounded-xl shadow-md cursor-pointer transform active:scale-95 flex items-center gap-1"
              >
                <Trophy className="w-4 h-4 fill-amber-200" />
                <span>+10 Sao (Xuất sắc)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Recent Call History */}
      {pickedHistory.length > 0 && (
        <div className="bg-white rounded-3xl p-5 border border-slate-100 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-slate-700 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-500" />
              <span>Lịch Sử Các Bạn Đã Được Gọi Hôm Nay ({pickedHistory.length} bạn)</span>
            </h4>
            <button
              type="button"
              onClick={() => setPickedHistory([])}
              className="text-[11px] font-bold text-slate-400 hover:text-rose-500 cursor-pointer"
            >
              Xóa lịch sử
            </button>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {pickedHistory.map((s, idx) => (
              <div
                key={s.id}
                className="flex items-center gap-2 bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-2xl shrink-0"
              >
                <span className="text-[10px] font-black text-slate-400">#{idx + 1}</span>
                <img src={s.avatar} alt="" className="w-6 h-6 rounded-lg bg-white" />
                <span className="text-xs font-black text-slate-800">{s.name}</span>
                <span className="text-[10px] text-slate-500 font-medium">Tổ {s.teamId}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
