export const getOfflineHtmlBody = (): string => `
  <canvas id="confettiCanvas" style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none; z-index: 999;"></canvas>

  <!-- Top Bar -->
  <div class="topbar">
    <div style="display: flex; align-items: center; gap: 10px;">
      <span class="offline-tag">100% OFFLINE</span>
      <span class="topbar-badge" id="topClassText">Lớp Học Hạnh Phúc</span>
      <span id="topTeacherText" style="opacity: 0.95;">GVCN: Thầy/Cô</span>
    </div>
    <div style="display: flex; align-items: center; gap: 8px;">
      <button onclick="toggleSound()" id="soundToggleBtn" class="btn btn-sm" style="background: rgba(255,255,255,0.2); color: white;">
        🔊 Âm thanh: BẬT
      </button>
      <button onclick="exportOfflineJson()" class="btn btn-sm btn-outline" style="color: #0F172A; background: rgba(255,255,255,0.95);">
        💾 Sao Lưu JSON
      </button>
      <button onclick="document.getElementById('importFileInput').click()" class="btn btn-sm btn-outline" style="color: #0F172A; background: rgba(255,255,255,0.95);">
        📥 Nhập JSON
      </button>
      <input type="file" id="importFileInput" accept=".json" style="display: none;" onchange="handleImportJson(event)" />
    </div>
  </div>

  <!-- Header -->
  <header>
    <div class="brand-group" onclick="switchTab('dashboard')">
      <div class="logo-box" id="headerLogoBox">🌱</div>
      <div>
        <div class="brand-title" id="bannerTitle">Lớp Học Hạnh Phúc</div>
        <div class="brand-sub" id="bannerSlogan">Vườn ươm mầm hoa điểm tốt & thi đua khen thưởng</div>
      </div>
    </div>
    <div style="display: flex; align-items: center; gap: 8px;">
      <button onclick="openClassSettingsModal()" class="btn btn-sm btn-outline" title="Chỉnh sửa thông tin lớp học, GVCN, logo">
        ⚙️ Thiết Lập Lớp
      </button>
      <button onclick="openBirthdayModal(null)" id="birthdayAlertBtn" class="btn btn-sm btn-amber" style="display: none;">
        🎂 Sinh Nhật Hôm Nay!
      </button>
    </div>
  </header>

  <!-- App Layout -->
  <div class="app-layout">
    <!-- Sidebar Navigation -->
    <aside class="sidebar">
      <div>
        <div class="sidebar-section-title">HỌC TẬP & RÈN LUYỆN</div>
        <div class="sidebar-nav-list">
          <button class="nav-btn active" onclick="switchTab('dashboard')" id="nav-dashboard">
            <span class="nav-left"><span>🏠</span><span>Bảng Tin Lớp Học</span></span>
          </button>
          <button class="nav-btn" onclick="switchTab('students')" id="nav-students">
            <span class="nav-left"><span>👥</span><span>Hồ Sơ Măng Non</span></span>
            <span class="nav-badge" id="navStudentCount">0 bạn</span>
          </button>
          <button class="nav-btn" onclick="switchTab('garden')" id="nav-garden">
            <span class="nav-left"><span>🌸</span><span>Vườn Hoa Điểm Tốt</span></span>
            <span class="nav-badge" id="navTotalStars">0 ⭐</span>
          </button>
          <button class="nav-btn" onclick="switchTab('teams')" id="nav-teams">
            <span class="nav-left"><span>🏆</span><span>Đường Đua Thi Đua</span></span>
            <span class="nav-badge">4 Tổ</span>
          </button>
        </div>
      </div>

      <div>
        <div class="sidebar-section-title">HOẠT ĐỘNG & KHEN THƯỞNG</div>
        <div class="sidebar-nav-list">
          <button class="nav-btn" onclick="switchTab('attendance')" id="nav-attendance">
            <span class="nav-left"><span>📋</span><span>Chuyên Cần & Điểm Danh</span></span>
          </button>
          <button class="nav-btn" onclick="switchTab('rewards')" id="nav-rewards">
            <span class="nav-left"><span>🎁</span><span>Cửa Hàng Đổi Thưởng</span></span>
          </button>
          <button class="nav-btn" onclick="switchTab('random')" id="nav-random">
            <span class="nav-left"><span>🎲</span><span>Gọi Tên Ngẫu Nhiên</span></span>
          </button>
          <button class="nav-btn" onclick="switchTab('hall-of-fame')" id="nav-hall-of-fame">
            <span class="nav-left"><span>👑</span><span>Bảng Vàng & Giấy Khen</span></span>
            <span class="nav-badge">Top 10</span>
          </button>
          <button class="nav-btn" onclick="switchTab('portal')" id="nav-portal">
            <span class="nav-left"><span>👨‍👩‍👧</span><span>Cổng Tra Cứu Phụ Huynh</span></span>
          </button>
        </div>
      </div>

      <!-- Quick Summary Card -->
      <div style="margin-top: auto; padding: 14px; background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 16px;">
        <div style="font-size: 11px; font-weight: 800; color: #166534; margin-bottom: 4px;">🌱 VƯỜN ƯƠM TIỂU HỌC</div>
        <div style="font-size: 11px; color: #15803D; line-height: 1.4;">
          Tự động lưu dữ liệu vào máy tính. Không lo mất điểm khi tắt trình duyệt!
        </div>
      </div>
    </aside>

    <!-- Main Content Workspace -->
    <main class="workspace">
      <!-- 1. DASHBOARD -->
      <div id="tab-dashboard" class="tab-pane">
        <!-- Banner Hero Card -->
        <div class="card" style="background: linear-gradient(135deg, #4EBA96, #2fa37f, #FF7D54); color: white; margin-bottom: 20px; position: relative; overflow: hidden;">
          <div style="position: relative; z-index: 2;">
            <span style="font-size: 11px; font-weight: 900; background: rgba(255,255,255,0.25); padding: 3px 10px; border-radius: 9999px; text-transform: uppercase;">
              Chủ Điểm Tháng: Bông Hoa Tặng Thầy Cô
            </span>
            <h2 style="font-size: 24px; font-weight: 900; margin: 10px 0 4px;" id="dashHeroTitle">Lớp Học Hạnh Phúc</h2>
            <p style="font-size: 13px; opacity: 0.95;" id="dashHeroSlogan">Cùng nhau thi đua hoa điểm tốt, chăm ngoan học giỏi mỗi ngày</p>
          </div>
        </div>

        <!-- 4 Stats Cards -->
        <div class="grid-4" style="margin-bottom: 20px;">
          <div class="card" style="display: flex; align-items: center; gap: 14px;">
            <div style="width: 50px; height: 50px; border-radius: 16px; background: #ECFDF5; color: #059669; display: flex; align-items: center; justify-content: center; font-size: 26px;">👥</div>
            <div>
              <div style="font-size: 24px; font-weight: 900; color: #065F46;" id="statTotalStudents">0</div>
              <div style="font-size: 12px; font-weight: 800; color: #64748B;">Tổng Măng Non</div>
            </div>
          </div>

          <div class="card" style="display: flex; align-items: center; gap: 14px;">
            <div style="width: 50px; height: 50px; border-radius: 16px; background: #FEF3C7; color: #D97706; display: flex; align-items: center; justify-content: center; font-size: 26px;">⭐</div>
            <div>
              <div style="font-size: 24px; font-weight: 900; color: #B45309;" id="statTotalStars">0</div>
              <div style="font-size: 12px; font-weight: 800; color: #64748B;">Hoa Điểm Cả Lớp</div>
            </div>
          </div>

          <div class="card" style="display: flex; align-items: center; gap: 14px;">
            <div style="width: 50px; height: 50px; border-radius: 16px; background: #E0F2FE; color: #0284C7; display: flex; align-items: center; justify-content: center; font-size: 26px;">📅</div>
            <div>
              <div style="font-size: 24px; font-weight: 900; color: #0369A1;" id="statAttendanceRate">100%</div>
              <div style="font-size: 12px; font-weight: 800; color: #64748B;">Chuyên Cần Hôm Nay</div>
            </div>
          </div>

          <div class="card" style="display: flex; align-items: center; gap: 14px;">
            <div style="width: 50px; height: 50px; border-radius: 16px; background: #FCE7F3; color: #DB2777; display: flex; align-items: center; justify-content: center; font-size: 26px;">🎁</div>
            <div>
              <div style="font-size: 24px; font-weight: 900; color: #BE185D;" id="statTotalRewards">0</div>
              <div style="font-size: 12px; font-weight: 800; color: #64748B;">Lượt Đổi Quà</div>
            </div>
          </div>
        </div>

        <!-- Podium & 4 Teams -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 20px; margin-bottom: 20px;">
          <!-- Top 3 Podium -->
          <div class="card">
            <h3 style="font-size: 16px; font-weight: 900; color: #0F172A; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
              <span>👑</span> Bục Vinh Quang Top 3 Sao
            </h3>
            <div id="podiumContainer" style="display: flex; justify-content: center; align-items: flex-end; gap: 14px; min-height: 190px;"></div>
          </div>

          <!-- 4 Teams Standings -->
          <div class="card">
            <h3 style="font-size: 16px; font-weight: 900; color: #0F172A; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
              <span>🏆</span> Bảng Điểm 4 Tổ Thi Đua
            </h3>
            <div id="dashboardTeamsContainer" style="display: flex; flex-direction: column; gap: 10px;"></div>
          </div>
        </div>

        <!-- Birthday Alerts in Dashboard -->
        <div class="card" style="border-left: 4px solid #F59E0B; background: #FFFBEB;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 28px;">🎂</span>
              <div>
                <div style="font-size: 14px; font-weight: 900; color: #92400E;">Góc Sinh Nhật Măng Non</div>
                <div style="font-size: 12px; color: #B45309;" id="dashBirthdaySummary">Đang tải thông tin sinh nhật...</div>
              </div>
            </div>
            <button onclick="openBirthdayModal(null)" class="btn btn-sm btn-amber">
              🎉 Mở Tiệc Sinh Nhật
            </button>
          </div>
        </div>
      </div>

      <!-- 2. STUDENTS TAB (HỒ SƠ MĂNG NON) -->
      <div id="tab-students" class="tab-pane" style="display: none;">
        <div class="card" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 1;">
            <input type="text" id="studentSearchInput" placeholder="🔍 Tìm kiếm họ tên học sinh..." oninput="renderStudentsTab()" style="max-width: 260px;" />
            <select id="studentTeamFilter" onchange="renderStudentsTab()" style="width: auto; font-weight: 700;">
              <option value="all">Tất cả 4 Tổ</option>
              <option value="1">Tổ 1</option>
              <option value="2">Tổ 2</option>
              <option value="3">Tổ 3</option>
              <option value="4">Tổ 4</option>
            </select>
            <select id="studentSortBy" onchange="renderStudentsTab()" style="width: auto; font-weight: 700;">
              <option value="name">Sắp xếp: Tên A-Z</option>
              <option value="stars-desc">Sao: Cao đến Thấp</option>
              <option value="stars-asc">Sao: Thấp đến Cao</option>
              <option value="team">Theo Tổ</option>
            </select>
          </div>
          <div style="display: flex; gap: 8px;">
            <button onclick="openBatchImportModal()" class="btn btn-outline" style="color: #065F46; background: #ECFDF5; border-color: #A7F3D0; font-weight: 800;">
              📊 Nhập File Excel / CSV
            </button>
            <button onclick="openStudentFormModal(null)" class="btn btn-primary">
              ➕ Thêm Học Sinh Mới
            </button>
          </div>
        </div>

        <div class="grid-students" id="studentsListContainer"></div>
      </div>

      <!-- 3. GARDEN TAB (VƯỜN HOA ĐIỂM TỐT) -->
      <div id="tab-garden" class="tab-pane" style="display: none;">
        <!-- Controls & Filter -->
        <div class="card" style="margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; margin-bottom: 14px;">
            <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap; flex: 1;">
              <input type="text" id="gardenSearchInput" placeholder="🔍 Tìm học sinh chấm điểm..." oninput="renderGardenTab()" style="max-width: 240px;" />
              <select id="gardenTeamFilter" onchange="renderGardenTab()" style="width: auto; font-weight: 700;">
                <option value="all">Tất cả 4 Tổ</option>
                <option value="1">Tổ 1</option>
                <option value="2">Tổ 2</option>
                <option value="3">Tổ 3</option>
                <option value="4">Tổ 4</option>
              </select>
              <button onclick="selectAllStudentsInGarden(true)" class="btn btn-sm btn-outline">
                ☑️ Chọn Tất Cả
              </button>
              <button onclick="selectAllStudentsInGarden(false)" class="btn btn-sm btn-outline">
                ⬜ Bỏ Chọn
              </button>
            </div>

            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button onclick="toggleManageBehaviorsMode()" id="manageBehaviorsBtn" class="btn btn-sm btn-outline">
                ⚙️ Quản Lý Tiêu Chí
              </button>
              <button onclick="openBehaviorEditModal(null)" class="btn btn-sm btn-outline">
                ➕ Thêm Tiêu Chí
              </button>
              <button onclick="openWeeklyResetModal()" class="btn btn-sm btn-danger" title="Đặt lại số sao về 0 cho tuần mới">
                🔄 Reset Tuần
              </button>
              <button onclick="exportExcelCsv()" class="btn btn-sm btn-outline">
                📊 Xuất CSV
              </button>
            </div>
          </div>

          <!-- Category filter buttons -->
          <div class="category-bar" id="gardenCategoryBar">
            <button class="cat-btn active" onclick="filterGardenCategory('all')">Tất cả tiêu chí</button>
            <button class="cat-btn" onclick="filterGardenCategory('routine')">📚 Nền nếp học tập</button>
            <button class="cat-btn" onclick="filterGardenCategory('oral_test')">🗣️ Kiểm tra miệng</button>
            <button class="cat-btn" onclick="filterGardenCategory('exam')">📝 Kiểm tra học kì</button>
            <button class="cat-btn" onclick="filterGardenCategory('activities')">🏆 Phong trào / Hoạt động</button>
            <button class="cat-btn" onclick="filterGardenCategory('good_deed')">🤝 Việc tốt</button>
            <button class="cat-btn" onclick="filterGardenCategory('reminder')">🐛 Nhắc nhở / Bắt sâu</button>
          </div>
        </div>

        <!-- Student Cards Grid for Garden -->
        <div class="grid-students" id="gardenStudentsContainer"></div>
      </div>

      <!-- 4. TEAMS TAB (ĐƯỜNG ĐUA THI ĐUA) -->
      <div id="tab-teams" class="tab-pane" style="display: none;">
        <div class="card" style="background: linear-gradient(135deg, #FF7D54, #F59E0B, #4EBA96); color: white; margin-bottom: 20px;">
          <h2 style="font-size: 22px; font-weight: 900; margin-bottom: 6px;">Đường Đua 4 Tổ Thi Đua</h2>
          <p style="font-size: 13px; opacity: 0.95;">Tổ 1 • Tổ 2 • Tổ 3 • Tổ 4 cùng nhau rèn luyện chăm ngoan, đoàn kết</p>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;" id="teamsRaceContainer"></div>
      </div>

      <!-- 5. ATTENDANCE TAB (CHUYÊN CẦN & ĐIỂM DANH) -->
      <div id="tab-attendance" class="tab-pane" style="display: none;">
        <div class="card" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div>
            <h2 style="font-size: 18px; font-weight: 900; color: #0F172A;">Điểm Danh Chuyên Cần</h2>
            <p style="font-size: 12px; color: #64748B;">Hôm nay: <strong id="attendanceTodayDisplay"></strong></p>
          </div>
          <div style="display: flex; gap: 8px;">
            <button onclick="markAllAttendance('present')" class="btn btn-primary">
              ✅ Tất Cả Có Mặt
            </button>
          </div>
        </div>

        <div class="card" style="overflow-x: auto;">
          <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
            <thead>
              <tr style="background: #F8FAFC; border-bottom: 2px solid #E2E8F0;">
                <th style="padding: 12px 16px;">STT</th>
                <th style="padding: 12px 16px;">Ảnh</th>
                <th style="padding: 12px 16px;">Họ Và Tên</th>
                <th style="padding: 12px 16px;">Tổ</th>
                <th style="padding: 12px 16px; text-align: center;">Trạng Thái</th>
              </tr>
            </thead>
            <tbody id="attendanceTableBody"></tbody>
          </table>
        </div>
      </div>

      <!-- 6. REWARDS TAB (CỬA HÀNG ĐỔI THƯỞNG) -->
      <div id="tab-rewards" class="tab-pane" style="display: none;">
        <div class="card" style="margin-bottom: 20px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
          <div>
            <h2 style="font-size: 18px; font-weight: 900; color: #0F172A;">Cửa Hàng Đổi Thưởng</h2>
            <p style="font-size: 12px; color: #64748B;">Tích lũy hoa điểm tốt để đổi quà tặng khích lệ</p>
          </div>
          <button onclick="openRewardFormModal()" class="btn btn-secondary">
            ➕ Thêm Quà Mới
          </button>
        </div>
        <div class="grid-4" id="rewardsGridContainer"></div>
      </div>

      <!-- 7. RANDOM PICKER TAB (GỌI TÊN NGẪU NHIÊN) -->
      <div id="tab-random" class="tab-pane" style="display: none;">
        <div class="card" style="max-width: 650px; margin: 0 auto; text-align: center; padding: 36px 20px;">
          <div style="font-size: 48px; margin-bottom: 10px;">🎲</div>
          <h2 style="font-size: 22px; font-weight: 900; color: #0F172A; margin-bottom: 8px;">Vòng Quay May Mắn / Gọi Tên</h2>
          <p style="font-size: 13px; color: #64748B; margin-bottom: 20px;">Rút thăm ngẫu nhiên trả lời bài, làm việc tốt hoặc nhận quà bất ngờ</p>

          <div style="display: flex; justify-content: center; gap: 10px; margin-bottom: 20px;">
            <select id="randomTeamFilter" style="width: auto; font-weight: 800;">
              <option value="all">Toàn bộ lớp học</option>
              <option value="1">Chỉ Tổ 1</option>
              <option value="2">Chỉ Tổ 2</option>
              <option value="3">Chỉ Tổ 3</option>
              <option value="4">Chỉ Tổ 4</option>
            </select>
          </div>

          <div id="randomResultBox" style="min-height: 150px; background: #F8FAFC; border: 2px dashed #CBD5E1; border-radius: 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; margin-bottom: 24px; padding: 20px;">
            <div style="font-size: 14px; color: #94A3B8; font-weight: 700;">Nhấn nút bên dưới để bắt đầu quay!</div>
          </div>

          <div style="display: flex; justify-content: center; gap: 12px;">
            <button onclick="startRandomPicker()" class="btn btn-primary" style="padding: 12px 32px; font-size: 16px; border-radius: 18px;">
              ✨ Bắt Đầu Quay Tên
            </button>
          </div>
        </div>
      </div>

      <!-- 8. HALL OF FAME TAB (BẢNG VÀNG & GIẤY KHEN) -->
      <div id="tab-hall-of-fame" class="tab-pane" style="display: none;">
        <div class="card" style="margin-bottom: 20px; background: linear-gradient(135deg, #F59E0B, #D97706, #FF7D54); color: white;">
          <h2 style="font-size: 22px; font-weight: 900; margin-bottom: 6px;">Bảng Vàng Danh Dự & Trao Giấy Khen</h2>
          <p style="font-size: 13px; opacity: 0.95;">Tôn vinh các bạn măng non xuất sắc đạt nhiều hoa điểm tốt nhất</p>
        </div>

        <!-- Milestones Guide -->
        <div class="grid-4" style="margin-bottom: 20px;">
          <div class="card" style="border-top: 4px solid #10B981; text-align: center;">
            <div style="font-size: 28px;">🌱</div>
            <div style="font-weight: 900; font-size: 14px; color: #065F46; margin: 4px 0;">Mầm Non</div>
            <div style="font-size: 11px; color: #64748B;">0 - 49 Sao</div>
          </div>
          <div class="card" style="border-top: 4px solid #38BDF8; text-align: center;">
            <div style="font-size: 28px;">🌿</div>
            <div style="font-weight: 900; font-size: 14px; color: #0369A1; margin: 4px 0;">Cây Nhỏ Chăm Ngoan</div>
            <div style="font-size: 11px; color: #64748B;">50 - 149 Sao</div>
          </div>
          <div class="card" style="border-top: 4px solid #8B5CF6; text-align: center;">
            <div style="font-size: 28px;">🌳</div>
            <div style="font-weight: 900; font-size: 14px; color: #6B21A8; margin: 4px 0;">Cây Lớn Vững Vàng</div>
            <div style="font-size: 11px; color: #64748B;">150 - 499 Sao</div>
          </div>
          <div class="card" style="border-top: 4px solid #EC4899; text-align: center;">
            <div style="font-size: 28px;">🌸</div>
            <div style="font-weight: 900; font-size: 14px; color: #9D174D; margin: 4px 0;">Vườn Hoa Rực Rỡ</div>
            <div style="font-size: 11px; color: #64748B;">500+ Sao</div>
          </div>
        </div>

        <!-- Top 10 Table with Certificate action -->
        <div class="card">
          <h3 style="font-size: 16px; font-weight: 900; color: #0F172A; margin-bottom: 16px;">Top Măng Non Xuất Sắc Toàn Lớp</h3>
          <div style="overflow-x: auto;">
            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 13px;">
              <thead>
                <tr style="background: #F8FAFC; border-bottom: 2px solid #E2E8F0;">
                  <th style="padding: 10px 14px;">Hạng</th>
                  <th style="padding: 10px 14px;">Học Sinh</th>
                  <th style="padding: 10px 14px;">Tổ</th>
                  <th style="padding: 10px 14px;">Cấp Bậc</th>
                  <th style="padding: 10px 14px;">Tổng Sao</th>
                  <th style="padding: 10px 14px; text-align: right;">Giấy Khen</th>
                </tr>
              </thead>
              <tbody id="hallOfFameTableBody"></tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- 9. PARENT PORTAL TAB -->
      <div id="tab-portal" class="tab-pane" style="display: none;">
        <div class="card" style="max-width: 520px; margin: 0 auto; text-align: center; padding: 32px 20px;">
          <div style="font-size: 42px; margin-bottom: 10px;">👨‍👩‍👧</div>
          <h2 style="font-size: 20px; font-weight: 900; color: #0F172A; margin-bottom: 6px;">Cổng Tra Cứu Dành Cho Phụ Huynh</h2>
          <p style="font-size: 12px; color: #64748B; margin-bottom: 20px;">Nhập mã PIN 5 chữ số bí mật của con để xem kết quả rèn luyện</p>

          <div style="display: flex; gap: 8px; justify-content: center; margin-bottom: 20px;">
            <input type="password" id="pinInput" maxlength="5" placeholder="Mã PIN 5 số" style="padding: 10px 16px; font-size: 18px; font-weight: 900; text-align: center; letter-spacing: 4px; border: 2px solid #CBD5E1; border-radius: 14px; width: 180px;" />
            <button onclick="lookupStudentByPin()" class="btn btn-primary">
              Tra Cứu
            </button>
          </div>

          <div id="portalResultContainer" style="text-align: left;"></div>
        </div>
      </div>
    </main>
  </div>

  <!-- Mobile Bottom Navigation -->
  <div class="mobile-nav">
    <button class="mobile-nav-btn active" onclick="switchTab('dashboard')" id="mob-dashboard">
      <span>🏠</span><span>Bảng Tin</span>
    </button>
    <button class="mobile-nav-btn" onclick="switchTab('students')" id="mob-students">
      <span>👥</span><span>Măng Non</span>
    </button>
    <button class="mobile-nav-btn" onclick="switchTab('garden')" id="mob-garden">
      <span>🌸</span><span>Vườn Hoa</span>
    </button>
    <button class="mobile-nav-btn" onclick="switchTab('attendance')" id="mob-attendance">
      <span>📋</span><span>Điểm Danh</span>
    </button>
    <button class="mobile-nav-btn" onclick="switchTab('rewards')" id="mob-rewards">
      <span>🎁</span><span>Đổi Quà</span>
    </button>
    <button class="mobile-nav-btn" onclick="switchTab('hall-of-fame')" id="mob-hall-of-fame">
      <span>👑</span><span>Vinh Danh</span>
    </button>
  </div>

  <!-- Floating Selection Action Bar -->
  <div class="floating-strip" id="floatingActionBar" style="display: none;">
    <div style="font-weight: 800; font-size: 13px;">
      Đã chọn: <span id="selectedStudentsCount" style="color: #4EBA96; font-weight: 900;">0</span> học sinh
    </div>
    <div style="display: flex; gap: 8px;">
      <button onclick="openAwardModal('selected')" class="btn btn-sm btn-primary">
        ⭐ Chấm Điểm
      </button>
      <button onclick="clearGardenSelection()" class="btn btn-sm btn-outline" style="color: white; border-color: #475569; background: #1E293B;">
        ✕ Hủy Chọn
      </button>
    </div>
  </div>

  <!-- ALL MODALS IN OFFLINE RUNTIME -->

  <!-- Modal 1: Award Modal -->
  <div class="modal-overlay" id="awardModal">
    <div class="modal-content">
      <div class="modal-header">
        <div style="font-weight: 900; font-size: 16px;" id="awardModalTitle">⭐ Chấm Điểm Hoa Điểm Tốt</div>
        <button onclick="closeAwardModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <div class="modal-body">
        <div id="awardTargetInfo" style="font-size: 13px; font-weight: 700; color: #475569; margin-bottom: 12px;"></div>

        <!-- Custom points input -->
        <div style="background: #F8FAFC; border: 1px solid #E2E8F0; padding: 12px; border-radius: 14px; margin-bottom: 14px; display: flex; gap: 8px; align-items: center;">
          <input type="text" id="customAwardReason" placeholder="Lý do cộng / trừ điểm tùy ý..." style="flex: 1;" />
          <input type="number" id="customAwardPoints" placeholder="Số sao (+ hoặc -)" style="width: 110px;" />
          <button onclick="applyCustomPoints()" class="btn btn-sm btn-primary">Áp Dụng</button>
        </div>

        <div style="font-size: 13px; font-weight: 800; color: #0F172A; margin-top: 10px; margin-bottom: 8px;">🌟 Khen Thưởng (+ Sao):</div>
        <div class="behavior-grid" id="posBehaviorsContainer"></div>

        <div style="font-size: 13px; font-weight: 800; color: #E11D48; margin-top: 18px; margin-bottom: 8px;">🐛 Nhắc Nhở / Bắt Sâu (- Sao):</div>
        <div class="behavior-grid" id="negBehaviorsContainer"></div>
      </div>
    </div>
  </div>

  <!-- Modal 2: Student Form Modal (Add / Edit) -->
  <div class="modal-overlay" id="studentFormModal">
    <div class="modal-content">
      <div class="modal-header">
        <div style="font-weight: 900; font-size: 16px;" id="studentFormModalTitle">Thêm Măng Non Mới</div>
        <button onclick="closeStudentFormModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <form onsubmit="saveStudentForm(event)" class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
        <input type="hidden" id="formStudentId" />

        <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 6px;">
          <img id="formAvatarPreview" src="https://api.dicebear.com/7.x/adventurer/svg?seed=Kid&backgroundColor=ffd5dc" class="avatar-img" style="width: 64px; height: 64px;" />
          <div>
            <button type="button" onclick="openAvatarPickerForCurrentStudent()" class="btn btn-sm btn-outline">
              🎨 Chọn Avatar Đẹp
            </button>
            <input type="hidden" id="formAvatarUrl" />
          </div>
        </div>

        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Họ và tên học sinh (*):</label>
          <input type="text" id="formStudentName" required placeholder="Nhập họ và tên đầy đủ..." />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Tổ thi đua:</label>
            <select id="formStudentTeam">
              <option value="1">Tổ 1</option>
              <option value="2">Tổ 2</option>
              <option value="3">Tổ 3</option>
              <option value="4">Tổ 4</option>
            </select>
          </div>
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Giới tính:</label>
            <select id="formStudentGender">
              <option value="female">Nữ</option>
              <option value="male">Nam</option>
            </select>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Ngày sinh (YYYY-MM-DD):</label>
            <input type="date" id="formStudentDob" />
          </div>
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Số sao ban đầu:</label>
            <input type="number" id="formStudentStars" value="100" />
          </div>
        </div>

        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Nhiệm vụ / Chức vụ:</label>
          <input type="text" id="formStudentRole" placeholder="vd: Lớp phó, Tổ trưởng, Thành viên chăm ngoan..." />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Ước mơ:</label>
            <input type="text" id="formStudentDream" placeholder="Ước mơ của con..." />
          </div>
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Sở trường:</label>
            <input type="text" id="formStudentStrength" placeholder="Sở trường nổi bật..." />
          </div>
        </div>

        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Mã PIN tra cứu (5 số):</label>
          <input type="text" id="formStudentPin" maxlength="5" placeholder="5 chữ số bí mật..." />
        </div>

        <div class="modal-footer" style="margin: 10px -22px -22px;">
          <button type="button" onclick="closeStudentFormModal()" class="btn btn-outline">Hủy</button>
          <button type="submit" class="btn btn-primary">Lưu Học Sinh</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal 3: Student Detail Modal -->
  <div class="modal-overlay" id="studentDetailModal">
    <div class="modal-content" style="max-width: 680px;">
      <div class="modal-header" style="background: linear-gradient(135deg, #4EBA96, #0D9488);">
        <div style="font-weight: 900; font-size: 16px;">Hồ Sơ Măng Non Chi Tiết</div>
        <button onclick="closeStudentDetailModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <div class="modal-body" id="studentDetailBody"></div>
    </div>
  </div>

  <!-- Modal 4: Avatar Picker Modal -->
  <div class="modal-overlay" id="avatarPickerModal" style="z-index: 110;">
    <div class="modal-content" style="max-width: 560px;">
      <div class="modal-header" style="background: linear-gradient(135deg, #8B5CF6, #6D28D9);">
        <div style="font-weight: 900; font-size: 16px;">🎨 Chọn Ảnh Đại Diện Măng Non</div>
        <button onclick="closeAvatarPickerModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <div class="modal-body">
        <div style="display: flex; gap: 8px; margin-bottom: 14px;">
          <input type="text" id="avatarCustomUrlInput" placeholder="Hoặc dán đường dẫn link ảnh bất kỳ..." style="flex: 1;" />
          <button onclick="selectCustomAvatarUrl()" class="btn btn-sm btn-primary">Dùng Link</button>
        </div>

        <div style="font-size: 12px; font-weight: 800; color: #475569; margin-bottom: 8px;">Bộ Sưu Tập Avatar Đẹp:</div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(60px, 1fr)); gap: 10px;" id="avatarPresetsContainer"></div>
      </div>
    </div>
  </div>

  <!-- Modal 5: Batch & Excel Import Modal -->
  <div class="modal-overlay" id="batchImportModal">
    <div class="modal-content" style="max-width: 900px;">
      <div class="modal-header" style="background: linear-gradient(135deg, #4EBA96, #059669);">
        <div style="display: flex; align-items: center; gap: 8px;">
          <span style="font-size: 22px;">📊</span>
          <div>
            <div style="font-weight: 900; font-size: 16px;">Tải Lên Danh Sách Măng Non Từ File Excel</div>
            <div style="font-size: 11px; opacity: 0.92; font-weight: 600;">Nhập nhanh danh sách cả lớp (30–50 học sinh) từ file Excel, CSV hoặc dán bảng dữ liệu</div>
          </div>
        </div>
        <div style="display: flex; align-items: center; gap: 8px;">
          <button onclick="downloadSampleExcelTemplate()" class="btn btn-sm" style="background: rgba(255,255,255,0.25); color: white; border: 1px solid rgba(255,255,255,0.4);" title="Tải file mẫu Excel chuẩn">
            📥 Tải File Mẫu (.xlsx)
          </button>
          <button onclick="closeBatchImportModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
        </div>
      </div>
      <div class="modal-body" style="display: flex; flex-direction: column; gap: 14px;">
        <!-- Top Toolbar: Tabs & Sample -->
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; background: #F8FAFC; padding: 8px 12px; border-radius: 16px; border: 1px solid #E2E8F0;">
          <div class="batch-tab-bar" style="width: auto;">
            <button type="button" onclick="switchBatchImportTab('file')" id="batchTabFileBtn" class="batch-tab-btn active">
              📁 1. Chọn File Excel / CSV
            </button>
            <button type="button" onclick="switchBatchImportTab('paste')" id="batchTabPasteBtn" class="batch-tab-btn">
              📋 2. Dán Danh Sách (Copy-Paste)
            </button>
          </div>
          <button type="button" onclick="loadSampleBatchData()" class="btn btn-sm btn-amber" style="font-weight: 800;">
            ✨ Nạp Thử 12 Học Sinh Mẫu
          </button>
        </div>

        <!-- Tab 1: File Upload (Drag and drop) -->
        <div id="batchTabFileContent">
          <div 
            class="drop-zone" 
            id="batchDropZone"
            onclick="document.getElementById('batchFileInput').click()"
            ondragover="handleBatchDragOver(event)"
            ondragleave="handleBatchDragLeave(event)"
            ondrop="handleBatchDrop(event)"
          >
            <input type="file" id="batchFileInput" accept=".xlsx, .xls, .csv, .tsv, .txt" style="display: none;" onchange="handleBatchFileSelect(event)" />
            <div style="font-size: 40px; margin-bottom: 6px;">📑</div>
            <div style="font-size: 15px; font-weight: 900; color: #0F172A; margin-bottom: 4px;">
              Kéo thả file Excel (.xlsx, .xls, .csv) vào đây hoặc bấm để chọn tệp
            </div>
            <div style="font-size: 12px; color: #64748B; max-width: 600px; margin: 0 auto 6px;">
              Hệ thống tự động nhận diện thông minh các cột: <strong>STT, Họ và tên, Ngày sinh, Giới tính, Tổ, Chức vụ, Ước mơ, Sở trường, Điểm sao, Mã PIN</strong>
            </div>
            <div id="batchSelectedFileName" style="display: none; margin-top: 8px; font-size: 12px; font-weight: 800; color: #065F46; background: #ECFDF5; padding: 4px 12px; border-radius: 10px; display: inline-flex; align-items: center; gap: 6px;"></div>
          </div>
        </div>

        <!-- Tab 2: Copy Paste Textarea -->
        <div id="batchTabPasteContent" style="display: none;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
            <label style="font-size: 12px; font-weight: 800; color: #334155;">
              Dán danh sách từ Excel, Word, Google Sheets hoặc Zalo (mỗi bạn 1 dòng):
            </label>
            <span style="font-size: 11px; color: #94A3B8;">Hỗ trợ tách theo Tab, Dấu phẩy hoặc Dấu gạch đứng</span>
          </div>
          <textarea 
            id="batchPasteTextarea" 
            rows="5" 
            placeholder="1. Nguyễn Bảo An&#9;Nam&#9;12/09/2015&#9;Tổ 1&#9;Lớp trưởng&#10;2. Lê Yến Nhi&#9;Nữ&#9;14/08/2015&#9;Tổ 2&#9;Cây cọ nhí&#10;3. Đặng Tuệ Mẫn&#9;Nữ&#9;28/03/2015&#9;Tổ 3&#9;Thủ lĩnh&#10;4. Hoàng Gia Hưng&#9;Nam&#9;19/05/2015&#9;Tổ 4&#9;Hiệp sĩ việc tốt" 
            style="margin-bottom: 8px;"
          ></textarea>
          <div style="display: flex; justify-content: flex-end;">
            <button type="button" onclick="parseBatchPastedText()" class="btn btn-primary">
              ✨ Nhận Diện & Phân Tích Dữ Liệu
            </button>
          </div>
        </div>

        <!-- Error Message Alert -->
        <div id="batchErrorAlert" style="display: none; background: #FFF1F2; border: 1px solid #FECDD3; border-radius: 12px; padding: 10px 14px; font-size: 12px; color: #BE123C; font-weight: 700;"></div>

        <!-- Preview & Edit Table Section -->
        <div id="batchPreviewSection" style="display: none; border: 1px solid #E2E8F0; border-radius: 18px; padding: 14px; background: white; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid #F1F5F9;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <span style="font-size: 16px; font-weight: 900; color: #0F172A;">
                📋 Xem Trước & Chỉnh Sửa Danh Sách
              </span>
              <span id="batchSummaryStats" style="font-size: 12px; font-weight: 800; color: #065F46; background: #ECFDF5; padding: 3px 10px; border-radius: 9999px;">
                0 bạn
              </span>
            </div>
            <div style="display: flex; gap: 8px;">
              <button type="button" onclick="addBatchEmptyRow()" class="btn btn-sm btn-outline">
                ➕ Thêm 1 Hàng
              </button>
              <button type="button" onclick="clearBatchParsedList()" class="btn btn-sm btn-danger">
                🗑️ Xóa Toàn Bộ
              </button>
            </div>
          </div>

          <!-- Preview Table -->
          <div style="overflow-x: auto; max-height: 280px; margin-bottom: 14px; border: 1px solid #F1F5F9; border-radius: 12px;">
            <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 12px;">
              <thead style="position: sticky; top: 0; background: #F8FAFC; border-bottom: 2px solid #E2E8F0; z-index: 2;">
                <tr>
                  <th style="padding: 8px 10px; text-align: center; width: 40px;">STT</th>
                  <th style="padding: 8px 10px; text-align: center; width: 50px;">Ảnh</th>
                  <th style="padding: 8px 10px; min-width: 170px;">Họ và Tên (*)</th>
                  <th style="padding: 8px 10px; width: 90px;">Giới tính</th>
                  <th style="padding: 8px 10px; width: 130px;">Ngày sinh</th>
                  <th style="padding: 8px 10px; width: 110px;">Tổ thi đua</th>
                  <th style="padding: 8px 10px; min-width: 140px;">Nhiệm vụ</th>
                  <th style="padding: 8px 10px; text-align: center; width: 70px;">Mã PIN</th>
                  <th style="padding: 8px 10px; text-align: center; width: 50px;">Xóa</th>
                </tr>
              </thead>
              <tbody id="batchPreviewTableBody"></tbody>
            </table>
          </div>

          <!-- Mode Selection: Append vs Replace -->
          <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 14px; padding: 12px 16px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;">
            <div>
              <div style="font-size: 12px; font-weight: 900; color: #166534;">Chế độ nhập vào lớp:</div>
              <div style="font-size: 11px; color: #15803D;" id="batchCurrentCountHint">
                Lớp hiện đang có 0 học sinh.
              </div>
            </div>
            <div style="display: flex; gap: 8px;">
              <label class="import-mode-option active" id="modeAppendLabel" onclick="setBatchImportMode('append')">
                <input type="radio" name="batchImportMode" value="append" checked style="accent-color: #4EBA96;" />
                <span>➕ Thêm tiếp vào danh sách</span>
              </label>
              <label class="import-mode-option" id="modeReplaceLabel" onclick="setBatchImportMode('replace')">
                <input type="radio" name="batchImportMode" value="replace" style="accent-color: #4EBA96;" />
                <span>🔄 Thay thế toàn bộ lớp</span>
              </label>
            </div>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="modal-footer" style="margin: 6px -22px -22px;">
          <button type="button" onclick="closeBatchImportModal()" class="btn btn-outline">Hủy Bỏ</button>
          <button type="button" onclick="confirmBatchImport()" id="btnConfirmBatchImport" class="btn btn-primary" style="padding: 10px 24px;">
            ✅ Xác Nhận Lưu Vào Lớp (<span id="batchBtnCount">0</span> học sinh)
          </button>
        </div>
      </div>
    </div>
  </div>


  <!-- Modal 6: Birthday Modal -->
  <div class="modal-overlay" id="birthdayModal">
    <div class="modal-content" style="max-width: 480px; text-align: center;">
      <div class="modal-header" style="background: linear-gradient(135deg, #F59E0B, #EC4899);">
        <div style="font-weight: 900; font-size: 16px;">🎂 Chúc Mừng Sinh Nhật!</div>
        <button onclick="closeBirthdayModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <div class="modal-body" id="birthdayModalBody"></div>
    </div>
  </div>

  <!-- Modal 7: Behavior Edit / Create Modal -->
  <div class="modal-overlay" id="behaviorEditModal">
    <div class="modal-content" style="max-width: 500px;">
      <div class="modal-header" style="background: linear-gradient(135deg, #F59E0B, #4EBA96);">
        <div style="font-weight: 900; font-size: 16px;" id="behaviorEditModalTitle">Chỉnh Sửa Tiêu Chí</div>
        <button onclick="closeBehaviorEditModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <form onsubmit="saveBehaviorForm(event)" class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
        <input type="hidden" id="behaviorEditId" />

        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Loại tiêu chí:</label>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px;">
            <button type="button" onclick="setBehaviorFormType('positive')" id="behTypePosBtn" class="btn btn-sm btn-primary" style="width: 100%;">
              🌟 Khen Thưởng (+ Sao)
            </button>
            <button type="button" onclick="setBehaviorFormType('negative')" id="behTypeNegBtn" class="btn btn-sm btn-outline" style="width: 100%;">
              🐛 Nhắc Nhở (- Sao)
            </button>
          </div>
          <input type="hidden" id="behaviorEditType" value="positive" />
        </div>

        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Tên tiêu chí (*):</label>
          <input type="text" id="behaviorEditTitle" required placeholder="vd: Phát biểu bài xuất sắc..." />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Nhóm mục:</label>
            <select id="behaviorEditCategory">
              <option value="routine">📚 Nền nếp học tập</option>
              <option value="oral_test">🗣️ Kiểm tra miệng</option>
              <option value="exam">📝 Kiểm tra học kì</option>
              <option value="activities">🏆 Phong trào / Hoạt động</option>
              <option value="good_deed">🤝 Việc tốt & Gương sáng</option>
              <option value="reminder">🐛 Nhắc nhở / Bắt sâu</option>
            </select>
          </div>
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Số sao (+ hoặc -):</label>
            <input type="number" id="behaviorEditPoints" min="1" value="5" required />
          </div>
        </div>

        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Biểu tượng Icon / Emoji:</label>
          <input type="text" id="behaviorEditIcon" value="⭐" placeholder="vd: ⭐, 🏆, 📚, 🤝, 🐛" />
        </div>

        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Mô tả chi tiết:</label>
          <textarea id="behaviorEditDesc" rows="2" placeholder="Ý nghĩa tiêu chí..."></textarea>
        </div>

        <div class="modal-footer" style="margin: 10px -22px -22px;">
          <button type="button" onclick="deleteCurrentEditingBehavior()" id="btnDeleteBehavior" class="btn btn-danger" style="margin-right: auto; display: none;">
            🗑️ Xóa Tiêu Chí
          </button>
          <button type="button" onclick="closeBehaviorEditModal()" class="btn btn-outline">Hủy</button>
          <button type="submit" class="btn btn-primary">Lưu Tiêu Chí</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal 8: Reward Form Modal -->
  <div class="modal-overlay" id="rewardFormModal">
    <div class="modal-content" style="max-width: 480px;">
      <div class="modal-header" style="background: linear-gradient(135deg, #EC4899, #BE185D);">
        <div style="font-weight: 900; font-size: 16px;">🎁 Thêm Phần Quà Mới</div>
        <button onclick="closeRewardFormModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <form onsubmit="saveRewardForm(event)" class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Tên phần quà (*):</label>
          <input type="text" id="rewardFormTitle" required placeholder="vd: Bút chì màu, Thước kẻ, Sticker..." />
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Số sao cần đổi:</label>
            <input type="number" id="rewardFormCost" min="1" value="50" required />
          </div>
          <div>
            <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Biểu tượng Icon / Emoji:</label>
            <input type="text" id="rewardFormIcon" value="🎁" placeholder="vd: ✏️, 📓, 🎨, 🧸, 🎫" />
          </div>
        </div>

        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Mô tả phần quà:</label>
          <textarea id="rewardFormDesc" rows="2" placeholder="vd: Phần thưởng khích lệ tinh thần học tập..."></textarea>
        </div>

        <div class="modal-footer" style="margin: 10px -22px -22px;">
          <button type="button" onclick="closeRewardFormModal()" class="btn btn-outline">Hủy</button>
          <button type="submit" class="btn btn-primary">Lưu Quà Mới</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal 9: Redeem Reward Modal -->
  <div class="modal-overlay" id="redeemModal">
    <div class="modal-content" style="max-width: 480px;">
      <div class="modal-header" style="background: linear-gradient(135deg, #FF7D54, #EA580C);">
        <div style="font-weight: 900; font-size: 16px;">🎁 Đổi Phần Thưởng Cho Học Sinh</div>
        <button onclick="closeRedeemModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <div class="modal-body" id="redeemModalBody"></div>
    </div>
  </div>

  <!-- Modal 10: Certificate Modal (Printable) -->
  <div class="modal-overlay" id="certificateModal" style="z-index: 120;">
    <div class="modal-content" style="max-width: 820px; background: #F8FAFC;">
      <div class="modal-header" style="background: linear-gradient(135deg, #B45309, #78350F);">
        <div style="font-weight: 900; font-size: 16px;">📜 Giấy Khen Hoa Điểm Tốt</div>
        <div style="display: flex; gap: 8px;">
          <button onclick="window.print()" class="btn btn-sm" style="background: #FEF3C7; color: #78350F; font-weight: 900;">
            🖨️ In Giấy Khen
          </button>
          <button onclick="closeCertificateModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
        </div>
      </div>
      <div class="modal-body" style="padding: 24px;">
        <div id="printableCertificate"></div>
      </div>
    </div>
  </div>

  <!-- Modal 11: Weekly Reset Modal -->
  <div class="modal-overlay" id="weeklyResetModal">
    <div class="modal-content" style="max-width: 480px;">
      <div class="modal-header" style="background: linear-gradient(135deg, #E11D48, #F59E0B);">
        <div style="font-weight: 900; font-size: 16px;">🔄 Reset Điểm Sao Tuần Mới</div>
        <button onclick="closeWeeklyResetModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <div class="modal-body">
        <div style="text-align: center; margin-bottom: 16px;">
          <div style="font-size: 36px; margin-bottom: 4px;">📅</div>
          <div style="font-size: 15px; font-weight: 900; color: #0F172A;">Khởi Động Tuần Học Mới</div>
          <div style="font-size: 12px; color: #64748B; margin-top: 4px;">
            Đưa số sao tích lũy của học sinh về mức 0 ⭐ để chuẩn bị ghi nhận thi đua tuần mới.
          </div>
        </div>

        <div style="background: #FFFBEB; border: 1px solid #FDE68A; border-radius: 16px; padding: 14px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 800; color: #92400E; margin-bottom: 6px;">
            <span>Tổng sao hiện tại:</span>
            <span id="resetModalTotalStars">0 ⭐</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 800; color: #065F46;">
            <span>Số học sinh áp dụng:</span>
            <span id="resetModalStudentCount">0 bạn</span>
          </div>
        </div>

        <div style="margin-bottom: 14px;">
          <label style="display: block; font-size: 12px; font-weight: 800; color: #334155; margin-bottom: 6px;">
            Phạm vi reset:
          </label>
          <select id="resetScopeSelect" onchange="updateResetModalStats()" style="width: 100%;">
            <option value="all">Toàn bộ lớp học</option>
            <option value="1">Chỉ riêng Tổ 1</option>
            <option value="2">Chỉ riêng Tổ 2</option>
            <option value="3">Chỉ riêng Tổ 3</option>
            <option value="4">Chỉ riêng Tổ 4</option>
          </select>
        </div>

        <div style="background: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 12px; padding: 10px; font-size: 11px; color: #166534; margin-bottom: 16px;">
          🛡️ <strong>An tâm:</strong> Tên học sinh, ảnh đại diện, chức vụ và dữ liệu chuyên cần vẫn được giữ nguyên vẹn 100%.
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 8px;">
          <button onclick="closeWeeklyResetModal()" class="btn btn-outline">Hủy bỏ</button>
          <button onclick="confirmWeeklyReset()" class="btn btn-danger">
            🔄 Xác Nhận Reset Về 0 ⭐
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 12: Class Settings Modal -->
  <div class="modal-overlay" id="classSettingsModal">
    <div class="modal-content" style="max-width: 480px;">
      <div class="modal-header">
        <div style="font-weight: 900; font-size: 16px;">⚙️ Thiết Lập Lớp Học</div>
        <button onclick="closeClassSettingsModal()" style="background: transparent; border: none; color: white; font-size: 20px; cursor: pointer;">✕</button>
      </div>
      <form onsubmit="saveClassSettings(event)" class="modal-body" style="display: flex; flex-direction: column; gap: 12px;">
        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Tên lớp học:</label>
          <input type="text" id="settingsClassName" required autocomplete="off" />
        </div>
        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Tên Giáo Viên Chủ Nhiệm (GVCN):</label>
          <input type="text" id="settingsTeacherName" required autocomplete="off" />
        </div>
        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Khẩu hiệu / Slogan lớp:</label>
          <input type="text" id="settingsSlogan" placeholder="vd: Vườn ươm mầm hoa điểm tốt..." />
        </div>
        <div>
          <label style="font-size: 12px; font-weight: 800; color: #334155; display: block; margin-bottom: 4px;">Link Logo lớp (tùy chọn):</label>
          <input type="text" id="settingsClassLogo" placeholder="https://..." />
        </div>

        <div class="modal-footer" style="margin: 10px -22px -22px;">
          <button type="button" onclick="closeClassSettingsModal()" class="btn btn-outline">Hủy</button>
          <button type="submit" class="btn btn-primary">Lưu Thiết Lập</button>
        </div>
      </form>
    </div>
  </div>
`;
