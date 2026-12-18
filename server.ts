import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config({ path: '.env.local' });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface StatItem {
  reason: string;
  count: number;
}

interface TeamPointStat {
  teamName: string;
  weeklyPoints: number;
  totalStars: number;
  memberCount: number;
}

interface AnonymizedClassStats {
  periodLabel: string;
  studentCount: number;
  totalGoodDeeds: number;
  topGoodDeeds: StatItem[];
  totalReminders: number;
  topReminders: StatItem[];
  attendanceRate: number;
  attendanceSummary: string;
  teamPoints: TeamPointStat[];
}

interface GenerateScriptPayload {
  week: number;
  topic: string;
  durationMinutes: number;
  activities: string[];
  className?: string;
  stats: AnonymizedClassStats;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = (process.env.GEMINI_API_KEY || process.env.API_KEY || '').trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function parseJsonResponse(rawText: string): unknown {
  const cleaned = rawText
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  return JSON.parse(cleaned);
}

const SCRIPT_RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Tiêu đề ngắn gọn, truyền cảm hứng cho tiết sinh hoạt lớp.',
    },
    objectives: {
      type: 'string',
      description:
        'Mục tiêu trọng tâm của tiết sinh hoạt theo chương trình Hoạt động trải nghiệm 4 và tinh thần Lớp học hạnh phúc (2-3 ý ngắn).',
    },
    praiseAndReminder: {
      type: 'string',
      description:
        'Lời tuyên dương điểm sáng và lời nhắc nhở nhẹ nhàng, tích cực dựa trên số liệu tổng hợp cả lớp (không nêu tên cá nhân).',
    },
    rows: {
      type: 'array',
      description:
        'Bảng kịch bản chi tiết từng chặng sao cho tổng thời gian khớp chính xác với thời lượng yêu cầu.',
      items: {
        type: 'object',
        properties: {
          time: {
            type: 'string',
            description: 'Khung thời gian và số phút (ví dụ: 0 - 5 phút (5 phút)).',
          },
          activity: {
            type: 'string',
            description: 'Tên hoạt động sinh hoạt lớp.',
          },
          organization: {
            type: 'string',
            description: 'Cách tổ chức cụ thể, sinh động, phù hợp học sinh lớp 4.',
          },
          teacherScript: {
            type: 'string',
            description:
              'Lời dẫn mẫu ấm áp, truyền cảm hứng, gần gũi của giáo viên chủ nhiệm.',
          },
          guidingQuestions: {
            type: 'string',
            description: 'Các câu hỏi gợi mở giúp học sinh tự chia sẻ, suy ngẫm và kết nối.',
          },
        },
        required: ['time', 'activity', 'organization', 'teacherScript', 'guidingQuestions'],
      },
    },
    preparationNotes: {
      type: 'string',
      description: 'Gợi ý ngắn gọn các học liệu, đạo cụ hoặc lưu ý chuẩn bị trước tiết sinh hoạt.',
    },
  },
  required: ['title', 'objectives', 'praiseAndReminder', 'rows', 'preparationNotes'],
};

function sanitizeString(value: unknown, maxLen = 200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStats(raw: unknown): AnonymizedClassStats {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const parseList = (arr: unknown, limit: number): StatItem[] => {
    if (!Array.isArray(arr)) return [];
    return arr
      .slice(0, limit)
      .map((item) => {
        const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
        return {
          reason: sanitizeString(obj.reason, 120),
          count: Math.max(0, Math.min(9999, Number(obj.count) || 0)),
        };
      })
      .filter((x) => x.reason.length > 0);
  };

  const parseTeams = (arr: unknown): TeamPointStat[] => {
    if (!Array.isArray(arr)) return [];
    return arr.slice(0, 12).map((item, idx) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      return {
        teamName: sanitizeString(obj.teamName, 40) || `Tổ ${idx + 1}`,
        weeklyPoints: Math.max(-9999, Math.min(99999, Number(obj.weeklyPoints) || 0)),
        totalStars: Math.max(0, Math.min(99999, Number(obj.totalStars) || 0)),
        memberCount: Math.max(0, Math.min(100, Number(obj.memberCount) || 0)),
      };
    });
  };

  return {
    periodLabel: sanitizeString(s.periodLabel, 60) || '7 ngày gần nhất',
    studentCount: Math.max(0, Math.min(200, Number(s.studentCount) || 0)),
    totalGoodDeeds: Math.max(0, Math.min(99999, Number(s.totalGoodDeeds) || 0)),
    topGoodDeeds: parseList(s.topGoodDeeds, 3),
    totalReminders: Math.max(0, Math.min(99999, Number(s.totalReminders) || 0)),
    topReminders: parseList(s.topReminders, 2),
    attendanceRate: Math.max(0, Math.min(100, Number(s.attendanceRate) || 0)),
    attendanceSummary: sanitizeString(s.attendanceSummary, 160),
    teamPoints: parseTeams(s.teamPoints),
  };
}

