import {
  AnonymizedClassStats,
  ClassMeetingScript,
  ClassScriptRow,
  ScriptReferenceItem,
} from '../types';

export interface LocalScriptInput {
  week: number;
  topic: string;
  durationMinutes: number;
  activities: string[];
  className?: string;
  stats: AnonymizedClassStats;
  variant?: number;
  references?: ScriptReferenceItem[];
}

type TopicDomain =
  | 'emotion'
  | 'friendship'
  | 'manners'
  | 'environment'
  | 'safety'
  | 'study'
  | 'general';

const ACTIVITY_WEIGHTS: Record<string, number> = {
  'Sơ kết tuần': 8,
  'Trạm cảm xúc': 5,
  'Video nhân vật AI': 5,
  'Trò chơi': 7,
  'Sắm vai': 8,
  'Cam kết tuần mới': 5,
};

function detectTopicDomain(topic: string): TopicDomain {
  const t = topic.toLowerCase();
  if (/cảm xúc|bình tĩnh|tức giận|buồn|vui|lắng nghe|tâm trạng|hạnh phúc/.test(t)) {
    return 'emotion';
  }
  if (/bạn|đoàn kết|hợp tác|giúp đỡ|chia sẻ|yêu thương|tập thể|nhóm/.test(t)) {
    return 'friendship';
  }
  if (/lời hay|lễ phép|biết ơn|thầy cô|cha mẹ|gia đình|lịch sự|cảm ơn|xin lỗi|hiếu thảo/.test(t)) {
    return 'manners';
  }
  if (/xanh|sạch|đẹp|môi trường|rác|cây|tiết kiệm|thiên nhiên/.test(t)) {
    return 'environment';
  }
  if (/an toàn|giao thông|bắt nạt|bạo lực|sức khỏe|phòng tránh|mạng|bảo vệ/.test(t)) {
    return 'safety';
  }
  if (/học tập|đọc sách|chăm chỉ|tự giác|kỷ luật|nề nếp|mục tiêu|vở sạch|chữ đẹp/.test(t)) {
    return 'study';
  }
  return 'general';
}

function allocateMinutes(activities: string[], totalMinutes: number): number[] {
  const safeTotal = Math.max(10, Math.min(120, Math.round(totalMinutes || 35)));
  const weights = activities.map((a) => ACTIVITY_WEIGHTS[a] || 6);
  const sumW = weights.reduce((acc, w) => acc + w, 0) || 1;

  const raw = weights.map((w) => (w / sumW) * safeTotal);
  const mins = raw.map((val) => Math.max(2, Math.floor(val)));
  let diff = safeTotal - mins.reduce((acc, m) => acc + m, 0);

  // Distribute remaining minutes to largest fractional remainders
  const order = raw
    .map((val, idx) => ({ idx, frac: val - Math.floor(val) }))
    .sort((a, b) => b.frac - a.frac);

  let pointer = 0;
  while (diff > 0) {
    mins[order[pointer % order.length].idx] += 1;
    diff -= 1;
    pointer += 1;
  }
  while (diff < 0) {
    const idx = order[order.length - 1 - (pointer % order.length)].idx;
    if (mins[idx] > 1) {
      mins[idx] -= 1;
      diff += 1;
    }
    pointer += 1;
    if (pointer > activities.length * 10) break;
  }

  return mins;
}

