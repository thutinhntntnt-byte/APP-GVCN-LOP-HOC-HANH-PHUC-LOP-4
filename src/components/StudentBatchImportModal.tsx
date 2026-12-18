import React, { useState, useRef } from 'react';
import { Student, Team, Gender } from '../types';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Download, 
  Trash2, 
  Plus, 
  Sparkles, 
  RefreshCw, 
  Users, 
  Cake, 
  Save, 
  HelpCircle,
  Copy,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { playSound } from '../utils/audio';

interface StudentBatchImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (newStudents: Student[], mode: 'append' | 'replace') => void;
  existingCount: number;
  teams: Team[];
  className?: string;
  teacherName?: string;
}

interface ParsedRow {
  tempId: string;
  name: string;
  gender: Gender;
  dob: string;
  teamId: number;
  role: string;
  dream: string;
  strength: string;
  stars: number;
  secretCode: string;
  avatar: string;
  hasError?: boolean;
  errorMessage?: string;
}

export const StudentBatchImportModal: React.FC<StudentBatchImportModalProps> = ({
  isOpen,
  onClose,
  onImport,
  existingCount,
  teams,
  className = 'Lớp 3/1',
  teacherName = 'Giáo viên',
}) => {
  const [activeInputTab, setActiveInputTab] = useState<'excel' | 'paste'>('excel');
  const [pastedText, setPastedText] = useState('');
  const [parsedList, setParsedList] = useState<ParsedRow[]>([]);
  const [importMode, setImportMode] = useState<'append' | 'replace'>(existingCount > 0 ? 'append' : 'replace');
  const [fileName, setFileName] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const avatarColors = ['ffd5dc', 'c0eb75', 'd0bfff', 'ffc078', 'a9e34b', '99e9f2', 'ffec99', 'b197fc'];

  const generateRandomPIN = () => {
    return Math.floor(10000 + Math.random() * 90000).toString();
  };

  const getSmartGender = (name: string): Gender => {
    const lower = name.toLowerCase();
    const femaleKeywords = ['thị', 'ngọc', 'nhi', 'linh', 'vy', 'mai', 'trang', 'hương', 'lan', 'chi', 'thảo', 'hà', 'phương', 'uyên', 'châu', 'mẫn', 'tâm', 'quỳnh', 'hân', 'my', 'ân'];
    const maleKeywords = ['văn', 'đức', 'minh', 'huy', 'hoàng', 'bảo', 'duy', 'khang', 'khôi', 'long', 'nam', 'phúc', 'tùng', 'kiên', 'quân', 'hưng', 'bách', 'khoa', 'dũng', 'nguyên', 'hải'];

    for (const kw of femaleKeywords) {
      if (lower.includes(` ${kw} `) || lower.endsWith(` ${kw}`) || lower.startsWith(`${kw} `)) {
        return 'female';
      }
    }
    for (const kw of maleKeywords) {
      if (lower.includes(` ${kw} `) || lower.endsWith(` ${kw}`) || lower.startsWith(`${kw} `)) {
        return 'male';
      }
    }
    return Math.random() > 0.5 ? 'male' : 'female';
  };

  const parseDateString = (raw: any): string => {
    if (!raw) return '2015-08-14';

    // Check if it's an Excel numeric date serial
    if (typeof raw === 'number') {
      try {
        const dateObj = XLSX.SSF.parse_date_code(raw);
        if (dateObj) {
          const y = dateObj.y || 2015;
          const m = String(dateObj.m || 1).padStart(2, '0');
          const d = String(dateObj.d || 1).padStart(2, '0');
          return `${y}-${m}-${d}`;
        }
      } catch (e) {
        console.error('Date parse error', e);
      }
    }

    const str = String(raw).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) {
      return str;
    }

    // Pattern dd/mm/yyyy or dd-mm-yyyy or dd.mm.yyyy
    const dmyMatch = str.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})$/);
    if (dmyMatch) {
      let day = dmyMatch[1].padStart(2, '0');
      let month = dmyMatch[2].padStart(2, '0');
      let year = dmyMatch[3];
      if (year.length === 2) {
        year = Number(year) > 40 ? `19${year}` : `20${year}`;
      }
      return `${year}-${month}-${day}`;
    }

    return '2015-08-14';
  };

  const createParsedRow = (
    name: string,
    genderVal?: string,
    dobVal?: any,
    teamVal?: any,
    roleVal?: string,
    dreamVal?: string,
    strengthVal?: string,
    starsVal?: any,
    codeVal?: string,
    index = 0
  ): ParsedRow => {
    const cleanName = name.trim();
    let gender: Gender = 'female';
    if (genderVal) {
      const gStr = String(genderVal).toLowerCase().trim();
      if (gStr === 'nam' || gStr === 'boy' || gStr === 'm' || gStr === 'trai' || gStr === '1') {
        gender = 'male';
      } else if (gStr === 'nữ' || gStr === 'nu' || gStr === 'girl' || gStr === 'f' || gStr === 'gái' || gStr === '0') {
        gender = 'female';
      } else {
        gender = getSmartGender(cleanName);
      }
    } else {
      gender = getSmartGender(cleanName);
    }

    let teamId = ((index % 4) + 1);
    if (teamVal) {
      const tNum = parseInt(String(teamVal).replace(/\D/g, ''), 10);
      if (tNum >= 1 && tNum <= 4) {
        teamId = tNum;
      }
    }

    const dob = parseDateString(dobVal);
    const role = roleVal?.trim() || `Thành viên ${className || 'Lớp Học Hạnh Phúc'}`;
    const dream = dreamVal?.trim() || 'Con ngoan trò giỏi, tương lai tươi sáng';
    const strength = strengthVal?.trim() || 'Chăm chỉ, tích cực, vui vẻ';
    const stars = Number(starsVal) > 0 ? Number(starsVal) : 100;
    const secretCode = (codeVal && String(codeVal).length === 5) ? String(codeVal) : generateRandomPIN();
    
    // Seed for avatar
    const seed = cleanName.replace(/\s+/g, '') || `Be${index + 1}`;
    const avatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${seed}&backgroundColor=${avatarColors[teamId % avatarColors.length]}`;

    return {
      tempId: `temp-${Date.now()}-${index}-${Math.random().toString(36).substr(2, 5)}`,
      name: cleanName,
      gender,
      dob,
      teamId,
      role,
      dream,
      strength,
      stars,
      secretCode,
      avatar,
      hasError: !cleanName,
      errorMessage: !cleanName ? 'Tên học sinh không được để trống' : undefined,
    };
  };

  // Handle Excel File Drop / Input
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    processFile(files[0]);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const processFile = (file: File) => {
    setIsProcessing(true);
    setErrorMessage(null);
    setFileName(file.name);

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, { type: 'binary' });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];

        // Read data as array of arrays
        const rawData: any[][] = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });

        if (!rawData || rawData.length === 0) {
          throw new Error('Tệp tải lên không có dữ liệu.');
        }

        // Find header row or identify columns
        let headerRowIndex = -1;
        let colIndexMap: { [key: string]: number } = {
          name: -1,
          firstName: -1,
          lastName: -1,
          gender: -1,
          dob: -1,
          team: -1,
          role: -1,
          dream: -1,
          strength: -1,
          stars: -1,
          secretCode: -1,
        };

        // Scan first 10 rows to detect header
        for (let r = 0; r < Math.min(10, rawData.length); r++) {
          const row = rawData[r].map((cell) => String(cell || '').trim().toLowerCase());
          for (let c = 0; c < row.length; c++) {
            const cell = row[c];
            if (cell.includes('họ và tên') || cell.includes('họ tên') || cell.includes('tên học sinh') || cell.includes('full name') || cell === 'họ và tên học sinh') {
              colIndexMap.name = c;
              headerRowIndex = r;
            } else if (cell === 'họ và tên lót' || cell === 'họ và chữ lót' || cell === 'họ đệm' || cell === 'họ lót' || cell === 'họ') {
              colIndexMap.lastName = c;
              headerRowIndex = r;
            } else if (cell === 'tên' || cell === 'tên riêng' || cell === 'tên gọi') {
              colIndexMap.firstName = c;
              headerRowIndex = r;
            } else if (cell.includes('giới tính') || cell.includes('phái') || cell === 'gender' || cell === 'nam/nữ') {
              colIndexMap.gender = c;
            } else if (cell.includes('ngày sinh') || cell.includes('sinh ngày') || cell.includes('dob') || cell.includes('năm sinh') || cell === 'ngày tháng năm sinh') {
              colIndexMap.dob = c;
            } else if (cell.includes('tổ') || cell.includes('nhóm') || cell.includes('đội') || cell.includes('team')) {
              colIndexMap.team = c;
            } else if (cell.includes('chức vụ') || cell.includes('nhiệm vụ') || cell.includes('vai trò') || cell.includes('role')) {
              colIndexMap.role = c;
            } else if (cell.includes('ước mơ') || cell.includes('mục tiêu') || cell.includes('dream')) {
              colIndexMap.dream = c;
            } else if (cell.includes('sở trường') || cell.includes('năng khiếu') || cell.includes('strength')) {
              colIndexMap.strength = c;
            } else if (cell.includes('điểm sao') || cell.includes('sao') || cell.includes('stars') || cell.includes('điểm')) {
              colIndexMap.stars = c;
            } else if (cell.includes('mã bí mật') || cell.includes('mã pin') || cell.includes('mã tra cứu') || cell.includes('pin')) {
              colIndexMap.secretCode = c;
            }
          }
          if (headerRowIndex !== -1 && (colIndexMap.name !== -1 || (colIndexMap.lastName !== -1 && colIndexMap.firstName !== -1))) {
            break;
          }
        }

        const newParsed: ParsedRow[] = [];
        const startRow = headerRowIndex !== -1 ? headerRowIndex + 1 : 0;

        for (let r = startRow; r < rawData.length; r++) {
          const row = rawData[r];
          if (!row || row.length === 0) continue;

          let fullName = '';
          if (colIndexMap.name !== -1 && row[colIndexMap.name]) {
            fullName = String(row[colIndexMap.name]).trim();
          } else if (colIndexMap.lastName !== -1 && colIndexMap.firstName !== -1) {
            const last = String(row[colIndexMap.lastName] || '').trim();
            const first = String(row[colIndexMap.firstName] || '').trim();
            fullName = `${last} ${first}`.trim();
          } else {
            // Fallback: pick first string that looks like a name
            for (let c = 0; c < row.length; c++) {
              const val = String(row[c] || '').trim();
              if (val && isNaN(Number(val)) && val.length > 2 && !val.includes('/') && !val.includes('-')) {
                fullName = val;
                break;
              }
            }
          }

          // Skip empty or header repeated rows
          if (!fullName || fullName.toLowerCase().includes('họ và tên') || fullName.toLowerCase() === 'stt') {
            continue;
          }

          const genderVal = colIndexMap.gender !== -1 ? row[colIndexMap.gender] : undefined;
          const dobVal = colIndexMap.dob !== -1 ? row[colIndexMap.dob] : undefined;
          const teamVal = colIndexMap.team !== -1 ? row[colIndexMap.team] : undefined;
          const roleVal = colIndexMap.role !== -1 ? row[colIndexMap.role] : undefined;
          const dreamVal = colIndexMap.dream !== -1 ? row[colIndexMap.dream] : undefined;
          const strengthVal = colIndexMap.strength !== -1 ? row[colIndexMap.strength] : undefined;
          const starsVal = colIndexMap.stars !== -1 ? row[colIndexMap.stars] : undefined;
          const codeVal = colIndexMap.secretCode !== -1 ? row[colIndexMap.secretCode] : undefined;

          newParsed.push(
            createParsedRow(
              fullName,
              genderVal,
              dobVal,
              teamVal,
              roleVal,
              dreamVal,
              strengthVal,
              starsVal,
              codeVal,
              newParsed.length
            )
          );
        }

        if (newParsed.length === 0) {
          throw new Error('Không đọc được danh sách học sinh từ file. Thầy/Cô vui lòng kiểm tra cột "Họ và tên" trong file.');
        }

        setParsedList(newParsed);
        playSound('victory');
      } catch (err: any) {
        console.error('File parsing error', err);
        setErrorMessage(err.message || 'Có lỗi xảy ra khi đọc tệp Excel/CSV.');
        playSound('weed');
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsBinaryString(file);
  };

  // Parse direct pasted text
  const handleParsePastedText = () => {
    if (!pastedText.trim()) return;

    setIsProcessing(true);
    setErrorMessage(null);

    try {
      const lines = pastedText
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);

      if (lines.length === 0) {
        throw new Error('Chưa có nội dung danh sách được dán.');
      }

      const newParsed: ParsedRow[] = [];

      lines.forEach((line, idx) => {
        // Skip header lines
        if (line.toLowerCase().includes('họ và tên') || line.toLowerCase().includes('tên học sinh')) {
          return;
        }

        // Check if line is separated by Tab (copied from Excel) or Comma or Semicolon
        let parts: string[] = [];
        if (line.includes('\t')) {
          parts = line.split('\t').map((p) => p.trim());
        } else if (line.includes(';') && line.split(';').length >= 2) {
          parts = line.split(';').map((p) => p.trim());
        } else if (line.includes(',') && line.split(',').length >= 2) {
          parts = line.split(',').map((p) => p.trim());
        } else {
          // Just a single name per line (possibly with number prefix like "1. Nguyễn Văn A")
          const cleanSingle = line.replace(/^\d+[\.\-\)\s]+/, '').trim();
          if (cleanSingle) {
            parts = [cleanSingle];
          }
        }

        if (parts.length === 0) return;

        // Strip leading STT number if present in first cell
        let nameIndex = 0;
        if (/^\d+$/.test(parts[0]) && parts.length > 1) {
          nameIndex = 1;
        }

        const name = parts[nameIndex] || parts[0];
        if (!name || name.length < 2) return;

        const genderVal = parts[nameIndex + 1] || undefined;
        const dobVal = parts[nameIndex + 2] || undefined;
        const teamVal = parts[nameIndex + 3] || undefined;
        const roleVal = parts[nameIndex + 4] || undefined;

        newParsed.push(
          createParsedRow(
            name,
            genderVal,
            dobVal,
            teamVal,
            roleVal,
            undefined,
            undefined,
            undefined,
            undefined,
            newParsed.length
          )
        );
      });

      if (newParsed.length === 0) {
        throw new Error('Không nhận diện được tên học sinh từ văn bản dán vào.');
      }

      setParsedList(newParsed);
      playSound('victory');
    } catch (err: any) {
      setErrorMessage(err.message || 'Lỗi khi xử lý văn bản dán.');
      playSound('weed');
    } finally {
      setIsProcessing(false);
    }
  };

  // Quick Sample generator
  const handleLoadSampleList = () => {
    const samples = [
      { name: 'Nguyễn Bảo An', gender: 'male', dob: '2015-09-12', role: 'Lớp trưởng gương mẫu', teamId: 1 },
      { name: 'Trần Minh Khang', gender: 'male', dob: '2015-11-05', role: 'Tổ trưởng Tổ 1', teamId: 1 },
      { name: 'Lê Yến Nhi', gender: 'female', dob: '2015-08-14', role: 'Cây cọ nhí tài năng', teamId: 2 },
      { name: 'Phạm Đăng Khôi', gender: 'male', dob: '2015-10-20', role: 'Chi đội phó năng động', teamId: 2 },
      { name: 'Đặng Tuệ Mẫn', gender: 'female', dob: '2015-03-28', role: 'Thủ lĩnh Sao Xanh', teamId: 3 },
      { name: 'Vũ Quốc Huy', gender: 'male', dob: '2015-12-01', role: 'Tổ trưởng Tổ 3', teamId: 3 },
      { name: 'Bùi Thảo Linh', gender: 'female', dob: '2015-07-15', role: 'Quản ca măng non', teamId: 4 },
      { name: 'Hoàng Gia Hưng', gender: 'male', dob: '2015-05-19', role: 'Hiệp sĩ việc tốt', teamId: 4 },
      { name: 'Ngô Ngọc Ánh', gender: 'female', dob: '2015-06-22', role: 'Thành viên chăm ngoan', teamId: 1 },
      { name: 'Dương Thiên Ân', gender: 'male', dob: '2015-04-10', role: 'Thành viên chăm ngoan', teamId: 2 },
      { name: 'Trương Khánh Vy', gender: 'female', dob: '2015-01-18', role: 'Thành viên chăm ngoan', teamId: 3 },
      { name: 'Đỗ Phúc Lâm', gender: 'male', dob: '2015-09-30', role: 'Thành viên chăm ngoan', teamId: 4 },
    ];

    const generated = samples.map((s, idx) =>
      createParsedRow(
        s.name,
        s.gender,
        s.dob,
        s.teamId,
        s.role,
        'Trở thành người có ích cho xã hội',
        'Chăm chỉ, tích cực',
        100,
        undefined,
        idx
      )
    );

    setParsedList(generated);
    playSound('pop');
  };

  // Download Sample Excel Template
  const handleDownloadTemplate = () => {
    playSound('pop');
    const headers = [
      ['STT', 'Họ và tên', 'Giới tính', 'Ngày sinh (dd/mm/yyyy)', 'Tổ (1-4)', 'Nhiệm vụ', 'Ước mơ', 'Sở trường', 'Điểm sao khởi tạo', 'Mã PIN tra cứu'],
      [1, 'Nguyễn Bảo An', 'Nam', '12/09/2015', 1, 'Lớp trưởng gương mẫu', 'Kỹ sư công nghệ', 'Toán nhanh, MC nhí', 100, '58392'],
      [2, 'Lê Yến Nhi', 'Nữ', '14/08/2015', 2, 'Cây cọ nhí tài năng', 'Họa sĩ truyện tranh', 'Vẽ đẹp, kéo đàn hay', 100, '82910'],
      [3, 'Đặng Tuệ Mẫn', 'Nữ', '28/03/2015', 3, 'Thủ lĩnh Sao Xanh', 'Bác sĩ nhi khoa', 'Chăm ngoan, biết lắng nghe', 100, '19472'],
      [4, 'Hoàng Gia Hưng', 'Nam', '19/05/2015', 4, 'Hiệp sĩ việc tốt', 'Phi công vũ trụ', 'Thể thao, võ thuật', 100, '40285'],
    ];

    const ws = XLSX.utils.aoa_to_sheet(headers);
    // Set column widths
    ws['!cols'] = [
      { wch: 6 },
      { wch: 22 },
      { wch: 12 },
      { wch: 24 },
      { wch: 10 },
      { wch: 25 },
      { wch: 25 },
      { wch: 25 },
      { wch: 18 },
      { wch: 18 },
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'DanhSachHocSinh');
    XLSX.writeFile(wb, `Mau_Danh_Sach_Mang_Non_${className.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`);
  };

  // Row update handlers
  const handleUpdateRow = (tempId: string, field: keyof ParsedRow, value: any) => {
    setParsedList((prev) =>
      prev.map((row) => {
        if (row.tempId === tempId) {
          const updated = { ...row, [field]: value };
          if (field === 'name') {
            updated.hasError = !String(value).trim();
            updated.errorMessage = !String(value).trim() ? 'Tên học sinh không được để trống' : undefined;
          }
          return updated;
        }
        return row;
      })
    );
  };

  const handleDeleteRow = (tempId: string) => {
    playSound('pop');
    setParsedList((prev) => prev.filter((r) => r.tempId !== tempId));
  };

  const handleAddNewEmptyRow = () => {
    playSound('pop');
    const newRow = createParsedRow(
      `Học sinh mới ${parsedList.length + 1}`,
      'female',
      '2015-08-14',
      (parsedList.length % 4) + 1,
      `Thành viên ${className}`,
      'Con ngoan trò giỏi',
      'Chăm chỉ',
      100,
      undefined,
      parsedList.length
    );
    setParsedList((prev) => [...prev, newRow]);
  };

  // Final confirmation & save
  const handleConfirmImport = () => {
    const validRows = parsedList.filter((r) => r.name.trim().length > 0);
    if (validRows.length === 0) {
      setErrorMessage('Không có học sinh nào hợp lệ để nhập vào hệ thống.');
      playSound('weed');
      return;
    }

    const finalStudents: Student[] = validRows.map((r, idx) => ({
      id: `student-${Date.now()}-${idx}-${Math.random().toString(36).substr(2, 6)}`,
      name: r.name.trim(),
      gender: r.gender,
      avatar: r.avatar,
      teamId: r.teamId,
      role: r.role,
      dream: r.dream,
      strength: r.strength,
      stars: r.stars,
      secretCode: r.secretCode,
      dob: r.dob,
      notes: [
        {
          id: `n-init-${Date.now()}-${idx}`,
          date: new Date().toISOString().split('T')[0],
          content: `Chào mừng con gia nhập Lớp Học Hạnh Phúc ${className}!`,
          type: 'praise',
          teacherName: teacherName,
        },
      ],
      logs: [
        {
          id: `l-init-${Date.now()}-${idx}`,
          studentId: `student-${Date.now()}-${idx}`,
          studentName: r.name.trim(),
          points: r.stars,
          reason: 'Khởi tạo mầm xanh măng non từ danh sách lớp',
          category: 'positive',
          icon: '🌱',
          timestamp: new Date().toLocaleDateString('vi-VN') + ' 08:00',
        },
      ],
      rewards: [],
      attendanceHistory: {
        [new Date().toISOString().split('T')[0]]: 'present',
      },
    }));

    playSound('victory');
    onImport(finalStudents, importMode);
    onClose();
  };

  const maleCount = parsedList.filter((r) => r.gender === 'male').length;
  const femaleCount = parsedList.filter((r) => r.gender === 'female').length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div 
        className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden my-4 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#4EBA96] via-teal-600 to-[#10B981] p-5 text-white flex items-center justify-between shrink-0 shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shadow-inner">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-black tracking-tight">
                  Tải Lên Danh Sách Măng Non
                </h2>
                <span className="text-[10px] bg-amber-300 text-amber-950 font-black px-2 py-0.5 rounded-full shadow-xs">
                  Excel / CSV / Dán
                </span>
              </div>
              <p className="text-xs text-white/90 font-medium mt-0.5">
                Nhập nhanh danh sách cả lớp (30–50 học sinh) trong vài giây mà không cần thêm từng bạn
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-white/15 hover:bg-white/25 text-white text-xs font-bold rounded-xl border border-white/20 transition-all cursor-pointer shadow-xs"
              title="Tải mẫu Excel chuẩn đẹp"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Tải File Mẫu (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('pop');
                onClose();
              }}
              className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Main Body */}
        <div className="p-5 overflow-y-auto space-y-5 flex-1 bg-slate-50/50">
          {/* Top Options Bar: Input method selection + Quick sample */}
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  setActiveInputTab('excel');
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  activeInputTab === 'excel'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Upload className="w-3.5 h-3.5" />
                <span>1. Chọn File Excel / CSV</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('pop');
                  setActiveInputTab('paste');
                }}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                  activeInputTab === 'paste'
                    ? 'bg-white text-emerald-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Copy className="w-3.5 h-3.5" />
                <span>2. Dán Danh Sách (Copy-Paste)</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLoadSampleList}
                className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-extrabold rounded-xl border border-amber-200 transition-all cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Nạp thử 12 học sinh mẫu</span>
              </button>
            </div>
          </div>

          {/* Input Method Content */}
          {activeInputTab === 'excel' ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="bg-white border-2 border-dashed border-emerald-300 hover:border-emerald-500 rounded-3xl p-6 text-center cursor-pointer transition-all hover:bg-emerald-50/30 group relative shadow-xs"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv, .tsv, .txt"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                <FileSpreadsheet className="w-8 h-8" />
              </div>

              <h3 className="text-base font-black text-slate-800">
                Kéo thả file Excel (.xlsx, .xls, .csv) vào đây hoặc bấm để chọn tệp
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-lg mx-auto">
                Hệ thống tự động nhận diện thông minh các cột: <strong>STT, Họ và tên, Ngày sinh, Giới tính, Tổ, Chức vụ, Ước mơ, Sở trường</strong>
              </p>

              {fileName && (
                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Đã chọn: {fileName}</span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-3xl p-4 border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>Dán danh sách học sinh từ Excel, Word, Google Sheets hoặc Zalo:</span>
                </label>
                <span className="text-[11px] text-slate-400 font-semibold">
                  Mỗi học sinh một dòng
                </span>
              </div>

              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                rows={5}
                placeholder={`Dán văn bản hoặc các cột Excel vào đây. Ví dụ:\n1. Nguyễn Bảo An\tNam\t12/09/2015\tTổ 1\tLớp trưởng\n2. Lê Yến Nhi\tNữ\t14/08/2015\tTổ 2\tCây cọ nhí\n3. Đặng Tuệ Mẫn\tNữ\t28/03/2015\tTổ 3\tThủ lĩnh`}
                className="w-full p-3.5 rounded-2xl border border-slate-200 focus:border-emerald-500 focus:ring-3 focus:ring-emerald-100 font-mono text-xs text-slate-800 outline-none transition-all"
              />

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleParsePastedText}
                  disabled={!pastedText.trim() || isProcessing}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Nhận Diện & Chuyển Đổi Danh Sách</span>
                </button>
              </div>
            </div>
          )}

          {/* Error message alert */}
          {errorMessage && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl flex items-center gap-3 text-xs text-rose-800 animate-shake">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Parsed List Preview Section */}
          {parsedList.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-3 p-4">
              {/* Header stats & actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-sm">
                    {parsedList.length}
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-800 flex items-center gap-2">
                      <span>Xem Trước & Chỉnh Sửa Danh Sách</span>
                      <span className="text-[11px] font-bold text-slate-500">
                        ({maleCount} Nam, {femaleCount} Nữ)
                      </span>
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Thầy/Cô có thể chỉnh sửa trực tiếp thông tin từng bạn trước khi lưu
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddNewEmptyRow}
                    className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Thêm 1 hàng</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      playSound('pop');
                      setParsedList([]);
                      setFileName('');
                      setPastedText('');
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Xóa toàn bộ</span>
                  </button>
                </div>
              </div>

              {/* Table preview */}
              <div className="overflow-x-auto max-h-72 border border-slate-100 rounded-2xl">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-slate-50 text-slate-600 font-black sticky top-0 z-10 border-b border-slate-200">
                    <tr>
                      <th className="p-2.5 w-10 text-center">STT</th>
                      <th className="p-2.5 w-12 text-center">Ảnh</th>
                      <th className="p-2.5 min-w-[160px]">Họ và Tên (*)</th>
                      <th className="p-2.5 w-24">Giới tính</th>
                      <th className="p-2.5 w-32">Ngày sinh</th>
                      <th className="p-2.5 w-28">Tổ</th>
                      <th className="p-2.5 min-w-[140px]">Nhiệm vụ</th>
                      <th className="p-2.5 w-20 text-center">Mã PIN</th>
                      <th className="p-2.5 w-12 text-center">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedList.map((row, idx) => (
                      <tr 
                        key={row.tempId} 
                        className={`hover:bg-slate-50/80 transition-colors ${
                          row.hasError ? 'bg-rose-50/60' : ''
                        }`}
                      >
                        <td className="p-2 text-center font-bold text-slate-400">
                          {idx + 1}
                        </td>
                        <td className="p-2 text-center">
                          <img 
                            src={row.avatar} 
                            alt={row.name} 
                            className="w-8 h-8 rounded-full border border-slate-200 bg-white mx-auto object-cover"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) => handleUpdateRow(row.tempId, 'name', e.target.value)}
                            placeholder="Nhập họ và tên..."
                            className={`w-full px-2.5 py-1.5 rounded-lg border text-xs font-extrabold outline-none ${
                              row.hasError
                                ? 'border-rose-400 bg-white text-rose-900'
                                : 'border-slate-200 focus:border-emerald-500 bg-white text-slate-800'
                            }`}
                          />
                        </td>
                        <td className="p-2">
                          <select
                            value={row.gender}
                            onChange={(e) => handleUpdateRow(row.tempId, 'gender', e.target.value as Gender)}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 focus:border-emerald-500 bg-white text-xs font-bold text-slate-700 outline-none"
                          >
                            <option value="male">👦 Nam</option>
                            <option value="female">👧 Nữ</option>
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="date"
                            value={row.dob}
                            onChange={(e) => handleUpdateRow(row.tempId, 'dob', e.target.value)}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 focus:border-emerald-500 bg-white text-xs font-bold text-slate-700 outline-none"
                          />
                        </td>
                        <td className="p-2">
                          <select
                            value={row.teamId}
                            onChange={(e) => handleUpdateRow(row.tempId, 'teamId', Number(e.target.value))}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 focus:border-emerald-500 bg-white text-xs font-bold text-slate-700 outline-none"
                          >
                            {teams.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.mascot} {t.name}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={row.role}
                            onChange={(e) => handleUpdateRow(row.tempId, 'role', e.target.value)}
                            placeholder="Nhiệm vụ..."
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 focus:border-emerald-500 bg-white text-xs text-slate-700 outline-none"
                          />
                        </td>
                        <td className="p-2 text-center font-mono font-bold text-slate-600 text-[11px]">
                          {row.secretCode}
                        </td>
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(row.tempId)}
                            className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center mx-auto transition-colors cursor-pointer"
                            title="Xóa hàng này"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mode choice: Append or Replace */}
              <div className="bg-emerald-50/60 p-4 rounded-2xl border border-emerald-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                    <span>Chế độ nhập vào hệ thống:</span>
                  </div>
                  <div className="text-[11px] text-emerald-800/90 mt-0.5">
                    Lớp hiện đang có <strong>{existingCount}</strong> học sinh trong danh sách.
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    importMode === 'append'
                      ? 'bg-white border-emerald-500 text-emerald-900 shadow-xs'
                      : 'bg-emerald-100/50 border-transparent text-emerald-800'
                  }`}>
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'append'}
                      onChange={() => setImportMode('append')}
                      className="accent-emerald-600"
                    />
                    <span>Thêm nối tiếp (+{parsedList.length} bạn)</span>
                  </label>

                  <label className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    importMode === 'replace'
                      ? 'bg-white border-rose-500 text-rose-900 shadow-xs'
                      : 'bg-emerald-100/50 border-transparent text-emerald-800'
                  }`}>
                    <input
                      type="radio"
                      name="importMode"
                      checked={importMode === 'replace'}
                      onChange={() => setImportMode('replace')}
                      className="accent-rose-600"
                    />
                    <span>Thay thế toàn bộ lớp ({parsedList.length} bạn mới)</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-white border-t border-slate-100 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <HelpCircle className="w-4 h-4 text-slate-400" />
            <span>Mỗi học sinh sẽ tự động được tạo mã PIN 5 số cho phụ huynh tra cứu.</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-2xl text-slate-600 hover:bg-slate-100 text-xs font-bold transition-all cursor-pointer"
            >
              Đóng
            </button>

            <button
              type="button"
              disabled={parsedList.length === 0}
              onClick={handleConfirmImport}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-[#4EBA96] to-emerald-600 hover:from-[#3ea080] hover:to-emerald-700 text-white text-xs font-black rounded-2xl shadow-md shadow-emerald-200 transition-all cursor-pointer transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              <span>Xác Nhận Nhập {parsedList.length} Học Sinh</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
