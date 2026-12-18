export type Gender = 'male' | 'female';

export type AttendanceStatus = 'present' | 'late' | 'excused' | 'unexcused';

export interface PointLog {
  id: string;
  studentId: string;
  studentName: string;
  points: number; // positive for water, negative for weed
  reason: string;
  category: 'positive' | 'negative';
  icon: string;
  timestamp: string; // ISO string or human readable
}

export interface RewardRedemption {
  id: string;
  studentId: string;
  studentName: string;
  rewardId: string;
  rewardTitle: string;
  cost: number;
  timestamp: string;
}

export interface TeacherNote {
  id: string;
  date: string;
  content: string;
  type: 'praise' | 'reminder' | 'encouragement' | 'general';
  teacherName: string;
}

export interface Student {
  id: string;
  name: string;
  gender: Gender;
  avatar: string; // url or avatar preset identifier
  teamId: number; // 1 | 2 | 3 | 4
  role: string; // e.g. "Lớp trưởng", "Tổ trưởng Tổ 1", "Quản ca", "Đội viên gương mẫu"
  dream: string; // Ước mơ / Mục tiêu phấn đấu (e.g. "Trở thành bác sĩ chữa bệnh cho mọi người")
  strength: string; // Sở trường nổi bật (e.g. "Toán nhanh, MC nhí, Hát hay")
  stars: number; // Tổng số Sao / Điểm hoa tích lũy
  secretCode: string; // Mã Bí Mật 5 chữ số cho phụ huynh tra cứu
  dob?: string; // Ngày sinh YYYY-MM-DD (e.g. "2015-08-14")
  notes: TeacherNote[];
  logs: PointLog[];
  rewards: RewardRedemption[];
  attendanceHistory?: Record<string, AttendanceStatus>; // date string YYYY-MM-DD -> status
  attendanceNotes?: Record<string, string>; // date string YYYY-MM-DD -> note/reason (e.g. "Bị ốm, mẹ gọi điện xin phép")
}

export interface Team {
  id: number;
  name: string;
  mascot: string; // emoji or icon
  color: string; // hex
  bgGradient: string;
  badge: string;
}

export interface BehaviorPreset {
  id: string;
  title: string;
  points: number;
  type: 'positive' | 'negative';
  icon: string;
  description?: string;
  category?: 'oral_test' | 'exam' | 'activities' | 'good_deed' | 'routine' | 'reminder' | 'custom';
}

export interface RewardItem {
  id: string;
  title: string;
  cost: number;
  icon: string;
  description: string;
  badgeColor?: string;
}

export interface ClassBanner {
  themeTitle: string; // e.g. "Chủ điểm: Em Yêu Trường Em"
  monthTag: string; // e.g. "Nụ Cười Tháng 9"
  slogan: string;
  bgStyle: string; // e.g. "nature" | "stars" | "sunshine" | "rainbow"
  teacherName: string;
  className: string;
  classLogo?: string; // e.g. custom logo image URL, base64 or preset
}

export interface ClassScriptRow {
  id: string;
  time: string;
  activity: string;
  organization: string;
  teacherScript: string;
  guidingQuestions: string;
}

export interface AnonymizedStatItem {
  reason: string;
  count: number;
}

export interface AnonymizedTeamStat {
  teamName: string;
  weeklyPoints: number;
  totalStars: number;
  memberCount: number;
}

export interface AnonymizedClassStats {
  periodLabel: string;
  studentCount: number;
  totalGoodDeeds: number;
  topGoodDeeds: AnonymizedStatItem[];
  totalReminders: number;
  topReminders: AnonymizedStatItem[];
  attendanceRate: number;
  attendanceSummary: string;
  teamPoints: AnonymizedTeamStat[];
}

export type ScriptReferenceKind = 'word' | 'pdf' | 'image';

export interface ScriptReferenceItem {
  id: string;
  name: string;
  kind: ScriptReferenceKind;
  mimeType: string;
  sizeBytes: number;
  extractedText: string;
  previewDataUrl?: string;
  pageCount?: number;
  addedAt: string;
}

export interface ClassMeetingScript {
  id: string;
  week: number;
  topic: string;
  durationMinutes: number;
  activities: string[];
  title: string;
  objectives: string;
  praiseAndReminder: string;
  rows: ClassScriptRow[];
  preparationNotes: string;
  references?: ScriptReferenceItem[];
  statsSnapshot?: AnonymizedClassStats;
  createdAt: string;
  updatedAt: string;
}

export type ActiveTab = 
  | 'dashboard'
  | 'class-script'
  | 'students'
  | 'garden'
  | 'rewards'
  | 'teams'
  | 'random-picker'
  | 'classroom-tools'
  | 'attendance'
  | 'hall-of-fame'
  | 'report'
  | 'parent-portal';