function buildPrompt(payload: GenerateScriptPayload): string {
  const { week, topic, durationMinutes, activities, className, stats } = payload;

  const topGoodText =
    stats.topGoodDeeds.length > 0
      ? stats.topGoodDeeds.map((d, i) => `${i + 1}. ${d.reason} (${d.count} lượt)`).join('; ')
      : 'Chưa ghi nhận nhiều lượt cụ thể trong 7 ngày qua (khích lệ tinh thần chung)';

  const topRemText =
    stats.topReminders.length > 0
      ? stats.topReminders.map((d, i) => `${i + 1}. ${d.reason} (${d.count} lượt)`).join('; ')
      : 'Không có lỗi nhắc nhở nổi bật (khen ngợi ý thức nề nếp tốt)';

  const teamText =
    stats.teamPoints.length > 0
      ? stats.teamPoints
          .map(
            (t) =>
              `- ${t.teamName} (${t.memberCount} bạn): +${t.weeklyPoints} sao tuần này (tổng tích lũy ${t.totalStars} sao)`
          )
          .join('\n')
      : '- Chưa có dữ liệu điểm tổ cụ thể';

  return `Hãy soạn Kịch Bản Sinh Hoạt Lớp chi tiết, thực tế, giàu cảm xúc cho học sinh lớp 4 theo chương trình Hoạt động trải nghiệm 4 (GDPT 2018), hướng tới mục tiêu "Lớp học hạnh phúc" (An toàn – Yêu thương – Tôn trọng).

THÔNG TIN TIẾT SINH HOẠT:
- Lớp: ${className || 'Lớp 4'} (sĩ số khoảng ${stats.studentCount || 35} học sinh)
- Tuần học: Tuần ${week}
- Chủ đề sinh hoạt: ${topic}
- Tổng thời lượng: ${durationMinutes} phút (bắt buộc phân bổ tổng thời gian các dòng trong bảng bằng đúng ${durationMinutes} phút)
- Các hoạt động giáo viên muốn có trong kịch bản: ${activities.join(', ')}

SỐ LIỆU TỔNG HỢP CỦA CẢ LỚP (${stats.periodLabel}, ĐÃ ẨN DANH):
- Tổng số việc tốt: ${stats.totalGoodDeeds} lượt
- 3 việc tốt phổ biến nhất: ${topGoodText}
- Tổng lượt nhắc nhở: ${stats.totalReminders} lượt
- 2 lý do nhắc nhở phổ biến nhất: ${topRemText}
- Tỉ lệ chuyên cần: ${stats.attendanceRate}%${stats.attendanceSummary ? ` (${stats.attendanceSummary})` : ''}
- Điểm thi đua các tổ:
${teamText}

YÊU CẦU NỘI DUNG:
1. Trình bày kịch bản thành bảng gồm đầy đủ 5 cột: Thời gian – Hoạt động – Cách tổ chức – Lời dẫn của giáo viên – Câu hỏi gợi mở.
2. Đưa đầy đủ các hoạt động mà giáo viên đã tích chọn vào bảng một cách mạch lạc, nối tiếp tự nhiên.
3. Trong phần Sơ kết tuần (và mục praiseAndReminder), lồng ghép khéo léo số liệu tổng hợp ở trên để:
   - Tuyên dương cụ thể những điểm sáng, việc tốt phổ biến, chuyên cần và tinh thần thi đua của các tổ.
   - Nhắc nhở thật nhẹ nhàng, khích lệ, không phán xét, không nêu tên cá nhân, giúp học sinh tự nhận ra và đề ra cách khắc phục tích cực.
4. Lời dẫn của giáo viên ấm áp, xưng "thầy/cô – các con", gần gũi tâm lý học sinh tiểu học lớp 4.
5. Nếu có hoạt động "Video nhân vật AI", gợi ý rõ kịch bản ngắn hoặc lời thoại nhân vật AI gần gũi để giáo viên chiếu/đọc cho lớp.
6. Trả về đúng cấu trúc JSON theo schema đã định nghĩa, bằng tiếng Việt chuẩn mực.`;
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/class-meeting-script', async (req, res) => {
    try {
      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error:
            'Ứng dụng chưa được gắn khóa GEMINI_API_KEY. Thầy/Cô vui lòng vào mục Settings > Secrets trên AI Studio để thêm hoặc chọn khóa GEMINI_API_KEY, sau đó thử lại.',
        });
        return;
      }

      const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
        string,
        unknown
      >;
      const week = Math.max(1, Math.min(35, Math.round(Number(body.week) || 1)));
      const topic = sanitizeString(body.topic, 180);
      const durationMinutes = Math.max(
        10,
        Math.min(120, Math.round(Number(body.durationMinutes) || 35))
      );
      const activities = Array.isArray(body.activities)
        ? body.activities
            .map((a) => sanitizeString(a, 60))
            .filter(Boolean)
            .slice(0, 10)
        : [];

      if (!topic) {
        res.status(400).json({ error: 'Vui lòng nhập chủ đề sinh hoạt lớp.' });
        return;
      }
      if (activities.length === 0) {
        res.status(400).json({ error: 'Vui lòng chọn ít nhất một hoạt động cho kịch bản.' });
        return;
      }

      const payload: GenerateScriptPayload = {
        week,
        topic,
        durationMinutes,
        activities,
        className: sanitizeString(body.className, 50),
        stats: sanitizeStats(body.stats),
      };

      const prompt = buildPrompt(payload);

      let lastErr: unknown = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const interaction = await ai.interactions.create({
            model: 'gemini-4-hydrogen',
            system_instruction:
              'Bạn là chuyên gia giáo dục tiểu học Việt Nam, am hiểu sâu sắc Chương trình Hoạt động trải nghiệm lớp 4 (GDPT 2018) và mô hình Lớp học hạnh phúc. Bạn luôn viết lời dẫn ấm áp, tôn trọng học sinh, kỷ luật tích cực, tuyệt đối không nêu tên cá nhân khi nhắc nhở.',
            input: prompt,
            store: false,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: SCRIPT_RESPONSE_SCHEMA,
            },
          });

          const rawText = interaction.output_text?.trim();
          if (!rawText) {
            throw new Error('Mô hình không trả về nội dung kịch bản.');
          }

          const parsed = parseJsonResponse(rawText);
          res.json({ script: parsed });
          return;
        } catch (err) {
          lastErr = err;
          console.error(`[class-meeting-script] attempt ${attempt + 1} failed:`, err);
          if (attempt === 0) {
            await new Promise((r) => setTimeout(r, 800));
          }
        }
      }

      const errMessage = lastErr instanceof Error ? lastErr.message : String(lastErr);
      if (errMessage.includes('API_KEY_INVALID') || errMessage.includes('PERMISSION_DENIED')) {
        res.status(403).json({
          error:
            'Khóa API Gemini chưa hợp lệ hoặc không có quyền truy cập. Vui lòng kiểm tra trong mục Settings > Secrets.',
        });
        return;
      }
      if (errMessage.includes('RESOURCE_EXHAUSTED') || errMessage.includes('429')) {
        res.status(429).json({
          error:
            'Hệ thống AI đang quá tải hoặc vượt hạn mức tạm thời. Thầy/Cô vui lòng thử lại sau ít phút.',
        });
        return;
      }
      res.status(502).json({
        error: `Không thể tạo kịch bản từ Gemini API: ${errMessage}`,
      });
    } catch (err) {
      console.error('[class-meeting-script] unexpected error:', err);
      const msg = err instanceof Error ? err.message : 'Lỗi không xác định';
      res.status(500).json({ error: `Lỗi máy chủ khi tạo kịch bản: ${msg}` });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

createServer();
