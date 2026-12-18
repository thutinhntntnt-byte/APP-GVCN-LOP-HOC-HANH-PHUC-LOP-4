export const getOfflineScripts = (): string => `
    // Local State & Audio
    let soundEnabled = true;
    let selectedStudentIds = new Set();
    let currentAwardTarget = null; // 'all' | 'selected' | number (teamId) | studentId
    let currentManageBehaviorsMode = false;
    let currentEditingStudentId = null;
    let currentRedeemingReward = null;
    let currentGardenCategory = 'all';

    // Preset Avatar Libraries
    const AVATAR_PRESETS = [
      'https://api.dicebear.com/7.x/adventurer/svg?seed=Mia&backgroundColor=ffd5dc',
      'https://api.dicebear.com/7.x/adventurer/svg?seed=Felix&backgroundColor=c0eb75',
      'https://api.dicebear.com/7.x/adventurer/svg?seed=Aneka&backgroundColor=d0bfff',
      'https://api.dicebear.com/7.x/adventurer/svg?seed=Oliver&backgroundColor=ffc078',
      'https://api.dicebear.com/7.x/adventurer/svg?seed=Zoe&backgroundColor=99e9f2',
      'https://api.dicebear.com/7.x/adventurer/svg?seed=Leo&backgroundColor=ffec99',
      'https://api.dicebear.com/7.x/adventurer/svg?seed=Lily&backgroundColor=b197fc',
      'https://api.dicebear.com/7.x/adventurer/svg?seed=Alex&backgroundColor=a9e34b',
      'https://api.dicebear.com/7.x/bottts/svg?seed=BaoAn&backgroundColor=ffd5dc',
      'https://api.dicebear.com/7.x/bottts/svg?seed=MinhKhang&backgroundColor=c0eb75',
      'https://api.dicebear.com/7.x/bottts/svg?seed=TueMan&backgroundColor=d0bfff',
      'https://api.dicebear.com/7.x/bottts/svg?seed=GiaBao&backgroundColor=ffc078',
      'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Happy1&backgroundColor=ffd5dc',
      'https://api.dicebear.com/7.x/fun-emoji/svg?seed=SuperStar&backgroundColor=c0eb75',
      'https://api.dicebear.com/7.x/fun-emoji/svg?seed=Champion&backgroundColor=d0bfff',
      'https://api.dicebear.com/7.x/fun-emoji/svg?seed=CoolKid&backgroundColor=ffc078'
    ];

    // Local Storage Persistence
    const STORAGE_KEY = 'lop_hoc_hanh_phuc_offline_data_v1';
    function saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
      } catch (e) {
        console.error('Save state failed', e);
      }
    }

    function loadSavedState() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.students && parsed.students.length > 0) {
            appState = parsed;
          }
        }
      } catch (e) {
        console.error('Load state failed', e);
      }
    }

    // Audio Synthesizer (Zero External Dependencies)
    let audioCtx = null;
    function getAudioContext() {
      if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) audioCtx = new AudioContextClass();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      return audioCtx;
    }

    function playTone(freq, type = 'sine', duration = 0.1, gainVal = 0.1) {
      if (!soundEnabled) return;
      try {
        const ctx = getAudioContext();
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(gainVal, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch (e) {}
    }

    function playSound(type) {
      if (!soundEnabled) return;
      if (type === 'pop') {
        playTone(600, 'sine', 0.08, 0.12);
      } else if (type === 'star') {
        playTone(523.25, 'triangle', 0.1, 0.15);
        setTimeout(() => playTone(659.25, 'triangle', 0.1, 0.15), 60);
        setTimeout(() => playTone(783.99, 'triangle', 0.15, 0.15), 120);
        setTimeout(() => playTone(1046.50, 'triangle', 0.25, 0.18), 180);
      } else if (type === 'water') {
        playTone(440, 'sine', 0.08, 0.1);
        setTimeout(() => playTone(587.33, 'sine', 0.12, 0.12), 80);
      } else if (type === 'weed') {
        playTone(330, 'sawtooth', 0.15, 0.1);
        setTimeout(() => playTone(220, 'sawtooth', 0.2, 0.12), 120);
      } else if (type === 'victory') {
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
          setTimeout(() => playTone(freq, 'triangle', 0.18, 0.2), idx * 80);
        });
      } else if (type === 'reward') {
        playTone(400, 'sine', 0.1, 0.15);
        setTimeout(() => playTone(800, 'sine', 0.2, 0.2), 100);
      } else if (type === 'tick') {
        playTone(800, 'sine', 0.03, 0.08);
      }
    }

    function toggleSound() {
      soundEnabled = !soundEnabled;
      const btn = document.getElementById('soundToggleBtn');
      btn.innerText = soundEnabled ? '🔊 Âm thanh: BẬT' : '🔇 Âm thanh: TẮT';
      if (soundEnabled) playSound('pop');
    }

    // Confetti FX
    function launchConfetti() {
      const canvas = document.getElementById('confettiCanvas');
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      const particles = [];
      const colors = ['#4EBA96', '#FF7D54', '#F59E0B', '#38BDF8', '#EC4899', '#8B5CF6', '#10B981'];

      for (let i = 0; i < 90; i++) {
        particles.push({
          x: canvas.width / 2,
          y: canvas.height / 2,
          r: Math.random() * 6 + 3,
          d: Math.random() * 90,
          color: colors[Math.floor(Math.random() * colors.length)],
          tilt: Math.floor(Math.random() * 10) - 10,
          tiltAngleIncremental: (Math.random() * 0.07) + 0.05,
          tiltAngle: 0,
          vx: (Math.random() - 0.5) * 16,
          vy: (Math.random() - 0.5) * 16 - 3,
          gravity: 0.25,
          alpha: 1
        });
      }

      let animationFrame;
      function draw() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = 0;
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.alpha > 0.01) {
            active++;
            p.tiltAngle += p.tiltAngleIncremental;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.alpha -= 0.015;

            ctx.beginPath();
            ctx.lineWidth = p.r;
            ctx.strokeStyle = p.color;
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.moveTo(p.x + p.tilt + p.r / 2, p.y);
            ctx.lineTo(p.x + p.tilt, p.y + p.tilt + p.r / 2);
            ctx.stroke();
          }
        }
        ctx.globalAlpha = 1;
        if (active > 0) {
          animationFrame = requestAnimationFrame(draw);
        } else {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          cancelAnimationFrame(animationFrame);
        }
      }
      draw();
    }

    // Tab Switching
    function switchTab(tabId) {
      document.querySelectorAll('.tab-pane').forEach(p => p.style.display = 'none');
      document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.mobile-nav-btn').forEach(b => b.classList.remove('active'));

      const targetPane = document.getElementById('tab-' + tabId);
      if (targetPane) targetPane.style.display = 'block';

      const navBtn = document.getElementById('nav-' + tabId);
      if (navBtn) navBtn.classList.add('active');

      const mobBtn = document.getElementById('mob-' + tabId);
      if (mobBtn) mobBtn.classList.add('active');

      playSound('pop');

      if (tabId === 'dashboard') renderDashboard();
      else if (tabId === 'students') renderStudentsTab();
      else if (tabId === 'garden') renderGardenTab();
      else if (tabId === 'teams') renderTeamsTab();
      else if (tabId === 'attendance') renderAttendanceTab();
      else if (tabId === 'rewards') renderRewardsTab();
      else if (tabId === 'hall-of-fame') renderHallOfFameTab();
    }

    // 1. Dashboard Renderer
    function renderDashboard() {
      const students = appState.students || [];
      const totalStudents = students.length;
      const totalStars = students.reduce((acc, s) => acc + (s.stars || 0), 0);
      const totalRewards = students.reduce((acc, s) => acc + ((s.rewards && s.rewards.length) || 0), 0);

      document.getElementById('statTotalStudents').innerText = totalStudents;
      document.getElementById('statTotalStars').innerText = totalStars;
      document.getElementById('statTotalRewards').innerText = totalRewards;

      document.getElementById('navStudentCount').innerText = totalStudents + ' bạn';
      document.getElementById('navTotalStars').innerText = totalStars + ' ⭐';

      // Podium Top 3
      const sorted = [...students].sort((a, b) => (b.stars || 0) - (a.stars || 0));
      const podiumBox = document.getElementById('podiumContainer');
      podiumBox.innerHTML = '';

      if (sorted.length > 0) {
        const top1 = sorted[0];
        const top2 = sorted[1] || null;
        const top3 = sorted[2] || null;

        const makePodiumStep = (s, rank, height, color, label) => {
          if (!s) return '<div style="width: 80px;"></div>';
          return \`
            <div style="display: flex; flex-direction: column; align-items: center; cursor: pointer;" onclick="openStudentDetailModal('\${s.id}')">
              <img src="\${s.avatar}" style="width: 44px; height: 44px; border-radius: 14px; border: 2px solid \${color}; margin-bottom: 6px;" />
              <div style="font-size: 11px; font-weight: 900; color: #0F172A; text-align: center; max-width: 85px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${s.name}</div>
              <div style="font-size: 11px; font-weight: 800; color: #D97706; margin-bottom: 4px;">\${s.stars} ⭐</div>
              <div style="width: 80px; height: \${height}px; background: \${color}; border-radius: 12px 12px 0 0; display: flex; align-items: center; justify-content: center; color: white; font-weight: 900; font-size: 18px; box-shadow: 0 4px 10px rgba(0,0,0,0.1);">
                \${label}
              </div>
            </div>
          \`;
        };

        podiumBox.innerHTML = 
          makePodiumStep(top2, 2, 70, '#94A3B8', '🥈 2') +
          makePodiumStep(top1, 1, 100, '#F59E0B', '👑 1') +
          makePodiumStep(top3, 3, 50, '#FF7D54', '🥉 3');
      }

      // Teams Standings in Dashboard
      const dashTeamsBox = document.getElementById('dashboardTeamsContainer');
      dashTeamsBox.innerHTML = '';
      (appState.teams || []).forEach(team => {
        const teamMembers = students.filter(s => s.teamId === team.id);
        const teamStars = teamMembers.reduce((acc, s) => acc + (s.stars || 0), 0);
        dashTeamsBox.innerHTML += \`
          <div style="display: flex; justify-content: space-between; align-items: center; background: #F8FAFC; padding: 10px 14px; border-radius: 14px; border: 1px solid #E2E8F0;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 20px;">\${team.mascot || '🌱'}</span>
              <div>
                <div style="font-weight: 900; font-size: 13px; color: #0F172A;">\${team.name}</div>
                <div style="font-size: 11px; color: #64748B;">\${teamMembers.length} học sinh</div>
              </div>
            </div>
            <div style="font-weight: 900; font-size: 14px; color: #D97706;">
              \${teamStars} ⭐
            </div>
          </div>
        \`;
      });

      // Birthday Alert in Dashboard
      const today = new Date();
      const currentMonth = today.getMonth() + 1;
      const birthdaysThisMonth = students.filter(s => {
        if (!s.dob) return false;
        const m = parseInt(s.dob.split('-')[1]);
        return m === currentMonth;
      });

      const bdayText = document.getElementById('dashBirthdaySummary');
      const bdayBtn = document.getElementById('birthdayAlertBtn');
      if (birthdaysThisMonth.length > 0) {
        bdayText.innerHTML = 'Tháng ' + currentMonth + ' có <strong>' + birthdaysThisMonth.length + ' bạn</strong> sinh nhật: ' + birthdaysThisMonth.map(s => s.name).slice(0, 3).join(', ') + (birthdaysThisMonth.length > 3 ? '...' : '');
        bdayBtn.style.display = 'inline-flex';
      } else {
        bdayText.innerText = 'Tháng này chưa có sinh nhật nào.';
        bdayBtn.style.display = 'none';
      }
    }

    // 2. Students Tab Renderer
    function renderStudentsTab() {
      const search = (document.getElementById('studentSearchInput')?.value || '').toLowerCase().trim();
      const teamFilter = document.getElementById('studentTeamFilter')?.value || 'all';
      const sortBy = document.getElementById('studentSortBy')?.value || 'name';

      let list = [...(appState.students || [])];

      if (teamFilter !== 'all') {
        list = list.filter(s => s.teamId === parseInt(teamFilter));
      }
      if (search) {
        list = list.filter(s => s.name.toLowerCase().includes(search));
      }

      if (sortBy === 'name') {
        list.sort((a, b) => a.name.localeCompare(b.name, 'vi'));
      } else if (sortBy === 'stars-desc') {
        list.sort((a, b) => (b.stars || 0) - (a.stars || 0));
      } else if (sortBy === 'stars-asc') {
        list.sort((a, b) => (a.stars || 0) - (b.stars || 0));
      } else if (sortBy === 'team') {
        list.sort((a, b) => a.teamId - b.teamId);
      }

      const container = document.getElementById('studentsListContainer');
      container.innerHTML = '';

      if (list.length === 0) {
        container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #94A3B8; font-weight: 700;">Không tìm thấy học sinh nào phù hợp.</div>';
        return;
      }

      list.forEach(s => {
        const isNegative = (s.stars || 0) < 0;
        container.innerHTML += \`
          <div class="student-card">
            <div style="display: flex; gap: 12px; align-items: center; margin-bottom: 12px;">
              <img src="\${s.avatar}" class="avatar-img" onclick="openAvatarPickerForStudent('\${s.id}')" title="Bấm để đổi Avatar" style="cursor: pointer;" />
              <div style="flex: 1; min-width: 0;">
                <div style="font-weight: 900; font-size: 15px; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" onclick="openStudentDetailModal('\${s.id}')" style="cursor: pointer;">
                  \${s.name}
                </div>
                <div style="display: flex; gap: 6px; align-items: center; margin-top: 2px;">
                  <span class="team-pill" style="background: #F1F5F9; color: #475569;">Tổ \${s.teamId}</span>
                  <span style="font-size: 11px; color: #64748B; font-weight: 700;">\${s.role || 'Học sinh'}</span>
                </div>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; background: #F8FAFC; padding: 8px 12px; border-radius: 12px;">
              <span style="font-size: 12px; font-weight: 800; color: #64748B;">Điểm hoa tích lũy:</span>
              <span class="star-pill \${isNegative ? 'negative' : ''}">
                \${isNegative ? '⚠️ ' + s.stars + ' ⭐' : s.stars + ' ⭐'}
              </span>
            </div>

            <div style="display: flex; gap: 6px; justify-content: space-between; align-items: center;">
              <button onclick="quickWaterStudent('\${s.id}')" class="btn btn-sm btn-primary" style="flex: 1; padding: 6px 0;" title="Tưới nước khen thưởng (+3 sao)">
                💧 +3
              </button>
              <button onclick="quickWeedStudent('\${s.id}')" class="btn btn-sm btn-outline" style="flex: 1; padding: 6px 0; color: #E11D48;" title="Nhổ cỏ nhắc nhở (-3 sao)">
                ✂️ -3
              </button>
              <button onclick="openStudentDetailModal('\${s.id}')" class="btn btn-sm btn-outline" style="padding: 6px 10px;" title="Xem chi tiết hồ sơ">
                👁️
              </button>
              <button onclick="openStudentFormModal('\${s.id}')" class="btn btn-sm btn-outline" style="padding: 6px 10px;" title="Sửa thông tin">
                ✏️
              </button>
              <button onclick="deleteStudent('\${s.id}')" class="btn btn-sm btn-outline" style="padding: 6px 10px; color: #E11D48;" title="Xóa học sinh">
                🗑️
              </button>
            </div>
          </div>
        \`;
      });
    }

    // 3. Garden Tab Renderer
    function renderGardenTab() {
      const search = (document.getElementById('gardenSearchInput')?.value || '').toLowerCase().trim();
      const teamFilter = document.getElementById('gardenTeamFilter')?.value || 'all';

      let list = [...(appState.students || [])];
      if (teamFilter !== 'all') {
        list = list.filter(s => s.teamId === parseInt(teamFilter));
      }
      if (search) {
        list = list.filter(s => s.name.toLowerCase().includes(search));
      }

      const container = document.getElementById('gardenStudentsContainer');
      container.innerHTML = '';

      if (list.length === 0) {
        container.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 40px; color: #94A3B8; font-weight: 700;">Không có học sinh nào.</div>';
        return;
      }

      list.forEach(s => {
        const isSelected = selectedStudentIds.has(s.id);
        const isNegative = (s.stars || 0) < 0;

        container.innerHTML += \`
          <div class="student-card \${isSelected ? 'selected' : ''}" onclick="toggleSelectStudent('\${s.id}', event)">
            <div style="display: flex; gap: 10px; align-items: center; margin-bottom: 10px;">
              <input type="checkbox" \${isSelected ? 'checked' : ''} style="width: 18px; height: 18px; cursor: pointer;" onclick="event.stopPropagation(); toggleSelectStudent('\${s.id}')" />
              <img src="\${s.avatar}" class="avatar-img" style="width: 44px; height: 44px;" />
              <div style="flex: 1; min-width: 0;">
                <div style="font-weight: 900; font-size: 14px; color: #0F172A; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">\${s.name}</div>
                <div style="font-size: 11px; color: #64748B;">Tổ \${s.teamId} • \${s.role || 'Thành viên'}</div>
              </div>
            </div>

            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; background: #F8FAFC; padding: 6px 10px; border-radius: 10px;">
              <span style="font-size: 11px; font-weight: 800; color: #64748B;">Hoa điểm:</span>
              <span class="star-pill \${isNegative ? 'negative' : ''}">
                \${isNegative ? '⚠️ ' + s.stars + ' ⭐' : s.stars + ' ⭐'}
              </span>
            </div>

            <div style="display: flex; gap: 6px;">
              <button onclick="event.stopPropagation(); openAwardModal('\${s.id}')" class="btn btn-sm btn-primary" style="flex: 1;">
                ⭐ Chấm Điểm
              </button>
            </div>
          </div>
        \`;
      });

      updateFloatingActionBar();
    }

    function toggleSelectStudent(id, event) {
      if (selectedStudentIds.has(id)) {
        selectedStudentIds.delete(id);
      } else {
        selectedStudentIds.add(id);
      }
      playSound('pop');
      renderGardenTab();
    }

    function selectAllStudentsInGarden(selectAll) {
      if (selectAll) {
        (appState.students || []).forEach(s => selectedStudentIds.add(s.id));
      } else {
        selectedStudentIds.clear();
      }
      playSound('pop');
      renderGardenTab();
    }

    function clearGardenSelection() {
      selectedStudentIds.clear();
      playSound('pop');
      renderGardenTab();
    }

    function updateFloatingActionBar() {
      const bar = document.getElementById('floatingActionBar');
      const count = document.getElementById('selectedStudentsCount');
      if (selectedStudentIds.size > 0) {
        bar.style.display = 'flex';
        count.innerText = selectedStudentIds.size;
      } else {
        bar.style.display = 'none';
      }
    }

    function filterGardenCategory(cat) {
      currentGardenCategory = cat;
      document.querySelectorAll('#gardenCategoryBar .cat-btn').forEach(b => b.classList.remove('active'));
      const activeBtn = Array.from(document.querySelectorAll('#gardenCategoryBar .cat-btn')).find(b => b.getAttribute('onclick')?.includes(cat));
      if (activeBtn) activeBtn.classList.add('active');
      playSound('pop');
      if (document.getElementById('awardModal').classList.contains('active')) {
        renderAwardBehaviors();
      }
    }

    // 4. Teams Tab Renderer
    function renderTeamsTab() {
      const container = document.getElementById('teamsRaceContainer');
      container.innerHTML = '';

      (appState.teams || []).forEach(team => {
        const members = (appState.students || []).filter(s => s.teamId === team.id);
        const totalStars = members.reduce((acc, s) => acc + (s.stars || 0), 0);

        container.innerHTML += \`
          <div class="card" style="border-top: 6px solid \${team.color || '#4EBA96'};">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <span style="font-size: 32px;">\${team.mascot || '🌱'}</span>
                <div>
                  <h3 style="font-size: 16px; font-weight: 900; color: #0F172A;">\${team.name}</h3>
                  <span style="font-size: 11px; color: #64748B;">\${members.length} thành viên</span>
                </div>
              </div>
              <div style="font-size: 20px; font-weight: 900; color: #D97706;">
                \${totalStars} ⭐
              </div>
            </div>

            <div style="display: flex; gap: 8px; margin-bottom: 14px;">
              <button onclick="awardTeamPoints(\${team.id}, 10)" class="btn btn-sm btn-primary" style="flex: 1;">
                🌟 Thưởng Cả Tổ (+10)
              </button>
              <button onclick="awardTeamPoints(\${team.id}, -5)" class="btn btn-sm btn-outline" style="color: #E11D48;">
                Nhắc Nhở (-5)
              </button>
            </div>

            <div style="font-size: 12px; font-weight: 800; color: #475569; margin-bottom: 6px;">Thành viên trong tổ:</div>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              \${members.map(m => \`
                <div style="display: flex; align-items: center; gap: 4px; background: #F1F5F9; padding: 3px 8px; border-radius: 9999px; font-size: 11px; font-weight: 700;">
                  <img src="\${m.avatar}" style="width: 18px; height: 18px; border-radius: 6px;" />
                  <span>\${m.name}</span>
                  <span style="color: #D97706;">(\${m.stars})</span>
                </div>
              \`).join('')}
            </div>
          </div>
        \`;
      });
    }

    function awardTeamPoints(teamId, points) {
      const members = (appState.students || []).filter(s => s.teamId === teamId);
      members.forEach(s => s.stars = (s.stars || 0) + points);
      saveState();
      if (points > 0) {
        playSound('victory');
        launchConfetti();
      } else {
        playSound('weed');
      }
      renderTeamsTab();
      renderDashboard();
    }

    // 5. Attendance Tab Renderer
    function renderAttendanceTab() {
      const todayStr = new Date().toISOString().split('T')[0];
      document.getElementById('attendanceTodayDisplay').innerText = todayStr;

      const tbody = document.getElementById('attendanceTableBody');
      tbody.innerHTML = '';

      (appState.students || []).forEach((s, idx) => {
        const history = s.attendanceHistory || {};
        const status = history[todayStr] || 'present';

        tbody.innerHTML += \`
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 10px 16px; font-weight: 700; color: #94A3B8;">\${idx + 1}</td>
            <td style="padding: 10px 16px;">
              <img src="\${s.avatar}" style="width: 36px; height: 36px; border-radius: 10px;" />
            </td>
            <td style="padding: 10px 16px; font-weight: 900; color: #0F172A;">\${s.name}</td>
            <td style="padding: 10px 16px; font-weight: 700; color: #64748B;">Tổ \${s.teamId}</td>
            <td style="padding: 10px 16px; text-align: center;">
              <select onchange="updateStudentAttendance('\${s.id}', this.value)" style="width: auto; font-weight: 800; padding: 4px 8px; border-radius: 10px;">
                <option value="present" \${status === 'present' ? 'selected' : ''}>✅ Có mặt</option>
                <option value="late" \${status === 'late' ? 'selected' : ''}>⏰ Đi muộn</option>
                <option value="excused" \${status === 'excused' ? 'selected' : ''}>📝 Vắng có phép</option>
                <option value="unexcused" \${status === 'unexcused' ? 'selected' : ''}>❌ Vắng không phép</option>
              </select>
            </td>
          </tr>
        \`;
      });
    }

    function updateStudentAttendance(studentId, status) {
      const s = (appState.students || []).find(st => st.id === studentId);
      if (!s) return;
      if (!s.attendanceHistory) s.attendanceHistory = {};
      const todayStr = new Date().toISOString().split('T')[0];
      s.attendanceHistory[todayStr] = status;
      saveState();
      playSound('pop');
    }

    function markAllAttendance(status) {
      const todayStr = new Date().toISOString().split('T')[0];
      (appState.students || []).forEach(s => {
        if (!s.attendanceHistory) s.attendanceHistory = {};
        s.attendanceHistory[todayStr] = status;
      });
      saveState();
      playSound('star');
      launchConfetti();
      renderAttendanceTab();
    }

    // 6. Rewards Tab Renderer
    function renderRewardsTab() {
      const container = document.getElementById('rewardsGridContainer');
      container.innerHTML = '';

      (appState.rewards || []).forEach(r => {
        container.innerHTML += \`
          <div class="card" style="display: flex; flex-direction: column; justify-content: space-between; border-top: 4px solid #EC4899;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
                <span style="font-size: 32px;">\${r.icon || '🎁'}</span>
                <span style="font-weight: 900; font-size: 15px; color: #D97706; background: #FEF3C7; padding: 4px 10px; border-radius: 10px;">
                  \${r.cost} ⭐
                </span>
              </div>
              <h3 style="font-size: 15px; font-weight: 900; color: #0F172A; margin-bottom: 4px;">\${r.title}</h3>
              <p style="font-size: 12px; color: #64748B; margin-bottom: 12px; line-height: 1.4;">\${r.description || 'Quà tặng khuyến khích măng non'}</p>
            </div>

            <div style="display: flex; gap: 6px;">
              <button onclick="openRedeemModal('\${r.id}')" class="btn btn-sm btn-secondary" style="flex: 1;">
                🎁 Đổi Quà
              </button>
              <button onclick="deleteReward('\${r.id}')" class="btn btn-sm btn-outline" style="color: #E11D48;">
                🗑️
              </button>
            </div>
          </div>
        \`;
      });
    }

    // 7. Hall of Fame Tab Renderer
    function renderHallOfFameTab() {
      const sorted = [...(appState.students || [])].sort((a, b) => (b.stars || 0) - (a.stars || 0));
      const tbody = document.getElementById('hallOfFameTableBody');
      tbody.innerHTML = '';

      sorted.forEach((s, idx) => {
        let medal = idx + 1;
        if (idx === 0) medal = '🥇 1';
        else if (idx === 1) medal = '🥈 2';
        else if (idx === 2) medal = '🥉 3';

        let badge = '🌱 Mầm Non';
        if (s.stars >= 500) badge = '🌸 Vườn Hoa Rực Rỡ';
        else if (s.stars >= 150) badge = '🌳 Cây Lớn';
        else if (s.stars >= 50) badge = '🌿 Cây Nhỏ';

        tbody.innerHTML += \`
          <tr style="border-bottom: 1px solid #F1F5F9;">
            <td style="padding: 10px 14px; font-weight: 900; color: #D97706;">\${medal}</td>
            <td style="padding: 10px 14px; display: flex; align-items: center; gap: 8px;">
              <img src="\${s.avatar}" style="width: 32px; height: 32px; border-radius: 10px;" />
              <span style="font-weight: 900; color: #0F172A;">\${s.name}</span>
            </td>
            <td style="padding: 10px 14px; font-weight: 700; color: #64748B;">Tổ \${s.teamId}</td>
            <td style="padding: 10px 14px; font-weight: 800; color: #059669;">\${badge}</td>
            <td style="padding: 10px 14px; font-weight: 900; color: #D97706; font-size: 14px;">\${s.stars} ⭐</td>
            <td style="padding: 10px 14px; text-align: right;">
              <button onclick="openCertificateModal('\${s.id}')" class="btn btn-sm btn-outline" style="color: #B45309; border-color: #FDE68A; background: #FFFBEB;">
                📜 In Giấy Khen
              </button>
            </td>
          </tr>
        \`;
      });
    }

    // Award Modal & Behaviors
    function openAwardModal(target) {
      currentAwardTarget = target;
      const modal = document.getElementById('awardModal');
      const info = document.getElementById('awardTargetInfo');

      if (target === 'all') {
        info.innerText = 'Áp dụng cho: Toàn bộ học sinh trong lớp (' + (appState.students || []).length + ' bạn)';
      } else if (target === 'selected') {
        info.innerText = 'Áp dụng cho: ' + selectedStudentIds.size + ' học sinh đã chọn';
      } else if (typeof target === 'number') {
        info.innerText = 'Áp dụng cho: Toàn bộ Tổ ' + target;
      } else {
        const s = (appState.students || []).find(st => st.id === target);
        info.innerText = 'Áp dụng cho: ' + (s ? s.name : 'Học sinh');
      }

      renderAwardBehaviors();
      modal.classList.add('active');
      playSound('pop');
    }

    function closeAwardModal() {
      document.getElementById('awardModal').classList.remove('active');
    }

    function renderAwardBehaviors() {
      const posContainer = document.getElementById('posBehaviorsContainer');
      const negContainer = document.getElementById('negBehaviorsContainer');
      posContainer.innerHTML = '';
      negContainer.innerHTML = '';

      let behaviors = appState.behaviors || [];
      if (currentGardenCategory !== 'all') {
        behaviors = behaviors.filter(b => b.category === currentGardenCategory || (currentGardenCategory === 'reminder' && b.type === 'negative'));
      }

      behaviors.forEach(b => {
        const isPos = b.type === 'positive' || (b.points || 0) > 0;
        const ptsText = (isPos ? '+' : '') + b.points;
        const cardHtml = \`
          <div class="behavior-card \${isPos ? '' : 'neg'}" onclick="applyBehavior('\${b.id}')">
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
              <span style="font-size: 22px;">\${b.icon || '⭐'}</span>
              <span style="font-weight: 900; font-size: 13px; color: \${isPos ? '#059669' : '#E11D48'};">\${ptsText} ⭐</span>
            </div>
            <div style="font-size: 12px; font-weight: 800; color: #1E293B; margin-top: 6px;">\${b.title}</div>
            \${currentManageBehaviorsMode ? \`
              <div class="behavior-card-tools" onclick="event.stopPropagation();">
                <button onclick="openBehaviorEditModal('\${b.id}')" class="icon-btn" title="Sửa tiêu chí">✏️</button>
              </div>
            \` : ''}
          </div>
        \`;

        if (isPos) posContainer.innerHTML += cardHtml;
        else negContainer.innerHTML += cardHtml;
      });
    }

    function applyBehavior(behaviorId) {
      const b = (appState.behaviors || []).find(item => item.id === behaviorId);
      if (!b) return;
      applyPointsToTarget(b.points, b.title, b.icon || '⭐', b.type || 'positive');
    }

    function applyCustomPoints() {
      const reason = document.getElementById('customAwardReason').value.trim() || 'Thầy/Cô chấm điểm';
      const pts = parseInt(document.getElementById('customAwardPoints').value);
      if (isNaN(pts) || pts === 0) {
        alert('Vui lòng nhập số sao hợp lệ (khác 0).');
        return;
      }
      applyPointsToTarget(pts, reason, pts > 0 ? '⭐' : '🐛', pts > 0 ? 'positive' : 'negative');
    }

    function applyPointsToTarget(pts, reason, icon, category) {
      const applyToStudent = (s) => {
        s.stars = (s.stars || 0) + pts;
        if (!s.logs) s.logs = [];
        s.logs.unshift({
          id: 'log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          studentId: s.id,
          studentName: s.name,
          points: pts,
          reason,
          category,
          icon,
          timestamp: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) + ' ' + new Date().toLocaleDateString('vi-VN')
        });
      };

      if (currentAwardTarget === 'all') {
        (appState.students || []).forEach(applyToStudent);
      } else if (currentAwardTarget === 'selected') {
        (appState.students || []).forEach(s => {
          if (selectedStudentIds.has(s.id)) applyToStudent(s);
        });
        selectedStudentIds.clear();
      } else if (typeof currentAwardTarget === 'number') {
        (appState.students || []).forEach(s => {
          if (s.teamId === currentAwardTarget) applyToStudent(s);
        });
      } else {
        const s = (appState.students || []).find(st => st.id === currentAwardTarget);
        if (s) applyToStudent(s);
      }

      saveState();
      closeAwardModal();

      if (pts > 0) {
        playSound('star');
        launchConfetti();
      } else {
        playSound('weed');
      }

      renderGardenTab();
      renderDashboard();
      renderStudentsTab();
      renderTeamsTab();
    }

    function quickWaterStudent(studentId) {
      const s = (appState.students || []).find(st => st.id === studentId);
      if (s) {
        s.stars = (s.stars || 0) + 3;
        saveState();
        playSound('water');
        launchConfetti();
        renderStudentsTab();
        renderDashboard();
      }
    }

    function quickWeedStudent(studentId) {
      const s = (appState.students || []).find(st => st.id === studentId);
      if (s) {
        s.stars = (s.stars || 0) - 3;
        saveState();
        playSound('weed');
        renderStudentsTab();
        renderDashboard();
      }
    }

    function toggleManageBehaviorsMode() {
      currentManageBehaviorsMode = !currentManageBehaviorsMode;
      const btn = document.getElementById('manageBehaviorsBtn');
      btn.innerText = currentManageBehaviorsMode ? '✅ Hoàn Tất Sửa' : '⚙️ Quản Lý Tiêu Chí';
      playSound('pop');
      if (document.getElementById('awardModal').classList.contains('active')) {
        renderAwardBehaviors();
      } else {
        openAwardModal('all');
      }
    }

    // Behavior Edit Modal
    function openBehaviorEditModal(behaviorId) {
      const modal = document.getElementById('behaviorEditModal');
      const title = document.getElementById('behaviorEditModalTitle');
      const delBtn = document.getElementById('btnDeleteBehavior');

      if (behaviorId) {
        const b = (appState.behaviors || []).find(item => item.id === behaviorId);
        if (!b) return;
        document.getElementById('behaviorEditId').value = b.id;
        document.getElementById('behaviorEditTitle').value = b.title;
        document.getElementById('behaviorEditPoints').value = Math.abs(b.points);
        document.getElementById('behaviorEditIcon').value = b.icon || '⭐';
        document.getElementById('behaviorEditDesc').value = b.description || '';
        document.getElementById('behaviorEditCategory').value = b.category || 'routine';
        setBehaviorFormType(b.type || (b.points > 0 ? 'positive' : 'negative'));
        title.innerText = 'Chỉnh Sửa Tiêu Chí';
        delBtn.style.display = 'inline-flex';
      } else {
        document.getElementById('behaviorEditId').value = '';
        document.getElementById('behaviorEditTitle').value = '';
        document.getElementById('behaviorEditPoints').value = '5';
        document.getElementById('behaviorEditIcon').value = '⭐';
        document.getElementById('behaviorEditDesc').value = '';
        document.getElementById('behaviorEditCategory').value = 'routine';
        setBehaviorFormType('positive');
        title.innerText = 'Thêm Tiêu Chí Mới';
        delBtn.style.display = 'none';
      }

      modal.classList.add('active');
      playSound('pop');
    }

    function closeBehaviorEditModal() {
      document.getElementById('behaviorEditModal').classList.remove('active');
    }

    function setBehaviorFormType(type) {
      document.getElementById('behaviorEditType').value = type;
      const posBtn = document.getElementById('behTypePosBtn');
      const negBtn = document.getElementById('behTypeNegBtn');
      if (type === 'positive') {
        posBtn.className = 'btn btn-sm btn-primary';
        negBtn.className = 'btn btn-sm btn-outline';
      } else {
        posBtn.className = 'btn btn-sm btn-outline';
        negBtn.className = 'btn btn-sm btn-danger';
      }
    }

    function saveBehaviorForm(e) {
      e.preventDefault();
      const id = document.getElementById('behaviorEditId').value;
      const title = document.getElementById('behaviorEditTitle').value.trim();
      const type = document.getElementById('behaviorEditType').value;
      let pts = parseInt(document.getElementById('behaviorEditPoints').value) || 1;
      if (type === 'negative') pts = -Math.abs(pts);
      else pts = Math.abs(pts);

      const icon = document.getElementById('behaviorEditIcon').value.trim() || '⭐';
      const desc = document.getElementById('behaviorEditDesc').value.trim();
      const cat = document.getElementById('behaviorEditCategory').value;

      if (!appState.behaviors) appState.behaviors = [];

      if (id) {
        const b = appState.behaviors.find(item => item.id === id);
        if (b) {
          b.title = title;
          b.type = type;
          b.points = pts;
          b.icon = icon;
          b.description = desc;
          b.category = cat;
        }
      } else {
        appState.behaviors.push({
          id: 'b_' + Date.now(),
          title,
          type,
          points: pts,
          icon,
          description: desc,
          category: cat
        });
      }

      saveState();
      closeBehaviorEditModal();
      playSound('star');
      renderAwardBehaviors();
    }

    function deleteCurrentEditingBehavior() {
      const id = document.getElementById('behaviorEditId').value;
      if (!id) return;
      if (confirm('Bạn có chắc chắn muốn xóa tiêu chí này?')) {
        appState.behaviors = (appState.behaviors || []).filter(b => b.id !== id);
        saveState();
        closeBehaviorEditModal();
        playSound('weed');
        renderAwardBehaviors();
      }
    }

    // Student Detail Modal
    function openStudentDetailModal(studentId) {
      const s = (appState.students || []).find(st => st.id === studentId);
      if (!s) return;

      const body = document.getElementById('studentDetailBody');
      const isNegative = (s.stars || 0) < 0;

      body.innerHTML = \`
        <div style="display: flex; gap: 16px; align-items: center; margin-bottom: 20px; background: #F8FAFC; padding: 16px; border-radius: 20px;">
          <img src="\${s.avatar}" style="width: 72px; height: 72px; border-radius: 20px; border: 3px solid #4EBA96;" />
          <div>
            <h2 style="font-size: 20px; font-weight: 900; color: #0F172A;">\${s.name}</h2>
            <div style="font-size: 13px; color: #64748B; margin-top: 2px;">
              Tổ \${s.teamId} • \${s.role || 'Thành viên'} • Sinh nhật: \${s.dob || 'Chưa cập nhật'}
            </div>
            <div style="margin-top: 6px; display: flex; gap: 8px; align-items: center;">
              <span class="star-pill \${isNegative ? 'negative' : ''}">\${s.stars} ⭐</span>
              <span style="font-size: 11px; background: #E2E8F0; padding: 2px 8px; border-radius: 6px; font-weight: 800;">Mã PIN: \${s.secretCode || 'Chưa có'}</span>
            </div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 16px;">
          <div style="background: #F0FDF4; border: 1px solid #BBF7D0; padding: 12px; border-radius: 14px;">
            <div style="font-size: 11px; font-weight: 800; color: #166534;">🌱 ƯỚC MƠ</div>
            <div style="font-size: 13px; color: #15803D; font-weight: 700; margin-top: 2px;">\${s.dream || 'Chăm ngoan học giỏi'}</div>
          </div>
          <div style="background: #FEF3C7; border: 1px solid #FDE68A; padding: 12px; border-radius: 14px;">
            <div style="font-size: 11px; font-weight: 800; color: #92400E;">💪 SỞ TRƯỜNG</div>
            <div style="font-size: 13px; color: #B45309; font-weight: 700; margin-top: 2px;">\${s.strength || 'Tích cực phát biểu'}</div>
          </div>
        </div>

        <!-- Teacher Notes Section -->
        <div style="margin-bottom: 16px;">
          <div style="font-size: 13px; font-weight: 800; color: #0F172A; margin-bottom: 8px;">📝 Lời Dặn Của Thầy Cô (GVCN):</div>
          <div style="display: flex; gap: 6px; margin-bottom: 10px;">
            <input type="text" id="newTeacherNoteInput" placeholder="Nhập lời dặn, nhận xét gửi đến học sinh & phụ huynh..." style="flex: 1;" />
            <button onclick="addTeacherNote('\${s.id}')" class="btn btn-sm btn-primary">Lưu Lời Dặn</button>
          </div>
          <div style="max-height: 120px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px;">
            \${((s.notes && s.notes.length > 0) ? s.notes : []).map(n => \`
              <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px 12px; border-radius: 10px; font-size: 12px;">
                <span style="font-weight: 800; color: #059669;">[\${n.date || 'Hôm nay'}]</span> \${n.content}
              </div>
            \`).join('') || '<div style="font-size: 12px; color: #94A3B8;">Chưa có lời dặn nào.</div>'}
          </div>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-top: 14px;">
          <button onclick="openCertificateModal('\${s.id}')" class="btn btn-sm btn-amber">
            📜 Xem Giấy Khen
          </button>
          <button onclick="closeStudentDetailModal()" class="btn btn-sm btn-outline">
            Đóng
          </button>
        </div>
      \`;

      document.getElementById('studentDetailModal').classList.add('active');
      playSound('pop');
    }

    function closeStudentDetailModal() {
      document.getElementById('studentDetailModal').classList.remove('active');
    }

    function addTeacherNote(studentId) {
      const input = document.getElementById('newTeacherNoteInput');
      const text = input?.value?.trim();
      if (!text) return;

      const s = (appState.students || []).find(st => st.id === studentId);
      if (!s) return;
      if (!s.notes) s.notes = [];

      s.notes.unshift({
        id: 'note_' + Date.now(),
        date: new Date().toLocaleDateString('vi-VN'),
        content: text,
        type: 'praise',
        teacherName: appState.banner?.teacherName || 'GVCN'
      });

      saveState();
      playSound('pop');
      openStudentDetailModal(studentId);
    }

    // Student Form Modal (Add / Edit)
    function openStudentFormModal(studentId) {
      currentEditingStudentId = studentId;
      const modal = document.getElementById('studentFormModal');
      const title = document.getElementById('studentFormModalTitle');

      if (studentId) {
        const s = (appState.students || []).find(st => st.id === studentId);
        if (!s) return;
        document.getElementById('formStudentId').value = s.id;
        document.getElementById('formStudentName').value = s.name;
        document.getElementById('formStudentTeam').value = s.teamId;
        document.getElementById('formStudentGender').value = s.gender || 'female';
        document.getElementById('formStudentDob').value = s.dob || '2015-08-14';
        document.getElementById('formStudentStars').value = s.stars || 0;
        document.getElementById('formStudentRole').value = s.role || '';
        document.getElementById('formStudentDream').value = s.dream || '';
        document.getElementById('formStudentStrength').value = s.strength || '';
        document.getElementById('formStudentPin').value = s.secretCode || Math.floor(10000 + Math.random() * 90000);
        document.getElementById('formAvatarUrl').value = s.avatar || AVATAR_PRESETS[0];
        document.getElementById('formAvatarPreview').src = s.avatar || AVATAR_PRESETS[0];
        title.innerText = 'Chỉnh Sửa Hồ Sơ: ' + s.name;
      } else {
        document.getElementById('formStudentId').value = '';
        document.getElementById('formStudentName').value = '';
        document.getElementById('formStudentTeam').value = '1';
        document.getElementById('formStudentGender').value = 'female';
        document.getElementById('formStudentDob').value = '2015-08-14';
        document.getElementById('formStudentStars').value = '100';
        document.getElementById('formStudentRole').value = 'Thành viên chăm ngoan';
        document.getElementById('formStudentDream').value = 'Trở thành con ngoan trò giỏi';
        document.getElementById('formStudentStrength').value = 'Chăm chỉ, tích cực';
        document.getElementById('formStudentPin').value = Math.floor(10000 + Math.random() * 90000).toString();
        const randAvatar = AVATAR_PRESETS[Math.floor(Math.random() * AVATAR_PRESETS.length)];
        document.getElementById('formAvatarUrl').value = randAvatar;
        document.getElementById('formAvatarPreview').src = randAvatar;
        title.innerText = 'Thêm Măng Non Mới';
      }

      modal.classList.add('active');
      playSound('pop');
    }

    function closeStudentFormModal() {
      document.getElementById('studentFormModal').classList.remove('active');
      currentEditingStudentId = null;
    }

    function saveStudentForm(e) {
      e.preventDefault();
      const id = document.getElementById('formStudentId').value;
      const name = document.getElementById('formStudentName').value.trim();
      const teamId = parseInt(document.getElementById('formStudentTeam').value);
      const gender = document.getElementById('formStudentGender').value;
      const dob = document.getElementById('formStudentDob').value;
      const stars = parseInt(document.getElementById('formStudentStars').value) || 0;
      const role = document.getElementById('formStudentRole').value.trim();
      const dream = document.getElementById('formStudentDream').value.trim();
      const strength = document.getElementById('formStudentStrength').value.trim();
      const secretCode = document.getElementById('formStudentPin').value.trim();
      const avatar = document.getElementById('formAvatarUrl').value.trim() || AVATAR_PRESETS[0];

      if (!appState.students) appState.students = [];

      if (id) {
        const s = appState.students.find(st => st.id === id);
        if (s) {
          s.name = name;
          s.teamId = teamId;
          s.gender = gender;
          s.dob = dob;
          s.stars = stars;
          s.role = role;
          s.dream = dream;
          s.strength = strength;
          s.secretCode = secretCode;
          s.avatar = avatar;
        }
      } else {
        appState.students.push({
          id: 'student_' + Date.now(),
          name,
          teamId,
          gender,
          dob,
          stars,
          role,
          dream,
          strength,
          secretCode,
          avatar,
          notes: [],
          logs: [],
          rewards: [],
          attendanceHistory: {}
        });
      }

      saveState();
      closeStudentFormModal();
      playSound('reward');
      launchConfetti();
      renderStudentsTab();
      renderDashboard();
    }

    function deleteStudent(studentId) {
      const s = (appState.students || []).find(st => st.id === studentId);
      if (!s) return;
      if (confirm('Bạn có chắc chắn muốn xóa học sinh ' + s.name + '?')) {
        appState.students = (appState.students || []).filter(st => st.id !== studentId);
        saveState();
        playSound('weed');
        renderStudentsTab();
        renderDashboard();
      }
    }

    // Avatar Picker Modal
    let avatarTargetStudentId = null;
    function openAvatarPickerForStudent(studentId) {
      avatarTargetStudentId = studentId;
      openAvatarPickerModal();
    }

    function openAvatarPickerForCurrentStudent() {
      avatarTargetStudentId = 'form';
      openAvatarPickerModal();
    }

    function openAvatarPickerModal() {
      const modal = document.getElementById('avatarPickerModal');
      const box = document.getElementById('avatarPresetsContainer');
      box.innerHTML = '';

      AVATAR_PRESETS.forEach(url => {
        box.innerHTML += \`
          <img src="\${url}" onclick="selectAvatarUrl('\${url}')" style="width: 54px; height: 54px; border-radius: 16px; border: 2px solid #E2E8F0; cursor: pointer; transition: transform 0.15s ease;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'" />
        \`;
      });

      modal.classList.add('active');
      playSound('pop');
    }

    function closeAvatarPickerModal() {
      document.getElementById('avatarPickerModal').classList.remove('active');
      avatarTargetStudentId = null;
    }

    function selectAvatarUrl(url) {
      if (avatarTargetStudentId === 'form') {
        document.getElementById('formAvatarUrl').value = url;
        document.getElementById('formAvatarPreview').src = url;
      } else if (avatarTargetStudentId) {
        const s = (appState.students || []).find(st => st.id === avatarTargetStudentId);
        if (s) {
          s.avatar = url;
          saveState();
          renderStudentsTab();
          renderDashboard();
        }
      }
      closeAvatarPickerModal();
      playSound('star');
    }

    function selectCustomAvatarUrl() {
      const input = document.getElementById('avatarCustomUrlInput');
      const url = input?.value?.trim();
      if (!url) return;
      selectAvatarUrl(url);
    }

    // ==========================================
    // EXCEL & BATCH IMPORT MODULE (HỒ SƠ MĂNG NON)
    // ==========================================
    let batchParsedList = [];
    let batchActiveTab = 'file';
    let batchImportMode = 'append';

    function openBatchImportModal() {
      const modal = document.getElementById('batchImportModal');
      modal.classList.add('active');
      batchParsedList = [];
      batchActiveTab = 'file';
      switchBatchImportTab('file');
      
      const fileInput = document.getElementById('batchFileInput');
      if (fileInput) fileInput.value = '';
      
      const pasteText = document.getElementById('batchPasteTextarea');
      if (pasteText) pasteText.value = '';
      
      const nameBadge = document.getElementById('batchSelectedFileName');
      if (nameBadge) {
        nameBadge.style.display = 'none';
        nameBadge.innerText = '';
      }
      hideBatchError();
      const currentCount = (appState.students || []).length;
      batchImportMode = currentCount > 0 ? 'append' : 'replace';
      setBatchImportMode(batchImportMode);
      
      const hint = document.getElementById('batchCurrentCountHint');
      if (hint) hint.innerText = 'Lớp hiện đang có ' + currentCount + ' học sinh trong danh sách.';
      
      renderBatchPreviewTable();
      playSound('pop');
    }

    function closeBatchImportModal() {
      document.getElementById('batchImportModal').classList.remove('active');
      batchParsedList = [];
    }

    function switchBatchImportTab(tab) {
      batchActiveTab = tab;
      const fileTabBtn = document.getElementById('batchTabFileBtn');
      const pasteTabBtn = document.getElementById('batchTabPasteBtn');
      const fileContent = document.getElementById('batchTabFileContent');
      const pasteContent = document.getElementById('batchTabPasteContent');

      if (tab === 'file') {
        if (fileTabBtn) fileTabBtn.classList.add('active');
        if (pasteTabBtn) pasteTabBtn.classList.remove('active');
        if (fileContent) fileContent.style.display = 'block';
        if (pasteContent) pasteContent.style.display = 'none';
      } else {
        if (pasteTabBtn) pasteTabBtn.classList.add('active');
        if (fileTabBtn) fileTabBtn.classList.remove('active');
        if (pasteContent) pasteContent.style.display = 'block';
        if (fileContent) fileContent.style.display = 'none';
      }
      playSound('pop');
    }

    function showBatchError(msg) {
      const err = document.getElementById('batchErrorAlert');
      if (err) {
        err.innerText = '⚠️ ' + msg;
        err.style.display = 'block';
      }
      playSound('weed');
    }

    function hideBatchError() {
      const err = document.getElementById('batchErrorAlert');
      if (err) {
        err.style.display = 'none';
        err.innerText = '';
      }
    }

    function getSmartGender(name) {
      if (!name) return 'female';
      const lower = name.toLowerCase();
      const femaleKeywords = ['thị', 'ngọc', 'nhi', 'linh', 'vy', 'mai', 'trang', 'hương', 'lan', 'chi', 'thảo', 'hà', 'phương', 'uyên', 'châu', 'mẫn', 'tâm', 'quỳnh', 'hân', 'my', 'ân', 'tuyết', 'cúc', 'trâm'];
      const maleKeywords = ['văn', 'đức', 'minh', 'huy', 'hoàng', 'bảo', 'duy', 'khang', 'khôi', 'long', 'nam', 'phúc', 'tùng', 'kiên', 'quân', 'hưng', 'bách', 'khoa', 'dũng', 'nguyên', 'hải', 'thắng', 'trọng', 'hùng'];

      for (let i = 0; i < femaleKeywords.length; i++) {
        const kw = femaleKeywords[i];
        if (lower.includes(' ' + kw + ' ') || lower.endsWith(' ' + kw) || lower.startsWith(kw + ' ')) {
          return 'female';
        }
      }
      for (let i = 0; i < maleKeywords.length; i++) {
        const kw = maleKeywords[i];
        if (lower.includes(' ' + kw + ' ') || lower.endsWith(' ' + kw) || lower.startsWith(kw + ' ')) {
          return 'male';
        }
      }
      return Math.random() > 0.5 ? 'male' : 'female';
    }

    function parseDateString(raw) {
      if (!raw) return '2015-08-14';

      if (typeof raw === 'number') {
        try {
          if (window.XLSX && window.XLSX.SSF) {
            const dateObj = window.XLSX.SSF.parse_date_code(raw);
            if (dateObj) {
              const y = dateObj.y || 2015;
              const m = String(dateObj.m || 1).padStart(2, '0');
              const d = String(dateObj.d || 1).padStart(2, '0');
              return y + '-' + m + '-' + d;
            }
          }
          const date = new Date((raw - (25567 + 2)) * 86400 * 1000);
          if (!isNaN(date.getTime())) {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            return y + '-' + m + '-' + d;
          }
        } catch (e) {}
      }

      const str = String(raw).trim();
      if (/^\\d{4}-\\d{2}-\\d{2}$/.test(str)) {
        return str;
      }

      const dmyMatch = str.match(/^(\\d{1,2})[\\/\\-\\.](\\d{1,2})[\\/\\-\\.](\\d{2,4})$/);
      if (dmyMatch) {
        let day = dmyMatch[1].padStart(2, '0');
        let month = dmyMatch[2].padStart(2, '0');
        let year = dmyMatch[3];
        if (year.length === 2) {
          year = Number(year) > 40 ? ('19' + year) : ('20' + year);
        }
        return year + '-' + month + '-' + day;
      }

      return '2015-08-14';
    }

    function createBatchRow(name, genderVal, dobVal, teamVal, roleVal, dreamVal, strengthVal, starsVal, codeVal, index) {
      const cleanName = (name || '').trim();
      let gender = 'female';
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
        const tNum = parseInt(String(teamVal).replace(/\\D/g, ''), 10);
        if (tNum >= 1 && tNum <= 4) {
          teamId = tNum;
        }
      }

      const dob = parseDateString(dobVal);
      const role = (roleVal && String(roleVal).trim()) ? String(roleVal).trim() : 'Thành viên Tổ ' + teamId;
      const dream = (dreamVal && String(dreamVal).trim()) ? String(dreamVal).trim() : 'Con ngoan trò giỏi, tương lai tươi sáng';
      const strength = (strengthVal && String(strengthVal).trim()) ? String(strengthVal).trim() : 'Chăm chỉ, tích cực, vui vẻ';
      const stars = Number(starsVal) > 0 ? Number(starsVal) : 100;
      const secretCode = (codeVal && String(codeVal).length === 5) ? String(codeVal) : Math.floor(10000 + Math.random() * 90000).toString();
      const avatar = AVATAR_PRESETS[index % AVATAR_PRESETS.length];

      return {
        tempId: 'temp_' + Date.now() + '_' + index + '_' + Math.random().toString(36).substr(2, 5),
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
        hasError: !cleanName
      };
    }

    function handleBatchDragOver(e) {
      e.preventDefault();
      const zone = document.getElementById('batchDropZone');
      if (zone) zone.classList.add('dragover');
    }

    function handleBatchDragLeave(e) {
      e.preventDefault();
      const zone = document.getElementById('batchDropZone');
      if (zone) zone.classList.remove('dragover');
    }

    function handleBatchDrop(e) {
      e.preventDefault();
      const zone = document.getElementById('batchDropZone');
      if (zone) zone.classList.remove('dragover');
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        processBatchFile(e.dataTransfer.files[0]);
      }
    }

    function handleBatchFileSelect(e) {
      if (e.target && e.target.files && e.target.files.length > 0) {
        processBatchFile(e.target.files[0]);
      }
    }

    function processBatchFile(file) {
      hideBatchError();
      const fileName = file.name;
      const nameBadge = document.getElementById('batchSelectedFileName');
      if (nameBadge) {
        nameBadge.style.display = 'inline-flex';
        nameBadge.innerHTML = '✅ <strong>Đã chọn tệp:</strong> ' + fileName;
      }

      const isCsvOrText = fileName.endsWith('.csv') || fileName.endsWith('.tsv') || fileName.endsWith('.txt');

      if (isCsvOrText || !window.XLSX) {
        const reader = new FileReader();
        reader.onload = function(evt) {
          try {
            const textContent = evt.target.result;
            parseTextOrCsvContent(textContent);
          } catch (err) {
            showBatchError(err.message || 'Lỗi khi đọc tệp văn bản/CSV.');
          }
        };
        reader.readAsText(file, 'utf-8');
      } else {
        const reader = new FileReader();
        reader.onload = function(evt) {
          try {
            const data = evt.target.result;
            const wb = window.XLSX.read(data, { type: 'binary' });
            const wsName = wb.SheetNames[0];
            const ws = wb.Sheets[wsName];
            const rawData = window.XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
            processRawMatrixData(rawData);
          } catch (err) {
            console.error('XLSX parse error', err);
            const textReader = new FileReader();
            textReader.onload = function(tEvt) {
              parseTextOrCsvContent(tEvt.target.result);
            };
            textReader.readAsText(file, 'utf-8');
          }
        };
        reader.readAsBinaryString(file);
      }
    }

    function parseTextOrCsvContent(text) {
      if (!text || !text.trim()) {
        showBatchError('Tệp tải lên không có nội dung dữ liệu.');
        return;
      }

      const lines = text.split(/\\r?\\n/).map(l => l.trim()).filter(l => l.length > 0);
      if (lines.length === 0) {
        showBatchError('Tệp rỗng.');
        return;
      }

      let delimiter = ',';
      if (lines[0].includes('\\t')) delimiter = '\\t';
      else if (lines[0].includes(';') && lines[0].split(';').length >= 2) delimiter = ';';
      else if (lines[0].includes(',')) delimiter = ',';

      const matrix = lines.map(line => {
        if (delimiter === ',') {
          const result = [];
          let cur = '';
          let inQuote = false;
          for (let i = 0; i < line.length; i++) {
            const ch = line[i];
            if (ch === '"') {
              inQuote = !inQuote;
            } else if (ch === delimiter && !inQuote) {
              result.push(cur.trim());
              cur = '';
            } else {
              cur += ch;
            }
          }
          result.push(cur.trim());
          return result;
        } else {
          return line.split(delimiter).map(c => c.replace(/^[\\"\']|[\\"\']$/g, '').trim());
        }
      });

      processRawMatrixData(matrix);
    }

    function processRawMatrixData(rawData) {
      if (!rawData || rawData.length === 0) {
        showBatchError('Không tìm thấy dữ liệu trong tệp.');
        return;
      }

      let headerRowIndex = -1;
      const colIndexMap = {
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
        secretCode: -1
      };

      for (let r = 0; r < Math.min(10, rawData.length); r++) {
        const row = (rawData[r] || []).map(cell => String(cell || '').trim().toLowerCase());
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

      const newParsed = [];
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
          fullName = (last + ' ' + first).trim();
        } else {
          for (let c = 0; c < row.length; c++) {
            const val = String(row[c] || '').trim();
            if (val && isNaN(Number(val)) && val.length > 2 && !val.includes('/') && !val.includes('-')) {
              fullName = val;
              break;
            }
          }
        }

        if (!fullName || fullName.toLowerCase().includes('họ và tên') || fullName.toLowerCase() === 'stt') {
          continue;
        }

        fullName = fullName.replace(/^\\d+[\\.\\-\\)\\s]+/, '').trim();
        if (!fullName || fullName.length < 2) continue;

        const genderVal = colIndexMap.gender !== -1 ? row[colIndexMap.gender] : undefined;
        const dobVal = colIndexMap.dob !== -1 ? row[colIndexMap.dob] : undefined;
        const teamVal = colIndexMap.team !== -1 ? row[colIndexMap.team] : undefined;
        const roleVal = colIndexMap.role !== -1 ? row[colIndexMap.role] : undefined;
        const dreamVal = colIndexMap.dream !== -1 ? row[colIndexMap.dream] : undefined;
        const strengthVal = colIndexMap.strength !== -1 ? row[colIndexMap.strength] : undefined;
        const starsVal = colIndexMap.stars !== -1 ? row[colIndexMap.stars] : undefined;
        const codeVal = colIndexMap.secretCode !== -1 ? row[colIndexMap.secretCode] : undefined;

        newParsed.push(
          createBatchRow(fullName, genderVal, dobVal, teamVal, roleVal, dreamVal, strengthVal, starsVal, codeVal, newParsed.length)
        );
      }

      if (newParsed.length === 0) {
        showBatchError('Không tìm thấy danh sách học sinh hợp lệ. Vui lòng kiểm tra cột "Họ và tên" trong file.');
        return;
      }

      batchParsedList = newParsed;
      hideBatchError();
      renderBatchPreviewTable();
      playSound('victory');
    }

    function parseBatchPastedText() {
      hideBatchError();
      const text = document.getElementById('batchPasteTextarea').value;
      if (!text || !text.trim()) {
        showBatchError('Vui lòng dán danh sách học sinh vào khung trước.');
        return;
      }
      parseTextOrCsvContent(text);
    }

    function loadSampleBatchData() {
      hideBatchError();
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
        { name: 'Đỗ Phúc Lâm', gender: 'male', dob: '2015-09-30', role: 'Thành viên chăm ngoan', teamId: 4 }
      ];

      batchParsedList = samples.map((s, idx) =>
        createBatchRow(s.name, s.gender, s.dob, s.teamId, s.role, 'Con ngoan trò giỏi', 'Chăm chỉ, tích cực', 100, undefined, idx)
      );

      renderBatchPreviewTable();
      playSound('pop');
    }

    function downloadSampleExcelTemplate() {
      const banner = appState.banner || {};
      const className = (banner.className || 'Lop_Hoc_Hanh_Phuc').replace(/[^a-zA-Z0-9]/g, '_');
      
      const rows = [
        ['STT', 'Họ và tên', 'Giới tính', 'Ngày sinh (dd/mm/yyyy)', 'Tổ (1-4)', 'Nhiệm vụ', 'Ước mơ', 'Sở trường', 'Điểm sao ban đầu', 'Mã PIN'],
        [1, 'Nguyễn Bảo An', 'Nam', '12/09/2015', 1, 'Lớp trưởng gương mẫu', 'Kỹ sư công nghệ', 'Toán nhanh, MC nhí', 100, '58392'],
        [2, 'Lê Yến Nhi', 'Nữ', '14/08/2015', 2, 'Cây cọ nhí tài năng', 'Họa sĩ truyện tranh', 'Vẽ đẹp, kéo đàn hay', 100, '82910'],
        [3, 'Đặng Tuệ Mẫn', 'Nữ', '28/03/2015', 3, 'Thủ lĩnh Sao Xanh', 'Bác sĩ nhi khoa', 'Chăm ngoan, biết lắng nghe', 100, '19472'],
        [4, 'Hoàng Gia Hưng', 'Nam', '19/05/2015', 4, 'Hiệp sĩ việc tốt', 'Phi công vũ trụ', 'Thể thao, võ thuật', 100, '40285'],
        [5, 'Trần Minh Khang', 'Nam', '05/11/2015', 1, 'Tổ trưởng Tổ 1', 'Lập trình viên', 'Cờ vua, bóng đá', 100, '73819'],
        [6, 'Bùi Thảo Linh', 'Nữ', '15/07/2015', 4, 'Quản ca măng non', 'Ca sĩ tài năng', 'Hát hay, múa dẻo', 100, '61928']
      ];

      if (window.XLSX) {
        try {
          const ws = window.XLSX.utils.aoa_to_sheet(rows);
          ws['!cols'] = [
            { wch: 6 },
            { wch: 24 },
            { wch: 12 },
            { wch: 24 },
            { wch: 10 },
            { wch: 26 },
            { wch: 26 },
            { wch: 26 },
            { wch: 18 },
            { wch: 16 }
          ];
          const wb = window.XLSX.utils.book_new();
          window.XLSX.utils.book_append_sheet(wb, ws, 'DanhSachHocSinh');
          window.XLSX.writeFile(wb, 'Mau_Danh_Sach_Mang_Non_' + className + '.xlsx');
          playSound('pop');
          return;
        } catch (e) {
          console.error('XLSX download error', e);
        }
      }

      let csvContent = '\\uFEFF';
      rows.forEach(r => {
        csvContent += r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',') + '\\r\\n';
      });
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Mau_Danh_Sach_Mang_Non_' + className + '.csv';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      playSound('pop');
    }

    function renderBatchPreviewTable() {
      const section = document.getElementById('batchPreviewSection');
      const tbody = document.getElementById('batchPreviewTableBody');
      const statsBadge = document.getElementById('batchSummaryStats');
      const btnCount = document.getElementById('batchBtnCount');

      if (!batchParsedList || batchParsedList.length === 0) {
        if (section) section.style.display = 'none';
        if (tbody) tbody.innerHTML = '';
        if (btnCount) btnCount.innerText = '0';
        return;
      }

      if (section) section.style.display = 'block';
      const maleCount = batchParsedList.filter(r => r.gender === 'male').length;
      const femaleCount = batchParsedList.filter(r => r.gender === 'female').length;
      if (statsBadge) {
        statsBadge.innerText = batchParsedList.length + ' học sinh (' + maleCount + ' Nam, ' + femaleCount + ' Nữ)';
      }
      if (btnCount) btnCount.innerText = batchParsedList.length;

      if (!tbody) return;
      tbody.innerHTML = '';
      batchParsedList.forEach((row, idx) => {
        tbody.innerHTML += \`
          <tr style="border-bottom: 1px solid #F1F5F9; background: \${row.hasError ? '#FFF1F2' : 'white'};">
            <td style="padding: 6px 10px; text-align: center; font-weight: 700; color: #94A3B8;">\${idx + 1}</td>
            <td style="padding: 6px 10px; text-align: center;">
              <img src="\${row.avatar}" style="width: 32px; height: 32px; border-radius: 8px; border: 1px solid #E2E8F0;" />
            </td>
            <td style="padding: 6px 10px;">
              <input 
                type="text" 
                value="\${row.name}" 
                placeholder="Nhập họ và tên..." 
                oninput="updateBatchRow('\${row.tempId}', 'name', this.value)" 
                style="width: 100%; padding: 4px 8px; font-weight: 800; font-size: 12px; border-radius: 8px; border: 1px solid \${row.hasError ? '#F43F5E' : '#CBD5E1'};" 
              />
            </td>
            <td style="padding: 6px 10px;">
              <select onchange="updateBatchRow('\${row.tempId}', 'gender', this.value)" style="width: 100%; padding: 4px 6px; font-weight: 700; font-size: 11px; border-radius: 8px;">
                <option value="male" \${row.gender === 'male' ? 'selected' : ''}>👦 Nam</option>
                <option value="female" \${row.gender === 'female' ? 'selected' : ''}>👧 Nữ</option>
              </select>
            </td>
            <td style="padding: 6px 10px;">
              <input 
                type="date" 
                value="\${row.dob}" 
                onchange="updateBatchRow('\${row.tempId}', 'dob', this.value)" 
                style="width: 100%; padding: 4px 6px; font-size: 11px; font-weight: 700; border-radius: 8px;" 
              />
            </td>
            <td style="padding: 6px 10px;">
              <select onchange="updateBatchRow('\${row.tempId}', 'teamId', parseInt(this.value))" style="width: 100%; padding: 4px 6px; font-weight: 700; font-size: 11px; border-radius: 8px;">
                <option value="1" \${row.teamId === 1 ? 'selected' : ''}>🌱 Tổ 1</option>
                <option value="2" \${row.teamId === 2 ? 'selected' : ''}>🚀 Tổ 2</option>
                <option value="3" \${row.teamId === 3 ? 'selected' : ''}>⭐ Tổ 3</option>
                <option value="4" \${row.teamId === 4 ? 'selected' : ''}>🏆 Tổ 4</option>
              </select>
            </td>
            <td style="padding: 6px 10px;">
              <input 
                type="text" 
                value="\${row.role}" 
                placeholder="Nhiệm vụ..." 
                oninput="updateBatchRow('\${row.tempId}', 'role', this.value)" 
                style="width: 100%; padding: 4px 8px; font-size: 11px; border-radius: 8px;" 
              />
            </td>
            <td style="padding: 6px 10px; text-align: center; font-family: monospace; font-weight: 800; color: #475569;">
              \${row.secretCode}
            </td>
            <td style="padding: 6px 10px; text-align: center;">
              <button type="button" onclick="deleteBatchRow('\${row.tempId}')" class="btn btn-sm" style="background: #FFE4E6; color: #E11D48; padding: 4px 8px; border-radius: 6px;" title="Xóa dòng này">
                ✕
              </button>
            </td>
          </tr>
        \`;
      });
    }

    function updateBatchRow(tempId, field, value) {
      const row = batchParsedList.find(r => r.tempId === tempId);
      if (!row) return;
      row[field] = value;
      if (field === 'name') {
        row.hasError = !String(value).trim();
      }
    }

    function deleteBatchRow(tempId) {
      batchParsedList = batchParsedList.filter(r => r.tempId !== tempId);
      playSound('pop');
      renderBatchPreviewTable();
    }

    function addBatchEmptyRow() {
      const newRow = createBatchRow(
        'Học sinh mới ' + (batchParsedList.length + 1),
        'female',
        '2015-08-14',
        (batchParsedList.length % 4) + 1,
        'Thành viên Tổ ' + ((batchParsedList.length % 4) + 1),
        'Con ngoan trò giỏi',
        'Chăm chỉ',
        100,
        undefined,
        batchParsedList.length
      );
      batchParsedList.push(newRow);
      playSound('pop');
      renderBatchPreviewTable();
    }

    function clearBatchParsedList() {
      if (confirm('Bạn có chắc chắn muốn xóa toàn bộ danh sách xem trước?')) {
        batchParsedList = [];
        const fileInput = document.getElementById('batchFileInput');
        if (fileInput) fileInput.value = '';
        const pasteText = document.getElementById('batchPasteTextarea');
        if (pasteText) pasteText.value = '';
        const nameBadge = document.getElementById('batchSelectedFileName');
        if (nameBadge) {
          nameBadge.style.display = 'none';
          nameBadge.innerText = '';
        }
        playSound('pop');
        renderBatchPreviewTable();
      }
    }

    function setBatchImportMode(mode) {
      batchImportMode = mode;
      const appendLabel = document.getElementById('modeAppendLabel');
      const replaceLabel = document.getElementById('modeReplaceLabel');
      if (mode === 'append') {
        if (appendLabel) appendLabel.classList.add('active');
        if (replaceLabel) replaceLabel.classList.remove('active');
        const rInp = appendLabel ? appendLabel.querySelector('input') : null;
        if (rInp) rInp.checked = true;
      } else {
        if (replaceLabel) replaceLabel.classList.add('active');
        if (appendLabel) appendLabel.classList.remove('active');
        const rInp = replaceLabel ? replaceLabel.querySelector('input') : null;
        if (rInp) rInp.checked = true;
      }
    }

    function confirmBatchImport() {
      const validRows = batchParsedList.filter(r => r.name && r.name.trim().length > 0);
      if (validRows.length === 0) {
        showBatchError('Chưa có học sinh nào hợp lệ để nhập vào lớp.');
        return;
      }

      const banner = appState.banner || {};
      const className = banner.className || 'Lớp Học Hạnh Phúc';
      const teacherName = banner.teacherName || 'GVCN';
      const todayStr = new Date().toISOString().split('T')[0];

      const newStudents = validRows.map((r, idx) => ({
        id: 'student_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).substr(2, 4),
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
            id: 'n_init_' + Date.now() + '_' + idx,
            date: todayStr,
            content: 'Chào mừng con gia nhập ' + className + '!',
            type: 'praise',
            teacherName: teacherName
          }
        ],
        logs: [
          {
            id: 'l_init_' + Date.now() + '_' + idx,
            studentId: 'student_' + Date.now() + '_' + idx,
            studentName: r.name.trim(),
            points: r.stars,
            reason: 'Khởi tạo mầm xanh măng non từ danh sách Excel',
            category: 'positive',
            icon: '🌱',
            timestamp: new Date().toLocaleDateString('vi-VN') + ' 08:00'
          }
        ],
        rewards: [],
        attendanceHistory: {
          [todayStr]: 'present'
        }
      }));

      if (batchImportMode === 'replace') {
        appState.students = newStudents;
      } else {
        if (!appState.students) appState.students = [];
        appState.students = appState.students.concat(newStudents);
      }

      saveState();
      closeBatchImportModal();
      playSound('victory');
      launchConfetti();
      alert('🎉 Đã nhập thành công ' + newStudents.length + ' học sinh vào lớp học (' + (batchImportMode === 'replace' ? 'Thay thế toàn bộ lớp' : 'Thêm tiếp vào danh sách') + ')!');
      renderStudentsTab();
      renderDashboard();
      renderTeamsTab();
      renderAttendanceTab();
    }


    // Birthday Modal
    function openBirthdayModal(studentId) {
      const modal = document.getElementById('birthdayModal');
      const body = document.getElementById('birthdayModalBody');
      const today = new Date();
      const currentMonth = today.getMonth() + 1;

      const birthdays = (appState.students || []).filter(s => {
        if (!s.dob) return false;
        const m = parseInt(s.dob.split('-')[1]);
        return m === currentMonth;
      });

      body.innerHTML = \`
        <div style="font-size: 50px; margin-bottom: 8px;">🎂 🎈 ✨</div>
        <h3 style="font-size: 18px; font-weight: 900; color: #D97706; margin-bottom: 6px;">Bữa Tiệc Sinh Nhật Tháng \${currentMonth}</h3>
        <p style="font-size: 13px; color: #64748B; margin-bottom: 16px;">Chúc các bạn măng non tuổi mới luôn chăm ngoan, học giỏi và ngập tràn niềm vui!</p>

        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 20px; max-height: 200px; overflow-y: auto;">
          \${birthdays.map(s => \`
            <div style="display: flex; justify-content: space-between; align-items: center; background: #FFFBEB; padding: 10px 14px; border-radius: 14px; border: 1px solid #FDE68A;">
              <div style="display: flex; align-items: center; gap: 10px;">
                <img src="\${s.avatar}" style="width: 40px; height: 40px; border-radius: 12px;" />
                <div style="text-align: left;">
                  <div style="font-weight: 900; font-size: 14px; color: #0F172A;">\${s.name}</div>
                  <div style="font-size: 11px; color: #92400E;">Sinh ngày: \${s.dob}</div>
                </div>
              </div>
              <button onclick="giftBirthdayStars('\${s.id}')" class="btn btn-sm btn-primary">
                🎁 Tặng +10 ⭐
              </button>
            </div>
          \`).join('') || '<div style="color: #94A3B8; font-weight: 700;">Tháng này chưa có bạn nào sinh nhật.</div>'}
        </div>

        <button onclick="closeBirthdayModal()" class="btn btn-outline" style="width: 100%;">
          Đóng
        </button>
      \`;

      modal.classList.add('active');
      playSound('victory');
      launchConfetti();
    }

    function closeBirthdayModal() {
      document.getElementById('birthdayModal').classList.remove('active');
    }

    function giftBirthdayStars(studentId) {
      const s = (appState.students || []).find(st => st.id === studentId);
      if (s) {
        s.stars = (s.stars || 0) + 10;
        saveState();
        playSound('star');
        launchConfetti();
        alert('🎉 Đã tặng +10 Sao sinh nhật cho bạn ' + s.name + '!');
        renderDashboard();
        renderStudentsTab();
      }
    }

    // Rewards & Redemptions
    function openRewardFormModal() {
      document.getElementById('rewardFormModal').classList.add('active');
      document.getElementById('rewardFormTitle').value = '';
      document.getElementById('rewardFormCost').value = '50';
      document.getElementById('rewardFormIcon').value = '🎁';
      document.getElementById('rewardFormDesc').value = '';
      playSound('pop');
    }

    function closeRewardFormModal() {
      document.getElementById('rewardFormModal').classList.remove('active');
    }

    function saveRewardForm(e) {
      e.preventDefault();
      const title = document.getElementById('rewardFormTitle').value.trim();
      const cost = parseInt(document.getElementById('rewardFormCost').value) || 10;
      const icon = document.getElementById('rewardFormIcon').value.trim() || '🎁';
      const desc = document.getElementById('rewardFormDesc').value.trim();

      if (!appState.rewards) appState.rewards = [];
      appState.rewards.push({
        id: 'r_' + Date.now(),
        title,
        cost,
        icon,
        description: desc
      });

      saveState();
      closeRewardFormModal();
      playSound('reward');
      launchConfetti();
      renderRewardsTab();
    }

    function deleteReward(rewardId) {
      if (confirm('Bạn có chắc chắn muốn xóa phần quà này?')) {
        appState.rewards = (appState.rewards || []).filter(r => r.id !== rewardId);
        saveState();
        playSound('weed');
        renderRewardsTab();
      }
    }

    function openRedeemModal(rewardId) {
      const r = (appState.rewards || []).find(item => item.id === rewardId);
      if (!r) return;
      currentRedeemingReward = r;

      const modal = document.getElementById('redeemModal');
      const body = document.getElementById('redeemModalBody');

      body.innerHTML = \`
        <div style="text-align: center; margin-bottom: 16px;">
          <span style="font-size: 44px;">\${r.icon || '🎁'}</span>
          <h3 style="font-size: 16px; font-weight: 900; color: #0F172A; margin: 4px 0;">\${r.title}</h3>
          <div style="font-size: 13px; font-weight: 800; color: #D97706;">Chi phí đổi: \${r.cost} ⭐</div>
        </div>

        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 12px; font-weight: 800; color: #334155; margin-bottom: 6px;">
            Chọn học sinh đổi thưởng:
          </label>
          <select id="redeemStudentSelect" style="width: 100%;">
            \${(appState.students || []).map(s => \`
              <option value="\${s.id}" \${(s.stars || 0) < r.cost ? 'disabled' : ''}>
                \${s.name} (Tổ \${s.teamId} • \${s.stars || 0} ⭐) \${(s.stars || 0) < r.cost ? ' - Chưa đủ sao' : ''}
              </option>
            \`).join('')}
          </select>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px;">
          <button onclick="closeRedeemModal()" class="btn btn-outline">Hủy</button>
          <button onclick="confirmRedeemReward()" class="btn btn-primary">Xác Nhận Đổi Quà</button>
        </div>
      \`;

      modal.classList.add('active');
      playSound('pop');
    }

    function closeRedeemModal() {
      document.getElementById('redeemModal').classList.remove('active');
      currentRedeemingReward = null;
    }

    function confirmRedeemReward() {
      if (!currentRedeemingReward) return;
      const studentId = document.getElementById('redeemStudentSelect').value;
      const s = (appState.students || []).find(st => st.id === studentId);
      if (!s) return;

      if ((s.stars || 0) < currentRedeemingReward.cost) {
        alert('Học sinh chưa tích lũy đủ ' + currentRedeemingReward.cost + ' sao để đổi phần quà này.');
        return;
      }

      s.stars -= currentRedeemingReward.cost;
      if (!s.rewards) s.rewards = [];
      s.rewards.unshift({
        id: 'red_' + Date.now(),
        studentId: s.id,
        studentName: s.name,
        rewardId: currentRedeemingReward.id,
        rewardTitle: currentRedeemingReward.title,
        cost: currentRedeemingReward.cost,
        timestamp: new Date().toLocaleDateString('vi-VN')
      });

      saveState();
      closeRedeemModal();
      playSound('victory');
      launchConfetti();
      alert('🎉 Chúc mừng bạn ' + s.name + ' đã đổi thành công phần quà: ' + currentRedeemingReward.title + '!');
      renderRewardsTab();
      renderDashboard();
    }

    // Random Student Picker
    let isRolling = false;
    function startRandomPicker() {
      if (isRolling) return;
      const team = document.getElementById('randomTeamFilter').value;
      let list = appState.students || [];
      if (team !== 'all') {
        list = list.filter(s => s.teamId === parseInt(team));
      }

      if (list.length === 0) {
        alert('Không có học sinh trong phạm vi chọn.');
        return;
      }

      isRolling = true;
      const box = document.getElementById('randomResultBox');
      let count = 0;
      const totalRolls = 25;

      const interval = setInterval(() => {
        const rand = list[Math.floor(Math.random() * list.length)];
        box.innerHTML = \`
          <img src="\${rand.avatar}" style="width: 64px; height: 64px; border-radius: 18px; margin-bottom: 6px;" />
          <div style="font-size: 18px; font-weight: 900; color: #4EBA96;">\${rand.name}</div>
          <div style="font-size: 12px; color: #64748B;">Tổ \${rand.teamId} • \${rand.stars} ⭐</div>
        \`;
        playSound('tick');
        count++;

        if (count >= totalRolls) {
          clearInterval(interval);
          isRolling = false;
          const chosen = list[Math.floor(Math.random() * list.length)];
          box.innerHTML = \`
            <div style="font-size: 32px; margin-bottom: 4px;">🎉</div>
            <img src="\${chosen.avatar}" style="width: 76px; height: 76px; border-radius: 22px; border: 3px solid #4EBA96; margin-bottom: 6px; box-shadow: 0 4px 14px rgba(78,186,150,0.3);" />
            <div style="font-size: 22px; font-weight: 900; color: #0F172A;">\${chosen.name}</div>
            <div style="font-size: 13px; font-weight: 700; color: #0D9488; margin-top: 2px;">Tổ \${chosen.teamId} • \${chosen.stars} ⭐</div>
            <div style="margin-top: 12px; display: flex; gap: 6px;">
              <button onclick="quickWaterStudent('\${chosen.id}'); this.disabled=true; this.innerText='Đã Thưởng +3⭐';" class="btn btn-sm btn-primary">
                🌟 Thưởng +3 ⭐ Ngay
              </button>
            </div>
          \`;
          playSound('victory');
          launchConfetti();
        }
      }, 70);
    }

    // Certificate Generator (Printable)
    function openCertificateModal(studentId) {
      const s = (appState.students || []).find(st => st.id === studentId);
      if (!s) return;

      const certBox = document.getElementById('printableCertificate');
      const banner = appState.banner || {};
      const schoolName = 'TRƯỜNG TIỂU HỌC HẠNH PHÚC';
      const className = banner.className || 'Lớp 5A1';
      const teacherName = banner.teacherName || 'Cô Giáo Chủ Nhiệm';
      const todayStr = 'Ngày ' + new Date().getDate() + ' tháng ' + (new Date().getMonth() + 1) + ' năm ' + new Date().getFullYear();

      certBox.innerHTML = \`
        <div class="cert-container">
          <div style="font-size: 13px; font-weight: 900; letter-spacing: 2px; color: #78350F; text-transform: uppercase; margin-bottom: 2px;">
            CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
          </div>
          <div style="font-size: 11px; font-weight: 700; color: #92400E; margin-bottom: 12px;">
            Độc lập - Tự do - Hạnh phúc
          </div>

          <div style="font-size: 12px; font-weight: 800; color: #B45309; margin-bottom: 6px;">
            \${schoolName} • \${className}
          </div>

          <h1 style="font-size: 32px; font-weight: 900; color: #B45309; text-transform: uppercase; margin: 12px 0 6px; letter-spacing: 1px;">
            GIẤY KHEN HOA ĐIỂM TỐT
          </h1>
          <div style="font-size: 13px; font-style: italic; color: #78350F; margin-bottom: 16px;">
            Tuyên dương thành tích học tập và rèn luyện xuất sắc
          </div>

          <div style="font-size: 14px; color: #1E293B; margin-bottom: 6px;">Trao tặng em:</div>
          <div style="font-size: 26px; font-weight: 900; color: #0F172A; text-transform: uppercase; margin-bottom: 8px;">
            \${s.name}
          </div>
          <div style="font-size: 14px; font-weight: 700; color: #475569; margin-bottom: 16px;">
            Học sinh \${className} • Tổ \${s.teamId}
          </div>

          <div style="background: #FEF3C7; border: 1px solid #FDE68A; border-radius: 12px; padding: 12px; max-width: 500px; margin: 0 auto 24px; font-size: 13px; font-weight: 800; color: #92400E;">
            Đã xuất sắc tích lũy <strong>\${s.stars} ⭐ Bông Hoa Điểm Tốt</strong> trong phong trào thi đua "Con Ngoan Trò Giỏi".
          </div>

          <div style="display: flex; justify-content: space-between; align-items: flex-end; padding: 0 40px;">
            <div style="text-align: center;">
              <div style="font-size: 12px; font-weight: 800; color: #059669; border: 2px dashed #10B981; border-radius: 50%; width: 70px; height: 70px; display: flex; align-items: center; justify-content: center; transform: rotate(-10deg);">
                ĐÃ XÁC NHẬN
              </div>
            </div>
            <div style="text-align: center;">
              <div style="font-size: 11px; font-style: italic; color: #64748B; margin-bottom: 4px;">\${todayStr}</div>
              <div style="font-size: 13px; font-weight: 900; color: #0F172A;">GIÁO VIÊN CHỦ NHIỆM</div>
              <div style="font-size: 16px; font-weight: 900; color: #B45309; margin-top: 32px;">\${teacherName}</div>
            </div>
          </div>
        </div>
      \`;

      document.getElementById('certificateModal').classList.add('active');
      playSound('victory');
    }

    function closeCertificateModal() {
      document.getElementById('certificateModal').classList.remove('active');
    }

    // Weekly Reset
    function openWeeklyResetModal() {
      const modal = document.getElementById('weeklyResetModal');
      document.getElementById('resetScopeSelect').value = 'all';
      updateResetModalStats();
      modal.classList.add('active');
      playSound('pop');
    }

    function closeWeeklyResetModal() {
      document.getElementById('weeklyResetModal').classList.remove('active');
    }

    function updateResetModalStats() {
      const scope = document.getElementById('resetScopeSelect').value;
      const students = appState.students || [];
      const target = scope === 'all' ? students : students.filter(s => s.teamId === parseInt(scope));
      const totalStars = target.reduce((acc, s) => acc + (s.stars || 0), 0);
      document.getElementById('resetModalTotalStars').innerText = totalStars + ' ⭐';
      document.getElementById('resetModalStudentCount').innerText = target.length + ' bạn';
    }

    function confirmWeeklyReset() {
      const scope = document.getElementById('resetScopeSelect').value;
      (appState.students || []).forEach(s => {
        if (scope === 'all' || s.teamId === parseInt(scope)) {
          s.stars = 0;
        }
      });

      saveState();
      closeWeeklyResetModal();
      playSound('victory');
      launchConfetti();
      alert('🎉 Đã reset điểm sao về 0 thành công cho tuần mới!');
      renderGardenTab();
      renderDashboard();
      renderStudentsTab();
      renderTeamsTab();
    }

    // Parent Portal Lookup
    function lookupStudentByPin() {
      const pin = document.getElementById('pinInput')?.value?.trim();
      const resBox = document.getElementById('portalResultContainer');
      if (!pin || pin.length < 5) {
        alert('Vui lòng nhập đúng mã PIN 5 chữ số của học sinh.');
        return;
      }

      const s = (appState.students || []).find(st => st.secretCode === pin);
      if (!s) {
        resBox.innerHTML = '<div style="color: #E11D48; font-weight: 800; text-align: center; padding: 12px;">Không tìm thấy học sinh với mã PIN này. Ba Mẹ vui lòng liên hệ Thầy/Cô.</div>';
        playSound('weed');
        return;
      }

      playSound('victory');
      launchConfetti();
      resBox.innerHTML = \`
        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 16px; padding: 16px; margin-top: 16px;">
          <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
            <img src="\${s.avatar}" style="width: 54px; height: 54px; border-radius: 16px;" />
            <div>
              <div style="font-size: 17px; font-weight: 900; color: #065F46;">\${s.name}</div>
              <div style="font-size: 12px; color: #047857;">Tổ \${s.teamId} • \${s.role || 'Thành viên lớp'}</div>
            </div>
          </div>
          <div style="font-size: 15px; font-weight: 900; color: #D97706; margin-bottom: 8px;">
            ⭐ Điểm Hoa Điểm Tốt Hiện Tại: \${s.stars || 0} sao
          </div>
          <div style="font-size: 12px; color: #374151; line-height: 1.5;">
            🌱 <strong>Ước mơ:</strong> \${s.dream || 'Con ngoan trò giỏi'}<br/>
            💪 <strong>Sở trường:</strong> \${s.strength || 'Chăm chỉ, lễ phép'}
          </div>
        </div>
      \`;
    }

    // Class Settings Modal
    function openClassSettingsModal() {
      const banner = appState.banner || {};
      document.getElementById('settingsClassName').value = banner.className || 'Lớp 5A1';
      document.getElementById('settingsTeacherName').value = banner.teacherName || 'Cô Thu Tình';
      document.getElementById('settingsSlogan').value = banner.slogan || 'Vườn ươm mầm hoa điểm tốt & thi đua khen thưởng';
      document.getElementById('settingsClassLogo').value = banner.classLogo || '';
      document.getElementById('classSettingsModal').classList.add('active');
      playSound('pop');
    }

    function closeClassSettingsModal() {
      document.getElementById('classSettingsModal').classList.remove('active');
    }

    function saveClassSettings(e) {
      e.preventDefault();
      if (!appState.banner) appState.banner = {};
      appState.banner.className = document.getElementById('settingsClassName').value.trim();
      appState.banner.teacherName = document.getElementById('settingsTeacherName').value.trim();
      appState.banner.slogan = document.getElementById('settingsSlogan').value.trim();
      appState.banner.classLogo = document.getElementById('settingsClassLogo').value.trim();

      saveState();
      closeClassSettingsModal();
      playSound('star');
      applyBannerToUI();
    }

    function applyBannerToUI() {
      if (appState.banner) {
        if (appState.banner.className) {
          document.getElementById('topClassText').innerText = appState.banner.className;
          document.getElementById('bannerTitle').innerText = 'Lớp Học Hạnh Phúc – ' + appState.banner.className;
          document.getElementById('dashHeroTitle').innerText = 'Lớp Học Hạnh Phúc – ' + appState.banner.className;
        }
        if (appState.banner.teacherName) {
          document.getElementById('topTeacherText').innerText = 'GVCN: ' + appState.banner.teacherName;
        }
        if (appState.banner.slogan) {
          document.getElementById('bannerSlogan').innerText = appState.banner.slogan;
          document.getElementById('dashHeroSlogan').innerText = appState.banner.slogan;
        }
      }
    }

    // JSON Export & Import
    function exportOfflineJson() {
      playSound('pop');
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appState, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", "Lop_Hoc_Hanh_Phuc_Backup_" + new Date().toISOString().split('T')[0] + ".json");
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
    }

    function handleImportJson(e) {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function(evt) {
        try {
          const parsed = JSON.parse(evt.target.result);
          if (parsed && parsed.students) {
            appState = parsed;
            saveState();
            playSound('victory');
            launchConfetti();
            alert('Đã nhập thành công dữ liệu từ file!');
            location.reload();
          } else {
            alert('File JSON không đúng cấu trúc ứng dụng.');
          }
        } catch(err) {
          alert('Lỗi khi đọc file JSON: ' + err.message);
        }
      };
      reader.readAsText(file);
    }

    // CSV Export
    function exportExcelCsv() {
      playSound('pop');
      let csv = "STT,Họ và tên,Tổ,Điểm sao,Ngày sinh,Nhiệm vụ,Mã PIN\\n";
      (appState.students || []).forEach((s, idx) => {
        csv += \`\${idx + 1},"\${s.name}",Tổ \${s.teamId},\${s.stars || 0},"\${s.dob || ''}","\${s.role || ''}","\${s.secretCode || ''}"\\n\`;
      });

      const blob = new Blob(["\\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", "Bang_Diem_Mang_Non_" + new Date().toISOString().split('T')[0] + ".csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    // Initialize application on DOM load
    document.addEventListener('DOMContentLoaded', () => {
      loadSavedState();
      applyBannerToUI();
      renderDashboard();
    });
`;
