import { Student, Team, BehaviorPreset, RewardItem, ClassBanner } from '../types';
import { getOfflineStyles } from './offline/offlineStyles';
import { getOfflineHtmlBody } from './offline/offlineHtmlTemplate';
import { getOfflineScripts } from './offline/offlineScripts';

interface ExportData {
  students: Student[];
  teams: Team[];
  behaviors: BehaviorPreset[];
  rewards: RewardItem[];
  banner: ClassBanner;
}

export const generateOfflineHtml = (data: ExportData): string => {
  const { students, teams, behaviors, rewards, banner } = data;
  const jsonState = JSON.stringify({
    students,
    teams,
    behaviors,
    rewards,
    banner,
    exportDate: new Date().toISOString(),
  }).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');

  const styles = getOfflineStyles();
  const body = getOfflineHtmlBody();
  const scripts = getOfflineScripts();

  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Lớp Học Hạnh Phúc - Bản Dùng Trực Tiếp Offline</title>
  <!-- Google Fonts for crisp Vietnamese typography -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet">
  <!-- SheetJS for Excel Import & Export -->
  <script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script>
  <style>
${styles}
  </style>
</head>
<body>
${body}
  <script>
    // Initial data injected from online app
    let appState = ${jsonState};
${scripts}
  </script>
</body>
</html>`;
};