function nowFormatted(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

function buildPraiseAndReminder(stats: AnonymizedClassStats): {
  summaryText: string;
  teacherPraiseLine: string;
  teacherReminderLine: string;
} {
  const sortedTeams = [...stats.teamPoints].sort(
    (a, b) => b.weeklyPoints - a.weeklyPoints || b.totalStars - a.totalStars
  );
  const leadTeam = sortedTeams[0];

  const topGoodStr =
    stats.topGoodDeeds.length > 0
      ? stats.topGoodDeeds.map((d) => `"${d.reason}" (${d.count} lượt)`).join(', ')
      : '';

  const topRemStr =
    stats.topReminders.length > 0
      ? stats.topReminders.map((d) => `"${d.reason}" (${d.count} lượt)`).join(' và ')
      : '';

  const praiseParts: string[] = [];
  if (stats.totalGoodDeeds > 0) {
    praiseParts.push(
      `Trong ${stats.periodLabel}, cả lớp đã gieo được ${stats.totalGoodDeeds} việc tốt${
        topGoodStr ? `, nổi bật nhất là: ${topGoodStr}` : ''
      }.`
    );
  } else {
    praiseParts.push(
      `Trong ${stats.periodLabel}, lớp ta đã duy trì bầu không khí học tập vui vẻ, thân thiện và cùng nhau cố gắng mỗi ngày.`
    );
  }

  praiseParts.push(`Tỉ lệ chuyên cần của cả lớp đạt ${stats.attendanceRate}%.`);

  if (leadTeam && leadTeam.weeklyPoints > 0) {
    const teamLine = sortedTeams
      .map((t) => `${t.teamName}: ${t.weeklyPoints >= 0 ? `+${t.weeklyPoints}` : t.weeklyPoints} sao`)
      .join(' | ');
    praiseParts.push(
      `Thi đua các tổ rất sôi nổi (${teamLine}), trong đó ${leadTeam.teamName} đang dẫn đầu tuần này — các tổ còn lại cũng bám sát rất đáng khen.`
    );
  }

  let reminderPart = '';
  if (stats.totalReminders > 0 && topRemStr) {
    reminderPart = `Bên cạnh những bông hoa đẹp, tuần qua lớp có ${stats.totalReminders} lượt nhắc nhở nhỏ, tập trung ở: ${topRemStr}. Thầy/Cô tin rằng khi cả lớp cùng nhắc nhau nhẹ nhàng, tuần tới chúng ta sẽ khắc phục thật tốt mà không cần phải trừ sao nào nữa.`;
  } else {
    reminderPart =
      'Tuần qua hầu như không có lỗi nhắc nhở nổi bật — đây là tín hiệu rất đáng tự hào về ý thức tự giác và kỷ luật tích cực của tập thể lớp 4 chúng ta.';
  }

  const teacherPraiseLine =
    stats.totalGoodDeeds > 0
      ? `"Thầy/Cô rất hạnh phúc khi nhìn lại 7 ngày qua: cả lớp mình đã cùng nhau tạo nên ${stats.totalGoodDeeds} việc tốt${
          topGoodStr ? `, đặc biệt là ${topGoodStr}` : ''
        }, với tỉ lệ chuyên cần đạt ${stats.attendanceRate}%!${
          leadTeam && leadTeam.weeklyPoints > 0
            ? ` Xin dành một tràng pháo tay thật giòn giã cho ${leadTeam.teamName} đang tạm dẫn đầu và cho sự nỗ lực của tất cả các tổ!"`
            : ' Thầy/Cô dành tặng cả lớp một tràng pháo tay thật lớn!"'
        }`
      : `"Thầy/Cô rất vui khi thấy tuần qua lớp mình đi học đều đặn (chuyên cần ${stats.attendanceRate}%) và giữ được tinh thần thân thiện. Hôm nay chúng mình cùng điểm lại những điều đáng tự hào của cả lớp nhé!"`;

  const teacherReminderLine =
    stats.totalReminders > 0 && topRemStr
      ? `"Ngoài những điểm sáng rất đáng khen, tuần này vườn hoa lớp mình còn vài 'hạt sương nhỏ' cần chăm chút thêm ở nội dung ${topRemStr} (${stats.totalReminders} lượt). Chúng mình không trách bạn nào cả, mà cùng suy nghĩ xem: tuần tới cả lớp có bí quyết gì để làm tốt hơn nhé?"`
      : `"Điều khiến thầy/cô tự hào nhất là tuần qua cả lớp giữ nề nếp rất tốt, hầu như không phải nhắc nhở. Chúng mình hãy cùng chia sẻ bí quyết để giữ vững phong độ tuyệt vời này sang tuần mới nhé!"`;

  return {
    summaryText: `${praiseParts.join(' ')}\n${reminderPart}`,
    teacherPraiseLine,
    teacherReminderLine,
  };
}

interface DomainTemplates {
  objectives: string;
  aiCharacterTitle: string;
  aiCharacterOrg: string;
  aiCharacterScript: string;
  aiCharacterQuestions: string;
  games: Array<{
    name: string;
    org: string;
    script: string;
    questions: string;
  }>;
  roleplays: Array<{
    org: string;
    script: string;
    questions: string;
  }>;
}

function getDomainTemplates(domain: TopicDomain, topic: string): DomainTemplates {
  const map: Record<TopicDomain, DomainTemplates> = {
    emotion: {
      objectives:
        `• Học sinh nhận diện được cảm xúc của bản thân và bạn bè gắn với chủ đề "${topic}".\n` +
        '• Biết thực hành hít thở sâu, nói lời dịu dàng để giữ bình tĩnh trong lớp học hạnh phúc.\n' +
        '• Gắn kết tập thể lớp 4 theo tinh thần Hoạt động trải nghiệm 4: An toàn – Yêu thương – Tôn trọng.',
      aiCharacterTitle: 'Video nhân vật AI: "Chiếc lọ bình tĩnh của bạn Mầm Xanh"',
      aiCharacterOrg:
        `Giáo viên chiếu đoạn video ngắn (1–2 phút) hoặc đọc lời thoại nhân vật AI "Bạn Mầm Xanh" kể về một buổi sáng bạn bị hiểu lầm ở lớp và cách bạn dùng "3 nhịp thở cầu vồng" để bình tĩnh giải quyết theo chủ đề "${topic}". Học sinh lắng nghe và giơ thẻ đồng tình/suy ngẫm.`,
      aiCharacterScript:
        `"Các con ơi, hôm nay người bạn đặc biệt 'Mầm Xanh AI' gửi tới lớp mình một câu chuyện ngắn về chủ đề ${topic}. Các con hãy lắng nghe thật kỹ xem bạn Mầm Xanh đã làm gì khi trong lòng cảm thấy khó chịu nhé!"`,
      aiCharacterQuestions:
        '1. Khi gặp chuyện không vui, bạn Mầm Xanh đã chọn cách phản ứng như thế nào?\n' +
        '2. Nếu là con trong tình huống đó, con sẽ nói điều gì để cả hai bạn cùng thấy dễ chịu?',
      games: [
        {
          name: 'Trò chơi: "Bắt sóng cảm xúc"',
          org: 'Chia lớp theo 4 tổ. Giáo viên lần lượt nêu 4 tình huống quen thuộc ở lớp 4; mỗi tổ thảo luận nhanh 20 giây rồi giơ thẻ mặt cảm xúc (Vui – Bất ngờ – Lo lắng – Cần giúp đỡ) và nêu 1 cách ứng xử tích cực. Tổ nào có giải pháp ấm áp nhất nhận 1 hoa điểm tốt.',
          script:
            '"Bây giờ cả lớp cùng bước vào trò chơi \'Bắt sóng cảm xúc\'! Không chỉ đoán đúng cảm xúc của bạn, đội nào đưa ra cách an ủi thật dễ thương sẽ ghi điểm cho tổ mình nhé!"',
          questions:
            '1. Vì sao cùng một sự việc nhưng mỗi bạn lại có thể có cảm xúc khác nhau?\n' +
            '2. Khi thấy bạn đang buồn hoặc căng thẳng, một hành động nhỏ nào của con sẽ giúp bạn vui hơn?',
        },
        {
          name: 'Trò chơi: "Chiếc hộp lời khen diệu kỳ"',
          org: 'Mỗi tổ cử đại diện bốc thăm 1 tình huống giao tiếp trong giờ học hoặc giờ ra chơi, sau đó cả tổ cùng ghép nhanh một câu nói "tích cực hóa" (chuyển lời phàn nàn thành lời góp ý nhẹ nhàng) trong 30 giây.',
          script:
            '"Mỗi lời nói nhẹ nhàng giống như một tia nắng ấm! Hãy xem tổ nào biến những câu nói dễ làm bạn buồn thành những lời góp ý thật ngọt ngào nhé!"',
          questions:
            '1. Con cảm thấy thế nào khi nghe lời góp ý nhẹ nhàng thay vì bị quát mắng?\n' +
            '2. Tuần tới con muốn gửi lời khen chân thành tới ai trong lớp mình?',
        },
      ],
      roleplays: [
        {
          org: `Chia 4 tổ thành 2 cặp tình huống sắm vai ngắn (2 phút chuẩn bị, 2 phút diễn) xoay quanh chủ đề "${topic}":\n- Tình huống 1: Một bạn vô tình làm rơi hộp bút của bạn cùng bàn ngay trước giờ kiểm tra.\n- Tình huống 2: Hai bạn trong nhóm bất đồng ý kiến khi cùng vẽ sản phẩm học tập.\nCác tổ dưới lớp quan sát và thả tim/góp ý tích cực.`,
          script:
            '"Các diễn viên nhí lớp 4 đã sẵn sàng chưa nào? Khi lên sân khấu, các con hãy thử áp dụng bí quyết lắng nghe và nói lời tôn trọng để hóa giải tình huống thật đẹp nhé!"',
          questions:
            '1. Con thích nhất câu nói hay hành động nào trong phần sắm vai của nhóm bạn?\n' +
            '2. Nếu gặp tình huống tương tự ngoài đời, con có tự tin xử lý bình tĩnh như vậy không?',
        },
      ],
    },

    friendship: {
      objectives:
        `• Học sinh hiểu giá trị của sự đoàn kết, lắng nghe và sẵn sàng giúp đỡ bạn bè qua chủ đề "${topic}".\n` +
        '• Biết phối hợp nhịp nhàng trong nhóm và nói lời động viên bạn cùng tiến bộ.\n' +
        '• Xây dựng tập thể lớp 4 thân thiện, không bạn nào bị bỏ lại phía sau.',
      aiCharacterTitle: 'Video nhân vật AI: "Biệt đội Ong Chăm xây tổ ấm"',
      aiCharacterOrg:
        `Giáo viên trình chiếu/đọc kịch bản ngắn của nhân vật AI "Cú Mèo Thông Thái" kể về đàn ong nhỏ tuy mỗi bạn có một sở trường riêng nhưng biết hợp sức hoàn thành nhiệm vụ theo chủ đề "${topic}".`,
      aiCharacterScript:
        `"Lớp mình cùng đón chào bạn 'Cú Mèo AI' nhé! Hôm nay Cú Mèo mang đến một câu chuyện nhỏ về sức mạnh của tình bạn và sự sẻ chia gắn với chủ đề ${topic}."`,
      aiCharacterQuestions:
        '1. Điều gì giúp các bạn nhỏ trong câu chuyện vượt qua thử thách dễ dàng hơn?\n' +
        '2. Trong tổ của con tuần qua, có khoảnh khắc đoàn kết nào khiến con thấy rất ấm áp?',
      games: [
        {
          name: 'Trò chơi: "Nối vòng tay – Truyền thông điệp yêu thương"',
          org: 'Các tổ xếp hàng hoặc ngồi theo dãy. Giáo viên đưa một thông điệp tích cực gắn với chủ đề cho bạn đầu hàng; các bạn thì thầm truyền tai nhau thật trật tự đến bạn cuối hàng viết lên bảng. Tổ truyền đúng, nhanh và giữ trật tự tốt nhất thắng cuộc.',
          script:
            '"Trò chơi này đòi hỏi cả tổ phải lắng nghe nhau thật chăm chú và giữ im lặng tuyệt đối! Các con đã sẵn sàng truyền những thông điệp yêu thương chưa?"',
          questions:
            '1. Để truyền thông điệp không bị sai lệch, mỗi thành viên trong tổ cần làm gì?\n' +
            '2. Trong học tập nhóm hằng ngày, sự lắng nghe giúp lớp mình tiến bộ ra sao?',
        },
        {
          name: 'Trò chơi: "Tìm mảnh ghép đồng đội"',
          org: 'Mỗi tổ nhận 4 mảnh giấy ghi các việc làm tốt khi chơi và học cùng bạn. Trong 90 giây, cả tổ cùng ghép thành bức tranh "Tình bạn đẹp" và cử 1 bạn chia sẻ 1 hành động tổ yêu thích nhất.',
          script:
            '"Mỗi bạn trong lớp là một mảnh ghép không thể thiếu! Hãy cùng đồng đội hoàn thiện bức tranh tình bạn của tổ mình thật nhanh và thật đẹp nhé!"',
          questions:
            '1. Khi cả tổ cùng bàn bạc, ai là người đã lắng nghe và khuyến khích các bạn khác?\n' +
            '2. Con có thể làm điều gì nhỏ bé để giúp một bạn trong tổ tự tin hơn vào tuần tới?',
        },
      ],
      roleplays: [
        {
          org: `Tổ chức sắm vai theo nhóm (mỗi nhóm 3–4 bạn) với 2 tình huống gần gũi chủ đề "${topic}":\n- Tình huống 1: Một bạn mới chuyển lớp hoặc còn rụt rè đứng một mình trong giờ ra chơi.\n- Tình huống 2: Một bạn trong nhóm làm sai bài tập nhóm khiến cả nhóm có nguy cơ chậm giờ nộp bài.`,
          script:
            '"Khi bạn gặp khó khăn hay còn rụt rè, một lời mời thân thiện của các con có thể biến cả ngày hôm đó của bạn thành ngày vui. Mời các nhóm thể hiện cách ứng xử đẹp nào!"',
          questions:
            '1. Nếu con là bạn đứng một mình kia, con sẽ cảm thấy thế nào khi được các bạn rủ chơi cùng?\n' +
            '2. Khi bạn làm chưa tốt trong nhóm, chúng ta nên góp ý thế nào để bạn không bị tủi thân?',
        },
      ],
    },

    manners: {
      objectives:
        `• Học sinh thực hành giao tiếp lễ phép, biết nói lời cảm ơn – xin lỗi chân thành theo chủ đề "${topic}".\n` +
        '• Bồi dưỡng lòng biết ơn với thầy cô, gia đình và những người xung quanh.\n' +
        '• Lan tỏa văn hóa ứng xử văn minh, dịu dàng trong lớp học hạnh phúc.',
      aiCharacterTitle: 'Video nhân vật AI: "Chiếc chìa khóa mang tên Lời Cảm Ơn"',
      aiCharacterOrg:
        `Giáo viên trình chiếu/đọc lời thoại nhân vật AI "Bạn Nhím Con" kể câu chuyện về phép màu của ba câu nói kỳ diệu ("Con cảm ơn", "Tớ xin lỗi", "Cho mình nhờ một chút nhé") gắn với chủ đề "${topic}".`,
      aiCharacterScript:
        `"Hôm nay bạn Nhím Con AI mang tới lớp mình ba chiếc chìa khóa mở cửa trái tim mọi người. Các con hãy cùng xem câu chuyện về chủ đề ${topic} nhé!"`,
      aiCharacterQuestions:
        '1. Ba câu nói lịch sự nào đã giúp câu chuyện trở nên ấm áp hơn?\n' +
        '2. Tuần qua, con đã nói lời cảm ơn hoặc xin lỗi ai khiến con nhớ mãi?',
      games: [
        {
          name: 'Trò chơi: "Phản xạ lời hay – Ý đẹp"',
          org: 'Giáo viên đọc nhanh các tình huống giao tiếp (nhận đồ từ cô giáo, lỡ va vào bạn ở hành lang, mượn thước kẻ của bạn, về nhà gặp ông bà...). Đại diện các tổ giơ tay nhanh trong 5 giây để nói câu ứng xử lễ phép, kèm ánh mắt và nụ cười thân thiện.',
          script:
            '"Lời nói chẳng mất tiền mua, lựa lời mà nói cho vừa lòng nhau! Chúng mình cùng thử tài phản xạ thật lễ phép và duyên dáng nhé!"',
          questions:
            '1. Ngoài lời nói hay, nét mặt và giọng điệu của chúng ta nên như thế nào khi giao tiếp?\n' +
            '2. Con thấy câu nói lễ phép nào dễ áp dụng nhất ngay trong ngày hôm nay?',
        },
      ],
      roleplays: [
        {
          org: `Các tổ bốc thăm và sắm vai ngắn theo chủ đề "${topic}":\n- Tình huống 1: Con lỡ làm rách một góc trang truyện mượn của bạn.\n- Tình huống 2: Bác lao công hoặc cô bảo mẫu vừa lau sạch hành lang lớp học giúp chúng mình.`,
          script:
            '"Thầy/Cô mời các nhóm lên hóa thân thành những bạn nhỏ lớp 4 thật tinh tế và biết ơn. Cả lớp cùng cổ vũ cho các bạn nhé!"',
          questions:
            '1. Điều gì làm cho lời xin lỗi hoặc lời cảm ơn trở nên thật lòng nhất?\n' +
            '2. Ở nhà tối nay, con muốn gửi lời cảm ơn hay việc làm nhỏ nào cho bố mẹ, ông bà?',
        },
      ],
    },

    environment: {
      objectives:
        `• Học sinh nâng cao ý thức giữ gìn trường lớp xanh – sạch – đẹp gắn với chủ đề "${topic}".\n` +
        '• Biết phân loại rác, tiết kiệm điện nước và tự giác trực nhật bằng tinh thần vui vẻ.\n' +
        '• Hình thành thói quen sống xanh, yêu thiên nhiên theo chương trình Hoạt động trải nghiệm 4.',
      aiCharacterTitle: 'Video nhân vật AI: "Lời nhắn của Cây Phượng Sân Trường"',
      aiCharacterOrg:
        `Giáo viên chiếu/đọc lời tâm sự của nhân vật AI "Cây Phượng Sân Trường" kể cảm xúc của cây khi sân trường sạch bóng rác và khi lớp học tắt quạt, tắt điện trước giờ ra chơi gắn với chủ đề "${topic}".`,
      aiCharacterScript:
        `"Các con có biết nếu cây xanh sân trường biết nói, bác Cây Phượng sẽ tâm sự điều gì với lớp mình không? Hãy cùng lắng nghe thông điệp từ nhân vật AI hôm nay nhé!"`,
      aiCharacterQuestions:
        '1. Bác Cây Phượng vui nhất khi nhìn thấy các bạn nhỏ làm việc gì?\n' +
        '2. Ở lớp mình hiện tại, góc học tập hay khu vực nào cần cả lớp chung tay chăm sóc thêm?',
      games: [
        {
          name: 'Trò chơi: "Biệt đội phân loại rác siêu tốc"',
          org: 'Giáo viên chuẩn bị thẻ tên các loại rác quen thuộc (vỏ sữa giấy, giấy vụn, vỏ chuối, chai nhựa, pin cũ...). Các tổ lần lượt giơ bảng chọn thùng rác đúng (Tái chế – Hữu cơ – Rác còn lại) trong 10 giây mỗi lượt.',
          script:
            '"Ai sẽ là chiến binh sống xanh nhanh mắt nhất lớp 4 hôm nay? Cả tổ cùng hội ý thật nhanh để đưa từng món đồ về đúng ngôi nhà của nó nhé!"',
          questions:
            '1. Vì sao chúng ta nên phân loại giấy vụn, chai nhựa thay vì bỏ chung tất cả?\n' +
            '2. Mỗi sáng đến lớp, con có thể làm 1 việc nhỏ nào trong 1 phút để lớp mình luôn sạch đẹp?',
        },
      ],
      roleplays: [
        {
          org: `Các tổ sắm vai xử lý tình huống gắn với chủ đề "${topic}":\n- Tình huống 1: Giờ ra chơi kết thúc, một bạn vội chạy vào lớp nên làm rơi vỏ bánh gần cửa lớp.\n- Tình huống 2: Cả lớp xuống sân học Thể dục nhưng đèn và quạt cuối lớp vẫn đang bật.`,
          script:
            '"Làm sao để nhắc bạn giữ gìn vệ sinh và tiết kiệm điện nước mà bạn vẫn vui vẻ làm theo? Mời các nhóm cùng thể hiện nhé!"',
          questions:
            '1. Cách nhắc bạn của nhóm vừa rồi có nhẹ nhàng và hiệu quả không?\n' +
            '2. Chúng mình nên phân công nhau thế nào để việc trực nhật trở thành niềm vui của cả tổ?',
        },
      ],
    },

    safety: {
      objectives:
        `• Học sinh nhận biết các tình huống mất an toàn thường gặp ở lứa tuổi lớp 4 gắn với chủ đề "${topic}".\n` +
        '• Biết cách tự bảo vệ bản thân, nói "Không" đúng lúc và tìm kiếm sự trợ giúp từ thầy cô, người lớn tin cậy.\n' +
        '• Cùng nhau xây dựng môi trường học đường an toàn, thân thiện.',
      aiCharacterTitle: 'Video nhân vật AI: "Hiệp sĩ An Toàn nhắc nhỏ lớp 4"',
      aiCharacterOrg:
        `Giáo viên chiếu/đọc lời thoại ngắn của nhân vật AI "Hiệp sĩ An Toàn" chia sẻ 3 nguyên tắc vàng dễ nhớ dành cho học sinh lớp 4 theo chủ đề "${topic}".`,
      aiCharacterScript:
        `"Hôm nay 'Hiệp sĩ An Toàn AI' ghé thăm lớp mình để trao tặng 3 chiếc khiên bảo vệ cực kỳ hữu ích về chủ đề ${topic}. Các con cùng lắng nghe và ghi nhớ nhé!"`,
      aiCharacterQuestions:
        '1. Con nhớ nhất nguyên tắc an toàn nào mà Hiệp sĩ AI vừa chia sẻ?\n' +
        '2. Khi gặp tình huống khiến con thấy bất an ở trường hoặc trên đường về nhà, con cần báo ngay cho ai?',
      games: [
        {
          name: 'Trò chơi: "Đèn Xanh – Đèn Đỏ An Toàn"',
          org: 'Giáo viên đọc lần lượt 6 hành vi quen thuộc ở trường và ở nhà (chạy đuổi trên cầu thang, đội mũ bảo hiểm cài quai, chia sẻ mật khẩu cho người lạ, đi hàng một khi tan học...). Học sinh giơ tay tạo dấu tròn (Đèn Xanh – An toàn) hoặc khoanh tay chữ X (Đèn Đỏ – Nguy hiểm) và giải thích ngắn.',
          script:
            '"Cả lớp cùng hóa thân thành những cảnh sát an toàn nhí! Nghe thật kỹ tình huống để bật đúng Đèn Xanh hay Đèn Đỏ nhé!"',
          questions:
            '1. Hành vi Đèn Đỏ nào các bạn học sinh tiểu học hay vô tình mắc phải nhất?\n' +
            '2. Chúng mình cần nhắc nhau điều gì ngay trước giờ ra chơi và giờ tan học?',
        },
      ],
      roleplays: [
        {
          org: `Chia nhóm sắm vai xử lý tình huống thực tế gắn với chủ đề "${topic}":\n- Tình huống 1: Có bạn rủ chơi trò xô đẩy gần lan can hành lang trong giờ ra chơi.\n- Tình huống 2: Một bạn bị trêu chọc liên tục khiến bạn rất buồn và không dám nói với ai.`,
          script:
            '"An toàn bắt đầu từ sự dũng cảm lên tiếng và bảo vệ lẫn nhau! Mời các nhóm cùng diễn cách xử lý thông minh nhé!"',
          questions:
            '1. Trong tình huống vừa rồi, người bạn đứng bên cạnh đã làm gì để bảo vệ bạn mình?\n' +
            '2. Con nhớ những địa chỉ/người lớn tin cậy nào ở trường có thể giúp con bất cứ lúc nào?',
        },
      ],
    },

    study: {
      objectives:
        `• Học sinh rèn luyện tinh thần tự giác, tập trung và phương pháp học tập vui vẻ theo chủ đề "${topic}".\n` +
        '• Biết đặt mục tiêu vừa sức cho bản thân và hỗ trợ bạn cùng tiến bộ trong tổ.\n' +
        '• Nuôi dưỡng niềm vui đến trường mỗi ngày theo tinh thần Lớp học hạnh phúc.',
      aiCharacterTitle: 'Video nhân vật AI: "Bí kíp 15 phút tập trung của Robot Tí Hon"',
      aiCharacterOrg:
        `Giáo viên chiếu/đọc lời thoại nhân vật AI "Robot Tí Hon" chia sẻ 3 bước học tập nhẹ nhàng mà hiệu quả (Gọn góc học tập – Tập trung 15 phút – Hỏi ngay khi chưa hiểu) gắn với chủ đề "${topic}".`,
      aiCharacterScript:
        `"Hôm nay 'Robot Tí Hon AI' bật mí bí quyết giúp học sinh lớp 4 học vừa nhanh, vừa nhớ lâu mà vẫn có nhiều thời gian vui chơi theo chủ đề ${topic}. Lớp mình cùng nghe nhé!"`,
      aiCharacterQuestions:
        '1. Trong 3 bước của Robot Tí Hon, bước nào con thấy mình đã làm tốt và bước nào muốn thử áp dụng?\n' +
        '2. Khi gặp bài tập khó, điều gì giúp con không bỏ cuộc?',
      games: [
        {
          name: 'Trò chơi: "Đôi bạn cùng tiến – Tiếp sức bí kíp"',
          org: 'Mỗi tổ nhận 1 tờ giấy A4; lần lượt từng thành viên chuyền tay viết 1 thói quen tốt giúp học tập hiệu quả hoặc giữ nề nếp lớp (mỗi bạn 1 ý ngắn, không trùng nhau) trong 2 phút. Tổ viết được nhiều ý thiết thực nhất lên chia sẻ.',
          script:
            '"Mỗi bạn trong lớp mình đều có một bí kíp học tập rất hay! Hãy cùng tiếp sức để tạo nên cuốn \'Cẩm nang học vui lớp 4\' của tổ mình nhé!"',
          questions:
            '1. Con học hỏi được bí kíp hay nào từ tổ bạn?\n' +
            '2. Một thói quen nhỏ nào con sẽ thực hiện ngay từ tối nay để chuẩn bị bài cho tuần mới?',
        },
      ],
      roleplays: [
        {
          org: `Tổ chức sắm vai 2 tình huống gắn với chủ đề "${topic}":\n- Tình huống 1: Giờ tự học, một bạn quay sang nói chuyện rủ bạn cùng bàn chơi đồ chơi.\n- Tình huống 2: Một bạn quên mang sách/vở và rất lo lắng trước giờ vào tiết.`,
          script:
            '"Mời các nhóm lên diễn cách nhắc bạn thật khéo léo và hỗ trợ nhau trong học tập để cả lớp cùng tiến bộ nhé!"',
          questions:
            '1. Cách từ chối hoặc nhắc bạn trong tình huống 1 có giúp giữ được tình bạn và trật tự lớp không?\n' +
            '2. Làm sao để chúng mình không bị quên đồ dùng học tập mỗi sáng đến trường?',
        },
      ],
    },

    general: {
      objectives:
        `• Học sinh khám phá, chia sẻ hiểu biết và cảm nhận tích cực về chủ đề "${topic}" theo chương trình Hoạt động trải nghiệm 4.\n` +
        '• Nhìn lại kết quả rèn luyện tuần qua của tập thể với tinh thần tự hào và sẵn sàng tiến bộ.\n' +
        '• Xây dựng bầu không khí Lớp học hạnh phúc: An toàn – Yêu thương – Tôn trọng.',
      aiCharacterTitle: `Video nhân vật AI: "Thông điệp nhỏ về ${topic}"`,
      aiCharacterOrg:
        `Giáo viên chiếu đoạn video ngắn hoặc đọc kịch bản lời thoại nhân vật AI "Bạn Mầm Xanh" kể một tình huống gần gũi của học sinh lớp 4 gắn với chủ đề "${topic}", nêu câu hỏi mở để cả lớp cùng suy ngẫm.`,
      aiCharacterScript:
        `"Hôm nay người bạn quen thuộc 'Mầm Xanh AI' mang tới cho lớp mình một câu chuyện nhỏ rất thú vị về chủ đề ${topic}. Các con cùng lắng nghe thật chăm chú nhé!"`,
      aiCharacterQuestions:
        `1. Chi tiết nào trong câu chuyện của bạn Mầm Xanh khiến con ấn tượng nhất về "${topic}"?\n` +
        '2. Từ câu chuyện đó, lớp mình có thể áp dụng điều gì hay vào sinh hoạt hằng ngày?',
      games: [
        {
          name: `Trò chơi: "Ô cửa bí mật – ${topic}"`,
          org: `Giáo viên chuẩn bị 4 ô câu hỏi/thử thách nhanh gắn với chủ đề "${topic}". Mỗi tổ cử đại diện chọn 1 ô, cả tổ hội ý 20 giây để trả lời hoặc thực hiện thử thách vận động nhẹ tại chỗ. Trả lời tốt nhận ngay hoa điểm tốt cho tổ.`,
          script:
            `"Cả lớp mình cùng khởi động tinh thần thật hào hứng với trò chơi 'Ô cửa bí mật' xoay quanh chủ đề ${topic} nhé! Tổ nào đoàn kết, hội ý nhỏ nhẹ và trả lời hay nhất sẽ ghi điểm!"`,
          questions:
            '1. Qua trò chơi vừa rồi, con rút ra được thông điệp ý nghĩa nào cho bản thân?\n' +
            '2. Tổ mình đã phối hợp với nhau như thế nào để hoàn thành thử thách?',
        },
        {
          name: 'Trò chơi: "Truyền hoa chia sẻ điều hay"',
          org: `Cả lớp vỗ tay theo nhịp bài hát vui (15–20 giây) và chuyền một bông hoa giấy. Khi tiếng vỗ tay dừng lại, bạn cầm hoa chia sẻ 1 việc làm tốt hoặc 1 ý tưởng hay về chủ đề "${topic}". Chơi 3–4 lượt để nhiều bạn được phát biểu.`,
          script:
            '"Bông hoa hạnh phúc sẽ dừng lại ở tay bạn nào đây? Ai nhận được hoa sẽ tặng cả lớp một suy nghĩ thật đẹp nhé!"',
          questions:
            '1. Con thích nhất chia sẻ của bạn nào vừa rồi? Vì sao?\n' +
            '2. Tuần tới con muốn thực hiện điều tốt đẹp nào cùng các bạn trong lớp?',
        },
      ],
      roleplays: [
        {
          org: `Chia lớp thành các nhóm nhỏ, thảo luận 2 phút và sắm vai 2 tình huống thực tế của học sinh lớp 4 liên quan đến "${topic}":\n- Tình huống 1: Một tình huống cần sự tôn trọng, lắng nghe và hợp tác giữa các bạn trong lớp.\n- Tình huống 2: Một tình huống cần sự tự giác, trách nhiệm và biết giúp đỡ người xung quanh.`,
          script:
            `"Bây giờ thầy/cô mời các diễn viên nhí lớp mình lên sân khấu xử lý tình huống gắn với chủ đề ${topic}. Các bạn bên dưới hãy quan sát và gửi những tràng pháo tay cổ vũ nhé!"`,
          questions:
            '1. Nhóm bạn đã giải quyết tình huống theo hướng tích cực ở điểm nào?\n' +
            '2. Theo con, còn cách xử lý nào khác cũng thật hay và ấm áp không?',
        },
      ],
    },
  };

  return map[domain];
}

interface ReferenceInsights {
  hasReferences: boolean;
  allNames: string[];
  docNames: string[];
  imageNames: string[];
  highlights: string[];
  questions: string[];
  combinedText: string;
}

function extractReferenceInsights(references: ScriptReferenceItem[] = []): ReferenceInsights {
  const valid = references.filter(Boolean);
  if (valid.length === 0) {
    return {
      hasReferences: false,
      allNames: [],
      docNames: [],
      imageNames: [],
      highlights: [],
      questions: [],
      combinedText: '',
    };
  }

  const allNames = valid.map((r) => r.name);
  const docNames = valid.filter((r) => r.kind === 'word' || r.kind === 'pdf').map((r) => r.name);
  const imageNames = valid.filter((r) => r.kind === 'image').map((r) => r.name);

  const combinedText = valid
    .map((r) => r.extractedText || '')
    .filter(Boolean)
    .join('\n');

  const rawLines = combinedText
    .split(/\n+/)
    .map((l) => l.replace(/^\[Trang\s*\d+\]\s*/i, '').replace(/^[-•*+\d.)\s]+/, '').trim())
    .filter((l) => l.length >= 14);

  const questions: string[] = [];
  const highlights: string[] = [];

  for (const line of rawLines) {
    // Extract questions ending with "?"
    const questionMatches = line.match(/[^.!?;\n]{10,160}\?/g);
    if (questionMatches) {
      for (const q of questionMatches) {
        const cleanQ = q.replace(/^[-•*\d.)\s]+/, '').trim();
        if (cleanQ.length >= 12 && !questions.includes(cleanQ) && questions.length < 3) {
          questions.push(cleanQ);
        }
      }
    }

    // Skip boilerplate headers for highlights
    if (
      /^(ubnd|phòng giáo dục|trường tiểu học|kế hoạch|kịch bản sinh hoạt|tuần\s*\d+|ngày\s*\d+|trang\s*\d+)/i.test(
        line
      )
    ) {
      continue;
    }

    const clipped = line.length > 175 ? `${line.slice(0, 172).trim()}…` : line;
    if (!clipped.endsWith('?') && !highlights.includes(clipped) && highlights.length < 4) {
      highlights.push(clipped);
    }
  }

  return {
    hasReferences: true,
    allNames,
    docNames,
    imageNames,
    highlights,
    questions,
    combinedText,
  };
}

/**
 * Bộ soạn kịch bản sinh hoạt lớp tự động (chạy trực tiếp trên máy, không cần API Key).
 * Tự động lồng ghép số liệu 7 ngày ẩn danh của cả lớp và tài liệu tham chiếu (Word/PDF/Ảnh)
 * theo chương trình Hoạt động trải nghiệm 4.
 */
export function generateLocalClassMeetingScript(
  input: LocalScriptInput
): ClassMeetingScript {
  const {
    week,
    topic,
    durationMinutes,
    activities,
    className,
    stats,
    variant = 0,
    references = [],
  } = input;

  const cleanTopic = topic.trim();
  const refInsights = extractReferenceInsights(references);
  const domain = detectTopicDomain(`${cleanTopic} ${refInsights.combinedText.slice(0, 800)}`);
  const tpl = getDomainTemplates(domain, cleanTopic);
  const praiseData = buildPraiseAndReminder(stats);

  const allocated = allocateMinutes(activities, durationMinutes);
  let cursor = 0;

  const topRemFirst = stats.topReminders[0]?.reason || '';
  const topRemSecond = stats.topReminders[1]?.reason || '';
  const commitmentFocus =
    topRemFirst && topRemSecond
      ? `cùng nhau khắc phục "${topRemFirst}" và "${topRemSecond}"`
      : topRemFirst
      ? `cùng nhau cải thiện "${topRemFirst}"`
      : `giữ vững nề nếp và lan tỏa tinh thần "${cleanTopic}"`;

  // Pick a primary theme-focused activity index to weave reference highlights/images naturally
  const primaryRefActivityIndex = (() => {
    const preferred = ['Video nhân vật AI', 'Sắm vai', 'Trò chơi', 'Trạm cảm xúc', 'Cam kết tuần mới'];
    for (const p of preferred) {
      const idx = activities.indexOf(p);
      if (idx !== -1) return idx;
    }
    return 0;
  })();

  const secondaryRefActivityIndex = (() => {
    const preferred = ['Sắm vai', 'Trò chơi', 'Cam kết tuần mới'];
    for (const p of preferred) {
      const idx = activities.indexOf(p);
      if (idx !== -1 && idx !== primaryRefActivityIndex) return idx;
    }
    return -1;
  })();

  const rows: ClassScriptRow[] = activities.map((act, idx) => {
    const mins = allocated[idx];
    const start = cursor;
    const end = cursor + mins;
    cursor = end;
    const timeLabel = `${start} – ${end} phút (${mins} phút)`;

    let row: ClassScriptRow;

    if (act === 'Sơ kết tuần') {
      const teamRankText =
        stats.teamPoints.length > 0
          ? stats.teamPoints
              .map(
                (t) =>
                  `${t.teamName}: ${t.weeklyPoints >= 0 ? `+${t.weeklyPoints}` : t.weeklyPoints} sao`
              )
              .join(', ')
          : 'Các tổ duy trì thi đua tích cực';

      row = {
        id: `row-${Date.now()}-${idx}`,
        time: timeLabel,
        activity: 'Sơ kết tuần & Tuyên dương điểm sáng',
        organization:
          `1. Các tổ trưởng báo cáo nhanh trong 1 phút về điểm đáng khen của tổ mình.\n` +
          `2. Giáo viên công bố số liệu tổng hợp ${stats.periodLabel} trên bảng: ${stats.totalGoodDeeds} việc tốt, chuyên cần ${stats.attendanceRate}%, thi đua các tổ (${teamRankText}).\n` +
          `3. Cả lớp vỗ tay tuyên dương tập thể và cùng trao đổi nhẹ nhàng về điểm cần cố gắng (không nêu tên cá nhân).`,
        teacherScript: `${praiseData.teacherPraiseLine}\n\n${praiseData.teacherReminderLine}`,
        guidingQuestions:
          '1. Điều gì trong tuần qua khiến con cảm thấy tự hào nhất về lớp mình?\n' +
          '2. Để tuần tới vườn hoa lớp mình nở thêm nhiều hoa điểm tốt hơn, mỗi tổ có gợi ý nhỏ nào không?',
      };
    } else if (act === 'Trạm cảm xúc') {
      row = {
        id: `row-${Date.now()}-${idx}`,
        time: timeLabel,
        activity: 'Trạm cảm xúc: "Thời tiết trong tim em"',
        organization:
          '1. Giáo viên giới thiệu 3 biểu tượng cảm xúc: ☀️ Nắng rực rỡ (rất vui, hào hứng), ⛅ Mây dịu nhẹ (bình thường, hơi mệt), 🌧️ Mưa nhỏ (có điều lo lắng, muốn được lắng nghe).\n' +
          '2. Học sinh giơ ký hiệu tay (hoặc dán sticker lên bảng Trạm cảm xúc) để bày tỏ tâm trạng của mình sau một tuần học.\n' +
          '3. Mời 2–3 bạn xung phong chia sẻ ngắn lý do; cả lớp lắng nghe và gửi "cái ôm từ xa / tràng vỗ tay ấm áp" tới các bạn đang có đám mây nhỏ.',
        teacherScript:
          `"Trước khi bước vào hoạt động chủ đề ${cleanTopic}, chúng mình cùng dừng chân ở 'Trạm cảm xúc' nhé! Ở lớp học hạnh phúc, mọi cảm xúc của các con đều được tôn trọng và lắng nghe. Hôm nay 'thời tiết trong tim' các con thế nào nào?"`,
        guidingQuestions:
          '1. Có khoảnh khắc nào trong tuần khiến trái tim con ngập tràn ánh nắng không?\n' +
          '2. Khi thấy bạn bên cạnh đang có "đám mây nhỏ", chúng mình có thể nói hoặc làm gì để tiếp thêm nắng ấm cho bạn?',
      };
    } else if (act === 'Video nhân vật AI') {
      row = {
        id: `row-${Date.now()}-${idx}`,
        time: timeLabel,
        activity: tpl.aiCharacterTitle,
        organization: tpl.aiCharacterOrg,
        teacherScript: tpl.aiCharacterScript,
        guidingQuestions: tpl.aiCharacterQuestions,
      };
    } else if (act === 'Trò chơi') {
      const game = tpl.games[variant % tpl.games.length];
      row = {
        id: `row-${Date.now()}-${idx}`,
        time: timeLabel,
        activity: game.name,
        organization: game.org,
        teacherScript: game.script,
        guidingQuestions: game.questions,
      };
    } else if (act === 'Sắm vai') {
      const rp = tpl.roleplays[variant % tpl.roleplays.length];
      row = {
        id: `row-${Date.now()}-${idx}`,
        time: timeLabel,
        activity: `Sắm vai xử lý tình huống: ${cleanTopic}`,
        organization: rp.org,
        teacherScript: rp.script,
        guidingQuestions: rp.questions,
      };
    } else if (act === 'Cam kết tuần mới') {
      row = {
        id: `row-${Date.now()}-${idx}`,
        time: timeLabel,
        activity: 'Cam kết tuần mới & Khép lại yêu thương',
        organization:
          `1. Dựa trên chủ đề "${cleanTopic}" và phần sơ kết tuần, cả lớp cùng thống nhất 2 mục tiêu ngắn gọn cho tuần ${Math.min(35, week + 1)} (trong đó chú trọng ${commitmentFocus}).\n` +
          '2. Mỗi học sinh viết hoặc vẽ 1 việc tốt nhỏ mình hứa làm tuần tới vào "Chiếc lá cam kết" và dán lên Góc Lớp Học Hạnh Phúc (hoặc đọc đồng thanh khẩu hiệu cam kết của lớp).\n' +
          '3. Kết thúc tiết bằng động tác đập tay thân thiện cùng bạn bên cạnh.',
        teacherScript:
          `"Một tuần học nữa lại khép lại thật nhiều niềm vui! Tuần mới sắp tới, cả lớp mình cùng hứa sẽ ${commitmentFocus} và lan tỏa thật đẹp chủ đề '${cleanTopic}' nhé! Các con giơ cao bàn tay cam kết và gửi nụ cười cho bạn bên cạnh nào!"`,
        guidingQuestions:
          '1. Con chọn 1 việc làm cụ thể nào dễ thực hiện nhất để bắt đầu ngay từ thứ Hai tuần tới?\n' +
          '2. Cuối tuần sau, làm sao để chúng mình biết lớp mình đã thực hiện cam kết thành công?',
      };
    } else {
      row = {
        id: `row-${Date.now()}-${idx}`,
        time: timeLabel,
        activity: act,
        organization: `Tổ chức hoạt động "${act}" theo nhóm 4–6 học sinh gắn với chủ đề "${cleanTopic}".`,
        teacherScript: `"Mời cả lớp cùng tham gia hoạt động '${act}' thật sôi nổi và đoàn kết nhé!"`,
        guidingQuestions: `Con học được điều gì thú vị qua hoạt động "${act}" hôm nay?`,
      };
    }

    // Weave uploaded reference material into primary & secondary thematic activities
    if (refInsights.hasReferences && idx === primaryRefActivityIndex) {
      const refOrgNotes: string[] = [];
      if (refInsights.imageNames.length > 0) {
        refOrgNotes.push(
          `Trình chiếu ảnh tham chiếu (${refInsights.imageNames.join(', ')}) để học sinh quan sát trực quan và nêu cảm nhận.`
        );
      }
      if (refInsights.highlights.length > 0) {
        refOrgNotes.push(
          `Lồng ghép ý chính từ tài liệu tham chiếu:\n  - ${refInsights.highlights.slice(0, 2).join('\n  - ')}`
        );
      } else if (refInsights.docNames.length > 0) {
        refOrgNotes.push(`Kết hợp nội dung từ tài liệu đính kèm: ${refInsights.docNames.join(', ')}.`);
      }

      if (refOrgNotes.length > 0) {
        row.organization = `${row.organization}\n\n[Tham chiếu đính kèm]\n${refOrgNotes.join('\n')}`;
      }

      if (refInsights.imageNames.length > 0) {
        row.teacherScript = `${row.teacherScript}\n\n"Các con hãy cùng hướng mắt lên hình ảnh tham chiếu trên màn hình để quan sát thật kỹ và chia sẻ suy nghĩ của mình nhé!"`;
      } else if (refInsights.highlights[0]) {
        row.teacherScript = `${row.teacherScript}\n\n"Thầy/Cô cũng có một thông điệp rất hay từ tài liệu tuần này muốn gửi tới lớp mình: '${refInsights.highlights[0]}'"`;
      }

      if (refInsights.questions.length > 0) {
        row.guidingQuestions = `${row.guidingQuestions}\n3. (Từ tài liệu tham chiếu) ${refInsights.questions[0]}`;
      }
    } else if (refInsights.hasReferences && idx === secondaryRefActivityIndex) {
      if (refInsights.highlights.length > 2) {
        row.organization = `${row.organization}\n\n[Gợi ý từ tài liệu tham chiếu]\n- ${refInsights.highlights
          .slice(2, 4)
          .join('\n- ')}`;
      }
      if (refInsights.questions.length > 1) {
        row.guidingQuestions = `${row.guidingQuestions}\n3. (Từ tài liệu tham chiếu) ${refInsights.questions[1]}`;
      }
    }

    return row;
  });

  // Objectives with reference context if uploaded
  const objectives = refInsights.hasReferences
    ? `${tpl.objectives}\n• Khai thác trực quan nội dung từ tài liệu tham chiếu (${refInsights.allNames.join(', ')}) phù hợp với thực tế lớp học.`
    : tpl.objectives;

  // Tailored preparation notes based on checked activities + attached references
  const prepList: string[] = [
    `Bảng tổng hợp kết quả thi đua tuần ${week} và hoa điểm tốt khen thưởng các tổ.`,
  ];
  if (refInsights.hasReferences) {
    prepList.push(`Tài liệu tham chiếu đính kèm: ${refInsights.allNames.join(', ')}.`);
  }
  if (activities.includes('Trạm cảm xúc')) {
    prepList.push('3 thẻ biểu tượng cảm xúc (☀️ Nắng – ⛅ Mây – 🌧️ Mưa) hoặc sticker dán bảng.');
  }
  if (activities.includes('Video nhân vật AI')) {
    prepList.push('Màn hình trình chiếu / loa hoặc bản in lời thoại nhân vật AI.');
  }
  if (activities.includes('Trò chơi')) {
    prepList.push('Thẻ câu hỏi/tình huống và đồng hồ đếm ngược 1–2 phút cho các tổ.');
  }
  if (activities.includes('Sắm vai')) {
    prepList.push('2 phiếu tình huống sắm vai in khổ lớn phát cho các nhóm.');
  }
  if (activities.includes('Cam kết tuần mới')) {
    prepList.push('Giấy ghi chú hình chiếc lá/bông hoa để học sinh ghi cam kết tuần mới.');
  }

  const stamp = nowFormatted();
  return {
    id: `script-${Date.now()}`,
    week,
    topic: cleanTopic,
    durationMinutes: Math.max(10, Math.min(120, Math.round(durationMinutes || 35))),
    activities: [...activities],
    title: `Sinh Hoạt Lớp Tuần ${week}${className ? ` (${className})` : ''}: ${cleanTopic}`,
    objectives,
    praiseAndReminder: praiseData.summaryText,
    rows,
    preparationNotes: prepList.map((p, i) => `${i + 1}. ${p}`).join('\n'),
    references: references.length > 0 ? references.map((r) => ({ ...r })) : undefined,
    statsSnapshot: stats,
    createdAt: stamp,
    updatedAt: stamp,
  };
}
