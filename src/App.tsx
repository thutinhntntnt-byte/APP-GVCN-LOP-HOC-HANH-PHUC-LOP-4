import React, { useState, useEffect } from 'react';
import { 
  Student, 
  Team, 
  BehaviorPreset, 
  RewardItem, 
  ClassBanner, 
  ActiveTab, 
  AttendanceStatus, 
  TeacherNote,
  PointLog,
  RewardRedemption,
  ClassMeetingScript
} from './types';
import { 
  loadStoredData, 
  saveStudents, 
  saveTeams, 
  saveBehaviors, 
  saveRewards, 
  saveBanner,
  saveClassScripts,
  resetAllData 
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { SidebarNav } from './components/SidebarNav';
import { Dashboard } from './components/Dashboard';
import { StudentList } from './components/StudentList';
import { GardenPoints } from './components/GardenPoints';
import { RewardStore } from './components/RewardStore';
import { TeamRace } from './components/TeamRace';
import { RandomPicker } from './components/RandomPicker';
import { Attendance } from './components/Attendance';
import { HallOfFame } from './components/HallOfFame';
import { StudentDetailModal } from './components/StudentDetailModal';
import { StudentFormModal } from './components/StudentFormModal';
import { CertificateModal } from './components/CertificateModal';
import { ParentPortalModal } from './components/ParentPortalModal';
import { GoogleSheetsModal } from './components/GoogleSheetsModal';
import { ClassLogoModal } from './components/ClassLogoModal';
import { BirthdayModal } from './components/BirthdayModal';
import { TeacherLoginModal } from './components/TeacherLoginModal';
import { StudentBatchImportModal } from './components/StudentBatchImportModal';
import { OfflineDownloadModal } from './components/OfflineDownloadModal';
import { BottomNav } from './components/BottomNav';
import { setSoundEnabled as setAudioGlobal, playSound } from './utils/audio';
import {
  sendSheetPost,
  isSheetsReady,
  onSyncStateChange,
  getPendingCount,
  getLastSyncError,
  flushOutbox,
  fetchClassDataFromSheets,
} from './utils/sheetsApi';
import { WeeklyReport } from './components/WeeklyReport';
import { ClassroomTools } from './components/ClassroomTools';
import { ClassMeetingScriptBuilder } from './components/ClassMeetingScriptBuilder';
import {
  CountdownTimerState,
  CountdownTimerControls,
  formatCountdownClock,
} from './components/CountdownTimerPanel';
import { triggerConfetti } from './utils/confetti';
import { getTodayBirthdays } from './utils/birthday';
import { Timer as TimerIcon, Play as PlayIcon, Pause as PauseIcon } from 'lucide-react';

export default function App() {
  const [dataLoaded, setDataLoaded] = useState(false);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isSheetsModalOpen, setIsSheetsModalOpen] = useState(false);
  const [isSheetsConnected, setIsSheetsConnected] = useState(isSheetsReady());
  const [pendingSync, setPendingSync] = useState(getPendingCount());
  const [syncNotice, setSyncNotice] = useState('');
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);
  const [isBirthdayModalOpen, setIsBirthdayModalOpen] = useState(false);
  const [selectedStudentForBirthday, setSelectedStudentForBirthday] = useState<Student | null>(null);
  const [isTeacherLoginOpen, setIsTeacherLoginOpen] = useState(false);
  const [isFirstTeacherVisit, setIsFirstTeacherVisit] = useState(false);
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);

  // Persistent Countdown Timer state (keeps ticking across tabs)
  const [countdownTimer, setCountdownTimer] = useState<CountdownTimerState>({
    totalSeconds: 300,
    remainingSeconds: 300,
    isRunning: false,
    isFinished: false,
    taskLabel: 'Thảo luận nhóm',
    alarmTone: 'bell',
    tickLastTen: true,
    confettiOnEnd: true,
  });

  useEffect(() => {
    if (!countdownTimer.isRunning) return;
    const interval = window.setInterval(() => {
      setCountdownTimer((prev) => {
        if (!prev.isRunning) return prev;
        const next = prev.remainingSeconds - 1;
        if (next <= 0) {
          if (prev.alarmTone !== 'off') {
            playSound(prev.alarmTone);
          }
          if (prev.confettiOnEnd) {
            triggerConfetti('flower');
          }
          return {
            ...prev,
            remainingSeconds: 0,
            isRunning: false,
            isFinished: true,
          };
        }
        if (prev.tickLastTen && next <= 10) {
          playSound('countdown_tick');
        }
        return {
          ...prev,
          remainingSeconds: next,
        };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [countdownTimer.isRunning]);

  const countdownControls: CountdownTimerControls = {
    setPresetSeconds: (seconds) => {
      const safe = Math.max(1, seconds);
      setCountdownTimer((prev) => ({
        ...prev,
        totalSeconds: safe,
        remainingSeconds: safe,
        isRunning: false,
        isFinished: false,
      }));
    },
    toggleRunning: () => {
      playSound('pop');
      setCountdownTimer((prev) => {
        if (prev.isFinished || prev.remainingSeconds <= 0) {
          return {
            ...prev,
            remainingSeconds: prev.totalSeconds,
            isRunning: true,
            isFinished: false,
          };
        }
        return {
          ...prev,
          isRunning: !prev.isRunning,
        };
      });
    },
    resetTimer: () => {
      setCountdownTimer((prev) => ({
        ...prev,
        remainingSeconds: prev.totalSeconds,
        isRunning: false,
        isFinished: false,
      }));
    },
    adjustSeconds: (delta) => {
      setCountdownTimer((prev) => {
        const nextRemaining = Math.max(10, prev.remainingSeconds + delta);
        const nextTotal = Math.max(prev.totalSeconds, nextRemaining);
        return {
          ...prev,
          totalSeconds: nextTotal,
          remainingSeconds: nextRemaining,
          isFinished: false,
        };
      });
    },
    setTaskLabel: (label) => {
      setCountdownTimer((prev) => ({ ...prev, taskLabel: label }));
    },
    setAlarmTone: (tone) => {
      setCountdownTimer((prev) => ({ ...prev, alarmTone: tone }));
    },
    setTickLastTen: (val) => {
      setCountdownTimer((prev) => ({ ...prev, tickLastTen: val }));
    },
    setConfettiOnEnd: (val) => {
      setCountdownTimer((prev) => ({ ...prev, confettiOnEnd: val }));
    },
  };

  // Core app state
  const [students, setStudents] = useState<Student[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [behaviors, setBehaviors] = useState<BehaviorPreset[]>([]);
  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [classScripts, setClassScripts] = useState<ClassMeetingScript[]>([]);
  const [banner, setBanner] = useState<ClassBanner>({
    themeTitle: 'Chủ điểm: Em Yêu Trường Em',
    monthTag: 'Tháng 9 Rực Rỡ',
    slogan: 'Học hết sức - Chơi hết mình - Vững bước tương lai',
    bgStyle: 'nature',
    teacherName: '',
    className: '',
  });

  // Modals state
  const [selectedStudentForDetail, setSelectedStudentForDetail] = useState<Student | null>(null);
  const [selectedStudentForEdit, setSelectedStudentForEdit] = useState<Student | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isBatchImportOpen, setIsBatchImportOpen] = useState(false);
  const [selectedStudentForCert, setSelectedStudentForCert] = useState<Student | null>(null);
  const [isParentPortalOpen, setIsParentPortalOpen] = useState(false);

  // Initialize data from localStorage
  useEffect(() => {
    const data = loadStoredData();
    setStudents(data.students);
    setTeams(data.teams);
    setBehaviors(data.behaviors);
    setRewards(data.rewards);
    setBanner(data.banner);
    setClassScripts(data.scripts || []);
    setDataLoaded(true);

    // Đã kết nối Google Sheets: gửi nốt thao tác còn chờ, rồi tải dữ liệu mới nhất về
    if (isSheetsReady()) {
      (async () => {
        try {
          await flushOutbox();
          if (getPendingCount() > 0) {
            setSyncNotice('Chưa có mạng – đang dùng dữ liệu trên máy, sẽ tự đồng bộ khi có mạng.');
            return;
          }
          const res = await fetchClassDataFromSheets();
          if (res.status === 'success' && res.students && res.students.length > 0) {
            setStudents(res.students);
            setSyncNotice(`Đã tải dữ liệu mới nhất từ Google Sheets (${res.students.length} học sinh).`);
          } else if (res.status !== 'success') {
            setSyncNotice(res.message || 'Không tải được dữ liệu từ Google Sheets.');
          }
        } catch {
          setSyncNotice('Chưa có mạng – đang dùng dữ liệu trên máy, sẽ tự đồng bộ khi có mạng.');
        }
      })();
    }

    // Check if teacher has logged in before; if not, open Teacher Login modal immediately
    try {
      const hasLoggedIn = localStorage.getItem('vuon_uom_teacher_has_logged_in');
      if (!hasLoggedIn) {
        setIsTeacherLoginOpen(true);
        setIsFirstTeacherVisit(true);
      }
    } catch (err) {
      console.error(err);
    }
  }, []);

  // Theo dõi trạng thái đồng bộ Google Sheets
  useEffect(() => {
    return onSyncStateChange(() => {
      setPendingSync(getPendingCount());
      setIsSheetsConnected(isSheetsReady());
    });
  }, []);

  useEffect(() => {
    if (!syncNotice) return;
    const t = setTimeout(() => setSyncNotice(''), 6000);
    return () => clearTimeout(t);
  }, [syncNotice]);

  // Sync to localStorage
  useEffect(() => {
    if (dataLoaded) {
      saveStudents(students);
    }
  }, [students, dataLoaded]);

  useEffect(() => {
    if (dataLoaded) {
      saveTeams(teams);
    }
  }, [teams, dataLoaded]);

  useEffect(() => {
    if (dataLoaded) {
      saveBehaviors(behaviors);
    }
  }, [behaviors, dataLoaded]);

  useEffect(() => {
    if (dataLoaded) {
      saveRewards(rewards);
    }
  }, [rewards, dataLoaded]);

  useEffect(() => {
    if (dataLoaded) {
      saveBanner(banner);
    }
  }, [banner, dataLoaded]);

  useEffect(() => {
    if (dataLoaded) {
      saveClassScripts(classScripts);
    }
  }, [classScripts, dataLoaded]);

  const handleSoundToggle = (enabled: boolean) => {
    setSoundEnabled(enabled);
    setAudioGlobal(enabled);
  };

  const handleTeacherLogin = (updatedBanner: Partial<ClassBanner>) => {
    setBanner((prev) => ({ ...prev, ...updatedBanner }));
    try {
      localStorage.setItem('vuon_uom_teacher_has_logged_in', 'true');
    } catch (e) {
      console.error('Failed to save teacher login state', e);
    }
  };

  // Helper date formatter
  const getNowFormatted = () => {
    const now = new Date();
    const d = now.getDate().toString().padStart(2, '0');
    const m = (now.getMonth() + 1).toString().padStart(2, '0');
    const y = now.getFullYear();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    return `${d}/${m}/${y} ${hh}:${mm}`;
  };

  // 1. Quick Water (+5)
  const handleQuickWater = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const newStars = s.stars + 5;
          const log: PointLog = {
            id: 'log-' + Date.now(),
            studentId: s.id,
            studentName: s.name,
            points: 5,
            reason: 'Tưới nước chăm ngoan (+5)',
            category: 'positive',
            icon: '💧',
            timestamp: getNowFormatted(),
          };
          return {
            ...s,
            stars: newStars,
            logs: [log, ...(s.logs || [])],
          };
        }
        return s;
      })
    );

    // Sync to Google Sheets if configured
    sendSheetPost({
      action: 'capNhatDiem',
      studentId: studentId,
      points: 5,
      reason: 'Tưới nước chăm ngoan (+5)',
      icon: '💧'
    });
  };

  // 2. Quick Weed (-3)
  const handleQuickWeed = (studentId: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const newStars = s.stars - 3;
          const log: PointLog = {
            id: 'log-' + Date.now(),
            studentId: s.id,
            studentName: s.name,
            points: -3,
            reason: 'Bắt sâu / Nhắc nhở nền nếp (-3)',
            category: 'negative',
            icon: '🐛',
            timestamp: getNowFormatted(),
          };
          return {
            ...s,
            stars: newStars,
            logs: [log, ...(s.logs || [])],
          };
        }
        return s;
      })
    );

    // Sync to Google Sheets if configured
    sendSheetPost({
      action: 'capNhatDiem',
      studentId: studentId,
      points: -3,
      reason: 'Bắt sâu / Nhắc nhở nền nếp (-3)',
      icon: '🐛'
    });
  };

  // 2.5. Award Birthday Stars (+20)
  const handleAwardBirthdayStars = (studentId: string, bonusPoints: number = 20) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const newStars = s.stars + bonusPoints;
          const log: PointLog = {
            id: 'log-' + Date.now(),
            studentId: s.id,
            studentName: s.name,
            points: bonusPoints,
            reason: `🎂 Chúc mừng sinh nhật (+${bonusPoints} sao)`,
            category: 'positive',
            icon: '🎂',
            timestamp: getNowFormatted(),
          };
          return {
            ...s,
            stars: newStars,
            logs: [log, ...(s.logs || [])],
          };
        }
        return s;
      })
    );

    // Sync to Google Sheets if configured
    sendSheetPost({
      action: 'capNhatDiem',
      studentId: studentId,
      points: bonusPoints,
      reason: `🎂 Chúc mừng sinh nhật (+${bonusPoints} sao)`,
      icon: '🎂'
    });
  };

  // 3. Batch Apply Points
  const handleApplyPoints = (studentIds: string[], behavior: BehaviorPreset) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (studentIds.includes(s.id)) {
          const newStars = s.stars + behavior.points;
          const log: PointLog = {
            id: 'log-' + Date.now() + '-' + s.id,
            studentId: s.id,
            studentName: s.name,
            points: behavior.points,
            reason: behavior.title,
            category: behavior.type,
            icon: behavior.icon,
            timestamp: getNowFormatted(),
          };
          return {
            ...s,
            stars: newStars,
            logs: [log, ...(s.logs || [])],
          };
        }
        return s;
      })
    );

    // Sync to Google Sheets if configured
    sendSheetPost({
      action: 'capNhatDiem',
      studentIds: studentIds,
      points: behavior.points,
      reason: behavior.title,
      icon: behavior.icon
    });
  };

  // 3b. Reward Entire Team (Thi đua tổ)
  const handleRewardTeam = (teamId: number, points: number, reason: string) => {
    const teamMembers = students.filter((s) => s.teamId === teamId);
    const memberIds = teamMembers.map((s) => s.id);
    
    setStudents((prev) =>
      prev.map((s) => {
        if (s.teamId === teamId) {
          const newStars = s.stars + points;
          const log: PointLog = {
            id: 'log-team-' + Date.now() + '-' + s.id,
            studentId: s.id,
            studentName: s.name,
            points: points,
            reason: `[Tổ ${teamId}] ${reason}`,
            category: 'positive',
            icon: '🏆',
            timestamp: getNowFormatted(),
          };
          return {
            ...s,
            stars: newStars,
            logs: [log, ...(s.logs || [])],
          };
        }
        return s;
      })
    );

    sendSheetPost({
      action: 'capNhatDiem',
      studentIds: memberIds,
      points: points,
      reason: `Thi đua Tổ ${teamId}: ${reason}`,
      icon: '🏆'
    });
  };

  // 3c. Reward Random Picker Winner
  const handleRewardWinner = (studentId: string, points = 5, reason = 'Gọi ngẫu nhiên phát biểu tốt') => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const newStars = s.stars + points;
          const log: PointLog = {
            id: 'log-picker-' + Date.now(),
            studentId: s.id,
            studentName: s.name,
            points: points,
            reason: reason,
            category: 'positive',
            icon: '⭐',
            timestamp: getNowFormatted(),
          };
          return {
            ...s,
            stars: newStars,
            logs: [log, ...(s.logs || [])],
          };
        }
        return s;
      })
    );

    sendSheetPost({
      action: 'capNhatDiem',
      studentId: studentId,
      points: points,
      reason: reason,
      icon: '⭐'
    });
  };

  // 3c-2. Reward Whole Class (e.g. from Classroom Noise Meter quietness)
  const handleRewardWholeClass = (points: number, reason: string) => {
    const allIds = students.map((s) => s.id);
    if (allIds.length === 0) return;

    setStudents((prev) =>
      prev.map((s) => {
        const log: PointLog = {
          id: 'log-class-' + Date.now() + '-' + s.id,
          studentId: s.id,
          studentName: s.name,
          points,
          reason,
          category: 'positive',
          icon: '⭐',
          timestamp: getNowFormatted(),
        };
        return {
          ...s,
          stars: s.stars + points,
          logs: [log, ...(s.logs || [])],
        };
      })
    );

    sendSheetPost({
      action: 'capNhatDiem',
      studentIds: allIds,
      points,
      reason,
      icon: '⭐',
    });
  };

  // 3d. Reset Weekly Points (Tổng kết tuần & Reset về 0 sao)
  const handleResetWeeklyPoints = (scope: 'all' | number = 'all', keepHistory: boolean = true) => {
    const timestamp = getNowFormatted();
    setStudents((prev) =>
      prev.map((s) => {
        if (scope === 'all' || s.teamId === scope) {
          const previousStars = s.stars;
          const log: PointLog = {
            id: 'log-reset-' + Date.now() + '-' + s.id,
            studentId: s.id,
            studentName: s.name,
            points: 0,
            reason: `🔄 Tổng kết tuần (${previousStars} ⭐) & Khởi động tuần mới (về 0 ⭐)`,
            category: 'positive',
            icon: '🔄',
            timestamp: timestamp,
          };
          return {
            ...s,
            stars: 0,
            logs: keepHistory ? [log, ...(s.logs || [])] : (s.logs || []),
          };
        }
        return s;
      })
    );

    // Sync to Google Sheets if configured
    sendSheetPost({
      action: 'resetTuanMoi',
      scope: scope,
      keepHistory: keepHistory,
      timestamp: timestamp,
    });
  };

  // Mã bí mật phụ huynh phải khác nhau, nếu trùng phụ huynh sẽ xem nhầm hồ sơ con người khác
  const makeUniquePin = (used: Set<string>, wanted?: string) => {
    let pin = wanted && /^\d{5}$/.test(wanted) && !used.has(wanted) ? wanted : '';
    while (!pin || used.has(pin)) pin = Math.floor(10000 + Math.random() * 90000).toString();
    used.add(pin);
    return pin;
  };

  // 4. Add/Edit Student
  const handleSaveStudent = (studentData: Partial<Student>) => {
    if (studentData.id) {
      // Edit existing
      const old = students.find((s) => s.id === studentData.id);
      if (!old) return;
      const used = new Set<string>(students.filter((s) => s.id !== studentData.id).map((s) => s.secretCode));
      const updated = { ...old, ...studentData, secretCode: makeUniquePin(used, studentData.secretCode || old.secretCode) } as Student;
      if (updated.secretCode !== (studentData.secretCode || old.secretCode)) {
        alert(`Mã bí mật bị trùng với học sinh khác nên đã đổi thành ${updated.secretCode}.`);
      }
      setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      sendSheetPost({ action: 'luuHocSinh', student: updated });
    } else {
      // Add new
      const newId = 'student-' + Date.now();
      const usedPins = new Set<string>(students.map((s) => s.secretCode));
      const newStudent: Student = {
        id: newId,
        name: studentData.name || 'Măng Non Mới',
        gender: studentData.gender || 'female',
        avatar: studentData.avatar || 'https://api.dicebear.com/7.x/bottts/svg?seed=NewKid',
        teamId: studentData.teamId || 1,
        role: studentData.role || `Thành viên ${banner.className}`,
        dream: studentData.dream || 'Con ngoan trò giỏi',
        strength: studentData.strength || 'Chăm chỉ',
        stars: studentData.stars || 100,
        secretCode: makeUniquePin(usedPins, studentData.secretCode),
        notes: [
          {
            id: 'n-welcome',
            date: new Date().toISOString().split('T')[0],
            content: `Chào mừng con gia nhập Lớp Học Hạnh Phúc ${banner.className}!`,
            type: 'praise',
            teacherName: banner.teacherName,
          },
        ],
        logs: [
          {
            id: 'l-welcome',
            studentId: newId,
            studentName: studentData.name || 'Măng Non Mới',
            points: studentData.stars || 100,
            reason: 'Khởi tạo mầm xanh măng non',
            category: 'positive',
            icon: '🌱',
            timestamp: getNowFormatted(),
          },
        ],
        rewards: [],
        attendanceHistory: {
          [new Date().toISOString().split('T')[0]]: 'present',
        },
      };
      setStudents((prev) => [...prev, newStudent]);
      sendSheetPost({ action: 'luuHocSinh', student: newStudent });
    }
  };

  // 4b. Batch Import Students from Excel / File
  const handleBatchImportStudents = (imported: Student[], mode: 'append' | 'replace') => {
    const used = new Set<string>(mode === 'replace' ? [] : students.map((s) => s.secretCode));
    const newStudents = imported.map((s) => ({ ...s, secretCode: makeUniquePin(used, s.secretCode) }));
    if (mode === 'replace') {
      setStudents(newStudents);
    } else {
      setStudents((prev) => [...prev, ...newStudents]);
    }
    sendSheetPost({ action: 'luuHocSinh', students: newStudents, replace: mode === 'replace' });
  };

  // 4.1 Update Student Avatar
  const handleUpdateStudentAvatar = (studentId: string, newAvatar: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return { ...s, avatar: newAvatar };
        }
        return s;
      })
    );
    setSelectedStudentForDetail((prev) => {
      if (prev && prev.id === studentId) {
        return { ...prev, avatar: newAvatar };
      }
      return prev;
    });

    // Auto-sync to Google Sheets if connected
    sendSheetPost({
      action: 'doiAvatar',
      studentId: studentId,
      avatar: newAvatar,
    });
  };

  // 5. Delete Student
  const handleDeleteStudent = (studentId: string) => {
    const s = students.find((item) => item.id === studentId);
    if (confirm(`${banner.teacherName} có chắc chắn muốn xóa hồ sơ học sinh ${s?.name || ''} không?`)) {
      setStudents((prev) => prev.filter((item) => item.id !== studentId));
      sendSheetPost({ action: 'xoaHocSinh', studentId });
      if (selectedStudentForDetail?.id === studentId) {
        setSelectedStudentForDetail(null);
      }
    }
  };

  // 6. Redeem Reward
  const handleRedeemReward = (studentId: string, reward: RewardItem) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const newStars = Math.max(0, s.stars - reward.cost);
          const redemption: RewardRedemption = {
            id: 'redemption-' + Date.now(),
            studentId: s.id,
            studentName: s.name,
            rewardId: reward.id,
            rewardTitle: reward.title,
            cost: reward.cost,
            timestamp: getNowFormatted(),
          };
          const pointLog: PointLog = {
            id: 'log-reward-' + Date.now(),
            studentId: s.id,
            studentName: s.name,
            points: -reward.cost,
            reason: `Đổi quà: ${reward.title}`,
            category: 'negative',
            icon: '🎁',
            timestamp: getNowFormatted(),
          };
          return {
            ...s,
            stars: newStars,
            rewards: [redemption, ...(s.rewards || [])],
            logs: [pointLog, ...(s.logs || [])],
          };
        }
        return s;
      })
    );

    sendSheetPost({
      action: 'doiQua',
      studentId: studentId,
      rewardTitle: reward.title,
      cost: reward.cost
    });
  };

  // 7. Attendance Handlers
  const handleUpdateAttendance = (
    studentId: string, 
    date: string, 
    status: AttendanceStatus, 
    note?: string
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          const newNotes = { ...(s.attendanceNotes || {}) };
          if (note !== undefined) {
            if (note.trim()) {
              newNotes[date] = note.trim();
            } else {
              delete newNotes[date];
            }
          }
          return {
            ...s,
            attendanceHistory: {
              ...(s.attendanceHistory || {}),
              [date]: status,
            },
            attendanceNotes: newNotes,
          };
        }
        return s;
      })
    );

    sendSheetPost({
      action: 'diemDanh',
      studentId: studentId,
      date: date,
      status: status,
      note: note || ''
    });
  };

  const handleBatchUpdateAttendance = (
    studentIds: string[], 
    date: string, 
    status: AttendanceStatus, 
    note?: string
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (studentIds.includes(s.id)) {
          const newNotes = { ...(s.attendanceNotes || {}) };
          if (note !== undefined) {
            if (note.trim()) {
              newNotes[date] = note.trim();
            } else {
              delete newNotes[date];
            }
          }
          return {
            ...s,
            attendanceHistory: {
              ...(s.attendanceHistory || {}),
              [date]: status,
            },
            attendanceNotes: newNotes,
          };
        }
        return s;
      })
    );

    sendSheetPost({
      action: 'diemDanhNhieu',
      studentIds: studentIds,
      date: date,
      status: status,
      note: note || ''
    });
  };

  const handleMarkAllPresent = (date: string) => {
    setStudents((prev) =>
      prev.map((s) => {
        const newNotes = { ...(s.attendanceNotes || {}) };
        delete newNotes[date];
        return {
          ...s,
          attendanceHistory: {
            ...(s.attendanceHistory || {}),
            [date]: 'present',
          },
          attendanceNotes: newNotes,
        };
      })
    );

    sendSheetPost({
      action: 'diemDanhCaLop',
      date: date
    });
  };

  // 8. Teacher Note
  const handleAddTeacherNote = (studentId: string, note: TeacherNote) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            notes: [note, ...(s.notes || [])],
          };
        }
        return s;
      })
    );
    if (selectedStudentForDetail && selectedStudentForDetail.id === studentId) {
      setSelectedStudentForDetail((prev) =>
        prev ? { ...prev, notes: [note, ...(prev.notes || [])] } : null
      );
    }

    sendSheetPost({
      action: 'luuNhanXet',
      studentId: studentId,
      date: note.date,
      content: note.content,
      type: note.type,
      teacherName: note.teacherName
    });
  };

  // 8b. Class Meeting Scripts (Lưu thư viện + đồng bộ Google Sheets nếu đã kết nối)
  const handleSaveClassScript = (script: ClassMeetingScript) => {
    setClassScripts((prev) => {
      const exists = prev.some((s) => s.id === script.id);
      return exists ? prev.map((s) => (s.id === script.id ? script : s)) : [script, ...prev];
    });
    if (isSheetsReady()) {
      const lightScript: ClassMeetingScript = script.references
        ? {
            ...script,
            references: script.references.map((r) => ({
              ...r,
              previewDataUrl: undefined,
              extractedText: r.extractedText.slice(0, 2000),
            })),
          }
        : script;
      sendSheetPost({
        action: 'luuKichBanSinhHoat',
        script: lightScript,
        className: banner.className,
        teacherName: banner.teacherName,
      });
    }
  };

  const handleDeleteClassScript = (scriptId: string) => {
    setClassScripts((prev) => prev.filter((s) => s.id !== scriptId));
    if (isSheetsReady()) {
      sendSheetPost({
        action: 'xoaKichBanSinhHoat',
        scriptId,
        className: banner.className,
      });
    }
  };

  // 9. Reset All Data
  const handleResetData = () => {
    if (
      confirm(
        `${banner.teacherName} có muốn đặt lại toàn bộ dữ liệu ban đầu cho ${banner.className} không? (Dữ liệu thử nghiệm sẽ được khôi phục nguyên bản)`
      )
    ) {
      const reset = resetAllData();
      setStudents(reset.students);
      setTeams(reset.teams);
      setBehaviors(reset.behaviors);
      setRewards(reset.rewards);
      setBanner(reset.banner);
      setClassScripts(reset.scripts || []);
      playSound('pop');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FBF8] text-slate-800 flex flex-col justify-between pb-16 lg:pb-0">
      {syncNotice && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[60] max-w-[92vw] px-4 py-2.5 rounded-2xl bg-slate-900/90 text-white text-xs font-bold shadow-xl"
        >
          {syncNotice}
        </div>
      )}
      {/* Top Main Navigation & Micro Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        banner={banner}
        soundEnabled={soundEnabled}
        setSoundEnabled={handleSoundToggle}
        onOpenParentPortal={() => setIsParentPortalOpen(true)}
        onOpenGoogleSheets={() => setIsSheetsModalOpen(true)}
        isSheetsConnected={isSheetsConnected}
        pendingSync={pendingSync}
        syncError={getLastSyncError()}
        onResetData={handleResetData}
        onOpenLogoModal={() => setIsLogoModalOpen(true)}
        todayBirthdaysCount={getTodayBirthdays(students).length}
        onOpenBirthdayModal={() => {
          setSelectedStudentForBirthday(null);
          setIsBirthdayModalOpen(true);
        }}
        onOpenTeacherLogin={() => {
          setIsFirstTeacherVisit(false);
          setIsTeacherLoginOpen(true);
        }}
        onOpenOfflineModal={() => setIsOfflineModalOpen(true)}
      />

      {/* Main Two-Column Layout Container */}
      <div className="flex-1 flex w-full max-w-[1600px] mx-auto min-h-0">
        {/* Left Column: Sidebar Navigation (Organized by professional categories) */}
        <SidebarNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          banner={banner}
          students={students}
          soundEnabled={soundEnabled}
          setSoundEnabled={handleSoundToggle}
          onOpenParentPortal={() => setIsParentPortalOpen(true)}
          onOpenGoogleSheets={() => setIsSheetsModalOpen(true)}
          isSheetsConnected={isSheetsConnected}
          onResetData={handleResetData}
          onOpenLogoModal={() => setIsLogoModalOpen(true)}
          todayBirthdaysCount={getTodayBirthdays(students).length}
          onOpenBirthdayModal={() => {
            setSelectedStudentForBirthday(null);
            setIsBirthdayModalOpen(true);
          }}
          onOpenTeacherLogin={() => {
            setIsFirstTeacherVisit(false);
            setIsTeacherLoginOpen(true);
          }}
          onOpenOfflineModal={() => setIsOfflineModalOpen(true)}
          isCollapsed={isSidebarCollapsed}
          setIsCollapsed={setIsSidebarCollapsed}
        />

        {/* Right Column: Main Content Workspace */}
        <main className="flex-1 min-w-0 px-3 sm:px-6 lg:px-8 py-5 sm:py-6 overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <Dashboard
              banner={banner}
              onUpdateBanner={setBanner}
              students={students}
              teams={teams}
              setActiveTab={setActiveTab}
              onOpenParentPortal={() => setIsParentPortalOpen(true)}
              onOpenStudentDetail={(student) => setSelectedStudentForDetail(student)}
              onOpenBirthdayModal={(student) => {
                setSelectedStudentForBirthday(student || null);
                setIsBirthdayModalOpen(true);
              }}
              onAwardBirthdayStars={handleAwardBirthdayStars}
              onOpenTeacherLogin={() => {
                setIsFirstTeacherVisit(false);
                setIsTeacherLoginOpen(true);
              }}
              onOpenOfflineModal={() => setIsOfflineModalOpen(true)}
            />
          )}

          {activeTab === 'class-script' && (
            <ClassMeetingScriptBuilder
              students={students}
              teams={teams}
              classNameText={banner.className}
              teacherName={banner.teacherName}
              savedScripts={classScripts}
              isSheetsConnected={isSheetsConnected}
              onSaveScript={handleSaveClassScript}
              onDeleteScript={handleDeleteClassScript}
            />
          )}

          {activeTab === 'students' && (
            <StudentList
              students={students}
              teams={teams}
              classNameText={banner.className}
              onOpenDetails={(student) => setSelectedStudentForDetail(student)}
              onOpenAddModal={() => {
                setSelectedStudentForEdit(null);
                setIsFormModalOpen(true);
              }}
              onOpenBatchImport={() => setIsBatchImportOpen(true)}
              onEditStudent={(student) => {
                setSelectedStudentForEdit(student);
                setIsFormModalOpen(true);
              }}
              onDeleteStudent={handleDeleteStudent}
              onQuickWater={handleQuickWater}
              onQuickWeed={handleQuickWeed}
              onUpdateAvatar={handleUpdateStudentAvatar}
              onOpenBirthdayModal={(student) => {
                setSelectedStudentForBirthday(student || null);
                setIsBirthdayModalOpen(true);
              }}
            />
          )}

          {activeTab === 'garden' && (
            <GardenPoints
              students={students}
              teams={teams}
              behaviors={behaviors}
              onAddBehavior={(b) => setBehaviors([...behaviors, b])}
              onUpdateBehavior={(updated) => setBehaviors(behaviors.map((b) => b.id === updated.id ? updated : b))}
              onDeleteBehavior={(id) => setBehaviors(behaviors.filter((b) => b.id !== id))}
              onApplyPoint={handleApplyPoints}
              onResetWeeklyPoints={handleResetWeeklyPoints}
              className={banner.className}
            />
          )}

          {activeTab === 'rewards' && (
            <RewardStore
              students={students}
              rewards={rewards}
              onAddReward={(r) => setRewards([...rewards, r])}
              onDeleteReward={(id) => setRewards(rewards.filter((r) => r.id !== id))}
              onRedeemReward={handleRedeemReward}
              className={banner.className}
              teacherName={banner.teacherName}
            />
          )}

          {activeTab === 'teams' && (
            <TeamRace
              students={students}
              teams={teams}
              onUpdateTeam={(updated) =>
                setTeams(teams.map((t) => (t.id === updated.id ? updated : t)))
              }
              onRewardTeam={handleRewardTeam}
              className={banner.className}
            />
          )}

          {activeTab === 'random-picker' && (
            <RandomPicker
              students={students}
              teams={teams}
              onRewardWinner={handleRewardWinner}
              className={banner.className}
            />
          )}

          {activeTab === 'classroom-tools' && (
            <ClassroomTools
              classNameText={banner.className}
              studentCount={students.length}
              timer={countdownTimer}
              timerControls={countdownControls}
              onRewardWholeClass={handleRewardWholeClass}
            />
          )}

          {activeTab === 'attendance' && (
            <Attendance
              students={students}
              teams={teams}
              onUpdateAttendance={handleUpdateAttendance}
              onBatchUpdateAttendance={handleBatchUpdateAttendance}
              onMarkAllPresent={handleMarkAllPresent}
              className={banner.className}
              teacherName={banner.teacherName}
            />
          )}

          {activeTab === 'report' && (
            <WeeklyReport
              students={students}
              teams={teams}
              className={banner.className}
              teacherName={banner.teacherName}
              onOpenGoogleSheets={() => setIsSheetsModalOpen(true)}
            />
          )}

          {activeTab === 'hall-of-fame' && (
            <HallOfFame
              students={students}
              teams={teams}
              onOpenCertificate={(student) => setSelectedStudentForCert(student)}
              onOpenStudentDetail={(student) => setSelectedStudentForDetail(student)}
              className={banner.className}
            />
          )}
        </main>
      </div>

      {/* Primary School Footer */}
      <footer className="bg-white border-t border-emerald-100 py-6 mt-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-slate-700">
            <span className="text-base">🌸</span>
            <span>Lớp Học Hạnh Phúc {banner.className ? `– ${banner.className}` : ''}</span>
            {banner.teacherName && (
              <>
                <span className="text-slate-300">•</span>
                <span className="text-[#4EBA96]">GVCN: {banner.teacherName}</span>
              </>
            )}
          </div>

          <div className="text-[11px] text-slate-400">
            Hệ thống quản lý thi đua và chuyên cần tiểu học • Kết nối Google Sheets & LocalStorage
          </div>
        </div>
      </footer>

      {/* Mobile-First Fixed Bottom Navigation Bar */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenParentPortal={() => setIsParentPortalOpen(true)}
        onOpenGoogleSheets={() => setIsSheetsModalOpen(true)}
        isSheetsConnected={isSheetsConnected}
      />

      {/* Compact Floating Mini-Timer when running/finished on another tab */}
      {activeTab !== 'classroom-tools' && (countdownTimer.isRunning || countdownTimer.isFinished) && (
        <div
          className={`fixed bottom-20 lg:bottom-5 right-4 z-40 rounded-2xl shadow-lg border px-3.5 py-2.5 flex items-center gap-3 backdrop-blur-md ${
            countdownTimer.isFinished || countdownTimer.remainingSeconds <= 10
              ? 'bg-rose-600/95 border-rose-500 text-white'
              : 'bg-slate-900/92 border-slate-700 text-white'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              playSound('pop');
              setActiveTab('classroom-tools');
            }}
            className="flex items-center gap-2 text-left cursor-pointer"
            title="Mở Đồng Hồ Đếm Ngược"
          >
            <TimerIcon className="w-4 h-4 text-amber-300 shrink-0" />
            <div>
              <div className="text-sm font-black tabular-nums leading-none">
                {countdownTimer.isFinished
                  ? 'Hết giờ!'
                  : formatCountdownClock(countdownTimer.remainingSeconds)}
              </div>
              {countdownTimer.taskLabel && (
                <div className="text-[10px] text-white/80 truncate max-w-[130px] mt-0.5">
                  {countdownTimer.taskLabel}
                </div>
              )}
            </div>
          </button>

          <button
            type="button"
            onClick={countdownControls.toggleRunning}
            className="w-8 h-8 rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={countdownTimer.isRunning ? 'Tạm dừng' : 'Chạy lại'}
          >
            {countdownTimer.isRunning ? (
              <PauseIcon className="w-4 h-4" />
            ) : (
              <PlayIcon className="w-4 h-4" />
            )}
          </button>
        </div>
      )}

      {/* MODALS */}
      {/* 1. Student Detail Modal */}
      <StudentDetailModal
        isOpen={Boolean(selectedStudentForDetail)}
        onClose={() => setSelectedStudentForDetail(null)}
        student={selectedStudentForDetail}
        teams={teams}
        onAddTeacherNote={handleAddTeacherNote}
        onOpenCertificate={(student) => {
          setSelectedStudentForDetail(null);
          setSelectedStudentForCert(student);
        }}
        teacherName={banner.teacherName}
        onUpdateAvatar={handleUpdateStudentAvatar}
        onOpenBirthdayModal={(student) => {
          setSelectedStudentForDetail(null);
          setSelectedStudentForBirthday(student);
          setIsBirthdayModalOpen(true);
        }}
      />

      {/* 2. Student Add/Edit Modal */}
      <StudentFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveStudent}
        studentToEdit={selectedStudentForEdit}
        teams={teams}
        classNameText={banner.className}
        teacherName={banner.teacherName}
        onOpenBatchImport={() => setIsBatchImportOpen(true)}
      />

      {/* 2b. Student Batch Import Modal (Excel / CSV / Paste) */}
      <StudentBatchImportModal
        isOpen={isBatchImportOpen}
        onClose={() => setIsBatchImportOpen(false)}
        onImport={handleBatchImportStudents}
        existingCount={students.length}
        teams={teams}
        className={banner.className}
        teacherName={banner.teacherName}
      />

      {/* 3. Certificate of Merit Modal */}
      <CertificateModal
        isOpen={Boolean(selectedStudentForCert)}
        onClose={() => setSelectedStudentForCert(null)}
        student={selectedStudentForCert}
        teacherName={banner.teacherName}
        className={banner.className}
        classLogo={banner.classLogo}
      />

      {/* 4. Parent Portal Modal */}
      <ParentPortalModal
        isOpen={isParentPortalOpen}
        onClose={() => setIsParentPortalOpen(false)}
        students={students}
        teams={teams}
        teacherName={banner.teacherName}
        className={banner.className}
        classLogo={banner.classLogo}
      />

      {/* 5. Google Sheets Sync Modal */}
      <GoogleSheetsModal
        isOpen={isSheetsModalOpen}
        onClose={() => {
          setIsSheetsModalOpen(false);
          setIsSheetsConnected(isSheetsReady());
          setPendingSync(getPendingCount());
        }}
        students={students}
        onDataImported={(newStudents) => {
          setStudents(newStudents);
        }}
        className={banner.className}
        teacherName={banner.teacherName}
      />

      {/* 6. Class Logo Customization Modal */}
      <ClassLogoModal
        isOpen={isLogoModalOpen}
        onClose={() => setIsLogoModalOpen(false)}
        currentLogo={banner.classLogo}
        className={banner.className}
        onSaveLogo={(newLogo) => {
          setBanner((prev) => ({ ...prev, classLogo: newLogo }));
        }}
      />

      {/* 7. Class Birthday Celebration & Tracker Modal */}
      <BirthdayModal
        isOpen={isBirthdayModalOpen}
        onClose={() => {
          setIsBirthdayModalOpen(false);
          setSelectedStudentForBirthday(null);
        }}
        students={students}
        teams={teams}
        onAwardBirthdayBonus={handleAwardBirthdayStars}
        initialStudent={selectedStudentForBirthday}
        teacherName={banner.teacherName}
        className={banner.className}
      />

      {/* 8. Teacher Login & Class Customization Modal */}
      <TeacherLoginModal
        isOpen={isTeacherLoginOpen}
        onClose={() => setIsTeacherLoginOpen(false)}
        banner={banner}
        onLogin={handleTeacherLogin}
        isFirstVisit={isFirstTeacherVisit}
      />

      {/* 9. Offline HTML Download Modal */}
      <OfflineDownloadModal
        isOpen={isOfflineModalOpen}
        onClose={() => setIsOfflineModalOpen(false)}
        students={students}
        teams={teams}
        behaviors={behaviors}
        rewards={rewards}
        banner={banner}
      />
    </div>
  );
}
