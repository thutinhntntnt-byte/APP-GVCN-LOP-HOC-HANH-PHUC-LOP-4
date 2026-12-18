import { Student } from '../types';

export interface BirthdayInfo {
  dobFormatted: string;
  day: number;
  month: number;
  year: number;
  age: number;
  nextAge: number;
  daysUntil: number;
  isToday: boolean;
  isThisWeek: boolean;
  isThisMonth: boolean;
  zodiac: {
    name: string;
    symbol: string;
    icon: string;
  };
  lunarAnimal: string;
}

export const parseDob = (dobStr?: string): { year: number; month: number; day: number } | null => {
  if (!dobStr) return null;
  
  // Format YYYY-MM-DD or DD/MM/YYYY
  if (dobStr.includes('-')) {
    const parts = dobStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const day = parseInt(parts[2], 10);
      if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
        return { year, month, day };
      }
    }
  } else if (dobStr.includes('/')) {
    const parts = dobStr.split('/');
    if (parts.length === 3) {
      const day = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10);
      const year = parseInt(parts[2], 10);
      if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
        return { year, month, day };
      }
    }
  }
  return null;
};

export const formatDob = (dobStr?: string): string => {
  const parsed = parseDob(dobStr);
  if (!parsed) return 'Chưa cập nhật';
  const dayStr = parsed.day.toString().padStart(2, '0');
  const monthStr = parsed.month.toString().padStart(2, '0');
  return `${dayStr}/${monthStr}/${parsed.year}`;
};

export const formatDayMonth = (dobStr?: string): string => {
  const parsed = parseDob(dobStr);
  if (!parsed) return '';
  const dayStr = parsed.day.toString().padStart(2, '0');
  const monthStr = parsed.month.toString().padStart(2, '0');
  return `${dayStr}/${monthStr}`;
};

export const getZodiacSign = (month: number, day: number) => {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return { name: 'Bạch Dương', symbol: '♈', icon: '🐏' };
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return { name: 'Kim Ngưu', symbol: '♉', icon: '🐂' };
  if ((month === 5 && day >= 21) || (month === 6 && day <= 21)) return { name: 'Song Tử', symbol: '♊', icon: '👯' };
  if ((month === 6 && day >= 22) || (month === 7 && day <= 22)) return { name: 'Cự Giải', symbol: '♋', icon: '🦀' };
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return { name: 'Sư Tử', symbol: '♌', icon: '🦁' };
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return { name: 'Xử Nữ', symbol: '♍', icon: '🧚' };
  if ((month === 9 && day >= 23) || (month === 10 && day <= 23)) return { name: 'Thiên Bình', symbol: '♎', icon: '⚖️' };
  if ((month === 10 && day >= 24) || (month === 11 && day <= 22)) return { name: 'Bọ Cạp', symbol: '♏', icon: '🦂' };
  if ((month === 11 && day >= 23) || (month === 12 && day <= 21)) return { name: 'Nhân Mã', symbol: '♐', icon: '🏹' };
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return { name: 'Ma Kết', symbol: '♑', icon: '🐐' };
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return { name: 'Bảo Bình', symbol: '♒', icon: '🏺' };
  return { name: 'Song Ngư', symbol: '♓', icon: '🐟' };
};

export const getLunarAnimal = (year: number): string => {
  const animals = ['Thân (Khỉ) 🐒', 'Dậu (Gà) 🐓', 'Tuất (Chó) 🐕', 'Hợi (Lợn) 🐖', 'Tý (Chuột) 🐁', 'Sửu (Trâu) 🐂', 'Dần (Hổ) 🐅', 'Mão (Mèo) 🐈', 'Thìn (Rồng) 🐉', 'Tỵ (Rắn) 🐍', 'Ngọ (Ngựa) 🐎', 'Mùi (Dê) 🐐'];
  return animals[year % 12] || 'Măng Non 🌱';
};

