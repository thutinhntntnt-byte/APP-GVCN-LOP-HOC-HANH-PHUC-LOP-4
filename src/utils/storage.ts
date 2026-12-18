import { Student, Team, BehaviorPreset, RewardItem, ClassBanner, ClassMeetingScript } from '../types';
import { INITIAL_STUDENTS, INITIAL_TEAMS, INITIAL_BEHAVIORS, INITIAL_REWARDS, INITIAL_BANNER } from '../mockData';

const STORAGE_KEYS = {
  STUDENTS: 'vuon_uom_students_v1',
  TEAMS: 'vuon_uom_teams_v1',
  BEHAVIORS: 'vuon_uom_behaviors_v2',
  REWARDS: 'vuon_uom_rewards_v1',
  BANNER: 'vuon_uom_banner_v1',
  GLOBAL_LOGS: 'vuon_uom_global_logs_v1',
  ATTENDANCE: 'vuon_uom_attendance_v1',
  HONOR_AWARDS: 'vuon_uom_honor_awards_v1',
  CLASS_SCRIPTS: 'vuon_uom_class_scripts_v1',
};

export const loadStoredData = () => {
  try {
    const students = localStorage.getItem(STORAGE_KEYS.STUDENTS);
    const teams = localStorage.getItem(STORAGE_KEYS.TEAMS);
    const behaviors = localStorage.getItem(STORAGE_KEYS.BEHAVIORS);
    const rewards = localStorage.getItem(STORAGE_KEYS.REWARDS);
    const banner = localStorage.getItem(STORAGE_KEYS.BANNER);
    const scripts = localStorage.getItem(STORAGE_KEYS.CLASS_SCRIPTS);

    let parsedBehaviors = behaviors ? (JSON.parse(behaviors) as BehaviorPreset[]) : INITIAL_BEHAVIORS;
    // If stored behaviors don't have new categories, re-sync with INITIAL_BEHAVIORS
    if (!parsedBehaviors.some(b => b.id === 'km-78')) {
      parsedBehaviors = INITIAL_BEHAVIORS;
    }

    let parsedBanner = banner ? (JSON.parse(banner) as ClassBanner) : INITIAL_BANNER;
    if (parsedBanner) {
      // Clear legacy hardcoded teacher or class names if present
      if (parsedBanner.teacherName === 'Cô Dương Thị Thu Tình' || parsedBanner.teacherName === 'Cô Thu Tình') {
        parsedBanner.teacherName = '';
      }
      if (parsedBanner.className === 'Lớp 3/1') {
        parsedBanner.className = '';
      }
    }

    let parsedTeams = teams ? (JSON.parse(teams) as Team[]) : INITIAL_TEAMS;
    if (parsedTeams && Array.isArray(parsedTeams)) {
      parsedTeams = parsedTeams.map((t, idx) => ({
        ...t,
        id: idx + 1,
        name: `Tổ ${idx + 1}`,
        badge: `Tổ ${idx + 1}`,
        mascot: idx === 0 ? '🚩' : idx === 1 ? '⭐' : idx === 2 ? '🌱' : '🏆',
      }));
    }

    return {
      students: students ? (JSON.parse(students) as Student[]) : INITIAL_STUDENTS,
      teams: parsedTeams || INITIAL_TEAMS,
      behaviors: parsedBehaviors,
      rewards: rewards ? (JSON.parse(rewards) as RewardItem[]) : INITIAL_REWARDS,
      banner: parsedBanner || INITIAL_BANNER,
      scripts: scripts ? (JSON.parse(scripts) as ClassMeetingScript[]) : [],
    };
  } catch (err) {
    console.error('Failed to load localStorage data, using defaults', err);
    return {
      students: INITIAL_STUDENTS,
      teams: INITIAL_TEAMS,
      behaviors: INITIAL_BEHAVIORS,
      rewards: INITIAL_REWARDS,
      banner: INITIAL_BANNER,
      scripts: [] as ClassMeetingScript[],
    };
  }
};

export const saveStudents = (students: Student[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  } catch (e) {
    console.error('Error saving students', e);
  }
};

export const saveTeams = (teams: Team[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.TEAMS, JSON.stringify(teams));
  } catch (e) {
    console.error('Error saving teams', e);
  }
};

export const saveBehaviors = (behaviors: BehaviorPreset[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.BEHAVIORS, JSON.stringify(behaviors));
  } catch (e) {
    console.error('Error saving behaviors', e);
  }
};

export const saveRewards = (rewards: RewardItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.REWARDS, JSON.stringify(rewards));
  } catch (e) {
    console.error('Error saving rewards', e);
  }
};

export const saveBanner = (banner: ClassBanner) => {
  try {
    localStorage.setItem(STORAGE_KEYS.BANNER, JSON.stringify(banner));
  } catch (e) {
    console.error('Error saving banner', e);
  }
};

export const saveClassScripts = (scripts: ClassMeetingScript[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.CLASS_SCRIPTS, JSON.stringify(scripts));
  } catch (e) {
    // Fallback if attached image previews exceed browser localStorage quota
    try {
      const compact = scripts.map((script, idx) =>
        idx === 0 || !script.references
          ? script
          : {
              ...script,
              references: script.references.map((r) => ({ ...r, previewDataUrl: undefined })),
            }
      );
      localStorage.setItem(STORAGE_KEYS.CLASS_SCRIPTS, JSON.stringify(compact));
    } catch {
      try {
        const textOnly = scripts.map((script) =>
          !script.references
            ? script
            : {
                ...script,
                references: script.references.map((r) => ({ ...r, previewDataUrl: undefined })),
              }
        );
        localStorage.setItem(STORAGE_KEYS.CLASS_SCRIPTS, JSON.stringify(textOnly));
      } catch (err2) {
        console.error('Error saving class scripts', e, err2);
      }
    }
  }
};

export const resetAllData = () => {
  // Chỉ xóa dữ liệu lớp trên máy; giữ lại kết nối Google Sheets (URL, mã giáo viên, hàng chờ)
  Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
  return {
    students: INITIAL_STUDENTS,
    teams: INITIAL_TEAMS,
    behaviors: INITIAL_BEHAVIORS,
    rewards: INITIAL_REWARDS,
    banner: INITIAL_BANNER,
    scripts: [] as ClassMeetingScript[],
  };
};
