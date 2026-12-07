(function () {
  'use strict';

  // =========================================================================
  // 1. PDF.JS CONFIGURATION (OFFLINE file:// & https:// SAFE)
  // =========================================================================
  const PDFJS_WORKER_URL = '/vendor/pdf.worker.min.js';
  const IS_FILE_PROTOCOL = window.location.protocol === 'file:';

  if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = IS_FILE_PROTOCOL ? '' : PDFJS_WORKER_URL;
  }

  async function loadPdfDocumentSafe(arrayBuffer) {
    if (typeof pdfjsLib === 'undefined') {
      throw new Error('PDF işleme kütüphanesi (pdf.js) yüklenemedi.');
    }
    const rawData = new Uint8Array(arrayBuffer);
    if (IS_FILE_PROTOCOL) {
      return await pdfjsLib.getDocument({ data: rawData, disableWorker: true }).promise;
    }
    try {
      return await pdfjsLib.getDocument({ data: rawData }).promise;
    } catch (_) {
      return await pdfjsLib.getDocument({ data: rawData, disableWorker: true }).promise;
    }
  }

  // =========================================================================
  // 2. DOM REFERENCES & APPLICATION STATE
  // =========================================================================
  const els = {
    fileInput: document.getElementById('pdf-file-input'),
    sessionFileInput: document.getElementById('session-file-input'),
    statsImportInput: document.getElementById('stats-import-input'),
    pdfCanvas: document.getElementById('pdf-render-canvas'),

    brandHomeBtn: document.getElementById('brand-home-btn'),
    brandLogoImg: document.getElementById('brand-logo-img'),
    mobileMenuBtn: document.getElementById('mobile-menu-btn'),
    leftSidebar: document.getElementById('left-sidebar'),
    sidebarBackdrop: document.getElementById('sidebar-backdrop'),
    sidebarMobileCloseBtn: document.getElementById('sidebar-mobile-close-btn'),
    headerGradeBtn: document.getElementById('header-grade-btn'),
    headerStatsBtn: document.getElementById('header-stats-btn'),
    headerStatsLabel: document.getElementById('header-stats-label'),
    themeToggleBtn: document.getElementById('theme-toggle-btn'),
    themeToggleIcon: document.getElementById('theme-toggle-icon'),
    headerCourseCount: document.getElementById('header-course-count'),

    sidebarAddPdfBtn: document.getElementById('sidebar-add-pdf-btn'),
    sidebarCourseList: document.getElementById('sidebar-course-list'),
    sidebarSaveBtn: document.getElementById('sidebar-save-btn'),
    sidebarLoadBtn: document.getElementById('sidebar-load-btn'),
    sidebarClearWorkspaceBtn: document.getElementById('sidebar-clear-workspace-btn'),

    viewUpload: document.getElementById('view-upload'),
    dropzone: document.getElementById('pdf-dropzone'),
    selectPdfBtn: document.getElementById('select-pdf-btn'),
    welcomeLoadSessionBtn: document.getElementById('welcome-load-session-btn'),
    welcomeGradeCalcBtn: document.getElementById('welcome-grade-calc-btn'),
    processingBox: document.getElementById('processing-box'),
    processingFilename: document.getElementById('processing-filename'),
    processingCounter: document.getElementById('processing-counter'),
    processingBar: document.getElementById('processing-bar'),
    processingStatus: document.getElementById('processing-status'),
    welcomeStatsStrip: document.getElementById('welcome-stats-strip'),
    welcomeStatsAvg: document.getElementById('welcome-stats-avg'),
    welcomeStatsGrade: document.getElementById('welcome-stats-grade'),
    welcomeStatsMeta: document.getElementById('welcome-stats-meta'),

    viewQuiz: document.getElementById('view-quiz'),
    quizCourseTitle: document.getElementById('quiz-course-title'),
    quizRetryBadge: document.getElementById('quiz-retry-badge'),
    modeInstantBtn: document.getElementById('mode-instant-btn'),
    modeExamBtn: document.getElementById('mode-exam-btn'),
    autoAdvanceToggle: document.getElementById('auto-advance-toggle'),
    quizTimerPill: document.getElementById('quiz-timer-pill'),
    quizTimer: document.getElementById('quiz-timer'),
    countdownToggleBtn: document.getElementById('countdown-toggle-btn'),
    quizPdfBtn: document.getElementById('quiz-pdf-btn'),
    quizAkBtn: document.getElementById('quiz-ak-btn'),
    quizDeleteBtn: document.getElementById('quiz-delete-btn'),
    quizFinishTopBtn: document.getElementById('quiz-finish-top-btn'),
    quizProgressLabel: document.getElementById('quiz-progress-label'),
    quizProgressBar: document.getElementById('quiz-progress-bar'),
    quizProgressPct: document.getElementById('quiz-progress-pct'),
    qImageBox: document.getElementById('q-image-box'),
    qRepeatBadge: document.getElementById('q-repeat-badge'),
    questionImg: document.getElementById('questionImg'),
    qOptionsGrid: document.getElementById('q-options-grid'),
    qPrevBtn: document.getElementById('q-prev-btn'),
    qNextBtn: document.getElementById('q-next-btn'),
    quizFinishBottomBtn: document.getElementById('quiz-finish-bottom-btn'),
    qMapGrid: document.getElementById('q-map-grid'),

    viewResults: document.getElementById('view-results'),
    resultsCourseTitle: document.getElementById('results-course-title'),
    resultsStatsSaved: document.getElementById('results-stats-saved'),
    resScore: document.getElementById('res-score'),
    resScoreSub: document.getElementById('res-score-sub'),
    resCorrect: document.getElementById('res-correct'),
    resWrong: document.getElementById('res-wrong'),
    resWrongSub: document.getElementById('res-wrong-sub'),
    resBlank: document.getElementById('res-blank'),
    resTime: document.getElementById('res-time'),
    resAofPanel: document.getElementById('res-aof-panel'),
    resLetterBadge: document.getElementById('res-letter-badge'),
    resStatusText: document.getElementById('res-status-text'),
    resGpaPill: document.getElementById('res-gpa-pill'),
    resFormulaText: document.getElementById('res-formula-text'),
    resVizeTargets: document.getElementById('res-vize-targets'),
    resOpenGradeCalcBtn: document.getElementById('res-open-grade-calc-btn'),
    resRetryWrongBtn: document.getElementById('res-retry-wrong-btn'),
    resExportPdfBtn: document.getElementById('res-export-pdf-btn'),
    resRetryAllBtn: document.getElementById('res-retry-all-btn'),
    resUploadNewBtn: document.getElementById('res-upload-new-btn'),
    resReviewList: document.getElementById('res-review-list'),

    statsModal: document.getElementById('stats-modal'),
    statsCloseBtn: document.getElementById('stats-close-btn'),
    statsOkBtn: document.getElementById('stats-ok-btn'),
    statsTotalAvg: document.getElementById('stats-total-avg'),
    statsTotalGrade: document.getElementById('stats-total-grade'),
    statsTotalAttempts: document.getElementById('stats-total-attempts'),
    statsTotalCourses: document.getElementById('stats-total-courses'),
    statsCourseList: document.getElementById('stats-course-list'),
    statsEmptyBox: document.getElementById('stats-empty-box'),
    statsExportBtn: document.getElementById('stats-export-btn'),
    statsImportBtn: document.getElementById('stats-import-btn'),
    statsClearAllBtn: document.getElementById('stats-clear-all-btn'),

    gradeModal: document.getElementById('grade-modal'),
    gradeCloseBtn: document.getElementById('grade-close-btn'),
    gradeOkBtn: document.getElementById('grade-ok-btn'),
    calcTotal: document.getElementById('calc-total'),
    calcCorrect: document.getElementById('calc-correct'),
    calcWrong: document.getElementById('calc-wrong'),
    calcSingleResult: document.getElementById('calc-single-result'),
    calcVize: document.getElementById('calc-vize'),
    calcFinal: document.getElementById('calc-final'),
    calcTermResult: document.getElementById('calc-term-result'),
    calcNeededFinal: document.getElementById('calc-needed-final'),

    akModal: document.getElementById('ak-modal'),
    akModalTitle: document.getElementById('ak-modal-title'),
    akCloseBtn: document.getElementById('ak-close-btn'),
    akCancelBtn: document.getElementById('ak-cancel-btn'),
    akSaveBtn: document.getElementById('ak-save-btn'),
    akGrid: document.getElementById('ak-grid'),

    confirmModal: document.getElementById('confirm-modal'),
    confirmTitle: document.getElementById('confirm-title'),
    confirmMessage: document.getElementById('confirm-message'),
    confirmCloseBtn: document.getElementById('confirm-close-btn'),
    confirmCancelBtn: document.getElementById('confirm-cancel-btn'),
    confirmOkBtn: document.getElementById('confirm-ok-btn'),

    lightboxModal: document.getElementById('lightbox-modal'),
    lightboxImg: document.getElementById('lightbox-img'),
    lightboxZoomIn: document.getElementById('lightbox-zoom-in'),
    lightboxZoomOut: document.getElementById('lightbox-zoom-out'),
    lightboxZoomReset: document.getElementById('lightbox-zoom-reset'),
    lightboxCloseBtn: document.getElementById('lightbox-close-btn'),

    toastContainer: document.getElementById('toast-container')
  };

  const state = {
    view: 'upload', // 'upload' | 'quiz' | 'results'
    isProcessing: false,
    subjects: [],
    openCourseKey: null,
    examStates: {},
    activeTarget: null,
    activeQuiz: null,
    activeResultView: null,
    mode: 'instant', // 'instant' | 'exam'
    autoAdvance: true,
    examCountdown: false,
    countdownWarned: false,
    theme: 'light',
    autoAdvanceTimeout: null,
    currentIndex: 0,
    userAnswers: [],
    timerSeconds: 0,
    timerInterval: null,
    reviewFilter: 'all',
    editingAnswersDraft: [],
    confirmCallback: null,
    lightboxZoom: 100
  };

  // =========================================================================
  // 2B. THEME (GECE ÇALIŞMA MODU) & INDEXEDDB AUTO-SAVE WORKSPACE
  // =========================================================================
  const THEME_STORAGE_KEY = 'selcuklu_aof_theme';
  const IDB_NAME = 'selcuklu_aof_workspace_v1';
  const IDB_STORE = 'sessions';
  let idbSaveTimer = null;

  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    state.theme = resolved;
    document.documentElement.dataset.theme = resolved;
    if (els.themeToggleIcon) {
      els.themeToggleIcon.textContent = resolved === 'dark' ? '☀️' : '🌙';
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', resolved === 'dark' ? '#0b1220' : '#0f4c81');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, resolved);
    } catch (_) {}
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') {
        applyTheme(saved);
        return;
      }
    } catch (_) {}
    applyTheme('light');
  }

  function openWorkspaceDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === 'undefined') {
        reject(new Error('IndexedDB unavailable'));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function saveWorkspaceNow() {
    try {
      const db = await openWorkspaceDb();
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      if (!state.subjects.length) {
        store.delete('current');
      } else {
        store.put({
          version: 4,
          updatedAt: Date.now(),
          mode: state.mode,
          autoAdvance: state.autoAdvance,
          examCountdown: state.examCountdown,
          subjects: state.subjects,
          examStates: state.examStates,
          activeTarget: state.activeTarget
        }, 'current');
      }
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch (_) {}
  }

  function scheduleWorkspaceSave() {
    if (idbSaveTimer) clearTimeout(idbSaveTimer);
    idbSaveTimer = setTimeout(() => {
      idbSaveTimer = null;
      saveWorkspaceNow();
    }, 350);
  }

  async function loadWorkspaceFromIdb() {
    try {
      const db = await openWorkspaceDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get('current');
        req.onsuccess = () => {
          db.close();
          resolve(req.result || null);
        };
        req.onerror = () => {
          db.close();
          resolve(null);
        };
      });
    } catch (_) {
      return null;
    }
  }

  async function clearWorkspaceIdb() {
    try {
      const db = await openWorkspaceDb();
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete('current');
      tx.oncomplete = () => db.close();
      tx.onerror = () => db.close();
    } catch (_) {}
  }

  // =========================================================================
  // 2C. AÖF 4 YANLIŞ 1 DOĞRU GEÇME NOTU & HARF NOTU MOTORU
  // =========================================================================
  function formatTrNum(num, maxDecimals = 2) {
    const n = Number(num) || 0;
    const rounded = Math.round(n * Math.pow(10, maxDecimals)) / Math.pow(10, maxDecimals);
    return rounded.toLocaleString('tr-TR', {
      minimumFractionDigits: Number.isInteger(rounded) ? 0 : 2,
      maximumFractionDigits: maxDecimals
    });
  }

  function getAofGradeInfo(score) {
    const s = Math.max(0, Math.min(100, Number(score) || 0));
    if (s >= 84) return { letter: 'AA', gpa: 4.0, gpaStr: '4,00', statusText: 'Geçti (Pekiyi)', statusClass: 'pass' };
    if (s >= 77) return { letter: 'AB', gpa: 3.7, gpaStr: '3,70', statusText: 'Geçti', statusClass: 'pass' };
    if (s >= 71) return { letter: 'BA', gpa: 3.3, gpaStr: '3,30', statusText: 'Geçti', statusClass: 'pass' };
    if (s >= 66) return { letter: 'BB', gpa: 3.0, gpaStr: '3,00', statusText: 'Geçti', statusClass: 'pass' };
    if (s >= 61) return { letter: 'BC', gpa: 2.7, gpaStr: '2,70', statusText: 'Geçti', statusClass: 'pass' };
    if (s >= 56) return { letter: 'CB', gpa: 2.3, gpaStr: '2,30', statusText: 'Geçti', statusClass: 'pass' };
    if (s >= 50) return { letter: 'CC', gpa: 2.0, gpaStr: '2,00', statusText: 'Geçti', statusClass: 'pass' };
    if (s >= 46) return { letter: 'CD', gpa: 1.7, gpaStr: '1,70', statusText: 'Koşullu Geçer (GNO ≥ 2,00)', statusClass: 'cond' };
    if (s >= 40) return { letter: 'DC', gpa: 1.3, gpaStr: '1,30', statusText: 'Koşullu Geçer (GNO ≥ 2,00)', statusClass: 'cond' };
    if (s >= 35) return { letter: 'DD', gpa: 1.0, gpaStr: '1,00', statusText: 'Koşullu Geçer (GNO ≥ 2,00)', statusClass: 'cond' };
    return { letter: 'FF', gpa: 0.0, gpaStr: '0,00', statusText: 'Kaldı (35 Alt Sınır Altı)', statusClass: 'fail' };
  }

  function evaluateAofQuiz(correctCount, wrongCount, blankCount, total) {
    const safeTotal = Math.max(0, Number(total) || 0);
    const c = Math.max(0, Number(correctCount) || 0);
    const w = Math.max(0, Number(wrongCount) || 0);
    const penalty = w / 4;
    const net = Math.max(0, c - penalty);
    const aofScore = safeTotal > 0 ? Math.max(0, Math.min(100, (net / safeTotal) * 100)) : 0;
    const aofScoreRounded = Math.round(aofScore);
    const rawPct = safeTotal > 0 ? Math.round((c / safeTotal) * 100) : 0;
    const grade = getAofGradeInfo(aofScore);
    return {
      total: safeTotal,
      correctCount: c,
      wrongCount: w,
      blankCount: Math.max(0, Number(blankCount) || 0),
      penalty,
      net,
      aofScore,
      aofScoreRounded,
      rawPct,
      grade
    };
  }

  function buildVizeTargetsHtml(vizeScore) {
    const v = Math.max(0, Math.min(100, Number(vizeScore) || 0));
    const targets = [
      { label: '35 Barajı (DD) için Final', target: 35 },
      { label: 'Güvenli Geçme (CC) için Final', target: 50 },
      { label: 'İyi Not (BA) için Final', target: 71 }
    ];
    return targets.map((t) => {
      const needed = (t.target - v * 0.3) / 0.7;
      let valText = '';
      let cls = 'ok';
      if (needed <= 0) {
        valText = 'Garantilendi (0)';
        cls = 'ok';
      } else if (needed > 100) {
        valText = '> 100 (Ulaşılamaz)';
        cls = 'hard';
      } else {
        const neededRounded = Math.ceil(needed * 4) / 4;
        const neededNet20 = Math.ceil((needed / 5) * 4) / 4;
        valText = `${formatTrNum(neededRounded)} Puan (~${formatTrNum(neededNet20)} Net)`;
        cls = needed <= 45 ? 'ok' : needed <= 70 ? 'warn' : 'hard';
      }
      return `
        <div class="aof-target-chip">
          <span class="aof-target-label">${t.label}</span>
          <span class="aof-target-val ${cls}">${valText}</span>
        </div>`;
    }).join('');
  }

  // =========================================================================
  // 2D. PERIOD LABEL NORMALIZATION & CHRONOLOGICAL SORTING
  // =========================================================================
  function normalizePeriodLabel(rawText, fallbackFilename) {
    const extractFrom = (src) => {
      const text = String(src || '').replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
      const yearMatch = text.match(/\b(20\d{2})\b/);
      if (!yearMatch) return null;
      const year = yearMatch[1];
      const lower = text.toLocaleLowerCase('tr-TR');

      let season = '';
      if (/\bgüz\b|\bguz\b/.test(lower)) season = 'Güz';
      else if (/\bbahar\b/.test(lower)) season = 'Bahar';
      else if (/\byaz\b/.test(lower)) season = 'Yaz';

      let examType = '';
      if (/tek\s*ders/.test(lower)) examType = 'Tek Ders';
      else if (/üç\s*ders|uc\s*ders/.test(lower)) examType = 'Üç Ders';
      else if (/yaz\s*okulu|okulu/.test(lower)) examType = 'Okulu';
      else if (/dönem\s*sonu|donem\s*sonu|\bfinal\b/.test(lower)) examType = 'Dönem Sonu';
      else if (/\bara\b|\bvize\b/.test(lower)) examType = 'Ara';

      const parts = [year];
      if (season) parts.push(season);
      if (examType) {
        if (season === 'Yaz' && examType === 'Okulu') parts.push('Okulu');
        else if (examType !== 'Okulu') parts.push(examType);
      }
      return parts.join(' ');
    };

    const fromRaw = extractFrom(rawText);
    const fromFile = extractFrom(fallbackFilename);
    if (fromRaw && fromFile) {
      // Pick the more specific one if both share the same year
      return fromFile.length > fromRaw.length ? fromFile : fromRaw;
    }
    if (fromRaw) return fromRaw;
    if (fromFile) return fromFile;

    const cleaned = String(rawText || '').replace(/\s+/g, ' ').trim();
    return cleaned || 'Dönem 1';
  }

  function parsePeriodSortKey(label) {
    const str = String(label || '');
    const lower = str.toLocaleLowerCase('tr-TR');
    const yearMatch = str.match(/\b(20\d{2})\b/);
    const year = yearMatch ? parseInt(yearMatch[1], 10) : 0;

    let seasonRank = 0;
    if (/\byaz\b/.test(lower)) seasonRank = 3;
    else if (/\bbahar\b/.test(lower)) seasonRank = 2;
    else if (/\bgüz\b|\bguz\b/.test(lower)) seasonRank = 1;

    let typeRank = 0;
    if (/tek\s*ders|üç\s*ders|uc\s*ders/.test(lower)) typeRank = 4;
    else if (/okulu/.test(lower)) typeRank = 3;
    else if (/dönem\s*sonu|donem\s*sonu|\bfinal\b/.test(lower)) typeRank = 2;
    else if (/\bara\b|\bvize\b/.test(lower)) typeRank = 1;

    return { year, seasonRank, typeRank };
  }

  function sortSubjectPeriods(subject) {
    if (!subject || !Array.isArray(subject.periods)) return;
    subject.periods.forEach((p) => {
      // Normalize existing labels (preserve manual "(N)" suffix if present)
      const suffixMatch = String(p.label || '').match(/\s*(\(\d+\))\s*$/);
      const base = normalizePeriodLabel(String(p.label || '').replace(/\s*\(\d+\)\s*$/, ''), p.filename);
      p.label = suffixMatch ? `${base} ${suffixMatch[1]}` : base;
    });

    subject.periods.sort((a, b) => {
      const ka = parsePeriodSortKey(a.label);
      const kb = parsePeriodSortKey(b.label);
      return (
        (kb.year - ka.year) ||
        (kb.seasonRank - ka.seasonRank) ||
        (kb.typeRank - ka.typeRank) ||
        b.label.localeCompare(a.label, 'tr')
      );
    });
  }

  function sortAllSubjects() {
    state.subjects.forEach((s) => sortSubjectPeriods(s));
    state.subjects.sort((a, b) => a.name.localeCompare(b.name, 'tr'));
  }

  // =========================================================================
  // 2E. A4 2-COLUMN PRINT-READY PDF BOOKLET EXPORTER (WITH ANSWER KEY)
  // =========================================================================
  let cachedLogoDataUrl = null;

  async function getLogoDataUrlSafe() {
    if (cachedLogoDataUrl !== null) return cachedLogoDataUrl;
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
        img.src = 'assets/logo.png';
      });
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, 128, 128);
      cachedLogoDataUrl = c.toDataURL('image/png');
    } catch (_) {
      cachedLogoDataUrl = '';
    }
    return cachedLogoDataUrl;
  }

  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  function renderCanvasBanner(widthMm, heightMm, drawFn) {
    const dpiScale = 9; // ~228 DPI crisp Turkish text
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(10, Math.round(widthMm * dpiScale));
    canvas.height = Math.max(10, Math.round(heightMm * dpiScale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawFn(ctx, canvas.width, canvas.height, dpiScale);
    return canvas.toDataURL('image/png');
  }

  function sanitizeFilename(str) {
    return String(str || 'aof_set')
      .replace(/[çÇ]/g, 'c').replace(/[ğĞ]/g, 'g').replace(/[ıİ]/g, 'i')
      .replace(/[öÖ]/g, 'o').replace(/[şŞ]/g, 's').replace(/[üÜ]/g, 'u')
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase()
      .slice(0, 64) || 'aof_quiz_kitapcik';
  }

  async function exportQuestionsToPdf({ courseName, setTitle, questions, filenameBase }) {
    if (!Array.isArray(questions) || !questions.length) {
      showToast('PDF oluşturmak için soru bulunamadı.', 'warning');
      return;
    }
    if (!window.jspdf || !window.jspdf.jsPDF) {
      showToast('PDF oluşturma kütüphanesi (jsPDF) yüklenemedi. İnternet bağlantınızı kontrol edin.', 'error');
      return;
    }

    showToast(`"${setTitle}" PDF kitapçığı hazırlanıyor (${questions.length} soru)...`, 'info');

    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      const logoDataUrl = await getLogoDataUrlSafe();
      const pageW = 210;
      const pageH = 297;
      const marginX = 10;
      const topStart = 25;
      const bottomLimit = 282;
      const gutter = 7;
      const colW = (pageW - marginX * 2 - gutter) / 2;
      const colXs = [marginX, marginX + colW + gutter];
      const dateStr = new Date().toLocaleDateString('tr-TR');

      const drawPageChrome = (pageNum, subtitleText) => {
        // Header banner via canvas for crisp Turkish glyphs
        const headerImg = renderCanvasBanner(pageW - marginX * 2, 16, (ctx, w, h, s) => {
          const textX = logoDataUrl ? 14.5 * s : 0;
          ctx.fillStyle = '#0f4c81';
          ctx.font = `800 ${4.1 * s}px "Segoe UI", Arial, sans-serif`;
          ctx.fillText('SELÇUKLU AKADEMİ  |  AÖF QUİZ ATÖLYESİ', textX, 5.2 * s);

          ctx.fillStyle = '#0f172a';
          ctx.font = `700 ${3.4 * s}px "Segoe UI", Arial, sans-serif`;
          const headTitle = `${courseName} • ${subtitleText}`;
          ctx.fillText(headTitle.slice(0, 82), textX, 10.6 * s);

          ctx.fillStyle = '#b91c3c';
          ctx.font = `700 ${2.7 * s}px "Segoe UI", Arial, sans-serif`;
          ctx.textAlign = 'right';
          ctx.fillText(`Hasbî Eğitim Faaliyetleri • ${dateStr}`, w, 5.2 * s);
          ctx.fillStyle = '#64748b';
          ctx.font = `600 ${2.7 * s}px "Segoe UI", Arial, sans-serif`;
          ctx.fillText(`${questions.length} Soru • Sayfa ${pageNum}`, w, 10.6 * s);
          ctx.textAlign = 'left';

          // Crimson + Navy double rule
          ctx.fillStyle = '#b91c3c';
          ctx.fillRect(0, h - 1.2 * s, 32 * s, 0.7 * s);
          ctx.fillStyle = '#cbd5e1';
          ctx.fillRect(32 * s, h - 1.1 * s, w - 32 * s, 0.5 * s);
        });
        doc.addImage(headerImg, 'PNG', marginX, 6, pageW - marginX * 2, 16);
        if (logoDataUrl) {
          doc.addImage(logoDataUrl, 'PNG', marginX, 6.2, 12.5, 12.5);
        }

        // Footer banner
        const footerImg = renderCanvasBanner(pageW - marginX * 2, 8, (ctx, w, h, s) => {
          ctx.fillStyle = '#e2e8f0';
          ctx.fillRect(0, 0.6 * s, w, 0.4 * s);
          ctx.fillStyle = '#64748b';
          ctx.font = `600 ${2.5 * s}px "Segoe UI", Arial, sans-serif`;
          ctx.fillText('Selçuklu Akademi • AÖF Quiz Atölyesi • Hasbî Eğitim Faaliyetleri', 0, 5.4 * s);
          ctx.textAlign = 'right';
          ctx.fillText(`Sayfa ${pageNum}`, w, 5.4 * s);
          ctx.textAlign = 'left';
        });
        doc.addImage(footerImg, 'PNG', marginX, 285, pageW - marginX * 2, 8);
      };

      const drawCenterDivider = () => {
        doc.setDrawColor(214, 224, 236);
        doc.setLineWidth(0.3);
        doc.line(pageW / 2, topStart, pageW / 2, bottomLimit - 2);
      };

      let currentPage = 1;
      let colIdx = 0;
      let curY = topStart;
      drawPageChrome(currentPage, setTitle);
      drawCenterDivider();

      const maxBlockH = bottomLimit - topStart - 2;

      for (let i = 0; i < questions.length; i++) {
        const q = questions[i];
        const imgEl = await loadImageElement(q.imageDataUrl);
        const natW = Math.max(1, imgEl.naturalWidth || 600);
        const natH = Math.max(1, imgEl.naturalHeight || 300);

        const badgeH = 5.8;
        let drawW = colW - 1;
        let drawH = (natH / natW) * drawW;
        const maxImgH = maxBlockH - badgeH - 3;
        if (drawH > maxImgH) {
          drawH = maxImgH;
          drawW = (natW / natH) * drawH;
        }
        const totalBlockH = badgeH + drawH + 4.5;

        if (curY + totalBlockH > bottomLimit) {
          if (colIdx === 0) {
            colIdx = 1;
            curY = topStart;
          } else {
            doc.addPage();
            currentPage++;
            colIdx = 0;
            curY = topStart;
            drawPageChrome(currentPage, setTitle);
            drawCenterDivider();
          }
        }

        const x = colXs[colIdx];
        // Question number + repeat info header strip
        const qHeaderImg = renderCanvasBanner(colW, badgeH, (ctx, w, h, s) => {
          ctx.fillStyle = '#eef6fc';
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = '#0f5694';
          ctx.fillRect(0, 0, 1.4 * s, h);
          ctx.fillStyle = '#0f5694';
          ctx.font = `800 ${3.1 * s}px "Segoe UI", Arial, sans-serif`;
          ctx.fillText(`Soru ${i + 1}`, 3.2 * s, 4.1 * s);

          if (q.repeatCount && q.repeatCount > 1) {
            const srcInfo = Array.isArray(q.repeatSources) && q.repeatSources.length
              ? ` • ${q.repeatSources.slice(0, 3).join(', ')}`
              : '';
            const tag = `${q.repeatCount} kez çıktı${srcInfo}`;
            ctx.fillStyle = '#b45309';
            ctx.font = `700 ${2.4 * s}px "Segoe UI", Arial, sans-serif`;
            ctx.textAlign = 'right';
            ctx.fillText(tag.slice(0, 44), w - 2 * s, 4.0 * s);
            ctx.textAlign = 'left';
          }
        });
        doc.addImage(qHeaderImg, 'PNG', x, curY, colW, badgeH);
        doc.addImage(q.imageDataUrl, 'PNG', x + 0.5, curY + badgeH + 0.8, drawW, drawH);

        curY += totalBlockH;
      }

      // Dedicated Answer Key Page at the end
      doc.addPage();
      currentPage++;
      drawPageChrome(currentPage, `${setTitle} — Cevap Anahtarı`);

      const akTitleImg = renderCanvasBanner(pageW - marginX * 2, 12, (ctx, w, h, s) => {
        ctx.fillStyle = '#fdf2f4';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#b91c3c';
        ctx.fillRect(0, 0, 2 * s, h);
        ctx.fillStyle = '#0f172a';
        ctx.font = `800 ${4.2 * s}px "Segoe UI", Arial, sans-serif`;
        ctx.fillText('CEVAP ANAHTARI (A GRUBU)', 5 * s, 7.6 * s);
        ctx.fillStyle = '#64748b';
        ctx.font = `600 ${2.8 * s}px "Segoe UI", Arial, sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText(`Toplam ${questions.length} Soru`, w - 4 * s, 7.4 * s);
        ctx.textAlign = 'left';
      });
      doc.addImage(akTitleImg, 'PNG', marginX, topStart, pageW - marginX * 2, 12);

      const cols = 5;
      const cellW = (pageW - marginX * 2) / cols;
      const rowH = 9.5;
      const rowsPerPage = Math.floor((bottomLimit - (topStart + 16)) / rowH);
      const totalRows = Math.ceil(questions.length / cols);

      let rowOffset = 0;
      while (rowOffset < totalRows) {
        const chunkRows = Math.min(rowsPerPage, totalRows - rowOffset);
        const startY = rowOffset === 0 ? topStart + 15 : topStart;
        const tableH = chunkRows * rowH;

        const tableImg = renderCanvasBanner(pageW - marginX * 2, tableH, (ctx, w, h, s) => {
          const cw = w / cols;
          const rh = h / chunkRows;
          for (let r = 0; r < chunkRows; r++) {
            const globalRow = rowOffset + r;
            const y0 = r * rh;
            if (r % 2 === 1) {
              ctx.fillStyle = '#f8fafc';
              ctx.fillRect(0, y0, w, rh);
            }
            for (let c = 0; c < cols; c++) {
              const qIdx = globalRow * cols + c;
              if (qIdx >= questions.length) continue;
              const x0 = c * cw;
              ctx.strokeStyle = '#cbd5e1';
              ctx.lineWidth = 0.35 * s;
              ctx.strokeRect(x0, y0, cw, rh);

              const ans = questions[qIdx].correctAnswer || '—';
              ctx.fillStyle = '#475569';
              ctx.font = `700 ${3.3 * s}px "Segoe UI", Arial, sans-serif`;
              ctx.fillText(`${qIdx + 1}.`, x0 + 3.5 * s, y0 + rh * 0.64);

              ctx.fillStyle = ans === '—' ? '#94a3b8' : '#0f5694';
              ctx.font = `800 ${3.7 * s}px "Segoe UI", Arial, sans-serif`;
              ctx.textAlign = 'right';
              ctx.fillText(ans, x0 + cw - 4.5 * s, y0 + rh * 0.65);
              ctx.textAlign = 'left';
            }
          }
        });

        doc.addImage(tableImg, 'PNG', marginX, startY, pageW - marginX * 2, tableH);
        rowOffset += chunkRows;
        if (rowOffset < totalRows) {
          doc.addPage();
          currentPage++;
          drawPageChrome(currentPage, `${setTitle} — Cevap Anahtarı (Devam)`);
        }
      }

      const fname = `${sanitizeFilename(filenameBase || `${courseName}_${setTitle}`)}.pdf`;
      doc.save(fname);
      showToast(`"${fname}" başarıyla indirildi.`, 'success');
    } catch (err) {
      console.error(err);
      showToast(`PDF oluşturulamadı: ${err.message || err}`, 'error');
    }
  }

  // =========================================================================
  // 3. CORE HELPER UTILITIES
  // =========================================================================
  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(totalSeconds) {
    const sec = Math.max(0, Math.floor(Number(totalSeconds) || 0));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function clearAutoAdvance() {
    if (state.autoAdvanceTimeout) {
      clearTimeout(state.autoAdvanceTimeout);
      state.autoAdvanceTimeout = null;
    }
  }

  function showToast(message, type = 'info') {
    const div = document.createElement('div');
    div.className = `toast ${type}`;
    div.textContent = message;
    els.toastContainer.appendChild(div);
    setTimeout(() => {
      div.style.opacity = '0';
      div.style.transition = 'opacity 0.25s ease';
      setTimeout(() => div.remove(), 260);
    }, 3200);
  }

  function makeExamKey(type, itemId) {
    return `${type}:${itemId}`;
  }

  function getOrCreateExamState(examKey) {
    if (!state.examStates[examKey]) {
      state.examStates[examKey] = {
        status: 'idle',
        lastScore: null,
        inProgress: null,
        pendingWrong: null
      };
    }
    return state.examStates[examKey];
  }

  function getTargetResolved(target) {
    if (!target) return null;
    const subject = state.subjects.find((s) => s.id === target.subjectId);
    if (!subject) return null;
    const list = target.type === 'smart' ? subject.smartSets : subject.periods;
    const item = list.find((it) => it.id === target.itemId);
    if (!item) return null;
    return { subject, item, examKey: makeExamKey(target.type, item.id) };
  }

  function getDisplayTitleForTarget(subject, target, item) {
    if (target.type === 'smart') return `${subject.name} • ${item.shortTitle}`;
    if (subject.periods.length > 1) return `${subject.name} • ${item.label}`;
    return subject.name;
  }

  function resolveQuestionsByIds(item, questionIds) {
    if (!item || !Array.isArray(item.questions) || !Array.isArray(questionIds)) return [];
    const byId = new Map(item.questions.map((q) => [q.id, q]));
    const out = [];
    questionIds.forEach((id) => {
      const q = byId.get(id);
      if (q) out.push({ ...q, displayNumber: out.length + 1 });
    });
    return out;
  }

  function syncActiveQuizToExamState() {
    const quiz = state.activeQuiz;
    if (!quiz) return;
    const examState = getOrCreateExamState(quiz.examKey);

    if (quiz.isRetrySubset) {
      if (examState.pendingWrong) {
        examState.pendingWrong.inRetry = true;
        examState.pendingWrong.currentIndex = state.currentIndex;
        examState.pendingWrong.answers = [...state.userAnswers];
        examState.pendingWrong.elapsedSeconds = state.timerSeconds;
      }
    } else {
      const answeredCount = state.userAnswers.filter((a) => a !== null).length;
      if (answeredCount > 0) {
        examState.status = 'in_progress';
        examState.inProgress = {
          currentIndex: state.currentIndex,
          answers: [...state.userAnswers],
          elapsedSeconds: state.timerSeconds
        };
      } else {
        examState.inProgress = null;
        if (examState.status === 'in_progress') {
          examState.status = examState.lastScore !== null ? 'completed' : 'idle';
        }
      }
    }
  }

  function switchView(viewName) {
    if (state.view === 'quiz' && viewName !== 'quiz') {
      clearAutoAdvance();
      syncActiveQuizToExamState();
      stopTimer();
    }
    state.view = viewName;
    els.viewUpload.classList.toggle('hidden', viewName !== 'upload');
    els.viewQuiz.classList.toggle('hidden', viewName !== 'quiz');
    els.viewResults.classList.toggle('hidden', viewName !== 'results');
    renderSidebar();
    renderStatsIndicators();
  }

  // =========================================================================
  // 4. BULLETPROOF, NON-DESTRUCTIVE STATISTICS RECOVERY (selcuklu_aof_stats_v1)
  //    Scans canonical + legacy keys, preserves every format, never overwrites
  //    with empty data on page load.
  // =========================================================================
  const STATS_STORAGE_KEY = 'selcuklu_aof_stats_v1';

  function getCleanBaseCourseName(rawTitle) {
    let name = String(rawTitle || '').replace(/\.pdf$/i, '').replace(/_/g, ' ');
    name = name.replace(/\s*[•·]\s*.*$/g, '');
    name = name.replace(/\s*\([^)]*\)/g, ' ');
    name = name.replace(/\s*[-–—]\s*ç[ıi]km[ıi][şs]\s+s[ıi]nav\s+sorular[ıi].*$/i, '');
    name = name.replace(/\s*ç[ıi]km[ıi][şs]\s+s[ıi]nav\s+sorular[ıi].*$/i, '');
    name = name.replace(/\b20\d{2}\s*[-–—]?\s*(?:20\d{2})?\s*(?:güz|bahar|yaz|ara|final|dönem\s*sonu|tek\s*ders|okulu).*$/i, '');
    name = name.replace(/\s*[-–—]\s*[AB]\s*$/i, '');
    name = name.replace(/[\s\-–—]+$/g, '').replace(/\s+/g, ' ').trim();
    return (name || String(rawTitle || 'DERS').trim()).toLocaleUpperCase('tr-TR');
  }

  function normalizeStatEntry(entry) {
    if (!entry) return null;

    if (Array.isArray(entry)) {
      const scores = entry.map((v) => Number(v)).filter((v) => Number.isFinite(v));
      if (!scores.length) return null;
      const sum = scores.reduce((a, b) => a + b, 0);
      return { attempts: scores.length, sum, last: Math.round(scores[scores.length - 1]), scores };
    }

    if (typeof entry !== 'object') return null;

    if (Array.isArray(entry.scores) && entry.scores.length > 0) {
      const scores = entry.scores.map((v) => Number(v)).filter((v) => Number.isFinite(v));
      if (scores.length > 0) {
        const sum = scores.reduce((a, b) => a + b, 0);
        const last = Math.round(scores[scores.length - 1]);
        return { attempts: scores.length, sum, last, scores };
      }
    }

    const attempts = Number(entry.attempts ?? entry.count ?? 0);
    if (Number.isFinite(attempts) && attempts > 0) {
      const rawSum = entry.sum ?? entry.total ?? entry.totalScore;
      const rawAvg = entry.avg ?? entry.average;
      const rawLast = entry.last ?? entry.lastScore ?? rawAvg ?? (rawSum != null ? rawSum / attempts : 0);
      const sum = Number.isFinite(Number(rawSum))
        ? Number(rawSum)
        : Math.round((Number.isFinite(Number(rawAvg)) ? Number(rawAvg) : Number(rawLast) || 0) * attempts);
      const last = Math.max(0, Math.min(100, Math.round(Number(rawLast) || 0)));
      return { attempts: Math.round(attempts), sum, last, scores: [] };
    }

    return null;
  }

  function extractEntriesFromRawPayload(raw) {
    const list = [];
    if (!raw || typeof raw !== 'object') return list;

    if (Array.isArray(raw)) {
      raw.forEach((item) => {
        if (!item || typeof item !== 'object') return;
        const rawName = item.course || item.name || item.title || item.subject;
        if (!rawName) return;
        const norm = normalizeStatEntry(item);
        if (norm) list.push({ rawKey: String(rawName), norm });
      });
      return list;
    }

    const nested = (raw.courses && typeof raw.courses === 'object')
      ? raw.courses
      : (raw.data && typeof raw.data === 'object')
        ? raw.data
        : (raw.stats && typeof raw.stats === 'object')
          ? raw.stats
          : null;

    const targetObj = nested || raw;
    if (Array.isArray(targetObj)) return extractEntriesFromRawPayload(targetObj);

    Object.entries(targetObj).forEach(([k, v]) => {
      if (['version', 'exportedAt', 'updatedAt', 'courses', 'data', 'stats'].includes(k)) return;
      const norm = normalizeStatEntry(v);
      if (norm) list.push({ rawKey: k, norm });
    });

    return list;
  }

  function mergeNormIntoCourseMap(courseMap, rawKey, norm) {
    const baseName = getCleanBaseCourseName(rawKey);
    if (!courseMap[baseName]) {
      courseMap[baseName] = {
        attempts: norm.attempts,
        sum: norm.sum,
        last: norm.last,
        scores: [...norm.scores]
      };
      return true;
    }

    const existing = courseMap[baseName];
    existing.attempts += norm.attempts;
    existing.sum += norm.sum;
    existing.last = norm.last;
    if (norm.scores.length > 0) {
      existing.scores.push(...norm.scores);
    }
    return true;
  }

  function loadStatsStore() {
    const courseMap = {};
    let needsMigrationSave = false;

    const absorbRawPayload = (rawObj) => {
      const extracted = extractEntriesFromRawPayload(rawObj);
      extracted.forEach(({ rawKey, norm }) => {
        const cleanKey = getCleanBaseCourseName(rawKey);
        if (cleanKey !== rawKey || courseMap[cleanKey]) {
          needsMigrationSave = true;
        }
        mergeNormIntoCourseMap(courseMap, rawKey, norm);
      });
    };

    try {
      const primaryRaw = localStorage.getItem(STATS_STORAGE_KEY);
      if (primaryRaw) {
        absorbRawPayload(JSON.parse(primaryRaw));
      } else {
        // Fallback scan for any legacy localStorage keys matching selcuklu|aof|quiz|stat|basari
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (!k || k === STATS_STORAGE_KEY) continue;
          if (!/selcuklu|aof|quiz|stat|basari/i.test(k)) continue;
          try {
            const val = localStorage.getItem(k);
            if (val && (val.trim().startsWith('{') || val.trim().startsWith('['))) {
              absorbRawPayload(JSON.parse(val));
              needsMigrationSave = true;
            }
          } catch (_) {}
        }
      }

      // Persist normalized/merged entries ONLY when non-empty data was actually recovered
      if (needsMigrationSave && Object.keys(courseMap).length > 0) {
        saveStatsStore({ courses: courseMap });
      }
    } catch (_) {
      // Never overwrite existing localStorage on read failure
    }

    return { courses: courseMap };
  }

  function saveStatsStore(store) {
    try {
      localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(store));
    } catch (_) {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function recordCourseAttempt(rawCourseName, score) {
    const courseName = getCleanBaseCourseName(rawCourseName);
    const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
    const store = loadStatsStore();
    if (!store.courses[courseName]) {
      store.courses[courseName] = { attempts: 0, sum: 0, last: safeScore, scores: [] };
    }
    const entry = store.courses[courseName];
    entry.attempts += 1;
    entry.sum += safeScore;
    entry.last = safeScore;
    if (!Array.isArray(entry.scores)) entry.scores = [];
    entry.scores.push(safeScore);
    saveStatsStore(store);

    const avg = Math.round(entry.sum / entry.attempts);
    return { courseName, avg, count: entry.attempts };
  }

  function mergeImportedStats(importedRaw) {
    const extracted = extractEntriesFromRawPayload(importedRaw);
    if (!extracted.length) return 0;

    const current = loadStatsStore();
    let added = 0;

    extracted.forEach(({ rawKey, norm }) => {
      mergeNormIntoCourseMap(current.courses, rawKey, norm);
      added += norm.attempts;
    });

    if (added > 0) saveStatsStore(current);
    return added;
  }

  function computeGlobalStats() {
    const store = loadStatsStore();
    const entries = [];
    let totalSum = 0;
    let totalAttempts = 0;

    Object.entries(store.courses).forEach(([title, data]) => {
      const attempts = Number(data && data.attempts) || 0;
      if (attempts <= 0) return;
      const sum = Number(data.sum) || 0;
      const avg = Math.max(0, Math.min(100, Math.round(sum / attempts)));
      const lastScore = Math.max(0, Math.min(100, Math.round(Number(data.last ?? avg))));
      const scoresArr = Array.isArray(data.scores) ? data.scores.map((v) => Number(v)).filter((v) => Number.isFinite(v)) : [];
      const bestScore = scoresArr.length
        ? Math.max(0, Math.min(100, Math.round(Math.max(...scoresArr))))
        : Math.max(avg, lastScore);
      totalSum += sum;
      totalAttempts += attempts;
      entries.push({ title, count: attempts, avg, lastScore, bestScore });
    });

    // Strictly sorted by avg desc, tie-breaker attempts desc, last desc, then Turkish alphabetical
    entries.sort((a, b) =>
      (b.avg - a.avg) ||
      (b.count - a.count) ||
      (b.lastScore - a.lastScore) ||
      a.title.localeCompare(b.title, 'tr')
    );

    const overallAvg = totalAttempts > 0 ? Math.round(totalSum / totalAttempts) : null;
    return { overallAvg, totalAttempts, courseCount: entries.length, entries };
  }

  // =========================================================================
  // 5. MULTI-PERIOD SMART GROUPING ENGINE (TEKRARLAR / BENZERLER / ÖZGÜNLER)
  // =========================================================================
  const AOF_STOPWORDS = new Set([
    'aşağıdakilerden', 'hangisidir', 'hangisi', 'hangileri', 'değildir', 'olamaz',
    'yukarıdaki', 'cümlede', 'parçada', 'boş', 'bırakılan', 'yeri', 'doğru', 'şekilde',
    'tamamlar', 'ifade', 'ifadelerden', 'göre', 'ilgili', 'olarak', 'için', 'olan',
    'bir', 've', 'ile', 'veya', 'ya', 'da', 'de', 'bu', 'şu', 'o', 'en', 'çok',
    'daha', 'kadar', 'gibi', 'üzerine', 'arasında', 'tarafından', 'hangi', 'nedir',
    'ne', 'ad', 'verilir', 'denir', 'söylenebilir', 'söylenemez', 'yanlıştır', 'doğrudur',
    'verilmiştir', 'bulunan', 'yer', 'alan', 'alır', 'biri', 'biridir', 'ait', 'ettiği'
  ]);

  function tokenizeForSimilarity(text) {
    let s = String(text || '').toLocaleLowerCase('tr-TR');
    s = s.replace(/^\s*\d{1,2}\s*\./, ' ');
    s = s.replace(/\b[a-e]\s*\)/gi, ' ');
    s = s.replace(/[^a-zçğıöşü0-9\s]/g, ' ');
    const words = s.split(/\s+/).filter((w) => w.length >= 3 && !AOF_STOPWORDS.has(w));
    return words;
  }

  function computeJaccard(setA, setB) {
    if (!setA.size || !setB.size) return 0;
    let inter = 0;
    for (const w of setA) {
      if (setB.has(w)) inter++;
    }
    const union = setA.size + setB.size - inter;
    return union > 0 ? inter / union : 0;
  }

  function computeIdfCosine(vecA, vecB) {
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (const [k, v] of vecA.entries()) {
      normA += v * v;
      if (vecB.has(k)) dot += v * vecB.get(k);
    }
    for (const v of vecB.values()) normB += v * v;
    if (!normA || !normB) return 0;
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  function chunkQuestions(list, size) {
    const chunks = [];
    for (let i = 0; i < list.length; i += size) {
      chunks.push(list.slice(i, i + size));
    }
    return chunks;
  }

  function rebuildSmartSetsForSubject(subject) {
    if (!subject || subject.periods.length < 2) {
      if (subject) subject.smartSets = [];
      return;
    }

    const allItems = [];
    subject.periods.forEach((period) => {
      period.questions.forEach((q) => {
        const tokens = tokenizeForSimilarity(q.stemText || q.rawText);
        allItems.push({
          periodLabel: period.label,
          q,
          tokens,
          tokenSet: new Set(tokens)
        });
      });
    });

    // 1. Cluster exact/near-exact repeats (>= 0.85 Jaccard on cleaned tokens)
    const visited = new Uint8Array(allItems.length);
    const clusters = [];

    for (let i = 0; i < allItems.length; i++) {
      if (visited[i]) continue;
      visited[i] = 1;
      const group = [allItems[i]];
      for (let j = i + 1; j < allItems.length; j++) {
        if (visited[j]) continue;
        const sim = computeJaccard(allItems[i].tokenSet, allItems[j].tokenSet);
        if (sim >= 0.85 && allItems[i].tokenSet.size >= 3) {
          visited[j] = 1;
          group.push(allItems[j]);
        }
      }
      clusters.push(group);
    }

    const repeatReps = [];
    const singletons = [];

    clusters.forEach((group) => {
      // Pick best representative (prefer one with a valid A-Group answer key)
      const repItem = group.find((g) => g.q.correctAnswer) || group[0];
      const sources = Array.from(new Set(group.map((g) => g.periodLabel)));
      const cloneQ = {
        ...repItem.q,
        repeatCount: group.length,
        repeatSources: sources
      };
      if (group.length >= 2) {
        repeatReps.push({ q: cloneQ, tokens: repItem.tokens });
      } else {
        singletons.push({ q: cloneQ, tokens: repItem.tokens });
      }
    });

    // Sort repeats descending by frequency
    repeatReps.sort((a, b) => b.q.repeatCount - a.q.repeatCount);

    // 2. Build IDF vectors for singletons to separate Similar (0.32..0.84) vs Unique
    const df = new Map();
    singletons.forEach((it) => {
      const uniq = new Set(it.tokens);
      for (const w of uniq) df.set(w, (df.get(w) || 0) + 1);
    });

    const N = Math.max(1, singletons.length);
    const vectors = singletons.map((it) => {
      const vec = new Map();
      it.tokens.forEach((w) => {
        const idf = Math.log((N + 1) / ((df.get(w) || 0) + 1)) + 1;
        vec.set(w, (vec.get(w) || 0) + idf);
      });
      return vec;
    });

    const simPairs = Array.from({ length: singletons.length }, () => []);
    for (let i = 0; i < singletons.length; i++) {
      for (let j = i + 1; j < singletons.length; j++) {
        const sim = computeIdfCosine(vectors[i], vectors[j]);
        if (sim >= 0.32) {
          simPairs[i].push({ idx: j, sim });
          simPairs[j].push({ idx: i, sim });
        }
      }
    }

    // Chain similar questions together
    const usedSim = new Uint8Array(singletons.length);
    const similarList = [];
    const uniqueList = [];

    for (let i = 0; i < singletons.length; i++) {
      if (usedSim[i]) continue;
      if (simPairs[i].length === 0) {
        uniqueList.push(singletons[i].q);
        continue;
      }
      // Greedy chain starting at i
      let cur = i;
      while (cur !== -1 && !usedSim[cur]) {
        usedSim[cur] = 1;
        similarList.push(singletons[cur].q);
        const nextCandidates = simPairs[cur].filter((p) => !usedSim[p.idx]).sort((a, b) => b.sim - a.sim);
        cur = nextCandidates.length ? nextCandidates[0].idx : -1;
      }
    }

    const smartSets = [];

    // Repeats sets (only split into 20s if > 20)
    if (repeatReps.length > 0) {
      const repeatChunks = chunkQuestions(repeatReps.map((r) => r.q), 20);
      repeatChunks.forEach((qs, idx) => {
        const shortTitle = repeatChunks.length === 1 ? '🔥 Tekrarlar' : `🔥 Tekrarlar ${idx + 1}`;
        smartSets.push({
          id: `smart_${subject.id}_rep_${idx + 1}`,
          category: 'repeat',
          shortTitle,
          questions: qs.map((q, qi) => ({ ...q, displayNumber: qi + 1 }))
        });
      });
    }

    // Similar sets (chunks of 20)
    if (similarList.length > 0) {
      const simChunks = chunkQuestions(similarList, 20);
      simChunks.forEach((qs, idx) => {
        smartSets.push({
          id: `smart_${subject.id}_sim_${idx + 1}`,
          category: 'similar',
          shortTitle: `🔗 Benzerler ${idx + 1}`,
          questions: qs.map((q, qi) => ({ ...q, displayNumber: qi + 1 }))
        });
      });
    }

    // Unique sets (chunks of 20)
    if (uniqueList.length > 0) {
      const uniqChunks = chunkQuestions(uniqueList, 20);
      uniqChunks.forEach((qs, idx) => {
        smartSets.push({
          id: `smart_${subject.id}_uniq_${idx + 1}`,
          category: 'unique',
          shortTitle: `📘 Özgünler ${idx + 1}`,
          questions: qs.map((q, qi) => ({ ...q, displayNumber: qi + 1 }))
        });
      });
    }

    subject.smartSets = smartSets;
  }

  // =========================================================================
  // 6. OFFLINE PDF PARSING, WATERMARK & DIVIDER REMOVAL, A-GROUP LOCK
  // =========================================================================
  async function renderCleanHighResPage(page, scale) {
    const viewport = page.getViewport({ scale });
    const canvas = els.pdfCanvas;
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;

    // Watermark removal: wipe light/mid-gray watermark pixels (lum > 180) to pure white, darken ink
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const maxDiff = Math.max(Math.abs(r - g), Math.abs(g - b), Math.abs(r - b));

      if (lum > 185 || (lum > 145 && maxDiff < 18)) {
        data[i] = 255;
        data[i + 1] = 255;
        data[i + 2] = 255;
      } else {
        const dark = Math.max(0, Math.round(lum * 0.45));
        data[i] = dark;
        data[i + 1] = dark;
        data[i + 2] = dark;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    return { canvas, viewport };
  }

  /**
   * Spatial A-Group Answer Key Extractor:
   * Extracts question-answer pairs ONLY below the "Cevap Anahtarı" heading
   * and above the bottom copyright footer.
   */
  function extractAnswerKeySpatial(textItems, viewport) {
    const map = new Map();
    const canvasH = viewport.height;
    const horiz = [];
    let headingY = null;
    let footerY = canvasH * 0.915;

    for (const it of textItems) {
      if (Math.abs(it.transform[1]) > 0.05 || Math.abs(it.transform[2]) > 0.05) continue;
      const tx = pdfjsLib.Util.transform(viewport.transform, it.transform);
      if (Math.abs(tx[1]) > 0.05 || Math.abs(tx[2]) > 0.05) continue;
      const s = (it.str || '').trim();
      if (!s) continue;
      const x = tx[4];
      const y = tx[5];

      if (/cevap\s+anahtar[ıi]/i.test(s)) {
        if (headingY === null || y < headingY) headingY = y;
      }
      if (/anadolu\s+üniversitesi\s+tarafından\s+hazırlanmış|her\s+hakkı\s+saklıdır/i.test(s)) {
        if (y > canvasH * 0.72 && y < footerY) footerY = y;
      }
      horiz.push({ str: s, x, y });
    }

    const minY = headingY !== null ? headingY + 4 : canvasH * 0.12;
    const tableItems = horiz.filter((it) => it.y > minY && it.y < footerY);

    const nums = [];
    const letters = [];

    for (const it of tableItems) {
      const parts = it.str.split(/\s+/);
      if (parts.length === 1) {
        if (/^\d{1,2}$/.test(parts[0])) {
          const n = parseInt(parts[0], 10);
          if (n >= 1 && n <= 25) nums.push({ n, x: it.x, y: it.y });
        } else if (/^[A-E]$/i.test(parts[0])) {
          letters.push({ l: parts[0].toUpperCase(), x: it.x, y: it.y });
        }
      } else {
        // Handle merged tokens on same cell
        let offsetX = 0;
        parts.forEach((p) => {
          if (/^\d{1,2}$/.test(p)) {
            const n = parseInt(p, 10);
            if (n >= 1 && n <= 25) nums.push({ n, x: it.x + offsetX, y: it.y });
          } else if (/^[A-E]$/i.test(p)) {
            letters.push({ l: p.toUpperCase(), x: it.x + offsetX, y: it.y });
          }
          offsetX += 18;
        });
      }
    }

    const usedLetters = new Set();
    nums.sort((a, b) => a.n - b.n);

    for (const numObj of nums) {
      let bestIdx = -1;
      let bestScore = Infinity;

      for (let i = 0; i < letters.length; i++) {
        if (usedLetters.has(i)) continue;
        const letObj = letters[i];
        const dy = letObj.y - numObj.y;
        const dx = Math.abs(letObj.x - numObj.x);
        if (dy > 4 && dy < 95 && dx < 42) {
          const score = dx * 2.4 + dy;
          if (score < bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
      }

      if (bestIdx !== -1) {
        usedLetters.add(bestIdx);
        map.set(numObj.n, letters[bestIdx].l);
      }
    }

    return map;
  }

  /**
   * Stage 1 (Page-Level Surgical Divider Removal):
   * Scans x between 44% and 56% of canvas width for continuous vertical dark-ink lines
   * and wipes them pure white #ffffff. Returns exact divider X for strict column clamping.
   */
  function erasePageVerticalDivider(srcCanvas, headerBottomY, footerTopY) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const xStart = Math.floor(w * 0.44);
    const xEnd = Math.floor(w * 0.56);
    const scanYStart = Math.max(0, Math.floor(h * 0.10));
    const scanYEnd = Math.min(h - 1, Math.floor(h * 0.90));
    const scanW = xEnd - xStart + 1;
    const scanH = scanYEnd - scanYStart;
    if (scanW <= 4 || scanH <= 40) return null;

    const ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
    const img = ctx.getImageData(xStart, scanYStart, scanW, scanH);
    const data = img.data;
    const minRunLen = Math.min(180, Math.floor(h * 0.25));
    const dividerCols = [];

    for (let x = 0; x < scanW; x++) {
      let curRun = 0;
      let maxRun = 0;
      let gapAllowance = 0;

      for (let y = 0; y < scanH; y++) {
        const idx = (y * scanW + x) * 4;
        const isDark = data[idx] < 220 || data[idx + 1] < 220 || data[idx + 2] < 220;
        if (isDark) {
          curRun++;
          gapAllowance = 0;
          if (curRun > maxRun) maxRun = curRun;
        } else if (curRun > 0 && gapAllowance < 2) {
          gapAllowance++;
          curRun++;
        } else {
          curRun = 0;
          gapAllowance = 0;
        }
      }

      if (maxRun >= minRunLen) {
        dividerCols.push(xStart + x);
      }
    }

    if (!dividerCols.length) return null;

    const minDivX = Math.max(0, dividerCols[0] - 2);
    const maxDivX = Math.min(w - 1, dividerCols[dividerCols.length - 1] + 2);
    const eraseY0 = Math.max(0, Math.floor(headerBottomY));
    const eraseY1 = Math.min(h, Math.ceil(footerTopY));

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(minDivX, eraseY0, maxDivX - minDivX + 1, Math.max(1, eraseY1 - eraseY0));

    return Math.round((dividerCols[0] + dividerCols[dividerCols.length - 1]) / 2);
  }

  function detectColumnGutterX(srcCanvas, headerBottomY, footerTopY) {
    const w = srcCanvas.width;
    const h = srcCanvas.height;
    const xStart = Math.floor(w * 0.44);
    const xEnd = Math.floor(w * 0.56);
    const yStart = Math.max(0, Math.floor(headerBottomY));
    const yEnd = Math.min(h - 1, Math.floor(footerTopY));
    const scanW = xEnd - xStart + 1;
    const scanH = yEnd - yStart;
    if (scanW <= 4 || scanH <= 20) return Math.floor(w * 0.5);

    const ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
    const data = ctx.getImageData(xStart, yStart, scanW, scanH).data;
    const colCounts = new Int32Array(scanW);

    for (let y = 0; y < scanH; y += 2) {
      const rowOff = y * scanW * 4;
      for (let x = 0; x < scanW; x++) {
        const idx = rowOff + x * 4;
        if (data[idx] < 235 || data[idx + 1] < 235 || data[idx + 2] < 235) {
          colCounts[x]++;
        }
      }
    }

    let bestX = Math.floor(scanW / 2);
    let bestScore = Infinity;
    const mid = scanW / 2;
    for (let x = 2; x < scanW - 2; x++) {
      const windowInk = colCounts[x - 2] + colCounts[x - 1] + colCounts[x] + colCounts[x + 1] + colCounts[x + 2];
      const score = windowInk + Math.abs(x - mid) * 0.05;
      if (score < bestScore) {
        bestScore = score;
        bestX = x;
      }
    }
    return xStart + bestX;
  }

  /**
   * Ink-Aware Question Cropping + Stage 2 Edge Divider Safeguard + Tight 4-Side Trim:
   * Guarantees Option E is never cut off and no thin vertical divider lines remain.
   */
  function cropQuestionInkAware(srcCanvas, colMinX, colMaxX, bandTop, hardFloorY, textMaxBottomY, fontH, scale) {
    const x0 = Math.max(0, Math.floor(colMinX));
    const x1 = Math.min(srcCanvas.width, Math.ceil(colMaxX));
    const y0 = Math.max(0, Math.floor(bandTop));
    const y1 = Math.min(srcCanvas.height, Math.ceil(hardFloorY));
    const w0 = x1 - x0;
    const h0 = y1 - y0;
    if (w0 <= 12 || h0 <= 12) return null;

    const ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
    const region = ctx.getImageData(x0, y0, w0, h0);
    const d = region.data;

    const rowHasInk = new Uint8Array(h0);
    let firstInkRelY = -1;

    for (let y = 0; y < h0; y++) {
      const rowOff = y * w0 * 4;
      let darkPixels = 0;
      for (let x = 0; x < w0; x++) {
        const idx = rowOff + x * 4;
        if (d[idx] < 235 || d[idx + 1] < 235 || d[idx + 2] < 235) {
          darkPixels++;
          if (darkPixels >= 3) break;
        }
      }
      if (darkPixels >= 3) {
        rowHasInk[y] = 1;
        if (firstInkRelY === -1) firstInkRelY = y;
      }
    }

    if (firstInkRelY === -1) return null;

    const textMaxRelY = Math.max(firstInkRelY, Math.min(h0 - 1, Math.ceil(textMaxBottomY - y0)));
    const textMargin = Math.round(fontH * 1.2);
    const maxGap = Math.round(52 * scale);

    let lastInkRelY = firstInkRelY;
    for (let y = firstInkRelY; y < h0; y++) {
      if (rowHasInk[y]) {
        if (y <= textMaxRelY + textMargin || (y - lastInkRelY) <= maxGap) {
          lastInkRelY = y;
        }
      }
    }

    let cropBottomRelY = Math.min(h0 - 1, Math.max(lastInkRelY, textMaxRelY) + Math.round(14 * scale));

    // Ensure at least 12px of pure white rows below the last ink row
    const requiredWhiteRows = Math.max(12, Math.round(12 * scale));
    if (rowHasInk[cropBottomRelY]) {
      let whiteStreak = 0;
      let scanY = cropBottomRelY;
      while (scanY < h0 - 1 && whiteStreak < requiredWhiteRows) {
        scanY++;
        if (rowHasInk[scanY]) whiteStreak = 0;
        else whiteStreak++;
      }
      cropBottomRelY = Math.min(h0 - 1, scanY);
    }

    const cropTopRelY = Math.max(0, firstInkRelY - Math.round(8 * scale));
    if (cropBottomRelY <= cropTopRelY + 6) return null;

    // Stage 2: Wipe thin vertical lines (width <= 8px, height >= 45%) in outer 10% left/right edges
    const sliceH = cropBottomRelY - cropTopRelY + 1;
    const edgeBand = Math.max(12, Math.floor(w0 * 0.10));
    const minLineSpan = Math.floor(sliceH * 0.45);

    const eraseEdgeLines = (xStart, xEnd) => {
      const tallCols = new Uint8Array(w0);
      for (let x = xStart; x <= xEnd; x++) {
        let darkCount = 0;
        for (let y = cropTopRelY; y <= cropBottomRelY; y++) {
          const idx = (y * w0 + x) * 4;
          if (d[idx] < 225 || d[idx + 1] < 225 || d[idx + 2] < 225) darkCount++;
        }
        if (darkCount >= minLineSpan) tallCols[x] = 1;
      }

      let x = xStart;
      while (x <= xEnd) {
        if (!tallCols[x]) { x++; continue; }
        let runEnd = x;
        while (runEnd + 1 <= xEnd && tallCols[runEnd + 1]) runEnd++;
        if (runEnd - x + 1 <= 8) {
          const ex0 = Math.max(0, x - 2);
          const ex1 = Math.min(w0 - 1, runEnd + 2);
          for (let y = cropTopRelY; y <= cropBottomRelY; y++) {
            const rowOff = y * w0 * 4;
            for (let ex = ex0; ex <= ex1; ex++) {
              const idx = rowOff + ex * 4;
              d[idx] = 255; d[idx + 1] = 255; d[idx + 2] = 255; d[idx + 3] = 255;
            }
          }
        }
        x = runEnd + 1;
      }
    };

    eraseEdgeLines(0, Math.min(w0 - 1, edgeBand));
    eraseEdgeLines(Math.max(0, w0 - 1 - edgeBand), w0 - 1);

    // Tight 4-sided ink bounding-box trim
    let tightTop = cropBottomRelY;
    let tightBottom = cropTopRelY;
    let tightLeft = w0;
    let tightRight = -1;

    for (let y = cropTopRelY; y <= cropBottomRelY; y++) {
      const rowOff = y * w0 * 4;
      for (let x = 0; x < w0; x++) {
        const idx = rowOff + x * 4;
        if (d[idx] < 235 || d[idx + 1] < 235 || d[idx + 2] < 235) {
          if (y < tightTop) tightTop = y;
          if (y > tightBottom) tightBottom = y;
          if (x < tightLeft) tightLeft = x;
          if (x > tightRight) tightRight = x;
        }
      }
    }

    if (tightRight < tightLeft || tightBottom < tightTop) return null;

    const srcW = tightRight - tightLeft + 1;
    const srcH = tightBottom - tightTop + 1;
    const padX = 10;
    const padY = 8;

    const temp = document.createElement('canvas');
    temp.width = w0;
    temp.height = h0;
    temp.getContext('2d').putImageData(region, 0, 0);

    const out = document.createElement('canvas');
    out.width = srcW + padX * 2;
    out.height = srcH + padY * 2;
    const octx = out.getContext('2d');
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(temp, tightLeft, tightTop, srcW, srcH, padX, padY, srcW, srcH);
    return out.toDataURL('image/png');
  }

  async function parsePdfFile(file, onProgress) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await loadPdfDocumentSafe(arrayBuffer);
    const totalPages = pdf.numPages;

    const questionsMap = new Map();
    let answerMap = new Map();
    let detectedCourseName = '';
    let detectedPeriodLabel = '';
    const periodUid = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const scale = 2.65;

    for (let p = 1; p <= totalPages; p++) {
      if (onProgress) onProgress(`Sayfa ${p} / ${totalPages} analiz ediliyor...`, Math.round((p / totalPages) * 100));

      const page = await pdf.getPage(p);
      const viewport = page.getViewport({ scale });
      const textContent = await page.getTextContent();
      const items = textContent.items || [];
      const fullPageText = items.map((it) => it.str || '').join(' ');

      // Detect course name & period label from Page 1
      if (p === 1) {
        const periodMatch = fullPageText.match(/(20\d{2}\s*(?:GÜZ|BAHAR|YAZ)\s*(?:ARA|DÖNEM\s*SONU|FİNAL|TEK\s*DERS|ÜÇ\s*DERS|OKULU)?)/i);
        if (periodMatch) detectedPeriodLabel = periodMatch[1].replace(/\s+/g, ' ').trim();

        // Fallback course name detection from Page 1 header lines (used when filename is generic/numeric)
        const fileBaseCandidate = getCleanBaseCourseName(file.name);
        const looksGeneric = !fileBaseCandidate || fileBaseCandidate.length < 4 || /^\d+$/.test(fileBaseCandidate) || /^(SINAV|PDF|DOCUMENT|DOWNLOAD|KITAPCIK|AOF|TEST|DERS)(\s+\d+)?$/.test(fileBaseCandidate);
        if (looksGeneric) {
          const topHeaderItems = [];
          for (const it of items) {
            if (Math.abs(it.transform[1]) > 0.05 || Math.abs(it.transform[2]) > 0.05) continue;
            const tx = pdfjsLib.Util.transform(viewport.transform, it.transform);
            const s = (it.str || '').trim();
            if (!s) continue;
            if (tx[5] > viewport.height * 0.02 && tx[5] < viewport.height * 0.14) {
              topHeaderItems.push({ str: s, x: tx[4], y: tx[5] });
            }
          }
          topHeaderItems.sort((a, b) => (Math.abs(a.y - b.y) <= 8 ? a.x - b.x : a.y - b.y));
          const headerText = topHeaderItems.map((t) => t.str).join(' ')
            .replace(/anadolu\s+üniversitesi|açıköğretim\s+sistemi|aöf|kitapçık\s*türü|oturum/gi, ' ')
            .replace(/\b20\d{2}\s*(?:[-–—]\s*20\d{2})?\s*(?:güz|bahar|yaz)\s*(?:ara|dönem\s*sonu|final|tek\s*ders|okulu)?/gi, ' ')
            .replace(/\b[A-Z]{2,4}\d{3}[A-Z]?\b/g, ' ')
            .replace(/\s*[-–—|•]\s*/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();
          if (headerText.length >= 4 && headerText.length <= 72) {
            detectedCourseName = getCleanBaseCourseName(headerText);
          }
        }
      }

      // Detect B-booklet start after 10+ questions already collected -> STOP immediately
      if (questionsMap.size >= 10 && /20\d{2}\s*(?:GÜZ|BAHAR|YAZ)[^-]*-\s*B\b/i.test(fullPageText)) {
        break;
      }

      // Detect Answer Key Page -> Extract A-Group spatially and IMMEDIATELY BREAK
      if (/cevap\s+anahtar[ıi]/i.test(fullPageText)) {
        answerMap = extractAnswerKeySpatial(items, viewport);
        break;
      }

      const canvasW = viewport.width;
      const canvasH = viewport.height;
      let detectedFooterTopY = null;
      const allHoriz = [];

      for (const it of items) {
        // 1. Discard rotated/diagonal watermark text BEFORE line grouping
        if (Math.abs(it.transform[1]) > 0.05 || Math.abs(it.transform[2]) > 0.05) continue;
        const tx = pdfjsLib.Util.transform(viewport.transform, it.transform);
        if (Math.abs(tx[1]) > 0.05 || Math.abs(tx[2]) > 0.05) continue;
        const s = (it.str || '').trim();
        if (!s) continue;

        const fontH = Math.hypot(tx[2], tx[3]) || Math.abs((it.height || 10) * scale) || 24;
        const pdfFontH = fontH / scale;
        // Discard giant single-letter booklet markers (fontH > 26 PDF units)
        if (pdfFontH > 26) continue;

        const yTop = tx[5] - fontH * 1.15;
        const yBottom = tx[5] + fontH * 0.55;
        const xLeft = tx[4];
        const xRight = tx[4] + ((it.width || 0) * scale);

        if (/anadolu\s+üniversitesi\s+tarafından\s+hazırlanmış|her\s+hakkı\s+saklıdır/i.test(s)) {
          if (yTop > canvasH * 0.78 && (detectedFooterTopY === null || yTop < detectedFooterTopY)) {
            detectedFooterTopY = yTop;
          }
        }

        allHoriz.push({ str: s, xLeft, xRight, yTop, yBottom, fontH });
      }

      const headerBottomY = canvasH * 0.08;
      const footerTopY = detectedFooterTopY !== null ? Math.min(canvasH * 0.94, detectedFooterTopY - 4) : canvasH * 0.915;
      const bodyHoriz = allHoriz.filter((it) => it.yBottom >= headerBottomY && it.yTop <= footerTopY);

      const tentativeMidX = canvasW * 0.5;
      const hasAnyAnchor = bodyHoriz.some((it) => {
        const m = it.str.match(/^\s*(\d{1,2})\s*\.?/);
        if (!m) return false;
        const qn = parseInt(m[1], 10);
        return qn >= 1 && qn <= 20 && (it.xLeft <= canvasW * 0.16 || (it.xLeft >= tentativeMidX * 0.88 && it.xLeft <= canvasW * 0.64));
      });
      if (!hasAnyAnchor) continue;

      if (onProgress) onProgress(`Sayfa ${p} / ${totalPages} yüksek çözünürlükte temizleniyor...`, Math.round((p / totalPages) * 100));
      const { canvas } = await renderCleanHighResPage(page, scale);

      // Stage 1: Erase center vertical divider & clamp column bounds 6px away
      const detectedDividerX = erasePageVerticalDivider(canvas, headerBottomY, footerTopY);
      const gutterX = detectedDividerX !== null ? detectedDividerX : detectColumnGutterX(canvas, headerBottomY, footerTopY);
      const marginX = Math.round(canvasW * 0.025);

      // 2. Bulletproof Visual-Line Question Boundary Detection + Missing Sequential Rescue Pass
      const extractColumnAnchors = (colMinX, colMaxX) => {
        const colItems = bodyHoriz.filter((it) =>
          it.xLeft >= colMinX - 8 &&
          it.xLeft <= colMaxX + 8
        );
        if (!colItems.length) return [];

        // Group horizontal non-rotated items into visual lines (vertical tolerance: max(5, fontH * 0.50))
        colItems.sort((a, b) => a.yTop - b.yTop);
        const lines = [];
        for (const it of colItems) {
          let matchedLine = null;
          for (let li = lines.length - 1; li >= 0; li--) {
            const ln = lines[li];
            const tol = Math.max(5, Math.max(ln.fontH, it.fontH) * 0.50);
            if (Math.abs(it.yTop - ln.yTop) <= tol) {
              matchedLine = ln;
              break;
            }
            if (it.yTop - ln.yTop > tol * 2.2) break;
          }
          if (matchedLine) {
            matchedLine.items.push(it);
            matchedLine.fontH = Math.max(matchedLine.fontH, it.fontH);
          } else {
            lines.push({ yTop: it.yTop, fontH: it.fontH, items: [it] });
          }
        }

        // Sort tokens left-to-right within each line and lines top-to-bottom
        lines.forEach((ln) => {
          ln.items.sort((a, b) => a.xLeft - b.xLeft);
          ln.xLeft = ln.items[0].xLeft;
          ln.firstToken = ln.items[0].str.trim();
          ln.fullText = ln.items.map((x) => x.str.trim()).join(' ').trim();
        });
        lines.sort((a, b) => a.yTop - b.yTop);

        // Find column's left question-number margin from N. candidates
        const maxLeftBand = colMinX + canvasW * 0.15;
        const candidateMargins = [];
        for (const ln of lines) {
          if (/^[A-E]\s*\)/.test(ln.fullText)) continue;
          const m = ln.fullText.match(/^(\d{1,2})\s*\./);
          if (m) {
            const qn = parseInt(m[1], 10);
            if (qn >= 1 && qn <= 20 && ln.xLeft <= maxLeftBand) {
              candidateMargins.push(ln.xLeft);
            }
          }
        }
        if (!candidateMargins.length) return [];
        const colQMarginX = Math.min(...candidateMargins);
        const marginTolerance = 26 * scale;

        // Validate anchors sequentially (strictly increasing, unseen, option-aware)
        const anchors = [];
        let prevColQNum = 0;
        let openQuestionHasOptions = false;

        for (const ln of lines) {
          const hasOptMarker = /(?:^|\s)[A-E]\s*\)/.test(ln.fullText);
          const startsWithOption = /^[A-E]\s*\)/.test(ln.fullText);
          const m = !startsWithOption ? ln.fullText.match(/^(\d{1,2})\s*\./) : null;

          if (m && ln.xLeft <= colQMarginX + marginTolerance) {
            const qNum = parseInt(m[1], 10);
            if (qNum >= 1 && qNum <= 20) {
              // Detect B-booklet Q1 restart early
              if (qNum === 1 && questionsMap.size >= 10) {
                anchors.push({ num: 1, yTop: ln.yTop, fontH: ln.fontH, xLeft: ln.xLeft });
                break;
              }

              const isStrictlyIncreasing = qNum > prevColQNum;
              const isUnseen = !questionsMap.has(qNum);
              const passesStemListGuard = anchors.length === 0 || openQuestionHasOptions || (qNum === prevColQNum + 1 && isUnseen);

              if (isStrictlyIncreasing && isUnseen && passesStemListGuard) {
                anchors.push({ num: qNum, yTop: ln.yTop, fontH: ln.fontH, xLeft: ln.xLeft });
                prevColQNum = qNum;
                openQuestionHasOptions = hasOptMarker;
                continue;
              }
            }
          }

          if (anchors.length > 0 && hasOptMarker) {
            openQuestionHasOptions = true;
          }
        }

        // 3. Missing Sequential Question Rescue Pass:
        // Scans raw non-rotated items in each vertical band (and below the last anchor up to footerTopY)
        // so skipped numbers like "20." after "19." can NEVER merge two questions into one image.
        if (anchors.length > 0) {
          const rescueMarginMaxX = colQMarginX + 28 * scale;
          let rescued = true;
          let guard = 0;

          while (rescued && guard < 10) {
            rescued = false;
            guard++;
            anchors.sort((a, b) => a.yTop - b.yTop);

            for (let i = 0; i < anchors.length; i++) {
              const cur = anchors[i];
              const next = i + 1 < anchors.length ? anchors[i + 1] : null;
              const expectedNum = cur.num + 1;
              if (expectedNum > 20) continue;
              if (next && next.num <= expectedNum) continue;
              if (questionsMap.has(expectedNum) || anchors.some((a) => a.num === expectedNum)) continue;

              const bandStartY = cur.yTop + cur.fontH * 2.2;
              const bandEndY = next ? (next.yTop - next.fontH * 0.5) : (footerTopY - 4);
              if (bandEndY <= bandStartY + 12) continue;

              const rescueItem = colItems.find((it) => {
                if (it.yTop < bandStartY || it.yTop > bandEndY) return false;
                if (it.xLeft > rescueMarginMaxX) return false;
                const rm = it.str.trim().match(/^(\d{1,2})\.?$/);
                if (rm && parseInt(rm[1], 10) === expectedNum) return true;
                const rmFull = it.str.trim().match(/^(\d{1,2})\s*\./);
                return !!(rmFull && parseInt(rmFull[1], 10) === expectedNum);
              });

              if (rescueItem) {
                anchors.push({
                  num: expectedNum,
                  yTop: rescueItem.yTop,
                  fontH: rescueItem.fontH,
                  xLeft: rescueItem.xLeft
                });
                rescued = true;
                break;
              }
            }
          }
          anchors.sort((a, b) => a.yTop - b.yTop);
        }

        return anchors;
      };

      const leftAnchors = extractColumnAnchors(marginX, gutterX - 6);
      const rightAnchors = extractColumnAnchors(gutterX + 6, canvasW - marginX);

      // Stop if Q1 repeats on a later page after 10+ questions (B-booklet start)
      const pageHasQ1 = [...leftAnchors, ...rightAnchors].some((a) => a.num === 1);
      if (questionsMap.size >= 10 && pageHasQ1) break;

      const processColumn = (anchors, colMinX, colMaxX) => {
        anchors.sort((a, b) => a.yTop - b.yTop);
        const unique = [];
        for (const a of anchors) {
          if (!unique.some((u) => u.num === a.num)) unique.push(a);
        }

        for (let i = 0; i < unique.length; i++) {
          const cur = unique[i];
          if (questionsMap.has(cur.num)) continue;

          const bandTop = Math.max(headerBottomY, Math.floor(cur.yTop - cur.fontH * 0.7));
          const hardFloorY = i + 1 < unique.length
            ? Math.max(bandTop + 24, Math.min(Math.floor(unique[i + 1].yTop - 6), Math.floor(unique[i + 1].yTop - unique[i + 1].fontH * 0.45)))
            : Math.floor(footerTopY - 4);

          const qItems = bodyHoriz.filter((it) =>
            it.xLeft >= colMinX - 8 &&
            it.xLeft <= colMaxX + 8 &&
            it.yTop >= bandTop - 4 &&
            it.yBottom <= hardFloorY + 6
          );

          const textMaxBottomY = qItems.length
            ? Math.max(...qItems.map((it) => it.yBottom))
            : Math.min(hardFloorY, cur.yTop + cur.fontH * 4);

          const imgDataUrl = cropQuestionInkAware(
            canvas,
            colMinX,
            colMaxX,
            bandTop,
            hardFloorY,
            textMaxBottomY,
            cur.fontH,
            scale
          );

          if (!imgDataUrl) continue;

          qItems.sort((a, b) => (Math.abs(a.yTop - b.yTop) <= 6 ? a.xLeft - b.xLeft : a.yTop - b.yTop));
          const rawText = qItems.map((it) => it.str).join(' ').replace(/\s+/g, ' ').trim();
          const optCut = rawText.search(/\bA\s*\)/);
          const stemText = optCut > 6 ? rawText.slice(0, optCut).trim() : rawText;

          questionsMap.set(cur.num, {
            id: `q_${periodUid}_${cur.num}`,
            number: cur.num,
            displayNumber: cur.num,
            imageDataUrl: imgDataUrl,
            correctAnswer: null,
            rawText,
            stemText,
            repeatCount: 1,
            repeatSources: []
          });
        }
      };

      processColumn(leftAnchors, marginX, gutterX - 6);
      processColumn(rightAnchors, gutterX + 6, canvasW - marginX);
    }

    const questions = Array.from(questionsMap.values()).sort((a, b) => a.number - b.number);
    let matched = 0;
    questions.forEach((q, idx) => {
      q.displayNumber = idx + 1;
      if (answerMap.has(q.number)) {
        q.correctAnswer = answerMap.get(q.number);
        matched++;
      }
    });

    const baseName = detectedCourseName || getCleanBaseCourseName(file.name);
    const normalizedPeriod = normalizePeriodLabel(detectedPeriodLabel, file.name);
    return {
      baseName,
      periodLabel: normalizedPeriod,
      filename: file.name,
      questions,
      matchedAnswers: matched
    };
  }

  // =========================================================================
  // 7. PDF UPLOAD HANDLER (DIRECT LAUNCH INTO FIRST COURSE / SMART SET)
  // =========================================================================
  async function handlePdfFiles(fileList) {
    const files = Array.from(fileList || []).filter((f) => f.name.toLowerCase().endsWith('.pdf') || f.type === 'application/pdf');
    if (!files.length) { showToast('Lütfen geçerli .pdf dosyaları seçin.', 'warning'); return; }
    if (state.isProcessing) return;

    state.isProcessing = true;
    if (state.view !== 'upload') switchView('upload');
    els.processingBox.classList.remove('hidden');

    let firstTarget = null;
    let successCount = 0;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      els.processingFilename.textContent = file.name;
      els.processingCounter.textContent = `${i + 1} / ${files.length}`;
      els.processingBar.style.width = '5%';
      els.processingStatus.textContent = 'PDF açılıyor...';

      try {
        const parsed = await parsePdfFile(file, (status, pct) => {
          els.processingStatus.textContent = status;
          els.processingBar.style.width = `${Math.max(5, Math.min(100, pct))}%`;
        });

        if (!parsed.questions.length) {
          showToast(`${file.name}: Soru algılanamadı.`, 'warning');
          continue;
        }

        let subject = state.subjects.find((s) => s.name === parsed.baseName);
        if (!subject) {
          subject = {
            id: `sub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: parsed.baseName,
            expanded: true,
            activeTab: 'smart',
            periods: [],
            smartSets: []
          };
          state.subjects.push(subject);
        }

        // Duplicate period guard (same file or identical normalized period + first stem)
        const firstStem = parsed.questions[0] ? (parsed.questions[0].stemText || '').slice(0, 80) : '';
        const isDuplicate = subject.periods.some((p) => {
          if (p.filename === parsed.filename && p.questions.length === parsed.questions.length) return true;
          const pStem = p.questions[0] ? (p.questions[0].stemText || '').slice(0, 80) : '';
          return p.label === parsed.periodLabel && p.questions.length === parsed.questions.length && firstStem && pStem === firstStem;
        });
        if (isDuplicate) {
          showToast(`${subject.name} • ${parsed.periodLabel} zaten yüklü, tekrar eklenmedi.`, 'warning');
          continue;
        }

        const pIndex = subject.periods.length + 1;
        const periodLabel = parsed.periodLabel && !subject.periods.some((p) => p.label === parsed.periodLabel)
          ? parsed.periodLabel
          : `${parsed.periodLabel || 'Dönem'} (${pIndex})`;

        const periodObj = {
          id: `per_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          label: periodLabel,
          filename: parsed.filename,
          questions: parsed.questions,
          matchedAnswers: parsed.matchedAnswers
        };
        subject.periods.push(periodObj);
        sortSubjectPeriods(subject);

        if (subject.periods.length >= 2) {
          rebuildSmartSetsForSubject(subject);
          subject.activeTab = 'smart';
          if (!firstTarget || (firstTarget.subjectId === subject.id && firstTarget.type === 'period')) {
            if (subject.smartSets.length > 0) {
              firstTarget = { subjectId: subject.id, type: 'smart', itemId: subject.smartSets[0].id };
              state.openCourseKey = subject.id;
            }
          }
        } else if (!firstTarget) {
          firstTarget = { subjectId: subject.id, type: 'period', itemId: periodObj.id };
        }

        successCount++;
      } catch (err) {
        console.error(err);
        showToast(`${file.name} işlenemedi: ${err.message || err}`, 'error');
      }
    }

    sortAllSubjects();
    state.isProcessing = false;
    els.processingBox.classList.add('hidden');
    els.fileInput.value = '';
    renderSidebar();
    scheduleWorkspaceSave();

    if (successCount > 0 && firstTarget) {
      showToast(`${successCount} PDF başarıyla yüklendi ve dönemler sıralandı.`, 'success');
      openTarget(firstTarget);
    }
  }

  // =========================================================================
  // 8. SIDEBAR & STATS INDICATORS RENDERING
  // =========================================================================
  function getStatusPillsHtml(examKey) {
    const st = state.examStates[examKey];
    if (!st) return '<span class="sidebar-item-chevron">&rsaquo;</span>';

    if (st.pendingWrong && st.pendingWrong.questionIds.length > 0) {
      const scorePill = st.lastScore !== null
        ? `<span class="sidebar-item-pill pill-green">&#10003; %${st.lastScore}</span>`
        : '';
      if (st.pendingWrong.inRetry) {
        const totalW = st.pendingWrong.questionIds.length;
        const doneW = (st.pendingWrong.answers || []).filter((a) => a !== null).length;
        return `<span class="sidebar-item-pills">${scorePill}<span class="sidebar-item-pill pill-retry-active">Yanlış ${doneW}/${totalW}</span></span>`;
      }
      return `<span class="sidebar-item-pills">${scorePill}<span class="sidebar-item-pill pill-rose">${st.pendingWrong.questionIds.length} Yanlış</span></span>`;
    }

    if (st.status === 'in_progress' && st.inProgress) {
      const total = st.inProgress.answers.length;
      const done = st.inProgress.answers.filter((a) => a !== null).length;
      return `<span class="sidebar-item-pills"><span class="sidebar-item-pill pill-amber">${done}/${total}</span></span>`;
    }

    if (st.status === 'completed' && st.lastScore !== null) {
      return `<span class="sidebar-item-pills"><span class="sidebar-item-pill pill-green">&#10003; %${st.lastScore}</span></span>`;
    }

    return '<span class="sidebar-item-chevron">&rsaquo;</span>';
  }

  function getItemStatusClass(examKey, isActive) {
    if (isActive) return 'active';
    const st = state.examStates[examKey];
    if (!st) return '';
    if (st.status === 'in_progress' && st.inProgress) return 'in-progress';
    if (st.status === 'completed' && st.lastScore !== null) return 'completed';
    return '';
  }

  function getFolderStatusDotHtml(subject) {
    let hasPendingWrong = false;
    let hasInProgress = false;
    let hasCompleted = false;

    const checkKey = (key) => {
      const st = state.examStates[key];
      if (!st) return;
      if (st.pendingWrong && st.pendingWrong.questionIds.length > 0) hasPendingWrong = true;
      else if (st.status === 'in_progress' && st.inProgress) hasInProgress = true;
      else if (st.status === 'completed' && st.lastScore !== null) hasCompleted = true;
    };

    subject.smartSets.forEach((s) => checkKey(makeExamKey('smart', s.id)));
    subject.periods.forEach((p) => checkKey(makeExamKey('period', p.id)));

    if (hasPendingWrong) return '<span class="folder-status-dot dot-rose" title="Çözülmemiş yanlış/boş var"></span>';
    if (hasInProgress) return '<span class="folder-status-dot dot-amber" title="Yarım kalan test var"></span>';
    if (hasCompleted) return '<span class="folder-status-dot dot-green" title="Tamamlanan test var"></span>';
    return '';
  }

  function renderSidebar() {
    const totalCourses = state.subjects.length;
    els.headerCourseCount.textContent = `${totalCourses} Ders Yüklü`;
    els.sidebarSaveBtn.disabled = totalCourses === 0;
    if (els.sidebarClearWorkspaceBtn) {
      els.sidebarClearWorkspaceBtn.classList.toggle('hidden', totalCourses === 0);
    }

    if (!totalCourses) {
      els.sidebarCourseList.innerHTML = '<div class="sidebar-empty">Henüz ders yüklenmedi.<br />PDF ekleyerek hemen başlayın.</div>';
      return;
    }

    const activeKey = state.activeTarget ? makeExamKey(state.activeTarget.type, state.activeTarget.itemId) : null;
    let html = '';

    state.subjects.forEach((subject) => {
      if (subject.periods.length === 1) {
        const p = subject.periods[0];
        const key = makeExamKey('period', p.id);
        const cls = getItemStatusClass(key, key === activeKey);
        html += `
          <button type="button" class="sidebar-item ${cls}" data-action="open" data-subject="${subject.id}" data-type="period" data-item="${p.id}" title="${escapeHtml(subject.name)} • ${escapeHtml(p.label)}">
            <span class="sidebar-item-label">${escapeHtml(subject.name)}</span>
            ${getStatusPillsHtml(key)}
          </button>`;
      } else {
        const hasActive = state.activeTarget && state.activeTarget.subjectId === subject.id;
        const isExpanded = state.openCourseKey === subject.id;
        const list = subject.activeTab === 'smart' ? subject.smartSets : subject.periods;

        let pdfExportRowHtml = '';
        let itemsHtml = '';
        if (isExpanded) {
          if (subject.activeTab === 'smart') {
            const hasRepeats = subject.smartSets.some((s) => s.category === 'repeat');
            const hasSimilar = subject.smartSets.some((s) => s.category === 'similar');
            if (hasRepeats || hasSimilar) {
              pdfExportRowHtml = `<div class="folder-pdf-export-row">`;
              if (hasRepeats) {
                pdfExportRowHtml += `<button type="button" class="folder-pdf-btn" data-action="export-category-pdf" data-subject="${subject.id}" data-category="repeat" title="Tüm Tekrarlar sorularını cevap anahtarlı A4 PDF olarak indir">&#128196; Tekrarlar PDF</button>`;
              }
              if (hasSimilar) {
                pdfExportRowHtml += `<button type="button" class="folder-pdf-btn" data-action="export-category-pdf" data-subject="${subject.id}" data-category="similar" title="Tüm Benzerler sorularını cevap anahtarlı A4 PDF olarak indir">&#128196; Benzerler PDF</button>`;
              }
              pdfExportRowHtml += `</div>`;
            }
          }

          list.forEach((entry) => {
            const type = subject.activeTab === 'smart' ? 'smart' : 'period';
            const key = makeExamKey(type, entry.id);
            const cls = getItemStatusClass(key, key === activeKey);
            const label = type === 'smart' ? `${entry.shortTitle} (${entry.questions.length})` : entry.label;
            if (type === 'smart') {
              itemsHtml += `
                <div class="sidebar-item-row">
                  <button type="button" class="sidebar-item sub-item ${cls}" data-action="open" data-subject="${subject.id}" data-type="${type}" data-item="${entry.id}" title="${escapeHtml(label)}">
                    <span class="sidebar-item-label">${escapeHtml(label)}</span>
                    ${getStatusPillsHtml(key)}
                  </button>
                  <button type="button" class="sidebar-pdf-mini-btn" data-action="export-item-pdf" data-subject="${subject.id}" data-type="${type}" data-item="${entry.id}" title="${escapeHtml(entry.shortTitle)} setini cevap anahtarlı PDF indir" aria-label="PDF İndir">&#128196;</button>
                </div>`;
            } else {
              itemsHtml += `
                <button type="button" class="sidebar-item sub-item ${cls}" data-action="open" data-subject="${subject.id}" data-type="${type}" data-item="${entry.id}" title="${escapeHtml(label)}">
                  <span class="sidebar-item-label">${escapeHtml(label)}</span>
                  ${getStatusPillsHtml(key)}
                </button>`;
            }
          });
        }

        html += `
          <div class="subject-folder ${isExpanded ? 'expanded' : ''} ${hasActive ? 'has-active' : ''}" data-folder-id="${subject.id}">
            <button type="button" class="folder-header" data-action="toggle-folder" data-subject="${subject.id}">
              <span class="folder-header-left">
                <span class="folder-arrow">&#9654;</span>
                <span class="folder-title" title="${escapeHtml(subject.name)}">${escapeHtml(subject.name)}</span>
              </span>
              <span class="folder-header-right">
                ${!isExpanded ? getFolderStatusDotHtml(subject) : ''}
                <span class="folder-pdf-pill">${subject.periods.length} PDF</span>
              </span>
            </button>
            <div class="folder-body ${isExpanded ? '' : 'hidden'}">
              <div class="folder-tabs">
                <button type="button" class="folder-tab-btn ${subject.activeTab === 'smart' ? 'active' : ''}" data-action="tab" data-subject="${subject.id}" data-tab="smart">Akıllı Setler</button>
                <button type="button" class="folder-tab-btn ${subject.activeTab === 'periods' ? 'active' : ''}" data-action="tab" data-subject="${subject.id}" data-tab="periods">Dönemler</button>
              </div>
              ${pdfExportRowHtml}
              <div class="folder-items">${itemsHtml}</div>
            </div>
          </div>`;
      }
    });

    els.sidebarCourseList.innerHTML = html;
  }

  function updateStatsUI() {
    const stats = computeGlobalStats();
    if (stats.overallAvg !== null) {
      const grade = getAofGradeInfo(stats.overallAvg);
      els.headerStatsLabel.textContent = `📊 Başarılarım • %${stats.overallAvg}`;
      els.headerStatsBtn.classList.add('has-stats');
      els.welcomeStatsAvg.textContent = `%${stats.overallAvg}`;
      if (els.welcomeStatsGrade) {
        els.welcomeStatsGrade.textContent = `${grade.letter} (${grade.gpaStr})`;
        els.welcomeStatsGrade.className = `badge ${grade.statusClass === 'pass' ? 'badge-green' : grade.statusClass === 'cond' ? 'badge-amber' : 'badge-red'}`;
      }
      els.welcomeStatsMeta.textContent = `(${stats.courseCount} Ders • ${stats.totalAttempts} Deneme)`;
      els.welcomeStatsStrip.classList.remove('hidden');
    } else {
      els.headerStatsLabel.textContent = '📊 Başarılarım';
      els.headerStatsBtn.classList.remove('has-stats');
      if (els.welcomeStatsGrade) {
        els.welcomeStatsGrade.classList.add('hidden');
      }
      els.welcomeStatsStrip.classList.add('hidden');
    }
  }

  function renderStatsIndicators() {
    updateStatsUI();
  }

  // =========================================================================
  // 9. QUIZ LIFECYCLE & PERSISTENT UNRESOLVED WRONG QUESTIONS
  // =========================================================================
  const AOF_EXAM_SECONDS = 30 * 60;

  function updateTimerDisplay() {
    const useCountdown = state.mode === 'exam' && state.examCountdown;
    if (els.countdownToggleBtn) {
      els.countdownToggleBtn.classList.toggle('hidden', state.mode !== 'exam');
      els.countdownToggleBtn.classList.toggle('active', state.examCountdown);
    }

    if (useCountdown) {
      const remaining = Math.max(0, AOF_EXAM_SECONDS - state.timerSeconds);
      els.quizTimer.textContent = formatTime(remaining);
      if (els.quizTimerPill) {
        els.quizTimerPill.classList.toggle('warning', remaining <= 300);
      }
      if (remaining === 0 && !state.countdownWarned) {
        state.countdownWarned = true;
        showToast('30 dakikalık AÖF sınav süresi doldu! Dilerseniz sınavı bitirebilirsiniz.', 'warning');
      }
    } else {
      els.quizTimer.textContent = formatTime(state.timerSeconds);
      if (els.quizTimerPill) {
        els.quizTimerPill.classList.remove('warning');
      }
    }
  }

  function startTimer() {
    stopTimer();
    state.countdownWarned = false;
    updateTimerDisplay();
    state.timerInterval = setInterval(() => {
      state.timerSeconds++;
      updateTimerDisplay();
    }, 1000);
  }

  function stopTimer() {
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
  }

  function openTarget(target, forceFresh = false) {
    clearAutoAdvance();
    if (state.view === 'quiz') {
      syncActiveQuizToExamState();
      stopTimer();
    }

    const resolved = getTargetResolved(target);
    if (!resolved) return;

    const { subject, item, examKey } = resolved;
    if (subject.periods.length > 1) {
      state.openCourseKey = subject.id;
    }
    state.activeTarget = { subjectId: subject.id, type: target.type, itemId: item.id, examKey };
    const examState = getOrCreateExamState(examKey);

    if (forceFresh) {
      examState.inProgress = null;
      examState.pendingWrong = null;
      if (examState.status === 'in_progress') {
        examState.status = examState.lastScore !== null ? 'completed' : 'idle';
      }
    }

    if (!forceFresh && examState.pendingWrong && examState.pendingWrong.questionIds.length > 0) {
      const pw = examState.pendingWrong;
      if (pw.inRetry) {
        const retryQuestions = resolveQuestionsByIds(item, pw.questionIds);
        if (retryQuestions.length > 0) {
          const restoredAnswers = Array.isArray(pw.answers) && pw.answers.length === retryQuestions.length
            ? [...pw.answers]
            : new Array(retryQuestions.length).fill(null);
          launchQuizSession({
            target: state.activeTarget,
            examKey,
            title: getDisplayTitleForTarget(subject, target, item),
            statKey: subject.name,
            questions: retryQuestions,
            isRetrySubset: true,
            startIndex: Math.min(pw.currentIndex || 0, retryQuestions.length - 1),
            initialAnswers: restoredAnswers,
            initialSeconds: pw.elapsedSeconds || 0
          });
          return;
        }
      } else if (pw.lastResult) {
        restoreResultsFromSnapshot(subject, target, item, examKey, pw.lastResult);
        return;
      }
    }

    const fullQuestions = item.questions.map((q, idx) => ({ ...q, displayNumber: idx + 1 }));
    const hasResume = !forceFresh && examState.inProgress && examState.inProgress.answers.length === fullQuestions.length;

    launchQuizSession({
      target: state.activeTarget,
      examKey,
      title: getDisplayTitleForTarget(subject, target, item),
      statKey: subject.name,
      questions: fullQuestions,
      isRetrySubset: false,
      startIndex: hasResume ? Math.min(examState.inProgress.currentIndex || 0, fullQuestions.length - 1) : 0,
      initialAnswers: hasResume ? [...examState.inProgress.answers] : new Array(fullQuestions.length).fill(null),
      initialSeconds: hasResume ? (examState.inProgress.elapsedSeconds || 0) : 0
    });
  }

  function launchQuizSession({ target, examKey, title, statKey, questions, isRetrySubset, startIndex, initialAnswers, initialSeconds }) {
    state.activeQuiz = { target, examKey, title, statKey, questions, isRetrySubset };
    state.currentIndex = startIndex;
    state.userAnswers = initialAnswers;
    state.timerSeconds = initialSeconds;

    els.quizCourseTitle.textContent = title;
    els.quizRetryBadge.classList.toggle('hidden', !isRetrySubset);
    els.modeInstantBtn.classList.toggle('active', state.mode === 'instant');
    els.modeExamBtn.classList.toggle('active', state.mode === 'exam');
    els.autoAdvanceToggle.classList.toggle('active', state.autoAdvance);
    els.autoAdvanceToggle.setAttribute('aria-checked', String(state.autoAdvance));

    switchView('quiz');
    renderQuestion();
    startTimer();
  }

  function renderQuestion() {
    const quiz = state.activeQuiz;
    if (!quiz || !quiz.questions.length) return;

    const total = quiz.questions.length;
    const q = quiz.questions[state.currentIndex];
    const selected = state.userAnswers[state.currentIndex];
    const answeredCount = state.userAnswers.filter((a) => a !== null).length;
    const pct = Math.round((answeredCount / total) * 100);

    els.quizProgressLabel.textContent = `Soru ${state.currentIndex + 1} / ${total}`;
    els.quizProgressBar.style.width = `${pct}%`;
    els.quizProgressPct.textContent = `%${pct}`;

    // Render question image with slight proportional upscale (up to 1.2x) for short questions
    els.questionImg.style.width = 'auto';
    els.questionImg.style.height = 'auto';
    els.questionImg.onload = () => {
      const nw = els.questionImg.naturalWidth;
      const nh = els.questionImg.naturalHeight;
      const boxW = els.qImageBox.clientWidth - 20;
      const boxH = els.qImageBox.clientHeight - 16;
      if (!nw || !nh || boxW <= 0 || boxH <= 0) return;

      const fitScale = Math.min(boxW / nw, boxH / nh);
      const targetScale = fitScale > 1 ? Math.min(fitScale, 1.2) : fitScale;
      els.questionImg.style.width = `${Math.round(nw * targetScale)}px`;
      els.questionImg.style.height = `${Math.round(nh * targetScale)}px`;
    };
    els.questionImg.src = q.imageDataUrl;

    if (q.repeatCount && q.repeatCount > 1) {
      els.qRepeatBadge.textContent = `🔁 ${q.repeatCount} kez çıktı`;
      els.qRepeatBadge.classList.remove('hidden');
    } else {
      els.qRepeatBadge.classList.add('hidden');
    }

    const letters = ['A', 'B', 'C', 'D', 'E'];
    const isInstantAnswered = state.mode === 'instant' && selected !== null;
    const isWrongInstant = isInstantAnswered && q.correctAnswer && selected !== q.correctAnswer;

    els.qOptionsGrid.innerHTML = letters.map((letter) => {
      let cls = 'option-btn';
      if (state.mode === 'exam') {
        if (selected === letter) cls += ' selected';
      } else if (isInstantAnswered) {
        if (!q.correctAnswer) {
          cls += selected === letter ? ' selected locked' : ' muted locked';
        } else if (letter === q.correctAnswer) {
          cls += isWrongInstant ? ' correct advance-target' : ' correct locked';
        } else if (letter === selected) {
          cls += ' wrong locked';
        } else {
          cls += ' muted locked';
        }
      }
      return `<button type="button" class="${cls}" data-letter="${letter}">${letter}</button>`;
    }).join('');

    const isLast = state.currentIndex === total - 1;
    els.qPrevBtn.disabled = state.currentIndex === 0;
    els.qNextBtn.classList.toggle('hidden', isLast);
    els.qNextBtn.classList.toggle('btn-next-highlight', !isLast && isWrongInstant);

    els.quizFinishBottomBtn.classList.toggle('hidden', !isLast);
    els.quizFinishBottomBtn.disabled = selected === null;

    renderQuestionMap();
  }

  function renderQuestionMap() {
    const quiz = state.activeQuiz;
    if (!quiz) return;
    els.qMapGrid.innerHTML = quiz.questions.map((q, idx) => {
      const ans = state.userAnswers[idx];
      let cls = 'map-btn';
      if (idx === state.currentIndex) cls += ' current';
      if (ans !== null) {
        if (state.mode === 'instant' && q.correctAnswer) {
          cls += ans === q.correctAnswer ? ' correct' : ' wrong';
        } else {
          cls += ' answered';
        }
      }
      return `<button type="button" class="${cls}" data-idx="${idx}">${idx + 1}</button>`;
    }).join('');
  }

  function selectOption(letter) {
    const quiz = state.activeQuiz;
    if (!quiz) return;
    const q = quiz.questions[state.currentIndex];
    const currentAns = state.userAnswers[state.currentIndex];
    const isLast = state.currentIndex === quiz.questions.length - 1;

    if (state.mode === 'instant') {
      if (currentAns !== null) {
        if (q.correctAnswer && currentAns !== q.correctAnswer && letter === q.correctAnswer && !isLast) {
          goToQuestion(state.currentIndex + 1);
        }
        return;
      }

      state.userAnswers[state.currentIndex] = letter;
      syncActiveQuizToExamState();
      renderQuestion();
      renderSidebar();
      scheduleWorkspaceSave();

      if (state.autoAdvance && !isLast && (!q.correctAnswer || letter === q.correctAnswer)) {
        clearAutoAdvance();
        state.autoAdvanceTimeout = setTimeout(() => {
          state.autoAdvanceTimeout = null;
          if (state.view === 'quiz' && state.currentIndex < quiz.questions.length - 1) {
            goToQuestion(state.currentIndex + 1);
          }
        }, 650);
      }
    } else {
      clearAutoAdvance();
      const newVal = currentAns === letter ? null : letter;
      state.userAnswers[state.currentIndex] = newVal;
      syncActiveQuizToExamState();
      renderQuestion();
      renderSidebar();
      scheduleWorkspaceSave();

      if (state.autoAdvance && newVal !== null && !isLast) {
        state.autoAdvanceTimeout = setTimeout(() => {
          state.autoAdvanceTimeout = null;
          if (state.view === 'quiz' && state.currentIndex < quiz.questions.length - 1) {
            goToQuestion(state.currentIndex + 1);
          }
        }, 380);
      }
    }
  }

  function goToQuestion(idx) {
    if (!state.activeQuiz) return;
    if (idx < 0 || idx >= state.activeQuiz.questions.length) return;
    clearAutoAdvance();
    state.currentIndex = idx;
    syncActiveQuizToExamState();
    renderQuestion();
  }

  function finishQuiz() {
    const quiz = state.activeQuiz;
    if (!quiz) return;
    clearAutoAdvance();
    stopTimer();

    let correctCount = 0;
    let wrongCount = 0;
    let blankCount = 0;
    const unresolvedIds = [];

    quiz.questions.forEach((q, idx) => {
      const ans = state.userAnswers[idx];
      if (ans === null) {
        blankCount++;
        unresolvedIds.push(q.id);
      } else if (q.correctAnswer && ans === q.correctAnswer) {
        correctCount++;
      } else if (q.correctAnswer) {
        wrongCount++;
        unresolvedIds.push(q.id);
      } else {
        blankCount++;
      }
    });

    const total = quiz.questions.length;
    const evalRes = evaluateAofQuiz(correctCount, wrongCount, blankCount, total);
    const score = evalRes.aofScoreRounded;
    const examState = getOrCreateExamState(quiz.examKey);

    let statSummaryHtml = '';
    if (!quiz.isRetrySubset) {
      examState.status = 'completed';
      examState.lastScore = score;
      examState.inProgress = null;

      const rec = recordCourseAttempt(quiz.statKey, score);
      if (rec) {
        statSummaryHtml = `&#10003; İstatistiklere kaydedildi (4Y=1D) &bull; ${escapeHtml(rec.courseName)} Ortalaması: <strong>%${rec.avg}</strong> (${rec.count} Deneme)`;
      }
    }

    const resultSnapshot = {
      title: quiz.title,
      isRetry: quiz.isRetrySubset,
      score,
      aofScoreExact: evalRes.aofScore,
      net: evalRes.net,
      penalty: evalRes.penalty,
      rawPct: evalRes.rawPct,
      correctCount,
      wrongCount,
      blankCount,
      elapsedSeconds: state.timerSeconds,
      questionIds: quiz.questions.map((q) => q.id),
      answers: [...state.userAnswers],
      statSummaryHtml
    };

    if (unresolvedIds.length > 0) {
      examState.pendingWrong = {
        questionIds: unresolvedIds,
        inRetry: false,
        currentIndex: 0,
        answers: [],
        elapsedSeconds: 0,
        lastResult: resultSnapshot
      };
    } else {
      examState.pendingWrong = null;
    }

    state.activeResultView = {
      target: quiz.target,
      examKey: quiz.examKey,
      ...resultSnapshot,
      questions: quiz.questions
    };

    state.reviewFilter = 'all';
    renderResultsView();
    switchView('results');
    scheduleWorkspaceSave();
  }

  function restoreResultsFromSnapshot(subject, target, item, examKey, snap) {
    const questions = resolveQuestionsByIds(item, snap.questionIds);
    const evalRes = evaluateAofQuiz(snap.correctCount, snap.wrongCount, snap.blankCount, questions.length);
    state.activeResultView = {
      target: { subjectId: subject.id, type: target.type, itemId: item.id, examKey },
      examKey,
      title: snap.title || getDisplayTitleForTarget(subject, target, item),
      isRetry: !!snap.isRetry,
      score: snap.score ?? evalRes.aofScoreRounded,
      aofScoreExact: snap.aofScoreExact ?? evalRes.aofScore,
      net: snap.net ?? evalRes.net,
      penalty: snap.penalty ?? evalRes.penalty,
      rawPct: snap.rawPct ?? evalRes.rawPct,
      correctCount: snap.correctCount,
      wrongCount: snap.wrongCount,
      blankCount: snap.blankCount,
      elapsedSeconds: snap.elapsedSeconds,
      questions,
      answers: snap.answers || [],
      statSummaryHtml: snap.statSummaryHtml || ''
    };
    state.reviewFilter = 'all';
    renderResultsView();
    switchView('results');
  }

  function renderResultsView() {
    const rv = state.activeResultView;
    if (!rv) return;

    const resolved = getTargetResolved(rv.target);
    const fullCount = resolved ? resolved.item.questions.length : rv.questions.length;
    const examState = getOrCreateExamState(rv.examKey);
    const pendingCount = examState.pendingWrong ? examState.pendingWrong.questionIds.length : 0;
    const evalRes = evaluateAofQuiz(rv.correctCount, rv.wrongCount, rv.blankCount, rv.questions.length);

    els.resultsCourseTitle.textContent = rv.isRetry ? `${rv.title} (Yanlış & Boşlar Tekrarı)` : rv.title;
    if (rv.statSummaryHtml) {
      els.resultsStatsSaved.innerHTML = rv.statSummaryHtml;
      els.resultsStatsSaved.classList.remove('hidden');
    } else {
      els.resultsStatsSaved.classList.add('hidden');
    }

    els.resScore.textContent = formatTrNum(evalRes.aofScore);
    if (els.resScoreSub) {
      els.resScoreSub.textContent = `${formatTrNum(evalRes.net)} Net • Ham: %${evalRes.rawPct}`;
    }
    els.resCorrect.textContent = rv.correctCount;
    els.resWrong.textContent = rv.wrongCount;
    if (els.resWrongSub) {
      els.resWrongSub.textContent = evalRes.penalty > 0 ? `-${formatTrNum(evalRes.penalty)} net` : 'Ceza yok';
    }
    els.resBlank.textContent = rv.blankCount;
    els.resTime.textContent = formatTime(rv.elapsedSeconds);

    // Populate AÖF Passing Grade & Letter Estimation Panel
    if (els.resLetterBadge) {
      els.resLetterBadge.textContent = evalRes.grade.letter;
      els.resLetterBadge.className = `aof-letter-badge ${evalRes.grade.statusClass}`;
    }
    if (els.resStatusText) {
      els.resStatusText.textContent = `Tahmini Sonuç: ${evalRes.grade.letter} — ${evalRes.grade.statusText}`;
    }
    if (els.resGpaPill) {
      els.resGpaPill.textContent = `Katsayı: ${evalRes.grade.gpaStr}`;
      els.resGpaPill.className = `badge ${evalRes.grade.statusClass === 'pass' ? 'badge-green' : evalRes.grade.statusClass === 'cond' ? 'badge-amber' : 'badge-red'}`;
    }
    if (els.resFormulaText) {
      els.resFormulaText.textContent = `${evalRes.correctCount} Doğru − (${evalRes.wrongCount} Yanlış ÷ 4) = ${formatTrNum(evalRes.net)} Net / ${evalRes.total} Soru → ${formatTrNum(evalRes.aofScore)} Puan (Ham Başarı: %${evalRes.rawPct})`;
    }
    if (els.resVizeTargets) {
      els.resVizeTargets.innerHTML = buildVizeTargetsHtml(evalRes.aofScore);
    }

    if (pendingCount > 0) {
      els.resRetryWrongBtn.textContent = `Yanlış & Boşları Tekrar Çöz (${pendingCount})`;
      els.resRetryWrongBtn.classList.remove('hidden');
    } else {
      els.resRetryWrongBtn.classList.add('hidden');
    }
    els.resRetryAllBtn.textContent = `Tüm Sınavı Tekrarla (${fullCount} Soru)`;

    document.querySelectorAll('.filter-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === state.reviewFilter);
    });

    renderReviewList();
  }

  function renderReviewList() {
    const rv = state.activeResultView;
    if (!rv) return;

    const items = rv.questions.map((q, idx) => {
      const ans = rv.answers[idx] ?? null;
      let status = 'blank';
      if (ans !== null && q.correctAnswer) status = ans === q.correctAnswer ? 'correct' : 'wrong';
      return { q, idx, ans, status };
    }).filter((it) => state.reviewFilter === 'all' || it.status === state.reviewFilter);

    if (!items.length) {
      els.resReviewList.innerHTML = '<div class="empty-box">Bu filtrede gösterilecek soru yok.</div>';
      return;
    }

    els.resReviewList.innerHTML = items.map(({ q, idx, ans, status }) => {
      let badge = '<span class="badge badge-slate">Boş</span>';
      if (status === 'correct') badge = `<span class="badge badge-green">Doğru &bull; Seçiminiz: ${ans}</span>`;
      else if (status === 'wrong') badge = `<span class="badge badge-red">Yanlış &bull; Seçiminiz: ${ans} &bull; Doğru: ${q.correctAnswer}</span>`;
      else if (q.correctAnswer) badge = `<span class="badge badge-slate">Boş &bull; Doğru: ${q.correctAnswer}</span>`;

      return `
        <div class="review-card">
          <div class="review-card-top">
            <div class="review-card-left">
              <span class="q-number-pill">${idx + 1}</span>
              ${q.repeatCount > 1 ? `<span class="badge badge-amber">🔁 ${q.repeatCount} kez çıktı</span>` : ''}
            </div>
            ${badge}
          </div>
          <div class="review-thumb-box" data-zoom-src="${q.imageDataUrl}">
            <img src="${q.imageDataUrl}" alt="Soru ${idx + 1}" class="review-thumb-img" />
            <span class="q-zoom-badge">&#128269; Büyüt</span>
          </div>
        </div>`;
    }).join('');
  }

  function startPendingWrongRetry() {
    const rv = state.activeResultView;
    if (!rv) return;
    const resolved = getTargetResolved(rv.target);
    if (!resolved) return;

    const examState = getOrCreateExamState(rv.examKey);
    if (!examState.pendingWrong || !examState.pendingWrong.questionIds.length) return;

    const retryQuestions = resolveQuestionsByIds(resolved.item, examState.pendingWrong.questionIds);
    if (!retryQuestions.length) return;

    examState.pendingWrong.inRetry = true;
    examState.pendingWrong.currentIndex = 0;
    examState.pendingWrong.answers = new Array(retryQuestions.length).fill(null);
    examState.pendingWrong.elapsedSeconds = 0;

    launchQuizSession({
      target: rv.target,
      examKey: rv.examKey,
      title: getDisplayTitleForTarget(resolved.subject, rv.target, resolved.item),
      statKey: resolved.subject.name,
      questions: retryQuestions,
      isRetrySubset: true,
      startIndex: 0,
      initialAnswers: new Array(retryQuestions.length).fill(null),
      initialSeconds: 0
    });
  }

  // =========================================================================
  // 10. MODALS: STATISTICS, ANSWER KEY EDITOR, CONFIRMATION, LIGHTBOX
  // =========================================================================
  function openStatsModal() {
    const stats = computeGlobalStats();
    els.statsTotalAvg.textContent = stats.overallAvg !== null ? `%${stats.overallAvg}` : '%0';
    if (els.statsTotalGrade) {
      if (stats.overallAvg !== null) {
        const g = getAofGradeInfo(stats.overallAvg);
        els.statsTotalGrade.textContent = `Tahmini: ${g.letter} (${g.gpaStr})`;
      } else {
        els.statsTotalGrade.textContent = 'Tahmini: —';
      }
    }
    els.statsTotalAttempts.textContent = stats.totalAttempts;
    els.statsTotalCourses.textContent = stats.courseCount;
    els.statsClearAllBtn.disabled = stats.courseCount === 0;
    els.statsExportBtn.disabled = stats.courseCount === 0;

    if (!stats.entries.length) {
      els.statsCourseList.innerHTML = '';
      els.statsEmptyBox.classList.remove('hidden');
    } else {
      els.statsEmptyBox.classList.add('hidden');
      els.statsCourseList.innerHTML = stats.entries.map((entry, idx) => {
        const rank = idx + 1;
        const rankCls = rank <= 3 ? `rank-${rank}` : '';
        const g = getAofGradeInfo(entry.avg);
        const colorCls = entry.avg >= 70 ? 'high' : entry.avg >= 50 ? 'mid' : 'low';
        const pillCls = g.statusClass === 'pass' ? 'badge-green' : g.statusClass === 'cond' ? 'badge-amber' : 'badge-red';
        return `
          <div class="stats-course-row">
            <div class="stats-course-top">
              <div class="stats-course-info">
                <div class="stats-course-title-line">
                  <span class="stats-rank-badge ${rankCls}">${rank}.</span>
                  <span class="stats-course-name" title="${escapeHtml(entry.title)}">${escapeHtml(entry.title)}</span>
                </div>
                <div class="stats-course-meta">${entry.count} Deneme &bull; En İyi: %${entry.bestScore} &bull; Son: %${entry.lastScore}</div>
              </div>
              <div class="stats-course-right">
                <span class="badge ${pillCls}">${g.letter} &bull; Ort. %${entry.avg}</span>
                <button type="button" class="stats-delete-course-btn" data-del-stat="${escapeHtml(entry.title)}" title="Bu dersin geçmişini sil">&times;</button>
              </div>
            </div>
            <div class="stats-mini-bar-track">
              <div class="stats-mini-bar-fill ${colorCls}" style="width: ${entry.avg}%"></div>
            </div>
          </div>`;
      }).join('');
    }

    els.statsModal.classList.add('active');
  }

  function closeStatsModal() { els.statsModal.classList.remove('active'); }

  function updateGradeCalculator() {
    if (!els.calcTotal) return;
    const total = Math.max(1, Math.min(100, parseInt(els.calcTotal.value, 10) || 20));
    const correct = Math.max(0, Math.min(total, parseInt(els.calcCorrect.value, 10) || 0));
    const wrong = Math.max(0, Math.min(total - correct, parseInt(els.calcWrong.value, 10) || 0));
    const blank = Math.max(0, total - correct - wrong);

    const single = evaluateAofQuiz(correct, wrong, blank, total);
    els.calcSingleResult.className = `grade-result-banner ${single.grade.statusClass}`;
    els.calcSingleResult.innerHTML = `
      <span><strong>${formatTrNum(single.net)} Net</strong> (${correct}D / ${wrong}Y / ${blank}B) &rarr; <strong>${formatTrNum(single.aofScore)} Puan</strong></span>
      <span class="badge ${single.grade.statusClass === 'pass' ? 'badge-green' : single.grade.statusClass === 'cond' ? 'badge-amber' : 'badge-red'}">${single.grade.letter} (${single.grade.gpaStr}) &bull; ${single.grade.statusText}</span>`;

    const vize = Math.max(0, Math.min(100, parseFloat(els.calcVize.value) || 0));
    const fin = Math.max(0, Math.min(100, parseFloat(els.calcFinal.value) || 0));
    const termScore = vize * 0.3 + fin * 0.7;
    const termGrade = getAofGradeInfo(termScore);

    els.calcTermResult.className = `grade-result-banner ${termGrade.statusClass}`;
    els.calcTermResult.innerHTML = `
      <span>Dönem Sonu Ortalaması: <strong>${formatTrNum(termScore)} Puan</strong> (Vize %30 + Final %70)</span>
      <span class="badge ${termGrade.statusClass === 'pass' ? 'badge-green' : termGrade.statusClass === 'cond' ? 'badge-amber' : 'badge-red'}">${termGrade.letter} (${termGrade.gpaStr}) &bull; ${termGrade.statusText}</span>`;

    if (els.calcNeededFinal) {
      els.calcNeededFinal.innerHTML = buildVizeTargetsHtml(vize);
    }
  }

  function openGradeModal(prefill) {
    if (prefill) {
      if (prefill.total != null) els.calcTotal.value = prefill.total;
      if (prefill.correct != null) els.calcCorrect.value = prefill.correct;
      if (prefill.wrong != null) els.calcWrong.value = prefill.wrong;
      if (prefill.vizeScore != null) els.calcVize.value = Math.round(prefill.vizeScore * 100) / 100;
    }
    updateGradeCalculator();
    els.gradeModal.classList.add('active');
  }

  function closeGradeModal() { els.gradeModal.classList.remove('active'); }

  function openAnswerKeyModal() {
    if (!state.activeQuiz) return;
    els.akModalTitle.textContent = `Cevap Anahtarı • ${state.activeQuiz.title}`;
    state.editingAnswersDraft = state.activeQuiz.questions.map((q) => q.correctAnswer);

    els.akGrid.innerHTML = state.activeQuiz.questions.map((q, idx) => {
      const cur = state.editingAnswersDraft[idx];
      const btns = ['A', 'B', 'C', 'D', 'E'].map((l) =>
        `<button type="button" class="ak-letter-btn ${cur === l ? 'selected' : ''}" data-ak-idx="${idx}" data-ak-letter="${l}">${l}</button>`
      ).join('');
      return `<div class="ak-row"><span class="ak-num">${idx + 1}.</span><div class="ak-letters">${btns}</div></div>`;
    }).join('');

    els.akModal.classList.add('active');
  }

  function closeAnswerKeyModal() { els.akModal.classList.remove('active'); }

  function saveAnswerKeyModal() {
    if (!state.activeQuiz) return;
    const idToAns = new Map();
    state.activeQuiz.questions.forEach((q, idx) => {
      q.correctAnswer = state.editingAnswersDraft[idx];
      idToAns.set(q.id, q.correctAnswer);
    });

    state.subjects.forEach((sub) => {
      sub.periods.forEach((p) => {
        p.questions.forEach((q) => { if (idToAns.has(q.id)) q.correctAnswer = idToAns.get(q.id); });
      });
      sub.smartSets.forEach((st) => {
        st.questions.forEach((q) => { if (idToAns.has(q.id)) q.correctAnswer = idToAns.get(q.id); });
      });
    });

    closeAnswerKeyModal();
    renderQuestion();
    scheduleWorkspaceSave();
    showToast('Cevap anahtarı güncellendi.', 'success');
  }

  function openConfirm(title, message, okText, isDanger, onConfirm) {
    els.confirmTitle.textContent = title;
    els.confirmMessage.textContent = message;
    els.confirmOkBtn.textContent = okText || 'Onayla';
    els.confirmOkBtn.className = `btn btn-sm ${isDanger ? 'btn-danger' : 'btn-primary'}`;
    state.confirmCallback = onConfirm;
    els.confirmModal.classList.add('active');
  }

  function closeConfirm() {
    els.confirmModal.classList.remove('active');
    state.confirmCallback = null;
  }

  function openLightbox(src) {
    if (!src) return;
    state.lightboxZoom = 100;
    els.lightboxImg.src = src;
    applyLightboxZoom();
    els.lightboxModal.classList.add('active');
  }

  function closeLightbox() { els.lightboxModal.classList.remove('active'); }

  function applyLightboxZoom() {
    els.lightboxZoomReset.textContent = `%${state.lightboxZoom}`;
    if (state.lightboxZoom === 100) {
      els.lightboxImg.style.width = 'auto';
      els.lightboxImg.style.maxWidth = '88vw';
      els.lightboxImg.style.maxHeight = '78vh';
    } else {
      els.lightboxImg.style.maxWidth = 'none';
      els.lightboxImg.style.maxHeight = 'none';
      els.lightboxImg.style.width = `${Math.round(7.2 * state.lightboxZoom)}px`;
    }
  }

  // =========================================================================
  // 11. SAVE & LOAD (.aofquiz) + STATS JSON BACKUP
  // =========================================================================
  function downloadJsonFile(obj, filename) {
    const blob = new Blob([JSON.stringify(obj)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function saveSessionFile() {
    if (!state.subjects.length) return;
    syncActiveQuizToExamState();

    const payload = {
      version: 3,
      savedAt: new Date().toISOString(),
      mode: state.mode,
      autoAdvance: state.autoAdvance,
      subjects: state.subjects,
      examStates: state.examStates,
      activeTarget: state.activeTarget,
      statsBackup: loadStatsStore()
    };

    const d = new Date();
    const stamp = `${String(d.getDate()).padStart(2, '0')}_${String(d.getMonth() + 1).padStart(2, '0')}_${d.getFullYear()}`;
    downloadJsonFile(payload, `aof_calisma_${stamp}.aofquiz`);
    showToast('Çalışma .aofquiz dosyası olarak kaydedildi.', 'success');
  }

  function recoverStatsFromExamStatesIfEmpty() {
    if (computeGlobalStats().totalAttempts > 0 || !state.examStates || !state.subjects.length) return;
    state.subjects.forEach((sub) => {
      const checkList = [
        ...(sub.periods || []).map((p) => makeExamKey('period', p.id)),
        ...(sub.smartSets || []).map((s) => makeExamKey('smart', s.id))
      ];
      checkList.forEach((k) => {
        const st = state.examStates[k];
        if (st && st.status === 'completed' && st.lastScore !== null && Number.isFinite(Number(st.lastScore))) {
          recordCourseAttempt(sub.name, Number(st.lastScore));
        }
      });
    });
  }

  async function loadSessionFile(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (!data || !Array.isArray(data.subjects)) {
        throw new Error('Geçersiz .aofquiz dosya biçimi.');
      }

      clearAutoAdvance();
      stopTimer();

      state.subjects = data.subjects;
      state.examStates = data.examStates || {};
      state.mode = data.mode === 'exam' ? 'exam' : 'instant';
      state.autoAdvance = data.autoAdvance !== false;
      state.examCountdown = !!data.examCountdown;
      state.activeTarget = null;
      state.activeQuiz = null;
      state.activeResultView = null;

      sortAllSubjects();

      if (data.statsBackup) {
        mergeImportedStats(data.statsBackup);
      }
      recoverStatsFromExamStatesIfEmpty();

      renderSidebar();
      renderStatsIndicators();
      scheduleWorkspaceSave();

      if (data.activeTarget && getTargetResolved(data.activeTarget)) {
        openTarget(data.activeTarget);
      } else if (state.subjects.length > 0) {
        const s0 = state.subjects[0];
        if (s0.periods.length > 1 && s0.smartSets.length > 0) {
          openTarget({ subjectId: s0.id, type: 'smart', itemId: s0.smartSets[0].id });
        } else if (s0.periods.length > 0) {
          openTarget({ subjectId: s0.id, type: 'period', itemId: s0.periods[0].id });
        }
      } else {
        switchView('upload');
      }

      showToast('Kayıt dosyası başarıyla yüklendi.', 'success');
    } catch (err) {
      showToast(`Dosya yüklenemedi: ${err.message}`, 'error');
    } finally {
      els.sessionFileInput.value = '';
    }
  }

  function setMobileSidebarOpen(isOpen) {
    if (!els.leftSidebar || !els.sidebarBackdrop) return;
    els.leftSidebar.classList.toggle('mobile-open', isOpen);
    els.sidebarBackdrop.classList.toggle('active', isOpen);
    if (els.mobileMenuBtn) {
      els.mobileMenuBtn.setAttribute('aria-expanded', String(isOpen));
    }
  }

  // =========================================================================
  // 12. EVENT LISTENERS
  // =========================================================================
  els.brandHomeBtn.addEventListener('click', () => {
    setMobileSidebarOpen(false);
    switchView('upload');
  });
  if (els.mobileMenuBtn) {
    els.mobileMenuBtn.addEventListener('click', () => {
      const next = !els.leftSidebar.classList.contains('mobile-open');
      setMobileSidebarOpen(next);
    });
  }
  if (els.sidebarBackdrop) {
    els.sidebarBackdrop.addEventListener('click', () => setMobileSidebarOpen(false));
  }
  if (els.sidebarMobileCloseBtn) {
    els.sidebarMobileCloseBtn.addEventListener('click', () => setMobileSidebarOpen(false));
  }
  els.headerStatsBtn.addEventListener('click', openStatsModal);
  els.welcomeStatsStrip.addEventListener('click', openStatsModal);
  if (els.headerGradeBtn) els.headerGradeBtn.addEventListener('click', () => openGradeModal());
  if (els.welcomeGradeCalcBtn) els.welcomeGradeCalcBtn.addEventListener('click', () => openGradeModal());
  if (els.themeToggleBtn) {
    els.themeToggleBtn.addEventListener('click', () => {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });
  }
  if (els.sidebarClearWorkspaceBtn) {
    els.sidebarClearWorkspaceBtn.addEventListener('click', () => {
      openConfirm(
        'Oturumu Temizle',
        'Yüklenmiş tüm PDF dersleri bu oturumdan kaldırılsın mı? (Başarılarım istatistikleriniz kesinlikle korunur.)',
        'Temizle',
        true,
        async () => {
          clearAutoAdvance();
          stopTimer();
          state.subjects = [];
          state.examStates = {};
          state.openCourseKey = null;
          state.activeTarget = null;
          state.activeQuiz = null;
          state.activeResultView = null;
          await clearWorkspaceIdb();
          setMobileSidebarOpen(false);
          switchView('upload');
          showToast('Oturum temizlendi. Başarı istatistikleriniz korundu.', 'info');
        }
      );
    });
  }

  els.sidebarAddPdfBtn.addEventListener('click', () => {
    setMobileSidebarOpen(false);
    els.fileInput.click();
  });
  els.selectPdfBtn.addEventListener('click', (e) => { e.stopPropagation(); els.fileInput.click(); });
  els.welcomeLoadSessionBtn.addEventListener('click', (e) => { e.stopPropagation(); els.sessionFileInput.click(); });
  els.sidebarSaveBtn.addEventListener('click', saveSessionFile);
  els.sidebarLoadBtn.addEventListener('click', () => {
    setMobileSidebarOpen(false);
    els.sessionFileInput.click();
  });

  els.fileInput.addEventListener('change', (e) => handlePdfFiles(e.target.files));
  els.sessionFileInput.addEventListener('change', (e) => loadSessionFile(e.target.files[0]));

  els.dropzone.addEventListener('click', () => els.fileInput.click());
  els.dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      els.fileInput.click();
    }
  });
  els.dropzone.addEventListener('dragover', (e) => { e.preventDefault(); els.dropzone.classList.add('drag-over'); });
  els.dropzone.addEventListener('dragleave', () => els.dropzone.classList.remove('drag-over'));
  els.dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    els.dropzone.classList.remove('drag-over');
    handlePdfFiles(e.dataTransfer.files);
  });

  els.sidebarCourseList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    const subjectId = btn.dataset.subject;
    const subject = state.subjects.find((s) => s.id === subjectId);
    if (!subject) return;

    if (action === 'toggle-folder') {
      state.openCourseKey = state.openCourseKey === subject.id ? null : subject.id;
      renderSidebar();
    } else if (action === 'tab') {
      subject.activeTab = btn.dataset.tab;
      state.openCourseKey = subject.id;
      renderSidebar();
    } else if (action === 'open') {
      setMobileSidebarOpen(false);
      openTarget({ subjectId, type: btn.dataset.type, itemId: btn.dataset.item });
    } else if (action === 'export-category-pdf') {
      const cat = btn.dataset.category;
      const matchingSets = subject.smartSets.filter((s) => s.category === cat);
      const mergedQuestions = [];
      matchingSets.forEach((s) => mergedQuestions.push(...s.questions));
      const catLabel = cat === 'repeat' ? 'Tekrarlar (Tümü)' : cat === 'similar' ? 'Benzerler (Tümü)' : 'Özgünler (Tümü)';
      setMobileSidebarOpen(false);
      exportQuestionsToPdf({
        courseName: subject.name,
        setTitle: catLabel,
        questions: mergedQuestions,
        filenameBase: `${subject.name}_${cat === 'repeat' ? 'tekrarlar' : 'benzerler'}`
      });
    } else if (action === 'export-item-pdf') {
      const type = btn.dataset.type;
      const itemId = btn.dataset.item;
      const list = type === 'smart' ? subject.smartSets : subject.periods;
      const item = list.find((it) => it.id === itemId);
      if (!item) return;
      const title = type === 'smart' ? item.shortTitle : item.label;
      setMobileSidebarOpen(false);
      exportQuestionsToPdf({
        courseName: subject.name,
        setTitle: title,
        questions: item.questions,
        filenameBase: `${subject.name}_${title}`
      });
    }
  });

  els.modeInstantBtn.addEventListener('click', () => {
    if (state.mode === 'instant') return;
    clearAutoAdvance();
    state.mode = 'instant';
    els.modeInstantBtn.classList.add('active');
    els.modeExamBtn.classList.remove('active');
    updateTimerDisplay();
    renderQuestion();
    scheduleWorkspaceSave();
  });

  els.modeExamBtn.addEventListener('click', () => {
    if (state.mode === 'exam') return;
    clearAutoAdvance();
    state.mode = 'exam';
    els.modeExamBtn.classList.add('active');
    els.modeInstantBtn.classList.remove('active');
    updateTimerDisplay();
    renderQuestion();
    scheduleWorkspaceSave();
  });

  if (els.countdownToggleBtn) {
    els.countdownToggleBtn.addEventListener('click', () => {
      state.examCountdown = !state.examCountdown;
      state.countdownWarned = false;
      updateTimerDisplay();
      scheduleWorkspaceSave();
      showToast(state.examCountdown ? '30 dakikalık AÖF sınav geri sayımı açıldı.' : 'Normal süre sayacına geçildi.', 'info');
    });
  }

  if (els.quizPdfBtn) {
    els.quizPdfBtn.addEventListener('click', async () => {
      if (!state.activeQuiz) return;
      const qz = state.activeQuiz;
      const prevHtml = els.quizPdfBtn.innerHTML;
      els.quizPdfBtn.disabled = true;
      els.quizPdfBtn.textContent = '⏳ Hazırlanıyor...';
      try {
        await exportQuestionsToPdf({
          courseName: qz.statKey || qz.title,
          setTitle: qz.isRetrySubset ? `${qz.title} (Yanlış & Boşlar)` : qz.title,
          questions: qz.questions,
          filenameBase: qz.title
        });
      } finally {
        els.quizPdfBtn.disabled = false;
        els.quizPdfBtn.innerHTML = prevHtml;
      }
    });
  }

  els.autoAdvanceToggle.addEventListener('click', () => {
    state.autoAdvance = !state.autoAdvance;
    if (!state.autoAdvance) clearAutoAdvance();
    els.autoAdvanceToggle.classList.toggle('active', state.autoAdvance);
    els.autoAdvanceToggle.setAttribute('aria-checked', String(state.autoAdvance));
  });

  els.qImageBox.addEventListener('click', () => openLightbox(els.questionImg.src));

  els.qOptionsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-letter]');
    if (btn) selectOption(btn.dataset.letter);
  });

  els.qPrevBtn.addEventListener('click', () => goToQuestion(state.currentIndex - 1));
  els.qNextBtn.addEventListener('click', () => goToQuestion(state.currentIndex + 1));
  els.quizFinishBottomBtn.addEventListener('click', finishQuiz);

  els.quizFinishTopBtn.addEventListener('click', () => {
    openConfirm('Sınavı Erken Bitir', 'Mevcut sınavı şimdi sonlandırıp sonuç özetini görmek istiyor musunuz?', 'Sınavı Bitir', true, finishQuiz);
  });

  els.quizAkBtn.addEventListener('click', openAnswerKeyModal);

  els.quizDeleteBtn.addEventListener('click', () => {
    if (!state.activeTarget) return;
    const resolved = getTargetResolved(state.activeTarget);
    if (!resolved) return;
    const { subject, item } = resolved;
    const isWholeSubject = state.activeTarget.type === 'smart' || subject.periods.length === 1;
    const msg = isWholeSubject
      ? `"${subject.name}" dersini bu oturumdan kaldırmak istiyor musunuz? (Geçmiş başarı istatistikleriniz korunur.)`
      : `"${subject.name} • ${item.label}" dönemini kaldırmak istiyor musunuz?`;

    openConfirm('Dersi Kaldır', msg, 'Kaldır', true, () => {
      clearAutoAdvance();
      stopTimer();
      if (isWholeSubject) {
        state.subjects = state.subjects.filter((s) => s.id !== subject.id);
      } else {
        subject.periods = subject.periods.filter((p) => p.id !== item.id);
        sortSubjectPeriods(subject);
        rebuildSmartSetsForSubject(subject);
      }
      sortAllSubjects();
      state.activeTarget = null;
      state.activeQuiz = null;
      state.activeResultView = null;
      scheduleWorkspaceSave();
      switchView('upload');
      showToast('Ders oturumdan kaldırıldı.', 'info');
    });
  });

  els.qMapGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-idx]');
    if (btn) goToQuestion(parseInt(btn.dataset.idx, 10));
  });

  els.resRetryWrongBtn.addEventListener('click', startPendingWrongRetry);
  if (els.resExportPdfBtn) {
    els.resExportPdfBtn.addEventListener('click', () => {
      const rv = state.activeResultView;
      if (!rv || !rv.questions || !rv.questions.length) return;
      const resolved = getTargetResolved(rv.target);
      exportQuestionsToPdf({
        courseName: resolved ? resolved.subject.name : rv.title,
        setTitle: rv.isRetry ? `${rv.title} (Yanlış & Boşlar)` : rv.title,
        questions: rv.questions,
        filenameBase: rv.title
      });
    });
  }
  if (els.resOpenGradeCalcBtn) {
    els.resOpenGradeCalcBtn.addEventListener('click', () => {
      const rv = state.activeResultView;
      if (!rv) { openGradeModal(); return; }
      const ev = evaluateAofQuiz(rv.correctCount, rv.wrongCount, rv.blankCount, rv.questions.length);
      openGradeModal({
        total: rv.questions.length,
        correct: rv.correctCount,
        wrong: rv.wrongCount,
        vizeScore: ev.aofScore
      });
    });
  }
  els.resRetryAllBtn.addEventListener('click', () => {
    if (state.activeResultView) openTarget(state.activeResultView.target, true);
  });
  els.resUploadNewBtn.addEventListener('click', () => switchView('upload'));

  document.querySelectorAll('.filter-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.reviewFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-tab').forEach((b) => b.classList.toggle('active', b === btn));
      renderReviewList();
    });
  });

  els.resReviewList.addEventListener('click', (e) => {
    const box = e.target.closest('[data-zoom-src]');
    if (box) openLightbox(box.dataset.zoomSrc);
  });

  els.statsCloseBtn.addEventListener('click', closeStatsModal);
  els.statsOkBtn.addEventListener('click', closeStatsModal);
  els.statsModal.addEventListener('click', (e) => { if (e.target === els.statsModal) closeStatsModal(); });

  els.statsCourseList.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-del-stat]');
    if (!btn) return;
    const courseName = btn.dataset.delStat;
    openConfirm('Ders Geçmişini Sil', `"${courseName}" dersine ait tüm geçmiş deneme ortalamaları silinsin mi?`, 'Sil', true, () => {
      const store = loadStatsStore();
      delete store.courses[courseName];
      saveStatsStore(store);
      renderStatsIndicators();
      openStatsModal();
      showToast('Ders geçmişi silindi.', 'info');
    });
  });

  els.statsClearAllBtn.addEventListener('click', () => {
    openConfirm('Tüm Geçmişi Sıfırla', 'Kaydedilmiş tüm derslerin başarı ortalamaları kalıcı olarak silinsin mi?', 'Tümünü Sıfırla', true, () => {
      saveStatsStore({ courses: {} });
      renderStatsIndicators();
      openStatsModal();
      showToast('Tüm başarı geçmişi sıfırlandı.', 'info');
    });
  });

  els.statsExportBtn.addEventListener('click', () => {
    const store = loadStatsStore();
    const d = new Date();
    const stamp = `${String(d.getDate()).padStart(2, '0')}_${String(d.getMonth() + 1).padStart(2, '0')}_${d.getFullYear()}`;
    downloadJsonFile({ version: 1, exportedAt: d.toISOString(), ...store }, `aof_istatistik_yedek_${stamp}.json`);
    showToast('Başarı istatistikleri yedeklendi.', 'success');
  });

  els.statsImportBtn.addEventListener('click', () => els.statsImportInput.click());
  els.statsImportInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const added = mergeImportedStats(parsed);
      renderStatsIndicators();
      openStatsModal();
      showToast(added > 0 ? `${added} deneme kaydı mevcut geçmişinizle birleştirildi.` : 'Yeni eklenecek kayıt bulunamadı.', 'success');
    } catch (_) {
      showToast('Geçersiz istatistik JSON dosyası.', 'error');
    } finally {
      els.statsImportInput.value = '';
    }
  });

  if (els.gradeCloseBtn) els.gradeCloseBtn.addEventListener('click', closeGradeModal);
  if (els.gradeOkBtn) els.gradeOkBtn.addEventListener('click', closeGradeModal);
  if (els.gradeModal) els.gradeModal.addEventListener('click', (e) => { if (e.target === els.gradeModal) closeGradeModal(); });
  [els.calcTotal, els.calcCorrect, els.calcWrong, els.calcVize, els.calcFinal].forEach((inp) => {
    if (inp) inp.addEventListener('input', updateGradeCalculator);
  });

  els.akCloseBtn.addEventListener('click', closeAnswerKeyModal);
  els.akCancelBtn.addEventListener('click', closeAnswerKeyModal);
  els.akSaveBtn.addEventListener('click', saveAnswerKeyModal);
  els.akModal.addEventListener('click', (e) => { if (e.target === els.akModal) closeAnswerKeyModal(); });
  els.akGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-ak-idx]');
    if (!btn) return;
    const idx = parseInt(btn.dataset.akIdx, 10);
    const letter = btn.dataset.akLetter;
    state.editingAnswersDraft[idx] = state.editingAnswersDraft[idx] === letter ? null : letter;
    btn.parentElement.querySelectorAll('.ak-letter-btn').forEach((b) => {
      b.classList.toggle('selected', b.dataset.akLetter === state.editingAnswersDraft[idx]);
    });
  });

  els.confirmCloseBtn.addEventListener('click', closeConfirm);
  els.confirmCancelBtn.addEventListener('click', closeConfirm);
  els.confirmModal.addEventListener('click', (e) => { if (e.target === els.confirmModal) closeConfirm(); });
  els.confirmOkBtn.addEventListener('click', () => {
    const cb = state.confirmCallback;
    closeConfirm();
    if (cb) cb();
  });

  els.lightboxCloseBtn.addEventListener('click', closeLightbox);
  els.lightboxModal.addEventListener('click', (e) => { if (e.target === els.lightboxModal) closeLightbox(); });
  els.lightboxZoomIn.addEventListener('click', () => { state.lightboxZoom = Math.min(240, state.lightboxZoom + 20); applyLightboxZoom(); });
  els.lightboxZoomOut.addEventListener('click', () => { state.lightboxZoom = Math.max(60, state.lightboxZoom - 20); applyLightboxZoom(); });
  els.lightboxZoomReset.addEventListener('click', () => { state.lightboxZoom = 100; applyLightboxZoom(); });

  // Keyboard shortcuts (STRICTLY: Arrows, A-E / 1-5, ENTER, ESC — NO Spacebar)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (els.lightboxModal.classList.contains('active')) { closeLightbox(); return; }
      if (els.confirmModal.classList.contains('active')) { closeConfirm(); return; }
      if (els.akModal.classList.contains('active')) { closeAnswerKeyModal(); return; }
      if (els.statsModal.classList.contains('active')) { closeStatsModal(); return; }
      if (els.gradeModal && els.gradeModal.classList.contains('active')) { closeGradeModal(); return; }
      if (els.leftSidebar && els.leftSidebar.classList.contains('mobile-open')) { setMobileSidebarOpen(false); return; }
      return;
    }

    if (state.view !== 'quiz' || !state.activeQuiz) return;
    if (els.lightboxModal.classList.contains('active') || els.confirmModal.classList.contains('active') || els.akModal.classList.contains('active') || els.statsModal.classList.contains('active') || (els.gradeModal && els.gradeModal.classList.contains('active'))) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key;
    if (key === 'ArrowLeft') { e.preventDefault(); goToQuestion(state.currentIndex - 1); return; }
    if (key === 'ArrowRight') { e.preventDefault(); goToQuestion(state.currentIndex + 1); return; }
    if (key === 'Enter') {
      e.preventDefault();
      if (state.currentIndex < state.activeQuiz.questions.length - 1) {
        goToQuestion(state.currentIndex + 1);
      } else if (state.userAnswers[state.currentIndex] !== null) {
        finishQuiz();
      }
      return;
    }

    const upper = key.toUpperCase();
    if (['A', 'B', 'C', 'D', 'E'].includes(upper)) { e.preventDefault(); selectOption(upper); return; }
    if (['1', '2', '3', '4', '5'].includes(key)) { e.preventDefault(); selectOption(['A', 'B', 'C', 'D', 'E'][parseInt(key, 10) - 1]); }
  });

  // =========================================================================
  // 13. INITIALIZATION (THEME + STATS + INDEXEDDB AUTO-RESTORE)
  // =========================================================================
  initTheme();
  renderSidebar();
  updateStatsUI();

  loadWorkspaceFromIdb().then((saved) => {
    if (!saved || !Array.isArray(saved.subjects) || !saved.subjects.length) return;
    if (state.subjects.length > 0 || state.isProcessing) return;
    state.subjects = saved.subjects;
    state.examStates = saved.examStates || {};
    state.mode = saved.mode === 'exam' ? 'exam' : 'instant';
    state.autoAdvance = saved.autoAdvance !== false;
    state.examCountdown = !!saved.examCountdown;
    sortAllSubjects();
    recoverStatsFromExamStatesIfEmpty();
    renderSidebar();
    updateStatsUI();
    showToast(`Önceki oturumunuz (${state.subjects.length} ders) otomatik geri yüklendi.`, 'info');
  });
})();