export const getBirthdayInfo = (dobStr?: string): BirthdayInfo | null => {
  const parsed = parseDob(dobStr);
  if (!parsed) return null;

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1; // 1-12
  const currentDay = now.getDate();

  // Calculate age
  let age = currentYear - parsed.year;
  if (currentMonth < parsed.month || (currentMonth === parsed.month && currentDay < parsed.day)) {
    age -= 1;
  }
  if (age < 0) age = 0;

  // Next birthday calculation
  let nextBirthdayYear = currentYear;
  if (currentMonth > parsed.month || (currentMonth === parsed.month && currentDay > parsed.day)) {
    nextBirthdayYear = currentYear + 1;
  }

  const nextBirthdayDate = new Date(nextBirthdayYear, parsed.month - 1, parsed.day);
  const todayDate = new Date(currentYear, now.getMonth(), currentDay);

  // Difference in days
  const diffTime = nextBirthdayDate.getTime() - todayDate.getTime();
  const daysUntil = Math.round(diffTime / (1000 * 60 * 60 * 24));

  const isToday = parsed.month === currentMonth && parsed.day === currentDay;
  const isThisWeek = daysUntil >= 0 && daysUntil <= 7;
  const isThisMonth = parsed.month === currentMonth;

  return {
    dobFormatted: formatDob(dobStr),
    day: parsed.day,
    month: parsed.month,
    year: parsed.year,
    age,
    nextAge: age + (isToday ? 0 : 1),
    daysUntil: isToday ? 0 : daysUntil,
    isToday,
    isThisWeek,
    isThisMonth,
    zodiac: getZodiacSign(parsed.month, parsed.day),
    lunarAnimal: getLunarAnimal(parsed.year),
  };
};

/**
 * Filter students having birthday today
 */
export const getTodayBirthdays = (students: Student[]): Student[] => {
  return students.filter((s) => {
    const info = getBirthdayInfo(s.dob);
    return info?.isToday;
  });
};

/**
 * Filter students having birthday this week (0-7 days)
 */
export const getThisWeekBirthdays = (students: Student[]): Student[] => {
  return students.filter((s) => {
    const info = getBirthdayInfo(s.dob);
    return info && info.daysUntil >= 0 && info.daysUntil <= 7;
  }).sort((a, b) => {
    const infoA = getBirthdayInfo(a.dob);
    const infoB = getBirthdayInfo(b.dob);
    return (infoA?.daysUntil ?? 999) - (infoB?.daysUntil ?? 999);
  });
};

/**
 * Filter students having birthday this current month
 */
export const getThisMonthBirthdays = (students: Student[]): Student[] => {
  const currentMonth = new Date().getMonth() + 1;
  return students.filter((s) => {
    const parsed = parseDob(s.dob);
    return parsed && parsed.month === currentMonth;
  }).sort((a, b) => {
    const pA = parseDob(a.dob);
    const pB = parseDob(b.dob);
    return (pA?.day ?? 0) - (pB?.day ?? 0);
  });
};

/**
 * Get all students born in a specific month (1-12)
 */
export const getStudentsByMonth = (students: Student[], month: number): Student[] => {
  return students.filter((s) => {
    const parsed = parseDob(s.dob);
    return parsed && parsed.month === month;
  }).sort((a, b) => {
    const pA = parseDob(a.dob);
    const pB = parseDob(b.dob);
    return (pA?.day ?? 0) - (pB?.day ?? 0);
  });
};

/**
 * Suggested birthday wishes
 */
export const BIRTHDAY_WISHES = [
  "Chúc con thêm một tuổi mới luôn chăm ngoan, học giỏi, vui vẻ và tự tin tỏa sáng!",
  "Chúc mừng sinh nhật con! Chúc con luôn tràn ngập nụ cười và thu hoạch thật nhiều Sao hoa rực rỡ!",
  "Cô chúc con bước sang tuổi mới luôn mạnh khỏe, ngoan ngoãn và luôn là niềm tự hào của ba mẹ và lớp 3/1!",
  "Chúc con sinh nhật thật ấm áp và hạnh phúc bên gia đình, thầy cô và các bạn!",
];
