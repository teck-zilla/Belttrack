/**
 * BeltTrack Martial Arts Management - Interactive State Controller
 * 
 * Drives multi-tenant role switching, school registration modal,
 * student join code validation, and dynamic grading readiness updates.
 * ZERO hardcoded colors: all styles route through design system tokens.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --------------------------------------------------------------------------
  // STATE MANAGEMENT
  // --------------------------------------------------------------------------
  const state = {
    activeRole: 'owner',
    school: {
      name: 'Kaizen BJJ Academy',
      code: 'KAIZEN-2026',
      discipline: 'brazilian_jiu_jitsu',
      city: 'London',
      timezone: 'Europe/London'
    },
    student: {
      name: 'Lucas Silva',
      rank: 'White Belt (3 Stripes)',
      classesAttended: 42,
      classesRequired: 50,
      techniquesVerified: 8,
      techniquesRequired: 10,
      daysInRank: 142
    }
  };

  // --------------------------------------------------------------------------
  // DOM REFERENCES
  // --------------------------------------------------------------------------
  const displayTenantName = document.getElementById('display-tenant-name');
  const displayTenantCode = document.getElementById('display-tenant-code');
  const personaLabel = document.getElementById('persona-label');
  const rolePills = document.querySelectorAll('.role-pill');
  const roleSelector = document.querySelector('.role-selector');
  const entryPointsSection = document.querySelector('.entry-points-section');
  const heroDescription = document.querySelector('.hero-description');
  const pillarsGrid = document.querySelector('.pillars-grid');

  // Modals
  const modalRegister = document.getElementById('modal-register');
  const modalJoin = document.getElementById('modal-join');
  const modalDirectory = document.getElementById('modal-directory');

  const btnOpenRegister = document.getElementById('btn-open-register');
  const btnCloseRegister = document.getElementById('btn-close-register');
  const btnCancelRegister = document.getElementById('btn-cancel-register');
  const formRegister = document.getElementById('form-register-school');
  const feedbackRegister = document.getElementById('feedback-register');
  const btnSubmitRegister = document.getElementById('btn-submit-register');
  const checkboxRegTerms = document.getElementById('checkbox-reg-terms');

  const btnOpenJoin = document.getElementById('btn-open-join');
  const btnCloseJoin = document.getElementById('btn-close-join');
  const btnCancelJoin = document.getElementById('btn-cancel-join');
  const formJoin = document.getElementById('form-join-school');
  const feedbackJoin = document.getElementById('feedback-join');
  const btnSubmitJoin = document.getElementById('btn-submit-join');
  const checkboxJoinTerms = document.getElementById('checkbox-join-terms');

  const btnOpenDirectory = document.getElementById('btn-open-directory');
  const btnCloseDirectory = document.getElementById('btn-close-directory');
  const brandHomeLink = document.getElementById('brand-home-link');

  const modalTerms = document.getElementById('modal-terms');
  const modalLogin = document.getElementById('modal-login');
  const modalFeedback = document.getElementById('modal-feedback');
  const modalGuide = document.getElementById('modal-guide');
  const btnOpenGuide = document.getElementById('btn-open-guide');
  const btnOpenGuideFooter = document.getElementById('btn-open-guide-footer');
  const btnCloseGuide = document.getElementById('btn-close-guide');
  const btnAcknowledgeGuide = document.getElementById('btn-acknowledge-guide');
  const guideTabs = document.querySelectorAll('[data-guide-tab]');
  const guidePanels = document.querySelectorAll('[data-guide-panel]');
  const guideJumpButtons = document.querySelectorAll('[data-guide-jump]');
  const btnOpenLogin = document.getElementById('btn-open-login');
  const btnCloseLogin = document.getElementById('btn-close-login');
  const btnCancelLogin = document.getElementById('btn-cancel-login');
  const formLogin = document.getElementById('form-login');
  const feedbackLogin = document.getElementById('feedback-login');
  const inputLoginEmail = document.getElementById('input-login-email');
  const inputLoginPassword = document.getElementById('input-login-password');
  const errorLoginEmail = document.getElementById('error-login-email');
  const errorLoginPassword = document.getElementById('error-login-password');
  const btnOpenFeedback = document.getElementById('btn-open-feedback');
  const btnCloseFeedback = document.getElementById('btn-close-feedback');
  const btnCancelFeedback = document.getElementById('btn-cancel-feedback');
  const formFeedback = document.getElementById('form-feedback');
  const selectFeedbackCategory = document.getElementById('select-feedback-category');
  const inputFeedbackEmail = document.getElementById('input-feedback-email');
  const inputFeedbackMessage = document.getElementById('input-feedback-message');
  const errorFeedbackEmail = document.getElementById('error-feedback-email');
  const errorFeedbackMessage = document.getElementById('error-feedback-message');
  const feedbackSubmitStatus = document.getElementById('feedback-submit-status');
  const btnSubmitFeedback = document.getElementById('btn-submit-feedback');
  const btnOpenTerms = document.getElementById('btn-open-terms');
  const btnToggleTheme = document.getElementById('btn-toggle-theme');
  const themeToggleLabel = document.getElementById('theme-toggle-label');

  function syncThemeButton(mode) {
    if (!btnToggleTheme) return;
    const isDark = mode === 'dark';
    btnToggleTheme.setAttribute('aria-pressed', String(isDark));
    btnToggleTheme.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    if (themeToggleLabel) themeToggleLabel.textContent = isDark ? 'Light' : 'Dark';
    const svg = btnToggleTheme.querySelector('svg');
    if (svg) {
      svg.innerHTML = isDark
        ? '<circle cx="12" cy="12" r="4" /><path stroke-linecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />'
        : '<path stroke-linecap="round" stroke-linejoin="round" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />';
    }
  }

  const initialMode = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  syncThemeButton(initialMode);

  if (btnToggleTheme) {
    btnToggleTheme.addEventListener('click', () => {
      const current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem('belttrack-theme', next);
      } catch {}
      syncThemeButton(next);
    });
  }
  const btnCloseTerms = document.getElementById('btn-close-terms');
  const btnAcknowledgeTerms = document.getElementById('btn-acknowledge-terms');

  function applyAuthenticatedPreviewState() {
    if (roleSelector) roleSelector.style.display = 'none';
    if (entryPointsSection) entryPointsSection.style.display = 'none';
    if (btnOpenDirectory) btnOpenDirectory.style.display = 'none';
    if (heroDescription) heroDescription.style.display = 'none';
    if (pillarsGrid) pillarsGrid.style.display = 'none';
    try {
      sessionStorage.setItem('belttrack-preview-authenticated', '1');
    } catch {
    }
  }

  try {
    if (sessionStorage.getItem('belttrack-preview-authenticated') === '1') {
      applyAuthenticatedPreviewState();
    }
  } catch {
  }

  // Dynamic Grading Demo
  const btnSimulateCheckin = document.getElementById('btn-simulate-checkin');
  const textAttendanceProgress = document.getElementById('text-attendance-progress');
  const fillAttendance = document.getElementById('fill-attendance');
  const badgeGradingStatus = document.getElementById('badge-grading-status');

  // Dynamic Role View Elements
  const cardRankTitle = document.getElementById('card-rank-title');
  const cardRankDesc = document.getElementById('card-rank-desc');
  const martialBeltVisual = document.getElementById('martial-belt-visual');
  const selectStandaloneDiscipline = document.getElementById('select-standalone-discipline');
  const cardAttendanceMeta = document.getElementById('card-attendance-meta');
  const badgeAttendanceStatus = document.getElementById('badge-attendance-status');
  const cardAttendanceTitle = document.getElementById('card-attendance-title');
  const attendanceAlertBox = document.getElementById('attendance-alert-box');
  const attendanceScheduleList = document.getElementById('attendance-schedule-list');
  const attendanceStatFooter = document.getElementById('attendance-stat-footer');
  const cardLedgerMeta = document.getElementById('card-ledger-meta');
  const badgeLedgerStatus = document.getElementById('badge-ledger-status');
  const cardLedgerTitle = document.getElementById('card-ledger-title');
  const cardLedgerDesc = document.getElementById('card-ledger-desc');
  const ledgerEntriesList = document.getElementById('ledger-entries-list');
  const ledgerPolicyBox = document.getElementById('ledger-policy-box');
  const ledgerStatFooter = document.getElementById('ledger-stat-footer');

  const DISCIPLINE_CONFIG = {
    brazilian_jiu_jitsu: {
      trackTitle: 'Brazilian Jiu-Jitsu (Gi Track)',
      floorType: 'Dojo Mat',
      studentRank: {
        owner: 'Student: Lucas Silva • Current: White Belt (3 Stripes)',
        student: 'Self: Lucas Silva (Adult 18+) • Linked Minor: Leo Silva (Age 11)'
      },
      beltAria: 'White Belt with 3 Stripes',
      beltHtml: `
        <div class="belt-body">
          <div class="belt-seam"></div>
        </div>
        <div class="belt-rank-bar">
          <span class="belt-stripe"></span>
          <span class="belt-stripe"></span>
          <span class="belt-stripe"></span>
          <span class="belt-stripe empty"></span>
        </div>
      `,
      ownerSchedule: [
        { name: 'BJJ Fundamentals (Gi)', time: 'Coach Marcus • 18:00 - 19:15', count: '18 Checked In', highlight: true },
        { name: 'Competition Sparring', time: 'Coach Elena • 19:30 - 20:45', count: '12 Confirmed', highlight: false }
      ],
      studentSchedule: [
        { name: 'BJJ Fundamentals (Gi)', time: 'Today • 18:00 - 19:15', tag: 'Lucas Silva (Enrolled)' },
        { name: 'Kids BJJ Fundamentals', time: 'Saturday • 10:00 - 11:00', tag: 'Leo Silva (Guardian Read-Only)' }
      ],
      ledger: {
        tuition: '$120.00',
        tuitionTitle: 'Monthly Tuition (Gi Track)',
        juniorTuition: '$95.00',
        receiptPrefix: 'BJJ',
        techTitle: 'Armbar from Guard (Coach Verified)',
        techCode: 'TECH-BJJ-01',
        studentName: 'Lucas Silva',
        juniorName: 'Leo Silva'
      }
    },
    karate: {
      trackTitle: 'Shotokan Karate (Kyu / Dan Track)',
      floorType: 'Dojo Floor',
      studentRank: {
        owner: 'Student: Kenji Sato • Current: 8th Kyu (Yellow Belt)',
        student: 'Self: Kenji Sato (Adult 18+) • Linked Minor: Ren Sato (Age 9)'
      },
      beltAria: 'Yellow Belt (8th Kyu)',
      beltHtml: `
        <div class="belt-body belt-yellow">
          <div class="belt-seam"></div>
        </div>
        <div class="belt-rank-bar">
          <span class="belt-stripe"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
        </div>
      `,
      ownerSchedule: [
        { name: 'Kihon & Kata (Heian Shodan)', time: 'Sensei Takahashi • 18:00 - 19:15', count: '16 Checked In', highlight: true },
        { name: 'Kumite Drills & Bunkai', time: 'Sensei Kenji • 19:30 - 20:45', count: '14 Confirmed', highlight: false }
      ],
      studentSchedule: [
        { name: 'Kihon & Kata (Heian Shodan)', time: 'Today • 18:00 - 19:15', tag: 'Kenji Sato (Enrolled)' },
        { name: 'Junior Karate Tigers (Kata)', time: 'Saturday • 10:00 - 11:00', tag: 'Ren Sato (Guardian Read-Only)' }
      ],
      ledger: {
        tuition: '$115.00',
        tuitionTitle: 'Monthly Tuition (Dojo Kyu Track)',
        juniorTuition: '$90.00',
        receiptPrefix: 'KT',
        techTitle: 'Heian Shodan Kata (Sensei Verified)',
        techCode: 'TECH-KT-01',
        studentName: 'Kenji Sato',
        juniorName: 'Ren Sato'
      }
    },
    taekwondo: {
      trackTitle: 'WT / Olympic Taekwondo (Geup Track)',
      floorType: 'Dojang Floor',
      studentRank: {
        owner: 'Student: Min-ho Park • Current: 8th Geup (Yellow Belt)',
        student: 'Self: Min-ho Park (Adult 18+) • Linked Minor: Ji-woo Park (Age 8)'
      },
      beltAria: 'Yellow Belt (8th Geup)',
      beltHtml: `
        <div class="belt-body belt-yellow">
          <div class="belt-seam"></div>
        </div>
        <div class="belt-rank-bar">
          <span class="belt-stripe"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
        </div>
      `,
      ownerSchedule: [
        { name: 'Kicking Drills & Poomsae', time: 'Master Park • 18:00 - 19:15', count: '20 Checked In', highlight: true },
        { name: 'Olympic Sparring (Gyeorugi)', time: 'Instructor Kim • 19:30 - 20:45', count: '15 Confirmed', highlight: false }
      ],
      studentSchedule: [
        { name: 'Kicking Drills & Poomsae', time: 'Today • 18:00 - 19:15', tag: 'Min-ho Park (Enrolled)' },
        { name: 'Little Tigers Taekwondo', time: 'Saturday • 10:00 - 11:00', tag: 'Ji-woo Park (Guardian Read-Only)' }
      ],
      ledger: {
        tuition: '$125.00',
        tuitionTitle: 'Monthly Tuition (Dojang Geup Track)',
        juniorTuition: '$95.00',
        receiptPrefix: 'TKD',
        techTitle: 'Taegeuk 1 Jang Poomsae (Master Verified)',
        techCode: 'TECH-TKD-01',
        studentName: 'Min-ho Park',
        juniorName: 'Ji-woo Park'
      }
    },
    judo: {
      trackTitle: 'Kodokan Judo (Gokyo Track)',
      floorType: 'Tatami Mat',
      studentRank: {
        owner: 'Student: Denis Rostova • Current: 5th Kyu (Yellow Belt)',
        student: 'Self: Denis Rostova (Adult 18+) • Linked Minor: Mila Rostova (Age 10)'
      },
      beltAria: 'Yellow Belt (5th Kyu Gokyo)',
      beltHtml: `
        <div class="belt-body belt-yellow">
          <div class="belt-seam"></div>
        </div>
        <div class="belt-rank-bar">
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
        </div>
      `,
      ownerSchedule: [
        { name: 'Nage-Waza & Ukemi Breakfalls', time: 'Sensei Rostova • 18:00 - 19:15', count: '17 Checked In', highlight: true },
        { name: 'Randori (Free Practice)', time: 'Sensei Mikhail • 19:30 - 20:45', count: '11 Confirmed', highlight: false }
      ],
      studentSchedule: [
        { name: 'Nage-Waza & Ukemi', time: 'Today • 18:00 - 19:15', tag: 'Denis Rostova (Enrolled)' },
        { name: 'Youth Judo Fundamentals', time: 'Saturday • 10:00 - 11:00', tag: 'Mila Rostova (Guardian Read-Only)' }
      ],
      ledger: {
        tuition: '$110.00',
        tuitionTitle: 'Monthly Tuition (Gokyo Judogi Track)',
        juniorTuition: '$85.00',
        receiptPrefix: 'JUDO',
        techTitle: 'Ippon Seoi Nage (Sensei Verified)',
        techCode: 'TECH-JUDO-01',
        studentName: 'Denis Rostova',
        juniorName: 'Mila Rostova'
      }
    },
    muay_thai: {
      trackTitle: 'Muay Thai (Khan Prajioud Track)',
      floorType: 'Ring & Bag',
      studentRank: {
        owner: 'Student: Somchai Thaworn • Current: Khan 4 (Green Prajioud)',
        student: 'Self: Somchai Thaworn (Adult 18+) • Linked Minor: Lek Thaworn (Age 12)'
      },
      beltAria: 'Khan 4 (Green Prajioud Armband)',
      beltHtml: `
        <div class="belt-body belt-prajioud">
          <div class="belt-seam"></div>
          <span class="belt-badge-label">KHAN 4</span>
        </div>
        <div class="belt-rank-bar">
          <span class="belt-stripe"></span>
          <span class="belt-stripe"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
        </div>
      `,
      ownerSchedule: [
        { name: 'Pad Work & Clinch Control', time: 'Kru Somchai • 18:00 - 19:15', count: '19 Checked In', highlight: true },
        { name: 'Dutch Drills & Light Sparring', time: 'Kru Alex • 19:30 - 20:45', count: '14 Confirmed', highlight: false }
      ],
      studentSchedule: [
        { name: 'Pad Work & Clinch Control', time: 'Today • 18:00 - 19:15', tag: 'Somchai Thaworn (Enrolled)' },
        { name: 'Junior Muay Thai Kickboxing', time: 'Saturday • 10:00 - 11:00', tag: 'Lek Thaworn (Guardian Read-Only)' }
      ],
      ledger: {
        tuition: '$130.00',
        tuitionTitle: 'Monthly Tuition (Camp Prajioud Track)',
        juniorTuition: '$100.00',
        receiptPrefix: 'MT',
        techTitle: 'Double Collar Tie & Knee (Kru Verified)',
        techCode: 'TECH-MT-01',
        studentName: 'Somchai Thaworn',
        juniorName: 'Lek Thaworn'
      }
    },
    krav_maga: {
      trackTitle: 'Tactical Krav Maga (Civilian Track)',
      floorType: 'Tactical Center',
      studentRank: {
        owner: 'Student: David Cohen • Current: Practitioner Level 1 (P1)',
        student: 'Self: David Cohen (Adult 18+) • Linked Minor: Eli Cohen (Age 13)'
      },
      beltAria: 'Practitioner Level 1 (P1)',
      beltHtml: `
        <div class="belt-body belt-tactical">
          <div class="belt-seam"></div>
          <span class="belt-badge-label">P-1</span>
        </div>
        <div class="belt-rank-bar">
          <span class="belt-stripe"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
          <span class="belt-stripe empty"></span>
        </div>
      `,
      ownerSchedule: [
        { name: 'Combatives & 360 Defense', time: 'Lead Inst. David • 18:00 - 19:15', count: '18 Checked In', highlight: true },
        { name: 'Choke Releases & Ground Escapes', time: 'Inst. Sarah • 19:30 - 20:45', count: '13 Confirmed', highlight: false }
      ],
      studentSchedule: [
        { name: 'Combatives & 360 Defense', time: 'Today • 18:00 - 19:15', tag: 'David Cohen (Enrolled)' },
        { name: 'Teen Self-Defense & Awareness', time: 'Saturday • 10:00 - 11:00', tag: 'Eli Cohen (Guardian Read-Only)' }
      ],
      ledger: {
        tuition: '$135.00',
        tuitionTitle: 'Monthly Tuition (Civilian P-Level)',
        juniorTuition: '$105.00',
        receiptPrefix: 'KM',
        techTitle: '360-Degree Defense (Verified)',
        techCode: 'TECH-KM-01',
        studentName: 'David Cohen',
        juniorName: 'Eli Cohen'
      }
    }
  };

  function updateRoleView(role) {
    state.activeRole = role;
    const isOwnerGroup = role === 'owner' || role === 'coach';
    const disc = state.school.discipline || 'brazilian_jiu_jitsu';
    const cfg = DISCIPLINE_CONFIG[disc] || DISCIPLINE_CONFIG.brazilian_jiu_jitsu;

    // 1. Persona Indicator Label
    if (personaLabel) {
      personaLabel.textContent = isOwnerGroup
        ? 'Owner / Head Coach'
        : 'Student / Guardian';
    }

    // 2. Card 1: Rank & Curriculum View
    if (cardRankTitle) {
      cardRankTitle.textContent = cfg.trackTitle;
    }
    if (cardRankDesc) {
      cardRankDesc.textContent = isOwnerGroup
        ? cfg.studentRank.owner
        : cfg.studentRank.student;
    }
    if (martialBeltVisual) {
      martialBeltVisual.setAttribute('aria-label', cfg.beltAria);
      martialBeltVisual.innerHTML = cfg.beltHtml;
    }
    if (btnSimulateCheckin) {
      btnSimulateCheckin.disabled = false;
      btnSimulateCheckin.style.opacity = '';
      btnSimulateCheckin.style.cursor = '';
      btnSimulateCheckin.textContent = isOwnerGroup
        ? '+ Simulate Check-in & Sign-off'
        : '+ Simulate Check-in (Adult)';
    }

    // 3. Card 2: Attendance & Schedule View
    if (cardAttendanceMeta) {
      cardAttendanceMeta.textContent = isOwnerGroup
        ? 'Attendance & Retention'
        : 'Personal & Dependent Attendance';
    }

    if (badgeAttendanceStatus) {
      if (isOwnerGroup) {
        badgeAttendanceStatus.textContent = 'RETENTION WATCH';
        badgeAttendanceStatus.className = 'status-badge warning';
      } else {
        badgeAttendanceStatus.textContent = 'ACTIVE ENROLLMENT';
        badgeAttendanceStatus.className = 'status-badge';
      }
    }

    if (cardAttendanceTitle) {
      cardAttendanceTitle.textContent = isOwnerGroup
        ? `Active ${cfg.floorType} Roll-Call & Retention Watch`
        : 'My Schedule & Minor Supervision';
    }

    if (attendanceAlertBox) {
      if (isOwnerGroup) {
        attendanceAlertBox.innerHTML = `
          <span class="alert-dot" aria-hidden="true"></span>
          <div class="alert-content">
            <strong class="alert-title">Dropout Risk Flagged: Elena Rostova</strong>
            <span class="alert-text">Absent for 13 consecutive days. Automated coach retention check triggered.</span>
          </div>
        `;
      } else {
        attendanceAlertBox.innerHTML = `
          <span class="alert-dot" aria-hidden="true"></span>
          <div class="alert-content">
            <strong class="alert-title">Guardian Supervision & Attendance Status</strong>
            <span class="alert-text">${cfg.ledger.studentName} is in good standing (42/50 classes). Minor dependent ${cfg.ledger.juniorName} is supervised strictly under guardian read-only controls.</span>
          </div>
        `;
      }
    }

    if (attendanceScheduleList) {
      if (isOwnerGroup) {
        attendanceScheduleList.innerHTML = cfg.ownerSchedule.map((item) => `
          <div class="schedule-item">
            <div>
              <strong class="schedule-name">${item.name}</strong>
              <span class="schedule-time">${item.time}</span>
            </div>
            <span class="schedule-count ${item.highlight ? 'highlight' : ''}">${item.count}</span>
          </div>
        `).join('');
      } else {
        attendanceScheduleList.innerHTML = cfg.studentSchedule.map((item) => `
          <div class="schedule-item">
            <div>
              <strong class="schedule-name">${item.name}</strong>
              <span class="schedule-time">${item.time}</span>
            </div>
            <span class="schedule-count highlight">${item.tag}</span>
          </div>
        `).join('');
      }
    }

    if (attendanceStatFooter) {
      if (isOwnerGroup) {
        attendanceStatFooter.innerHTML = `<span>Overall ${cfg.floorType} Attendance:</span><span class="metric-val">94.2% Retention</span>`;
      } else {
        attendanceStatFooter.innerHTML = '<span>Attendance Status:</span><span class="metric-val">Current &amp; Verified</span>';
      }
    }

    // 4. Card 3: Ledger & Bookkeeping View
    if (cardLedgerMeta) {
      cardLedgerMeta.textContent = isOwnerGroup
        ? 'Internal Bookkeeping & Matrix'
        : 'Personal & Guardian Receipts';
    }

    if (badgeLedgerStatus) {
      if (isOwnerGroup) {
        badgeLedgerStatus.textContent = '0% FEES';
        badgeLedgerStatus.className = 'status-badge neutral';
      } else {
        badgeLedgerStatus.textContent = 'SETTLED';
        badgeLedgerStatus.className = 'status-badge neutral';
      }
    }

    if (cardLedgerTitle) {
      cardLedgerTitle.textContent = isOwnerGroup
        ? 'Internal Ledger & Technique Log'
        : 'My Tuition & Dependent Receipts';
    }

    if (cardLedgerDesc) {
      cardLedgerDesc.textContent = isOwnerGroup
        ? 'Admin ledger entries with real-time coach verification records.'
        : 'Private dojo receipts for adult student and linked minor dependent.';
    }

    if (ledgerEntriesList) {
      if (isOwnerGroup) {
        ledgerEntriesList.innerHTML = `
          <div class="ledger-item">
            <div class="ledger-top">
              <span class="ledger-title">Monthly Tuition (Cash Settlement)</span>
              <span class="ledger-amount">${cfg.ledger.tuition}</span>
            </div>
            <div class="ledger-bottom">
              <span>Student: Mateo Diaz</span>
              <span class="ledger-receipt">REC-2026-${cfg.ledger.receiptPrefix}-084</span>
            </div>
          </div>
          <div class="ledger-item">
            <div class="ledger-top">
              <span class="ledger-title">${cfg.ledger.techTitle}</span>
              <span class="ledger-amount">Verified</span>
            </div>
            <div class="ledger-bottom">
              <span>${cfg.ledger.studentName} • Mat Sign-off</span>
              <span class="ledger-receipt">${cfg.ledger.techCode}</span>
            </div>
          </div>
        `;
      } else {
        ledgerEntriesList.innerHTML = `
          <div class="ledger-item">
            <div class="ledger-top">
              <span class="ledger-title">${cfg.ledger.tuitionTitle}</span>
              <span class="ledger-amount">${cfg.ledger.tuition}</span>
            </div>
            <div class="ledger-bottom">
              <span>${cfg.ledger.studentName} (Self)</span>
              <span class="ledger-receipt">REC-2026-${cfg.ledger.receiptPrefix}-084</span>
            </div>
          </div>
          <div class="ledger-item">
            <div class="ledger-top">
              <span class="ledger-title">Junior Monthly Tuition (Kids)</span>
              <span class="ledger-amount">${cfg.ledger.juniorTuition}</span>
            </div>
            <div class="ledger-bottom">
              <span>${cfg.ledger.juniorName} (Minor) • Guardian Settled</span>
              <span class="ledger-receipt">REC-2026-${cfg.ledger.receiptPrefix}-092</span>
            </div>
          </div>
        `;
      }
    }

    if (ledgerPolicyBox) {
      if (isOwnerGroup) {
        ledgerPolicyBox.innerHTML = `
          <strong class="zero-fee-title">Closed Single Source of Truth</strong>
          <p class="zero-fee-text">No third-party payment gateways, no subscription cuts. Coach mat verifications & cash settlements recorded offline.</p>
        `;
      } else {
        ledgerPolicyBox.innerHTML = `
          <strong class="zero-fee-title">Direct Dojo Settlement Only</strong>
          <p class="zero-fee-text">Zero online payment fees. Minor dependent records are strictly managed through the guardian persona.</p>
        `;
      }
    }

    if (ledgerStatFooter) {
      if (isOwnerGroup) {
        ledgerStatFooter.innerHTML = '<span>Settled This Month:</span><span class="metric-val">$4,860.00 (Offline)</span>';
      } else {
        ledgerStatFooter.innerHTML = '<span>Receipt Status:</span><span class="metric-val">All Dues Settled (Offline)</span>';
      }
    }
  }

  // --------------------------------------------------------------------------
  // ROLE SWITCHER
  // --------------------------------------------------------------------------
  rolePills.forEach((pill) => {
    pill.addEventListener('click', () => {
      rolePills.forEach((p) => {
        p.classList.remove('active');
        p.setAttribute('aria-pressed', 'false');
      });
      pill.classList.add('active');
      pill.setAttribute('aria-pressed', 'true');

      const role = pill.getAttribute('data-role');
      updateRoleView(role);
    });
  });

  // Initialize initial role view
  updateRoleView(state.activeRole);

  if (selectStandaloneDiscipline) {
    selectStandaloneDiscipline.addEventListener('change', (e) => {
      state.school.discipline = e.target.value;
      updateRoleView(state.activeRole);
    });
  }

  // --------------------------------------------------------------------------
  // MODAL CONTROLS & DYNAMIC TITLE MANAGEMENT
  // --------------------------------------------------------------------------
  function updateDynamicTitle(title) {
    if (typeof document !== 'undefined') {
      document.title = title; // strictly dynamic, zero static string
    }
  }


  function checkRegisterFormValidity() {
    if (!btnSubmitRegister || !formRegister) return;
    const inputName = document.getElementById('input-reg-school-name') || document.getElementById('input-reg-name');
    const selectDiscipline = document.getElementById('select-reg-discipline');
    const inputCode = document.getElementById('input-reg-code');
    const inputCity = document.getElementById('input-reg-city');
    const inputCountry = document.getElementById('input-reg-country');
    const selectTimezone = document.getElementById('select-reg-timezone');
    const inputOwner = document.getElementById('input-reg-owner');
    const inputEmail = document.getElementById('input-reg-email');

    const isTerms = checkboxRegTerms ? checkboxRegTerms.checked : false;
    const isNameValid = Boolean(inputName && inputName.value.trim().length > 3 && !validateField(inputName.id, inputName.value));
    const isDisciplineValid = Boolean(selectDiscipline && selectDiscipline.value);
    const isCodeValid = Boolean(inputCode && isValidSchoolJoinCode(inputCode.value));
    const isCityValid = !inputCity || Boolean(inputCity.value.trim().length >= 2);
    const isCountryValid = Boolean(inputCountry && inputCountry.value.trim().length >= 2);
    const isTimezoneValid = Boolean(selectTimezone && selectTimezone.value);
    const isOwnerValid = Boolean(inputOwner && inputOwner.value.trim().length >= 3 && inputOwner.value.trim().split(/\s+/).filter(Boolean).length >= 2);
    const isEmailValid = Boolean(inputEmail && isValidEmail(inputEmail.value));

    const hasAnyError = formRegister.querySelectorAll('.input-error').length > 0;

    const isValid = isTerms && isNameValid && isDisciplineValid && isCodeValid && isCityValid && isCountryValid && isTimezoneValid && isOwnerValid && isEmailValid && !hasAnyError;
    btnSubmitRegister.disabled = !isValid;
  }

  function checkJoinFormValidity() {
    if (!btnSubmitJoin || !formJoin) return;
    const inputCode = document.getElementById('input-join-code');
    const inputStudent = document.getElementById('input-join-student-name');
    const inputEmail = document.getElementById('input-join-email');
    const inputPassword = document.getElementById('input-join-password');
    const inputGuardianName = document.getElementById('input-join-guardian-name');
    const inputGuardianEmail = document.getElementById('input-join-guardian-email');

    const isTerms = checkboxJoinTerms ? checkboxJoinTerms.checked : false;
    const isCodeValid = Boolean(inputCode && isValidSchoolJoinCode(inputCode.value));
    const isStudentValid = Boolean(inputStudent && inputStudent.value.trim().length >= 3 && inputStudent.value.trim().split(/\s+/).filter(Boolean).length >= 2);
    const isEmailValid = Boolean(inputEmail && isValidEmail(inputEmail.value));
    const isPasswordValid = Boolean(inputPassword && isValidPassword(inputPassword.value));

    const isMinor = checkboxIsMinor ? checkboxIsMinor.checked : false;
    let isGuardianValid = true;
    if (isMinor) {
      isGuardianValid = Boolean(inputGuardianName && inputGuardianName.value.trim().length >= 3 && inputGuardianName.value.trim().split(/\s+/).filter(Boolean).length >= 2);
      if (inputGuardianEmail && inputGuardianEmail.value.trim()) {
        isGuardianValid = isGuardianValid && isValidEmail(inputGuardianEmail.value);
      }
    }

    const hasAnyError = formJoin.querySelectorAll('.input-error').length > 0;

    const isValid = isTerms && isCodeValid && isStudentValid && isEmailValid && isPasswordValid && isGuardianValid && !hasAnyError;
    btnSubmitJoin.disabled = !isValid;
  }

  function openModal(modal) {
    if (modal) {
      modal.classList.add('active');
      if (modal === modalRegister) {
        updateDynamicTitle('Register School');
        checkRegisterFormValidity();
      } else if (modal === modalJoin) {
        updateDynamicTitle('Join Dojo');
        checkJoinFormValidity();
      }
      else if (modal === modalDirectory) updateDynamicTitle('Public School Directory');
      else if (modal === modalTerms) updateDynamicTitle('Terms & Conditions');
      else if (modal === modalLogin) updateDynamicTitle('Sign In');
      else if (modal === modalFeedback) updateDynamicTitle('Send Feedback');
      else if (modal === modalGuide) updateDynamicTitle('User Guide');
    }
  }

  function closeModal(modal) {
    if (modal) {
      modal.classList.remove('active');
      updateDynamicTitle('Dashboard');
      modal.querySelectorAll('.input-error').forEach((el) => el.classList.remove('input-error'));
      modal.querySelectorAll('.form-field-error').forEach((el) => el.classList.remove('active'));
      if (modal === modalFeedback && feedbackSubmitStatus) {
        feedbackSubmitStatus.classList.remove('active', 'error');
        feedbackSubmitStatus.textContent = '';
      }
      if (modal === modalJoin) {
        resetJoinPassword();
        if (checkboxJoinTerms) checkboxJoinTerms.checked = false;
        checkJoinFormValidity();
      }
      if (modal === modalRegister) {
        if (checkboxRegTerms) checkboxRegTerms.checked = false;
        checkRegisterFormValidity();
      }
    }
  }


  function resetJoinPassword() {
    const inputJoinPassword = document.getElementById('input-join-password');
    const btnToggle = document.getElementById('btn-toggle-join-password');
    const hintEl = document.getElementById('hint-join-password');
    if (inputJoinPassword) {
      inputJoinPassword.setAttribute('type', 'password');
    }
    if (hintEl) {
      hintEl.classList.remove('active');
    }
    if (btnToggle) {
      btnToggle.setAttribute('aria-label', 'Show password');
      btnToggle.setAttribute('title', 'Show password');
      btnToggle.innerHTML = `<svg class="password-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="16" height="16">
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
        <circle cx="12" cy="12" r="3"></circle>
      </svg>`;
    }
  }

  const btnToggleJoinPassword = document.getElementById('btn-toggle-join-password');
  if (btnToggleJoinPassword) {
    btnToggleJoinPassword.addEventListener('click', () => {
      const inputJoinPassword = document.getElementById('input-join-password');
      if (!inputJoinPassword) return;
      const isPassword = inputJoinPassword.getAttribute('type') === 'password';
      inputJoinPassword.setAttribute('type', isPassword ? 'text' : 'password');
      btnToggleJoinPassword.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
      btnToggleJoinPassword.setAttribute('title', isPassword ? 'Hide password' : 'Show password');
      btnToggleJoinPassword.innerHTML = isPassword
        ? `<svg class="password-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="16" height="16">
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
            <line x1="2" y1="2" x2="22" y2="22"></line>
          </svg>`
        : `<svg class="password-toggle-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" width="16" height="16">
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
            <circle cx="12" cy="12" r="3"></circle>
          </svg>`;
    });
  }


  // Register Modal
  if (btnOpenRegister) btnOpenRegister.addEventListener('click', () => openModal(modalRegister));
  if (btnCloseRegister) btnCloseRegister.addEventListener('click', () => closeModal(modalRegister));
  if (btnCancelRegister) btnCancelRegister.addEventListener('click', () => closeModal(modalRegister));

  // Join Modal
  if (btnOpenJoin) btnOpenJoin.addEventListener('click', () => openModal(modalJoin));
  if (btnCloseJoin) btnCloseJoin.addEventListener('click', () => closeModal(modalJoin));
  if (btnCancelJoin) btnCancelJoin.addEventListener('click', () => closeModal(modalJoin));

  // Directory Modal
  if (btnOpenDirectory) btnOpenDirectory.addEventListener('click', () => openModal(modalDirectory));
  if (btnCloseDirectory) btnCloseDirectory.addEventListener('click', () => closeModal(modalDirectory));

  // Login Modal
  if (btnOpenLogin) btnOpenLogin.addEventListener('click', () => openModal(modalLogin));
  if (btnCloseLogin) btnCloseLogin.addEventListener('click', () => closeModal(modalLogin));
  if (btnCancelLogin) btnCancelLogin.addEventListener('click', () => closeModal(modalLogin));


  if (formLogin) {
    formLogin.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!inputLoginEmail || !inputLoginPassword) return;

      const email = inputLoginEmail.value.trim().toLowerCase();
      const password = inputLoginPassword.value;

      if (!email || !password) {
        if (feedbackLogin) {
          feedbackLogin.textContent = "Complete the form and accept the terms before you can sign up";
          feedbackLogin.classList.add("active");
        }
        if (!email && inputLoginEmail) inputLoginEmail.focus();
        else if (!password && inputLoginPassword) inputLoginPassword.focus();
        return;
      }

      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok || data.error) {
          if (feedbackLogin) {
            feedbackLogin.textContent = data.error || 'Invalid credentials';
            feedbackLogin.classList.add('active');
          }
        } else {
          if (feedbackLogin) {
            feedbackLogin.textContent = 'Successfully authenticated!';
            feedbackLogin.classList.add('active');
          }
          if (data.school) {
            state.school.name = data.school.name;
            state.school.code = data.school.registration_code || data.school.join_code;
            if (displayTenantName) displayTenantName.textContent = data.school.name;
            if (displayTenantCode) displayTenantCode.textContent = data.school.registration_code || data.school.join_code;
          }
          applyAuthenticatedPreviewState();
          setTimeout(() => {
            closeModal(modalLogin);
            if (feedbackLogin) feedbackLogin.classList.remove('active');
            window.location.reload();
          }, 800);
        }
      } catch (err) {
        if (feedbackLogin) {
          feedbackLogin.textContent = 'Connection error. Please check server.';
          feedbackLogin.classList.add('active');
        }
      }
    });
  }

  // Terms Modal
  if (btnOpenTerms) btnOpenTerms.addEventListener('click', () => openModal(modalTerms));
  if (btnCloseTerms) btnCloseTerms.addEventListener('click', () => closeModal(modalTerms));
  if (btnAcknowledgeTerms) btnAcknowledgeTerms.addEventListener('click', () => closeModal(modalTerms));

  // User Guide Modal
  function activateGuideTab(tabName) {
    guideTabs.forEach((btn) => {
      const isActive = btn.getAttribute('data-guide-tab') === tabName;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
    });
    guidePanels.forEach((panel) => {
      const isActive = panel.getAttribute('data-guide-panel') === tabName;
      panel.classList.toggle('active', isActive);
    });
  }

  if (btnOpenGuide) btnOpenGuide.addEventListener('click', () => openModal(modalGuide));
  if (btnOpenGuideFooter) btnOpenGuideFooter.addEventListener('click', () => openModal(modalGuide));
  if (btnCloseGuide) btnCloseGuide.addEventListener('click', () => closeModal(modalGuide));
  if (btnAcknowledgeGuide) btnAcknowledgeGuide.addEventListener('click', () => closeModal(modalGuide));

  guideTabs.forEach((tabBtn) => {
    tabBtn.addEventListener('click', () => {
      const targetTab = tabBtn.getAttribute('data-guide-tab');
      if (targetTab) activateGuideTab(targetTab);
    });
  });

  guideJumpButtons.forEach((jumpBtn) => {
    jumpBtn.addEventListener('click', () => {
      const target = jumpBtn.getAttribute('data-guide-jump');
      closeModal(modalGuide);
      if (target === 'register') openModal(modalRegister);
      else if (target === 'join') openModal(modalJoin);
      else if (target === 'feedback') openModal(modalFeedback);
    });
  });

  // Feedback Modal
  if (btnOpenFeedback) btnOpenFeedback.addEventListener('click', () => openModal(modalFeedback));
  if (btnCloseFeedback) btnCloseFeedback.addEventListener('click', () => closeModal(modalFeedback));
  if (btnCancelFeedback) btnCancelFeedback.addEventListener('click', () => closeModal(modalFeedback));

  if (formFeedback) {
    const FEEDBACK_ENDPOINT = window.__BELTTRACK_FEEDBACK_ENDPOINT__ || 'https://formspree.io/f/xljnzdad';

    formFeedback.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (feedbackSubmitStatus) {
        feedbackSubmitStatus.classList.remove('active', 'error');
        feedbackSubmitStatus.textContent = '';
      }

      const categoryVal = selectFeedbackCategory ? selectFeedbackCategory.value : 'General Feedback';
      const emailVal = inputFeedbackEmail ? inputFeedbackEmail.value.trim() : '';
      const messageVal = inputFeedbackMessage ? inputFeedbackMessage.value.trim() : '';

      let hasError = false;
      if (emailVal && !isValidEmail(emailVal)) {
        if (inputFeedbackEmail) inputFeedbackEmail.classList.add('input-error');
        if (errorFeedbackEmail) errorFeedbackEmail.classList.add('active');
        hasError = true;
      } else {
        if (inputFeedbackEmail) inputFeedbackEmail.classList.remove('input-error');
        if (errorFeedbackEmail) errorFeedbackEmail.classList.remove('active');
      }

      if (messageVal.length < 10) {
        if (inputFeedbackMessage) inputFeedbackMessage.classList.add('input-error');
        if (errorFeedbackMessage) errorFeedbackMessage.classList.add('active');
        hasError = true;
      } else {
        if (inputFeedbackMessage) inputFeedbackMessage.classList.remove('input-error');
        if (errorFeedbackMessage) errorFeedbackMessage.classList.remove('active');
      }

      if (hasError) return;

      const payload = {
        category: categoryVal,
        message: messageVal,
        source: 'BeltTrack Standalone Preview',
        _subject: `[BeltTrack Feedback] ${categoryVal}`
      };

      if (emailVal) {
        payload.email = emailVal;
        payload._replyto = emailVal;
      }

      try {
        if (btnSubmitFeedback) {
          btnSubmitFeedback.disabled = true;
          btnSubmitFeedback.textContent = 'Sending...';
        }

        const res = await fetch(FEEDBACK_ENDPOINT, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          throw new Error('Failed to send feedback');
        }

        if (feedbackSubmitStatus) {
          feedbackSubmitStatus.textContent = 'Thank you! Your feedback has been sent.';
          feedbackSubmitStatus.classList.remove('error');
          feedbackSubmitStatus.classList.add('active');
        }
        if (inputFeedbackMessage) inputFeedbackMessage.value = '';
      } catch {
        if (feedbackSubmitStatus) {
          feedbackSubmitStatus.textContent = 'Unable to deliver feedback right now. Please try again later.';
          feedbackSubmitStatus.classList.add('active', 'error');
        }
      } finally {
        if (btnSubmitFeedback) {
          btnSubmitFeedback.disabled = false;
          btnSubmitFeedback.textContent = 'Send Feedback';
        }
      }
    });
  }

  // Close on backdrop click
  [modalRegister, modalJoin, modalDirectory, modalTerms, modalLogin, modalFeedback, modalGuide].forEach((modal) => {
    if (!modal) return;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal(modal);
    });
  });

  // Brand Logo Link (Always return to Home)
  if (brandHomeLink) {
    brandHomeLink.addEventListener('click', (e) => {
      closeModal(modalRegister);
      closeModal(modalJoin);
      closeModal(modalDirectory);
      closeModal(modalTerms);
      closeModal(modalLogin);
      closeModal(modalFeedback);
      closeModal(modalGuide);
      if (window.location.pathname === '/' || window.location.pathname.endsWith('index.html')) {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        history.pushState(null, '', '/');
      }
    });
  }

  // --------------------------------------------------------------------------
  // FIELD VALIDATION RULES ("empty field error", "structure error", "enter a valid email address")
  // --------------------------------------------------------------------------
  function isValidSchoolJoinCode(code) {
    return /^[A-Za-z]{1,6}-[A-Za-z]{1,4}-[0-9]{1,4}$/.test((code || '').trim());
  }

  function isValidPassword(pw) {
    return (pw || '').length >= 15 && (pw || '').length <= 128;
  }

  function isValidEmail(email) {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test((email || '').trim());
  }

  function validateField(fieldId, value) {
    const trimmed = (value || '').trim();
    if (!trimmed) {
      return 'empty field error';
    }

    // Email fields: real-time valid email check
    if (['input-reg-email', 'input-join-email', 'input-join-guardian-email'].includes(fieldId)) {
      if (!isValidEmail(trimmed)) {
        return 'enter a valid email address';
      }
    }

    // School / Academy Name field: length should be above 3 characters
    if (fieldId === 'input-reg-school-name') {
      if (trimmed.length <= 3) {
        return 'structure error';
      }
    }

    // City & Country fields: length should not fall below 2 characters
    if (['input-reg-city', 'input-reg-country'].includes(fieldId)) {
      if (trimmed.length < 2) {
        return 'structure error';
      }
    }

    // School Join Code field: format must always be string-string-number with max lengths 6-4-4
    if (['input-reg-code', 'input-join-code'].includes(fieldId)) {
      if (!isValidSchoolJoinCode(trimmed)) {
        return 'wrong details';
      }
    }

    // Password field: 15-128 chars, letters, numbers, symbols, spaces, and passphrases allowed
    if (fieldId === 'input-join-password') {
      if (!isValidPassword(trimmed)) {
        return 'wrong details';
      }
    }

    // Name field: length should be at least 3 characters and must have 2 words or names separated by an empty string
    if (['input-reg-owner', 'input-join-student-name', 'input-join-guardian-name'].includes(fieldId)) {
      const words = trimmed.split(/\s+/).filter(Boolean);
      if (trimmed.length < 3 || words.length < 2) {
        return 'structure error';
      }
    }

    return null;
  }

  // --------------------------------------------------------------------------
  // INLINE FORM VALIDATION (Real-time email validation & field structure rules)
  // --------------------------------------------------------------------------
  const allModalForms = [formRegister, formJoin];
  allModalForms.forEach((form) => {
    if (!form) return;
    const fields = form.querySelectorAll(
      'input:not([type="checkbox"]):not([type="submit"]):not([type="button"]), select, textarea'
    );

    fields.forEach((field) => {
      let errorEl = field.parentElement ? field.parentElement.querySelector('.form-field-error') : null;
      if (!errorEl && field.parentElement) {
        errorEl = document.createElement('span');
        errorEl.className = 'form-field-error';
        errorEl.textContent = 'empty field error';
        field.insertAdjacentElement('afterend', errorEl);
      }

      const isEmailField = ['input-reg-email', 'input-join-email', 'input-join-guardian-email'].includes(field.id) || field.type === 'email';
      const isCodeField = ['input-reg-code', 'input-join-code'].includes(field.id);
      const isPasswordField = field.id === 'input-join-password';

      field.addEventListener('blur', () => {
        if (field.closest('#guardian-fields-container') && (!checkboxIsMinor || !checkboxIsMinor.checked)) {
          return;
        }

        if (isPasswordField) {
          if (!field.value.trim()) {
            field.classList.add('input-error');
            if (errorEl) {
              errorEl.textContent = 'empty field error';
              errorEl.classList.add('active');
            }
          } else if (!isValidPassword(field.value)) {
            field.classList.add('input-error');
            if (errorEl) {
              errorEl.textContent = 'wrong details';
              errorEl.classList.add('active');
            }
          } else {
            field.classList.remove('input-error');
            if (errorEl) errorEl.classList.remove('active');
          }
          return;
        }

        if (isCodeField) {
          if (!field.value.trim()) {
            field.classList.add('input-error');
            if (errorEl) {
              errorEl.textContent = 'empty field error';
              errorEl.classList.add('active');
            }
          } else if (!isValidSchoolJoinCode(field.value)) {
            field.classList.add('input-error');
            if (errorEl) {
              errorEl.textContent = 'wrong details';
              errorEl.classList.add('active');
            }
          } else {
            field.classList.remove('input-error');
            if (errorEl) errorEl.classList.remove('active');
          }
          return;
        }

        if (isEmailField) {
          if (!field.value.trim()) {
            const msg = (errorEl && errorEl.textContent === 'enter a valid email address' && errorEl.classList.contains('active'))
              ? 'enter a valid email address'
              : 'empty field error';
            field.classList.add('input-error');
            if (errorEl) {
              errorEl.textContent = msg;
              errorEl.classList.add('active');
            }
          } else if (!isValidEmail(field.value)) {
            field.classList.add('input-error');
            if (errorEl) {
              errorEl.textContent = 'enter a valid email address';
              errorEl.classList.add('active');
            }
          } else {
            field.classList.remove('input-error');
            if (errorEl) errorEl.classList.remove('active');
          }
          return;
        }

        const err = validateField(field.id, field.value);
        if (err) {
          field.classList.add('input-error');
          if (errorEl) {
            errorEl.textContent = err;
            errorEl.classList.add('active');
          }
        } else {
          field.classList.remove('input-error');
          if (errorEl) errorEl.classList.remove('active');
        }
      });

      field.addEventListener('input', () => {
        if (errorEl && errorEl.classList.contains('active')) {
          let isFixed = false;
          if (isPasswordField) {
            isFixed = isValidPassword(field.value);
          } else if (isCodeField) {
            isFixed = isValidSchoolJoinCode(field.value);
          } else if (isEmailField) {
            if (field.id === 'input-join-guardian-email' && (!checkboxIsMinor || !checkboxIsMinor.checked) && !field.value.trim()) {
              isFixed = true;
            } else {
              isFixed = isValidEmail(field.value);
            }
          } else {
            isFixed = !validateField(field.id, field.value);
          }

          if (isFixed) {
            field.classList.remove('input-error');
            errorEl.classList.remove('active');
          }
        }
      });

      field.addEventListener('change', () => {
        if (isEmailField) {
          if (!isValidEmail(field.value)) {
            field.classList.add('input-error');
            if (errorEl) {
              errorEl.textContent = 'enter a valid email address';
              errorEl.classList.add('active');
            }
          } else {
            field.classList.remove('input-error');
            if (errorEl) errorEl.classList.remove('active');
          }
          return;
        }

        const err = validateField(field.id, field.value);
        if (!err) {
          field.classList.remove('input-error');
          if (errorEl) errorEl.classList.remove('active');
        }
      });
    });
  });

  // --------------------------------------------------------------------------
  // FORM SUBMISSIONS
  // --------------------------------------------------------------------------
  if (formRegister) {
    formRegister.addEventListener('input', checkRegisterFormValidity);
    formRegister.addEventListener('change', checkRegisterFormValidity);
    formRegister.addEventListener('submit', (e) => {
      e.preventDefault();
      let hasError = false;
      const requiredInputs = formRegister.querySelectorAll('input[required], select[required]');
      requiredInputs.forEach((input) => {
        const err = validateField(input.id, input.value);
        if (err) {
          input.classList.add('input-error');
          const errEl = input.closest('.form-group') ? input.closest('.form-group').querySelector('.form-field-error') : (input.parentElement ? input.parentElement.querySelector('.form-field-error') : null);
          if (errEl) {
            errEl.textContent = err;
            errEl.classList.add('active');
          }
          hasError = true;
        }
      });
      if (hasError) return;

      const schoolNameInput = document.getElementById('input-reg-school-name');
      const codeInput = document.getElementById('input-reg-code');
      const cityInput = document.getElementById('input-reg-city');
      const selectDiscipline = document.getElementById('select-reg-discipline');

      const newName = schoolNameInput.value.trim() || 'Vance BJJ';
      const newCode = codeInput.value.trim().toUpperCase() || 'VANCE-BJJ-2026';
      const newCity = cityInput ? cityInput.value.trim() || 'London' : 'London';
      const newDiscipline = selectDiscipline ? selectDiscipline.value : 'brazilian_jiu_jitsu';

      state.school.name = newName;
      state.school.code = newCode;
      state.school.city = newCity;
      state.school.discipline = newDiscipline;

      if (displayTenantName) displayTenantName.textContent = newName;
      if (displayTenantCode) displayTenantCode.textContent = newCode;
      if (selectStandaloneDiscipline) selectStandaloneDiscipline.value = newDiscipline;

      updateRoleView(state.activeRole);

      if (feedbackRegister) {
        feedbackRegister.textContent = `New dojo tenant "${newName}" initialized with isolated code: ${newCode}`;
        feedbackRegister.classList.add('active');
      }

      applyAuthenticatedPreviewState();

      setTimeout(() => {
        closeModal(modalRegister);
        if (feedbackRegister) feedbackRegister.classList.remove('active');
      }, 1200);
    });
  }

  const checkboxIsMinor = document.getElementById('checkbox-join-is-minor');
  const guardianContainer = document.getElementById('guardian-fields-container');
  const inputJoinGuardianName = document.getElementById('input-join-guardian-name');
  const inputJoinGuardianEmail = document.getElementById('input-join-guardian-email');

  if (checkboxIsMinor && guardianContainer) {
    checkboxIsMinor.addEventListener('change', () => {
      if (checkboxIsMinor.checked) {
        guardianContainer.classList.add('active');
        if (inputJoinGuardianName) inputJoinGuardianName.required = true;
      } else {
        guardianContainer.classList.remove('active');
        if (inputJoinGuardianName) {
          inputJoinGuardianName.required = false;
          inputJoinGuardianName.value = '';
          inputJoinGuardianName.classList.remove('input-error');
        }
        if (inputJoinGuardianEmail) {
          inputJoinGuardianEmail.value = '';
          inputJoinGuardianEmail.classList.remove('input-error');
        }
        guardianContainer.querySelectorAll('.form-field-error').forEach((el) => el.classList.remove('active'));
      }
    });
  }

  if (formJoin) {
    formJoin.addEventListener('input', checkJoinFormValidity);
    formJoin.addEventListener('change', checkJoinFormValidity);
    formJoin.addEventListener('submit', (e) => {
      e.preventDefault();
      const inputJoinCode = document.getElementById('input-join-code');
      const inputJoinStudent = document.getElementById('input-join-student-name');
      const inputJoinEmail = document.getElementById('input-join-email');
      const inputJoinPassword = document.getElementById('input-join-password');

      const isMinor = checkboxIsMinor ? checkboxIsMinor.checked : false;
      const guardianNameVal = inputJoinGuardianName ? inputJoinGuardianName.value.trim() : '';

      let hasError = false;
      const joinInputs = [inputJoinCode, inputJoinStudent, inputJoinEmail, inputJoinPassword];
      if (isMinor) {
        joinInputs.push(inputJoinGuardianName);
      }
      joinInputs.forEach((input) => {
        if (input) {
          const err = validateField(input.id, input.value);
          if (err) {
            input.classList.add('input-error');
            const errEl = input.parentElement ? input.parentElement.querySelector('.form-field-error') : null;
            if (errEl) {
              errEl.textContent = err;
              errEl.classList.add('active');
            }
            hasError = true;
          }
        }
      });
      if (hasError) return;

      const codeVal = inputJoinCode ? inputJoinCode.value.trim().toUpperCase() : '';
      const studentVal = inputJoinStudent ? inputJoinStudent.value.trim() : '';
      const emailVal = inputJoinEmail ? inputJoinEmail.value.trim().toLowerCase() : '';

      if (isMinor && !guardianNameVal) {
        if (feedbackJoin) {
          feedbackJoin.textContent = 'Guardian full name is required for minor students.';
          feedbackJoin.classList.add('active');
        }
        return;
      }

      const activeCode = (state.school.code || '').toUpperCase();
      if (activeCode && codeVal !== activeCode) {
        if (feedbackJoin) {
          feedbackJoin.textContent = `Join code mismatch: Code "${codeVal}" does not belong to active tenant "${state.school.name}".`;
          feedbackJoin.classList.add('active');
        }
        return;
      }

      if (feedbackJoin) {
        feedbackJoin.textContent = `Access code ${codeVal} verified! Enrolled under tenant "${state.school.name}". Status: PENDING_APPROVAL. Roster and techniques unlock upon coach verification.`;
        feedbackJoin.classList.add('active');
      }

      applyAuthenticatedPreviewState();

      setTimeout(() => {
        closeModal(modalJoin);
        if (feedbackJoin) feedbackJoin.classList.remove('active');
        if (checkboxIsMinor) {
          checkboxIsMinor.checked = false;
          if (guardianContainer) guardianContainer.classList.remove('active');
        }
      }, 2000);
    });
  }

  // --------------------------------------------------------------------------
  // DYNAMIC GRADING READINESS SIMULATION
  // --------------------------------------------------------------------------
  if (btnSimulateCheckin) {
    btnSimulateCheckin.addEventListener('click', () => {
      if (state.student.classesAttended < 50) {
        state.student.classesAttended += 1;
      } else {
        state.student.classesAttended = 42; // Reset demo loop
      }

      const count = state.student.classesAttended;
      const total = state.student.classesRequired;
      const percent = Math.min(100, Math.round((count / total) * 100));

      if (textAttendanceProgress) {
        textAttendanceProgress.textContent = `${count} / ${total} classes`;
      }

      if (fillAttendance) {
        fillAttendance.style.width = `${percent}%`;
      }

      btnSimulateCheckin.textContent = '+ Simulate Check-in';

      if (count >= total) {
        if (badgeGradingStatus) {
          badgeGradingStatus.textContent = 'GRADING ELIGIBLE';
          badgeGradingStatus.classList.add('eligible');
        }
      } else {
        if (badgeGradingStatus) {
          badgeGradingStatus.textContent = 'IN PROGRESS';
          badgeGradingStatus.classList.remove('eligible');
        }
      }
    });
  }
});
