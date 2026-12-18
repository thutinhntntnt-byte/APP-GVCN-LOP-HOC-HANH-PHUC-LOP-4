export const getOfflineStyles = (): string => `
  :root {
    --primary: #4EBA96;
    --primary-dark: #379b7a;
    --primary-light: #E8F7F2;
    --secondary: #FF7D54;
    --secondary-dark: #ea6438;
    --secondary-light: #FFF2ED;
    --amber: #F59E0B;
    --amber-light: #FEF3C7;
    --sky: #38BDF8;
    --sky-light: #E0F2FE;
    --pink: #EC4899;
    --pink-light: #FCE7F3;
    --purple: #8B5CF6;
    --purple-light: #F3E8FF;
    --rose: #E11D48;
    --rose-light: #FFE4E6;
    --bg: #F8FBF8;
    --text: #1E293B;
    --text-muted: #64748B;
    --card-bg: #FFFFFF;
    --border: #E2E8F0;
    --radius-sm: 10px;
    --radius-md: 16px;
    --radius-lg: 24px;
  }
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    font-family: 'Nunito', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }
  body {
    background-color: var(--bg);
    color: var(--text);
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    overflow-x: hidden;
  }
  /* Top Bar */
  .topbar {
    background: linear-gradient(135deg, #4EBA96, #2fa37f, #FF7D54);
    color: white;
    padding: 8px 18px;
    font-size: 13px;
    font-weight: 800;
    display: flex;
    justify-content: space-between;
    align-items: center;
    box-shadow: inset 0 -1px 0 rgba(255,255,255,0.2);
  }
  .topbar-badge {
    background: rgba(255,255,255,0.22);
    padding: 4px 12px;
    border-radius: 9999px;
    font-size: 11px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .offline-tag {
    background: #FEF08A;
    color: #713F12;
    padding: 3px 10px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 900;
    box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  }
  /* Header */
  header {
    background: rgba(255,255,255,0.95);
    border-bottom: 1px solid #E6F0EB;
    padding: 12px 24px;
    display: flex;
    justify-content: space-between;
    align-items: center;
    position: sticky;
    top: 0;
    z-index: 40;
    backdrop-filter: blur(8px);
  }
  .brand-group {
    display: flex;
    align-items: center;
    gap: 12px;
    cursor: pointer;
  }
  .logo-box {
    width: 46px;
    height: 46px;
    border-radius: 16px;
    background: linear-gradient(135deg, #4EBA96, #10B981);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
    color: white;
    box-shadow: 0 4px 12px rgba(78, 186, 150, 0.3);
    overflow: hidden;
  }
  .brand-title {
    font-size: 18px;
    font-weight: 900;
    color: #0F172A;
    line-height: 1.2;
  }
  .brand-sub {
    font-size: 12px;
    color: #64748B;
    font-weight: 600;
  }
  /* Layout */
  .app-layout {
    display: flex;
    flex: 1;
    max-width: 1600px;
    width: 100%;
    margin: 0 auto;
  }
  /* Sidebar */
  aside.sidebar {
    width: 260px;
    background: white;
    border-right: 1px solid #E6F0EB;
    padding: 20px 14px;
    display: flex;
    flex-direction: column;
    gap: 22px;
    flex-shrink: 0;
  }
  .sidebar-section-title {
    font-size: 11px;
    font-weight: 900;
    color: #94A3B8;
    letter-spacing: 0.5px;
    padding-left: 10px;
    margin-bottom: 6px;
  }
  .sidebar-nav-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .nav-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 10px 14px;
    border-radius: 14px;
    border: none;
    background: transparent;
    font-size: 13px;
    font-weight: 800;
    color: #475569;
    cursor: pointer;
    transition: all 0.15s ease;
    text-align: left;
  }
  .nav-btn .nav-left {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  .nav-btn:hover {
    background: #F1F5F9;
    color: #0F172A;
    transform: translateX(2px);
  }
  .nav-btn.active {
    background: #4EBA96;
    color: white;
    box-shadow: 0 4px 12px rgba(78, 186, 150, 0.3);
  }
  .nav-badge {
    font-size: 11px;
    font-weight: 800;
    padding: 2px 8px;
    border-radius: 9999px;
    background: rgba(0,0,0,0.06);
  }
  .nav-btn.active .nav-badge {
    background: rgba(255,255,255,0.25);
    color: white;
  }
  /* Main workspace */
  main.workspace {
    flex: 1;
    min-width: 0;
    padding: 22px 28px 60px;
  }
  /* Generic UI Elements */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    padding: 9px 18px;
    border-radius: 14px;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    border: none;
    transition: all 0.15s ease;
    text-decoration: none;
  }
  .btn:active {
    transform: scale(0.96);
  }
  .btn-primary {
    background: linear-gradient(135deg, #4EBA96, #10B981);
    color: white;
    box-shadow: 0 4px 12px rgba(78, 186, 150, 0.25);
  }
  .btn-primary:hover {
    filter: brightness(1.05);
  }
  .btn-secondary {
    background: linear-gradient(135deg, #FF7D54, #EA580C);
    color: white;
    box-shadow: 0 4px 12px rgba(255, 125, 84, 0.25);
  }
  .btn-amber {
    background: linear-gradient(135deg, #F59E0B, #D97706);
    color: white;
  }
  .btn-danger {
    background: linear-gradient(135deg, #E11D48, #BE123C);
    color: white;
  }
  .btn-outline {
    background: white;
    border: 1px solid #CBD5E1;
    color: #334155;
  }
  .btn-outline:hover {
    background: #F8FAFC;
    border-color: #94A3B8;
  }
  .btn-sm {
    padding: 5px 12px;
    font-size: 12px;
    border-radius: 10px;
  }
  /* Cards */
  .card {
    background: white;
    border-radius: 20px;
    padding: 20px;
    border: 1px solid #E6F0EB;
    box-shadow: 0 2px 10px rgba(0,0,0,0.02);
  }
  /* Form Inputs */
  input[type="text"], input[type="number"], input[type="password"], input[type="date"], select, textarea {
    width: 100%;
    padding: 9px 14px;
    border-radius: 12px;
    border: 1px solid #CBD5E1;
    font-size: 13px;
    font-weight: 600;
    color: #1E293B;
    outline: none;
    transition: border 0.15s ease;
    background: white;
  }
  input:focus, select:focus, textarea:focus {
    border-color: #4EBA96;
    box-shadow: 0 0 0 2px rgba(78, 186, 150, 0.2);
  }
  /* Grids */
  .grid-4 {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 16px;
  }
  .grid-students {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
    gap: 16px;
  }
  /* Student Card */
  .student-card {
    background: white;
    border-radius: 20px;
    padding: 16px;
    border: 1px solid #E2E8F0;
    transition: all 0.2s ease;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    position: relative;
  }
  .student-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 8px 24px rgba(0,0,0,0.06);
    border-color: #A7F3D0;
  }
  .student-card.selected {
    border-color: #4EBA96;
    background: #F0FDF9;
    box-shadow: 0 0 0 2px #4EBA96;
  }
  .avatar-img {
    width: 52px;
    height: 52px;
    border-radius: 16px;
    background: #F1F5F9;
    object-fit: cover;
    flex-shrink: 0;
    border: 1px solid #E2E8F0;
  }
  .team-pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 9999px;
    font-size: 11px;
    font-weight: 800;
  }
  .star-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 15px;
    font-weight: 900;
    color: #D97706;
  }
  .star-pill.negative {
    color: #E11D48;
    background: #FFE4E6;
    padding: 2px 8px;
    border-radius: 8px;
    font-size: 13px;
  }
  /* Floating Selection Strip */
  .floating-strip {
    position: fixed;
    bottom: 24px;
    left: 50%;
    transform: translateX(-50%);
    background: #0F172A;
    color: white;
    padding: 12px 24px;
    border-radius: 20px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.35);
    display: flex;
    align-items: center;
    gap: 16px;
    z-index: 45;
    animation: slideUp 0.25s ease;
  }
  @keyframes slideUp {
    from { transform: translate(-50%, 40px); opacity: 0; }
    to { transform: translate(-50%, 0); opacity: 1; }
  }
  /* Category Pills */
  .category-bar {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    padding-bottom: 6px;
    margin-bottom: 16px;
  }
  .cat-btn {
    padding: 6px 14px;
    border-radius: 12px;
    font-size: 12px;
    font-weight: 800;
    border: 1px solid #CBD5E1;
    background: white;
    color: #475569;
    cursor: pointer;
    white-space: nowrap;
    transition: all 0.15s ease;
  }
  .cat-btn:hover {
    background: #F8FAFC;
  }
  .cat-btn.active {
    background: #4EBA96;
    color: white;
    border-color: #4EBA96;
    box-shadow: 0 2px 6px rgba(78,186,150,0.3);
  }
  /* Modals */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(15, 23, 42, 0.65);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    padding: 16px;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.2s ease;
  }
  .modal-overlay.active {
    opacity: 1;
    pointer-events: auto;
  }
  .modal-content {
    background: white;
    border-radius: 24px;
    max-width: 620px;
    width: 100%;
    max-height: 90vh;
    overflow-y: auto;
    box-shadow: 0 24px 48px rgba(0,0,0,0.25);
    display: flex;
    flex-direction: column;
  }
  .modal-header {
    padding: 16px 22px;
    background: linear-gradient(135deg, #4EBA96, #10B981);
    color: white;
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-radius: 24px 24px 0 0;
    flex-shrink: 0;
  }
  .modal-body {
    padding: 22px;
    overflow-y: auto;
  }
  .modal-footer {
    padding: 14px 22px;
    background: #F8FAFC;
    border-top: 1px solid #E2E8F0;
    border-radius: 0 0 24px 24px;
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    flex-shrink: 0;
  }
  /* Behavior Preset Grid */
  .behavior-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: 10px;
  }
  .behavior-card {
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    padding: 12px;
    border-radius: 16px;
    cursor: pointer;
    text-align: left;
    transition: all 0.15s ease;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-height: 80px;
    position: relative;
  }
  .behavior-card:hover {
    background: #ECFDF5;
    border-color: #6EE7B7;
    transform: scale(1.02);
  }
  .behavior-card.neg:hover {
    background: #FFF1F2;
    border-color: #FDA4AF;
  }
  .behavior-card-tools {
    position: absolute;
    top: 6px;
    right: 6px;
    display: flex;
    gap: 4px;
  }
  .icon-btn {
    width: 24px;
    height: 24px;
    border-radius: 8px;
    background: rgba(255,255,255,0.9);
    border: 1px solid #CBD5E1;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    cursor: pointer;
  }
  .icon-btn:hover {
    background: #F1F5F9;
  }
  /* Certificate styling */
  .cert-container {
    background: #FFFDF8;
    border: 10px solid #B45309;
    padding: 32px;
    border-radius: 20px;
    position: relative;
    box-shadow: inset 0 0 0 4px #FDE68A, 0 10px 30px rgba(0,0,0,0.1);
    text-align: center;
    margin: 0 auto;
    max-width: 760px;
  }
  @media print {
    body * { visibility: hidden; }
    #printableCertificate, #printableCertificate * { visibility: visible; }
    #printableCertificate {
      position: absolute;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      margin: 0;
      padding: 20px;
      border: 8px solid #B45309;
      box-shadow: none;
    }
  }
  /* Responsive */
  @media (max-width: 900px) {
    aside.sidebar { display: none; }
    .mobile-nav { display: flex !important; }
    main.workspace { padding: 16px; }
  }
  .mobile-nav {
    display: none;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: white;
    border-top: 1px solid #E2E8F0;
    padding: 6px 12px;
    justify-content: space-around;
    z-index: 40;
    overflow-x: auto;
  }
  .mobile-nav-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    font-size: 10px;
    font-weight: 800;
    color: #64748B;
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px 8px;
    white-space: nowrap;
  }
  .mobile-nav-btn.active {
    color: #4EBA96;
  }
  /* Excel Import Modal Styles */
  .drop-zone {
    background: #FFFFFF;
    border: 2px dashed #4EBA96;
    border-radius: 20px;
    padding: 24px 16px;
    text-align: center;
    cursor: pointer;
    transition: all 0.2s ease;
  }
  .drop-zone:hover, .drop-zone.dragover {
    background: #ECFDF5;
    border-color: #059669;
    transform: scale(1.005);
  }
  .batch-tab-bar {
    display: flex;
    gap: 6px;
    background: #F1F5F9;
    padding: 4px;
    border-radius: 14px;
  }
  .batch-tab-btn {
    flex: 1;
    padding: 8px 14px;
    border-radius: 10px;
    border: none;
    background: transparent;
    font-size: 12px;
    font-weight: 800;
    color: #64748B;
    cursor: pointer;
    transition: all 0.15s ease;
  }
  .batch-tab-btn.active {
    background: white;
    color: #065F46;
    box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  }
  .import-mode-option {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 14px;
    border-radius: 12px;
    border: 1.5px solid #E2E8F0;
    cursor: pointer;
    font-size: 12px;
    font-weight: 800;
    background: white;
    transition: all 0.15s ease;
  }
  .import-mode-option.active {
    border-color: #4EBA96;
    background: #ECFDF5;
    color: #065F46;
  }

`;
