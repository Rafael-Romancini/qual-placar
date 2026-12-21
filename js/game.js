(function (global) {
  'use strict';

  const MAX_ATTEMPTS = 4;
  const LAUNCH_DATE_UTC = Date.UTC(2026, 11, 9); // 09/12/2026 = Desafio #1

  const { Api, Storage, Sound } = global.QualPlacar;

  // Estado em memória
  const state = {
    mode: 'daily', // 'daily' | 'free' | 'club' | 'challenge'
    category: 'all',
    selectedClub: null,
    clubCatalog: [],
    challenge: {
      seed: '',
      matches: [],
      index: 0,
      results: [],
      friendMeta: null
    },
    currentMatch: null,
    dataSource: 'espn', // 'espn' | 'offline'
    guesses: [], // [{ home, away }]
    status: 'playing', // 'playing' | 'won' | 'lost'
    isLoading: false,
    loadToken: 0,
    dailyNumber: 1,
    dateKey: '',
    isArchiveDay: false,
    seenHintsCount: 0,
    statsTab: 'daily',
    countdownInterval: null,
    toastTimeout: null
  };

  const els = {};

  function cacheDom() {
    els.headerSubtitle = document.getElementById('header-subtitle');
    els.btnSound = document.getElementById('btn-sound');
    els.soundIcon = document.getElementById('sound-icon');
    els.btnStats = document.getElementById('btn-stats');
    els.btnHelp = document.getElementById('btn-help');

    els.tabDaily = document.getElementById('tab-daily');
    els.tabFree = document.getElementById('tab-free');
    els.tabClub = document.getElementById('tab-club');
    els.tabChallenge = document.getElementById('tab-challenge');
    els.dailyPointsPill = document.getElementById('daily-points-pill');
    els.freeStreakPill = document.getElementById('free-streak-pill');
    els.freePointsPill = document.getElementById('free-points-pill');
    els.categoryBar = document.getElementById('category-bar');
    els.clubPicker = document.getElementById('club-picker');
    els.clubGridBrasil = document.getElementById('club-grid-brasil');
    els.clubGridEuropa = document.getElementById('club-grid-europa');
    els.activeClubBar = document.getElementById('active-club-bar');
    els.activeClubCrest = document.getElementById('active-club-crest');
    els.activeClubName = document.getElementById('active-club-name');
    els.btnChangeClub = document.getElementById('btn-change-club');
    els.challengeBar = document.getElementById('challenge-bar');
    els.challengeCodePill = document.getElementById('challenge-code-pill');
    els.challengeFriendTarget = document.getElementById('challenge-friend-target');
    els.challengeScoreLive = document.getElementById('challenge-score-live');
    els.btnChallengeCopyLink = document.getElementById('btn-challenge-copy-link');
    els.btnChallengeNew = document.getElementById('btn-challenge-new');
    els.challengeSteps = document.getElementById('challenge-steps');
    els.challengeSummary = document.getElementById('challenge-summary');
    els.challengeSummaryCode = document.getElementById('challenge-summary-code');
    els.challengeSummaryScore = document.getElementById('challenge-summary-score');
    els.challengeVsFriend = document.getElementById('challenge-vs-friend');
    els.challengeSummaryList = document.getElementById('challenge-summary-list');
    els.btnChallengeShare = document.getElementById('btn-challenge-share');
    els.btnChallengeReplay = document.getElementById('btn-challenge-replay');
    els.gameArea = document.getElementById('game-area');
    els.archiveBanner = document.getElementById('archive-banner');
    els.archiveBannerText = document.getElementById('archive-banner-text');

    els.loadingOverlay = document.getElementById('loading-overlay');
    els.dataSourcePill = document.getElementById('data-source-pill');
    els.difficultyRow = document.getElementById('difficulty-row');
    els.difficultyBadge = document.getElementById('difficulty-badge');
    els.difficultyReason = document.getElementById('difficulty-reason');
    els.matchCompetition = document.getElementById('match-competition');
    els.matchYearStage = document.getElementById('match-year-stage');
    els.matchNote = document.getElementById('match-note');
    els.homeCrest = document.getElementById('home-crest');
    els.awayCrest = document.getElementById('away-crest');
    els.homeName = document.getElementById('home-name');
    els.awayName = document.getElementById('away-name');
    els.bigScore = document.getElementById('big-score');
    els.revealHome = document.getElementById('reveal-home');
    els.revealAway = document.getElementById('reveal-away');
    els.attemptsCounter = document.getElementById('attempts-counter');

    els.inputPanel = document.getElementById('input-panel');
    els.labelHome = document.getElementById('label-home');
    els.labelAway = document.getElementById('label-away');
    els.inputHome = document.getElementById('input-home');
    els.inputAway = document.getElementById('input-away');
    els.btnSubmit = document.getElementById('btn-submit');
    els.btnHints = document.getElementById('btn-hints');
    els.hintsBtnCount = document.getElementById('hints-btn-count');
    els.hintsNewDot = document.getElementById('hints-new-dot');

    els.attemptsGrid = document.getElementById('attempts-grid');
    els.modalHints = document.getElementById('modal-hints');
    els.hintsProgress = document.getElementById('hints-progress');
    els.hintsList = document.getElementById('hints-list');

    els.resultCard = document.getElementById('result-card');
    els.resultBanner = document.getElementById('result-banner');
    els.resultFact = document.getElementById('result-fact');
    els.scorersHomeTitle = document.getElementById('scorers-home-title');
    els.scorersAwayTitle = document.getElementById('scorers-away-title');
    els.scorersHomeList = document.getElementById('scorers-home-list');
    els.scorersAwayList = document.getElementById('scorers-away-list');
    els.shootoutSection = document.getElementById('shootout-section');
    els.shootoutTitle = document.getElementById('shootout-title');
    els.shootoutHomeList = document.getElementById('shootout-home-list');
    els.shootoutAwayList = document.getElementById('shootout-away-list');
    els.dailyCountdown = document.getElementById('daily-countdown');
    els.countdownTimer = document.getElementById('countdown-timer');
    els.btnShare = document.getElementById('btn-share');
    els.btnNextAction = document.getElementById('btn-next-action');

    els.modalHelp = document.getElementById('modal-help');
    els.modalStats = document.getElementById('modal-stats');
    els.statsTabDaily = document.getElementById('stats-tab-daily');
    els.statsTabFree = document.getElementById('stats-tab-free');
    els.statModePointsLabel = document.getElementById('stat-mode-points-label');
    els.statModePoints = document.getElementById('stat-mode-points');
    els.statPlayed = document.getElementById('stat-played');
    els.statWinrate = document.getElementById('stat-winrate');
    els.statStreak = document.getElementById('stat-streak');
    els.statMaxStreak = document.getElementById('stat-max-streak');
    els.statsDist = document.getElementById('stats-dist');
    els.statTotalPoints = document.getElementById('stat-total-points');

    els.toast = document.getElementById('toast');
    els.confettiCanvas = document.getElementById('confetti-canvas');
  }

  function setLoading(loading) {
    state.isLoading = loading;
    els.loadingOverlay.classList.toggle('hidden', !loading);
    els.btnSubmit.disabled = loading;
  }

  // Usa sempre o fuso de Brasília (UTC-3) para que o Desafio Diário vire na mesma hora para todos
  function getBrasiliaDateParts() {
    const now = new Date();
    const brtMs = now.getTime() - (3 * 60 * 60 * 1000);
    const brt = new Date(brtMs);
    return {
      year: brt.getUTCFullYear(),
      month: brt.getUTCMonth(),
      day: brt.getUTCDate(),
      brtMs
    };
  }

  function getTodayInfo() {
    const { year, month, day } = getBrasiliaDateParts();
    const brtMidnightUtc = Date.UTC(year, month, day);
    const diffDays = Math.floor((brtMidnightUtc - LAUNCH_DATE_UTC) / (1000 * 60 * 60 * 24));
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return {
      dateKey: `${year}-${mm}-${dd}`,
      dayNumber: Math.max(1, diffDays + 1),
      isArchiveDay: false,
      displayDate: `${dd}/${mm}/${year}`
    };
  }

  function getDateInfoFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('date');
    const today = getTodayInfo();
    if (!raw || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return today;

    const [y, m, d] = raw.split('-').map(Number);
    const targetUtc = Date.UTC(y, m - 1, d);
    const dt = new Date(targetUtc);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) {
      return today;
    }

    const [ty, tm, td] = today.dateKey.split('-').map(Number);
    const todayUtc = Date.UTC(ty, tm - 1, td);

    if (targetUtc < LAUNCH_DATE_UTC || targetUtc >= todayUtc) {
      return today;
    }

    const diffDays = Math.floor((targetUtc - LAUNCH_DATE_UTC) / (1000 * 60 * 60 * 24));
    const mm = String(m).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return {
      dateKey: raw,
      dayNumber: Math.max(1, diffDays + 1),
      isArchiveDay: true,
      displayDate: `${dd}/${mm}/${y}`
    };
  }

  function pickDailyMatch(pool, dayNumber) {
    // Prefere jogos que tenham artilheiros ou gols para tornar as dicas mais ricas
    const richPool = pool.filter((m) => (m.homeScore + m.awayScore) > 0);
    const list = richPool.length >= 10 ? richPool : pool;
    const idx = ((dayNumber * 13) + 5) % list.length;
    return list[idx];
  }

  function pickFreeMatchFromPool(pool) {
    const freeStats = Storage.getFreeStats();
    let available = pool.filter((m) => !freeStats.playedIds.includes(m.id));

    if (available.length === 0) {
      const poolIds = new Set(pool.map((m) => m.id));
      freeStats.playedIds = freeStats.playedIds.filter((id) => !poolIds.has(id));
      Storage.saveFreeStats(freeStats);
      available = pool;
    }

    if (state.currentMatch && available.length > 1) {
      available = available.filter((m) => m.id !== state.currentMatch.id);
    }

    const randomIndex = Math.floor(Math.random() * available.length);
    return available[randomIndex];
  }

  // Avaliação de palpite (apenas Exato ou Errado, sem dica de ±1 gol)
  function evaluateSide(guessVal, actualVal) {
    const diff = actualVal - guessVal;
    if (diff === 0) return { status: 'exact', dir: 0 };
    return { status: 'far', dir: diff > 0 ? 1 : -1 };
  }

  function evaluateGuess(guess, match) {
    const home = evaluateSide(guess.home, match.homeScore);
    const away = evaluateSide(guess.away, match.awayScore);
    const outcomeHit = Math.sign(guess.home - guess.away) === Math.sign(match.homeScore - match.awayScore);
    const isWin = home.status === 'exact' && away.status === 'exact';
    return { home, away, outcomeHit, isWin };
  }

  // Dicas progressivas
  function extractScorerNames(match) {
    const all = [...(match.scorers.home || []), ...(match.scorers.away || [])];
    const names = [];
    const seen = new Set();

    all.forEach((entry) => {
      const clean = entry.replace(/\s*\([^)]*\)/g, '').trim();
      const isOwnGoal = entry.toLowerCase().includes('contra');
      const label = isOwnGoal ? `${clean} (contra)` : clean;
      if (clean && !seen.has(label)) {
        seen.add(label);
        names.push(label);
      }
    });

    return names;
  }

  function buildHints(match) {
    const totalGoals = match.homeScore + match.awayScore;
    const diff = Math.abs(match.homeScore - match.awayScore);
    const scorerNames = extractScorerNames(match);

    let totalHint = `Foram marcados ${totalGoals} ${totalGoals === 1 ? 'gol' : 'gols'} na partida`;
    if (diff === 0) {
      totalHint += ' (terminou empatada).';
    } else if (diff === 1) {
      totalHint += ' (vitória pela diferença mínima de 1 gol).';
    } else {
      totalHint += ` (diferença de ${diff} gols no placar).`;
    }

    let scorersText;
    if (totalGoals === 0) {
      scorersText = 'Nenhum gol marcado (placar zerado!).';
    } else if (scorerNames.length > 0) {
      scorersText = scorerNames.join(', ') + '.';
    } else {
      const winner = match.homeScore > match.awayScore
        ? `Vitória do mandante (${match.home.name}).`
        : match.awayScore > match.homeScore
          ? `Vitória do visitante (${match.away.name}).`
          : 'A partida terminou empatada.';
      scorersText = winner;
    }

    return [
      {
        icon: '🏟️',
        label: 'Estádio & Contexto',
        text: match.stadium,
        subText: match.fact,
        unlockText: 'Desbloqueia após o 1º erro'
      },
      {
        icon: '👟',
        label: scorerNames.length > 0 || totalGoals === 0 ? 'Balançaram as redes' : 'Desfecho',
        text: scorersText,
        subText: '',
        unlockText: 'Desbloqueia após o 2º erro'
      },
      {
        icon: '⚽',
        label: 'Panorama de gols',
        text: totalHint,
        subText: '',
        unlockText: 'Desbloqueia após o 3º erro'
      }
    ];
  }

  // Carregamento assíncrono de modos
  async function loadDailyMode(customDateInfo) {
    const token = ++state.loadToken;
    state.mode = 'daily';
    const info = customDateInfo || getTodayInfo();
    const { dateKey, dayNumber, isArchiveDay, displayDate } = info;
    state.dateKey = dateKey;
    state.dailyNumber = dayNumber;
    state.isArchiveDay = Boolean(isArchiveDay);

    els.tabDaily.classList.add('active');
    els.tabFree.classList.remove('active');
    els.tabClub.classList.remove('active');
    els.tabChallenge.classList.remove('active');
    els.categoryBar.classList.add('hidden');
    els.clubPicker.classList.add('hidden');
    els.activeClubBar.classList.add('hidden');
    els.challengeBar.classList.add('hidden');
    els.challengeSummary.classList.add('hidden');
    els.gameArea.classList.remove('hidden');
    els.headerSubtitle.textContent = state.isArchiveDay
      ? `Arquivo • Desafio #${dayNumber} (${displayDate})`
      : `Desafio Diário #${dayNumber}`;

    if (state.isArchiveDay) {
      els.archiveBannerText.textContent = `📅 Jogando desafio de ${displayDate} (#${dayNumber})`;
      els.archiveBanner.classList.remove('hidden');
    } else {
      els.archiveBanner.classList.add('hidden');
    }

    setLoading(true);
    const { match, source } = await Api.getDailyMatch(dayNumber);
    if (token !== state.loadToken) return;

    state.dataSource = source;
    state.currentMatch = match;

    const saved = Storage.getDailyState(dateKey);
    if (saved && saved.matchId === match.id) {
      state.guesses = saved.guesses || [];
      state.status = saved.status || 'playing';
    } else {
      state.guesses = [];
      state.status = 'playing';
      Storage.saveDailyState({
        dateKey,
        matchId: match.id,
        guesses: [],
        status: 'playing'
      });
    }

    state.seenHintsCount = state.guesses.length;
    setLoading(false);
    resetInputs();
    renderAll();
    enrichActiveMatchInBackground();
  }

  async function loadFreeMode(forceNewMatch) {
    const token = ++state.loadToken;
    state.mode = 'free';

    els.tabFree.classList.add('active');
    els.tabDaily.classList.remove('active');
    els.tabClub.classList.remove('active');
    els.tabChallenge.classList.remove('active');
    els.categoryBar.classList.remove('hidden');
    els.clubPicker.classList.add('hidden');
    els.activeClubBar.classList.add('hidden');
    els.challengeBar.classList.add('hidden');
    els.challengeSummary.classList.add('hidden');
    els.gameArea.classList.remove('hidden');
    els.archiveBanner.classList.add('hidden');
    els.headerSubtitle.textContent = 'Modo Livre • Partidas Reais';

    setLoading(true);
    let { matches, source } = await Api.getMatchesByCategory(state.category);
    if (token !== state.loadToken) return;

    // Se quase todos os jogos desse lote já foram jogados, busca automaticamente um novo lote de anos/rodadas na API
    if (source === 'espn') {
      const freeStats = Storage.getFreeStats();
      const unplayedCount = matches.filter((m) => !freeStats.playedIds.includes(m.id)).length;
      if (unplayedCount <= 2) {
        const more = await Api.getMatchesByCategory(state.category, true);
        if (token !== state.loadToken) return;
        matches = more.matches;
        source = more.source;
      }
    }

    state.dataSource = source;

    if (forceNewMatch || !state.currentMatch || state.status !== 'playing') {
      state.currentMatch = pickFreeMatchFromPool(matches);
      state.guesses = [];
      state.status = 'playing';
      state.seenHintsCount = 0;
    }

    state.seenHintsCount = state.guesses.length;
    setLoading(false);
    resetInputs();
    renderAll();
    enrichActiveMatchInBackground();
  }

  function renderClubGrid(clubs) {
    function buildCards(list) {
      return list.map((club) => {
        const crestContent = club.logo
          ? `<img src="${club.logo}" alt="${club.name}" loading="lazy" />`
          : club.code;
        const logoClass = club.logo ? ' has-logo' : '';
        return `
          <button type="button" class="club-card" data-club-key="${club.key}" title="Jogar partidas de ${club.name}">
            <div class="club-card-crest${logoClass}" style="--crest-primary:${club.primary};--crest-secondary:${club.secondary};--crest-text:${club.text}">
              ${crestContent}
            </div>
            <span class="club-card-name">${club.name}</span>
          </button>
        `;
      }).join('');
    }

    const brClubs = clubs.filter((c) => c.group === 'brasil');
    const euClubs = clubs.filter((c) => c.group === 'europa');
    els.clubGridBrasil.innerHTML = buildCards(brClubs);
    els.clubGridEuropa.innerHTML = buildCards(euClubs);

    // Fallback caso alguma imagem falhe ao carregar
    els.clubPicker.querySelectorAll('.club-card-crest img').forEach((img) => {
      img.addEventListener('error', () => {
        const card = img.closest('.club-card');
        const key = card && card.getAttribute('data-club-key');
        const club = clubs.find((c) => c.key === key);
        const crest = img.parentElement;
        if (crest && club) {
          crest.classList.remove('has-logo');
          crest.textContent = club.code;
        }
      });
    });

    els.clubPicker.querySelectorAll('.club-card').forEach((card) => {
      card.addEventListener('click', () => {
        const key = card.getAttribute('data-club-key');
        Sound.click();
        loadClubMode(key, true);
      });
    });
  }

  async function openClubPicker() {
    state.mode = 'club';
    els.tabClub.classList.add('active');
    els.tabDaily.classList.remove('active');
    els.tabFree.classList.remove('active');
    els.tabChallenge.classList.remove('active');
    els.categoryBar.classList.add('hidden');
    els.archiveBanner.classList.add('hidden');
    els.activeClubBar.classList.add('hidden');
    els.challengeBar.classList.add('hidden');
    els.challengeSummary.classList.add('hidden');
    els.gameArea.classList.add('hidden');
    els.clubPicker.classList.remove('hidden');
    els.headerSubtitle.textContent = 'Por Time • Escolha um Clube';

    // Renderiza imediatamente e busca os escudos oficiais da ESPN caso ainda não tenham carregado
    const hasLogos = state.clubCatalog.some((c) => c.logo);
    if (!hasLogos) {
      renderClubGrid(Api.FEATURED_CLUBS);
      const enriched = await Api.getFeaturedClubs();
      state.clubCatalog = enriched;
      if (state.mode === 'club' && !els.clubPicker.classList.contains('hidden')) {
        renderClubGrid(enriched);
      }
    } else {
      renderClubGrid(state.clubCatalog);
    }
  }

  async function loadClubMode(clubKey, forceNewMatch) {
    const token = ++state.loadToken;
    state.mode = 'club';

    els.tabClub.classList.add('active');
    els.tabDaily.classList.remove('active');
    els.tabFree.classList.remove('active');
    els.tabChallenge.classList.remove('active');
    els.categoryBar.classList.add('hidden');
    els.archiveBanner.classList.add('hidden');
    els.clubPicker.classList.add('hidden');
    els.challengeBar.classList.add('hidden');
    els.challengeSummary.classList.add('hidden');
    els.activeClubBar.classList.remove('hidden');
    els.gameArea.classList.remove('hidden');

    const baseClub = (state.clubCatalog.length ? state.clubCatalog : Api.FEATURED_CLUBS).find((c) => c.key === clubKey);
    if (baseClub) {
      state.selectedClub = baseClub;
      els.activeClubName.textContent = baseClub.name;
      els.headerSubtitle.textContent = `Por Time • ${baseClub.name}`;
      if (baseClub.logo) {
        els.activeClubCrest.innerHTML = `<img src="${baseClub.logo}" alt="${baseClub.name}" />`;
      } else {
        els.activeClubCrest.textContent = baseClub.code;
      }
    }

    setLoading(true);
    let { matches, source, club } = await Api.getMatchesForClub(clubKey, false);
    if (token !== state.loadToken) return;

    if (club) {
      state.selectedClub = club;
      els.activeClubName.textContent = club.name;
      if (club.logo) {
        els.activeClubCrest.innerHTML = `<img src="${club.logo}" alt="${club.name}" />`;
      }
    }

    if (source === 'espn') {
      const freeStats = Storage.getFreeStats();
      const unplayedCount = matches.filter((m) => !freeStats.playedIds.includes(m.id)).length;
      if (unplayedCount <= 2) {
        const more = await Api.getMatchesForClub(clubKey, true);
        if (token !== state.loadToken) return;
        matches = more.matches;
        source = more.source;
      }
    }

    if (!matches || matches.length === 0) {
      setLoading(false);
      showToast('Nenhuma partida encontrada para esse clube agora.');
      openClubPicker();
      return;
    }

    state.dataSource = source;
    if (forceNewMatch || !state.currentMatch || state.status !== 'playing') {
      state.currentMatch = pickFreeMatchFromPool(matches);
      state.guesses = [];
      state.status = 'playing';
      state.seenHintsCount = 0;
    }

    state.seenHintsCount = state.guesses.length;
    setLoading(false);
    resetInputs();
    renderAll();
    enrichActiveMatchInBackground();
  }

  // === MODO DESAFIO 4x (1 Fácil, 1 Médio, 1 Difícil, 1 Lendário) ===
  function getChallengeUrl(seed, includeMyScore) {
    const base = `${window.location.origin}${window.location.pathname}`;
    const params = new URLSearchParams();
    params.set('desafio', seed);
    if (includeMyScore) {
      const total = getChallengeTotalPoints();
      params.set('meta', String(total));
    }
    return `${base}?${params.toString()}`;
  }

  function getChallengeTotalPoints() {
    return state.challenge.results.reduce((acc, r) => acc + (r ? r.points : 0), 0);
  }

  function renderChallengeBar() {
    if (state.mode !== 'challenge') return;
    const ch = state.challenge;
    els.challengeCodePill.textContent = `#${ch.seed}`;
    els.challengeScoreLive.textContent = `⭐ ${getChallengeTotalPoints().toLocaleString('pt-BR')} pts`;

    if (ch.friendMeta !== null && !Number.isNaN(ch.friendMeta)) {
      els.challengeFriendTarget.textContent = `🎯 Meta do amigo: ${ch.friendMeta.toLocaleString('pt-BR')} pts`;
      els.challengeFriendTarget.classList.remove('hidden');
    } else {
      els.challengeFriendTarget.classList.add('hidden');
    }

    const stepDefs = [
      { icon: '🟢', label: 'Fácil' },
      { icon: '🟡', label: 'Médio' },
      { icon: '🟠', label: 'Difícil' },
      { icon: '🔴', label: 'Lendário' }
    ];

    els.challengeSteps.innerHTML = stepDefs.map((def, idx) => {
      const res = ch.results[idx];
      let cls = 'challenge-step';
      let sub = `Rodada ${idx + 1}`;
      if (res) {
        cls += res.won ? ' won' : ' lost';
        sub = res.won ? `✓ +${res.points}` : '✕ 0 pts';
      } else if (idx === ch.index) {
        cls += ' current';
        sub = 'Jogando';
      }
      return `
        <div class="${cls}">
          <span>${def.icon} ${def.label}</span>
          <span class="challenge-step-pts">${sub}</span>
        </div>
      `;
    }).join('');
  }

  function showChallengeSummary() {
    const ch = state.challenge;
    const totalPts = getChallengeTotalPoints();
    const hits = ch.results.filter((r) => r && r.won).length;

    els.gameArea.classList.add('hidden');
    els.challengeSummary.classList.remove('hidden');
    els.challengeSummaryCode.textContent = `#${ch.seed}`;
    els.challengeSummaryScore.textContent = `⭐ ${totalPts.toLocaleString('pt-BR')} / 1.100 pts (${hits}/4)`;

    if (ch.friendMeta !== null && !Number.isNaN(ch.friendMeta)) {
      els.challengeVsFriend.classList.remove('hidden', 'beat', 'tie', 'behind');
      if (totalPts > ch.friendMeta) {
        els.challengeVsFriend.classList.add('beat');
        els.challengeVsFriend.textContent = `🏆 Você superou seu amigo! (${totalPts} × ${ch.friendMeta} pts)`;
        launchConfetti();
      } else if (totalPts === ch.friendMeta) {
        els.challengeVsFriend.classList.add('tie');
        els.challengeVsFriend.textContent = `🤝 Empate exato com seu amigo! (${totalPts} pts)`;
      } else {
        els.challengeVsFriend.classList.add('behind');
        els.challengeVsFriend.textContent = `😅 Seu amigo ainda lidera (${ch.friendMeta} × ${totalPts} pts)`;
      }
    } else {
      els.challengeVsFriend.classList.add('hidden');
      if (hits >= 3) launchConfetti();
    }

    els.challengeSummaryList.innerHTML = ch.matches.map((m, idx) => {
      const res = ch.results[idx] || { won: false, attempts: MAX_ATTEMPTS, points: 0 };
      const diff = m.difficulty || Api.computeDifficulty(m);
      const rightClass = res.won ? 'win' : 'loss';
      const rightText = res.won
        ? `✅ ${res.attempts}/${MAX_ATTEMPTS} • +${res.points} pts`
        : `❌ X/${MAX_ATTEMPTS} • 0 pts`;
      return `
        <div class="challenge-summary-item">
          <div class="challenge-summary-match">
            <strong>${diff.icon} ${diff.label} • ${m.home.name} ${m.homeScore} × ${m.awayScore} ${m.away.name}</strong>
            <small>${m.competition} (${m.year})</small>
          </div>
          <span class="challenge-summary-right ${rightClass}">${rightText}</span>
        </div>
      `;
    }).join('');
  }

  function buildChallengeShareText() {
    const ch = state.challenge;
    const totalPts = getChallengeTotalPoints();
    const hits = ch.results.filter((r) => r && r.won).length;
    const lines = [
      `⚔️ Qual Placar? — Desafio 4× (#${ch.seed})`,
      `🏆 Fiz ${totalPts.toLocaleString('pt-BR')} / 1.100 pts (${hits}/4 acertos)`,
      ''
    ];

    ch.matches.forEach((m, idx) => {
      const res = ch.results[idx];
      const diff = m.difficulty || Api.computeDifficulty(m);
      if (res) {
        const status = res.won ? `✅ (${res.attempts}/${MAX_ATTEMPTS} • +${res.points} pts)` : `❌ (X/${MAX_ATTEMPTS} • 0 pts)`;
        lines.push(`${diff.icon} ${diff.label}: ${status}`);
      }
    });

    if (window.location.protocol.startsWith('http')) {
      lines.push('', 'Bate esse placar nas MESMAS 4 partidas:', getChallengeUrl(ch.seed, true));
    } else {
      lines.push('', `Código do desafio: #${ch.seed}`);
    }

    return lines.join('\n');
  }

  async function loadChallengeMode(customSeed, friendMeta) {
    const token = ++state.loadToken;
    state.mode = 'challenge';

    const seed = (customSeed || Api.generateChallengeSeed()).toUpperCase();
    const parsedMeta = friendMeta != null && !Number.isNaN(Number(friendMeta)) ? Number(friendMeta) : null;

    els.tabChallenge.classList.add('active');
    els.tabDaily.classList.remove('active');
    els.tabFree.classList.remove('active');
    els.tabClub.classList.remove('active');
    els.categoryBar.classList.add('hidden');
    els.archiveBanner.classList.add('hidden');
    els.clubPicker.classList.add('hidden');
    els.activeClubBar.classList.add('hidden');
    els.challengeSummary.classList.add('hidden');
    els.challengeBar.classList.remove('hidden');
    els.gameArea.classList.remove('hidden');
    els.headerSubtitle.textContent = `Desafio 4× • #${seed}`;

    // Atualiza URL com ?desafio=SEED para facilitar compartilhar
    if (window.location.protocol.startsWith('http')) {
      const params = new URLSearchParams();
      params.set('desafio', seed);
      if (parsedMeta !== null) params.set('meta', String(parsedMeta));
      window.history.replaceState({}, '', `${window.location.pathname}?${params.toString()}`);
    }

    state.challenge = {
      seed,
      matches: [],
      index: 0,
      results: [],
      friendMeta: parsedMeta
    };
    renderChallengeBar();

    setLoading(true);
    const { matches, source } = await Api.getChallengeSet(seed);
    if (token !== state.loadToken) return;

    state.dataSource = source;
    state.challenge.matches = matches;
    state.challenge.index = 0;
    state.challenge.results = [];
    state.currentMatch = matches[0];
    state.guesses = [];
    state.status = 'playing';
    state.seenHintsCount = 0;

    setLoading(false);
    resetInputs();
    renderChallengeBar();
    renderAll();
    enrichActiveMatchInBackground();
  }

  function advanceChallengeRound() {
    const ch = state.challenge;
    if (ch.index + 1 < ch.matches.length) {
      ch.index += 1;
      state.currentMatch = ch.matches[ch.index];
      state.guesses = [];
      state.status = 'playing';
      state.seenHintsCount = 0;
      resetInputs();
      renderChallengeBar();
      renderAll();
      enrichActiveMatchInBackground();
    } else {
      renderChallengeBar();
      showChallengeSummary();
    }
  }

  function enrichActiveMatchInBackground() {
    const target = state.currentMatch;
    if (!target || target.source !== 'espn') return;
    Api.enrichMatchDetails(target).then(() => {
      if (state.currentMatch && state.currentMatch.id === target.id) {
        renderHints();
        if (state.status !== 'playing') {
          renderControlsAndResult();
        }
      }
    });
  }

  function resetInputs() {
    els.inputHome.value = '0';
    els.inputAway.value = '0';
  }

  // Renderização
  function renderAll() {
    if (!state.currentMatch) return;
    renderScoreboard();
    renderAttempts();
    renderHints();
    renderControlsAndResult();
    renderFreeStreak();
  }

  function renderCrest(el, team) {
    el.style.setProperty('--crest-primary', team.primary);
    el.style.setProperty('--crest-secondary', team.secondary);
    el.style.setProperty('--crest-text', team.text);

    if (team.logo) {
      el.classList.add('has-logo');
      el.innerHTML = '';
      const img = document.createElement('img');
      img.src = team.logo;
      img.alt = team.name;
      img.loading = 'eager';
      img.onerror = () => {
        el.classList.remove('has-logo');
        el.textContent = team.code;
      };
      el.appendChild(img);
    } else {
      el.classList.remove('has-logo');
      el.textContent = team.code;
    }
  }

  function renderScoreboard() {
    const match = state.currentMatch;
    els.matchCompetition.textContent = match.competition;
    els.matchYearStage.textContent = match.dateBR
      ? `${match.stage}`
      : `${match.year} • ${match.stage}`;

    els.dataSourcePill.classList.remove('hidden', 'live');
    if (state.dataSource === 'espn') {
      els.dataSourcePill.textContent = '🌐 ESPN API';
      els.dataSourcePill.title = 'Partidas carregadas ao vivo da ESPN';
      els.dataSourcePill.style.cursor = 'default';
      els.dataSourcePill.classList.add('live');
    } else {
      els.dataSourcePill.textContent = '📦 Offline (clique p/ tentar)';
      els.dataSourcePill.title = 'Clique para tentar conectar novamente à API';
      els.dataSourcePill.style.cursor = 'pointer';
    }

    const diff = match.difficulty || Api.computeDifficulty(match);
    match.difficulty = diff;
    els.difficultyRow.classList.remove('hidden');
    els.difficultyBadge.className = `difficulty-badge tier-${diff.tier}`;

    if (state.status === 'playing') {
      const attemptNum = Math.min(state.guesses.length + 1, MAX_ATTEMPTS);
      const currentWorth = calculateEarnedPoints(match, attemptNum);
      const lostPts = diff.basePoints - currentWorth;
      els.difficultyBadge.textContent = lostPts > 0
        ? `${diff.icon} ${diff.label} • ${currentWorth} pts (-${lostPts})`
        : `${diff.icon} ${diff.label} • ${currentWorth} pts`;
    } else {
      const earned = state.status === 'won' ? calculateEarnedPoints(match, state.guesses.length) : 0;
      els.difficultyBadge.textContent = state.status === 'won'
        ? `${diff.icon} ${diff.label} • +${earned} pts`
        : `${diff.icon} ${diff.label} • 0 pts`;
    }
    els.difficultyReason.textContent = diff.reason;

    if (match.note && state.status !== 'playing') {
      els.matchNote.textContent = `⏱️ ${match.note}`;
      els.matchNote.classList.remove('hidden');
    } else {
      els.matchNote.classList.add('hidden');
    }

    renderCrest(els.homeCrest, match.home);
    renderCrest(els.awayCrest, match.away);
    els.homeName.textContent = match.home.name;
    els.awayName.textContent = match.away.name;
    els.labelHome.textContent = match.home.name;
    els.labelAway.textContent = match.away.name;

    els.bigScore.classList.remove('revealed-win', 'revealed-loss');
    if (state.status === 'playing') {
      els.revealHome.textContent = '?';
      els.revealAway.textContent = '?';
      const currentAttempt = Math.min(state.guesses.length + 1, MAX_ATTEMPTS);
      els.attemptsCounter.textContent = `Tentativa ${currentAttempt} de ${MAX_ATTEMPTS}`;
    } else {
      els.revealHome.textContent = String(match.homeScore);
      els.revealAway.textContent = String(match.awayScore);
      els.bigScore.classList.add(state.status === 'won' ? 'revealed-win' : 'revealed-loss');
      els.attemptsCounter.textContent = state.status === 'won'
        ? `Acertou em ${state.guesses.length}/${MAX_ATTEMPTS}!`
        : 'Fim de jogo';
    }
  }

  function createTileHtml(value, evalObj) {
    return `<div class="tile tile-${evalObj.status}">${value}</div>`;
  }

  function renderAttempts() {
    const match = state.currentMatch;
    const rows = [];

    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const guess = state.guesses[i];
      if (guess) {
        const res = evaluateGuess(guess, match);
        const outcomeClass = res.outcomeHit ? 'outcome-hit' : 'outcome-miss';
        const outcomeText = res.isWin
          ? '⚽ Na mosca!'
          : res.outcomeHit
            ? '✓ Resultado'
            : '✗ Resultado';

        rows.push(`
          <div class="attempt-row filled">
            <span class="attempt-index">#${i + 1}</span>
            ${createTileHtml(guess.home, res.home)}
            <span class="attempt-sep">×</span>
            ${createTileHtml(guess.away, res.away)}
            <span class="outcome-pill ${outcomeClass}">${outcomeText}</span>
          </div>
        `);
      } else {
        rows.push(`
          <div class="attempt-row">
            <span class="attempt-index">#${i + 1}</span>
            <div class="tile tile-empty">—</div>
            <span class="attempt-sep">×</span>
            <div class="tile tile-empty">—</div>
            <span class="outcome-pill outcome-empty">•••</span>
          </div>
        `);
      }
    }

    els.attemptsGrid.innerHTML = rows.join('');
  }

  function renderHints() {
    const match = state.currentMatch;
    const hints = buildHints(match);
    const wrongGuesses = state.guesses.filter(
      (g) => !(g.home === match.homeScore && g.away === match.awayScore)
    ).length;

    const unlockedCount = state.status !== 'playing'
      ? hints.length
      : Math.min(wrongGuesses, hints.length);

    els.hintsProgress.textContent = `${unlockedCount}/${hints.length} desbloqueadas`;

    if (els.hintsBtnCount) {
      els.hintsBtnCount.textContent = `${unlockedCount}/${hints.length}`;
    }
    const hasNewHint = state.status === 'playing' && unlockedCount > state.seenHintsCount;
    if (els.btnHints) {
      els.btnHints.classList.toggle('has-new', hasNewHint);
    }
    if (els.hintsNewDot) {
      els.hintsNewDot.classList.toggle('hidden', !hasNewHint);
    }

    els.hintsList.innerHTML = hints.map((hint, idx) => {
      const unlocked = idx < unlockedCount;
      if (unlocked) {
        const subHtml = hint.subText ? `<span class="hint-sub-text">${hint.subText}</span>` : '';
        return `
          <div class="hint-item unlocked">
            <span class="hint-icon">${hint.icon}</span>
            <div class="hint-content">
              <span class="hint-label">${hint.label}</span>
              <span class="hint-main-text">${hint.text}</span>
              ${subHtml}
            </div>
          </div>
        `;
      }
      return `
        <div class="hint-item locked">
          <span class="hint-icon">🔒</span>
          <div class="hint-content">
            <span>${hint.unlockText}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // Cada tentativa errada reduz 25% dos pontos da partida (100% -> 75% -> 50% -> 25%)
  function calculateEarnedPoints(match, attemptsUsed) {
    const diff = match.difficulty || Api.computeDifficulty(match);
    const multipliers = [1.0, 0.75, 0.5, 0.25];
    const mult = multipliers[Math.min(Math.max(attemptsUsed - 1, 0), multipliers.length - 1)];
    return Math.round(diff.basePoints * mult);
  }

  function renderControlsAndResult() {
    stopCountdown();

    if (state.status === 'playing') {
      els.inputPanel.classList.remove('hidden');
      els.resultCard.classList.add('hidden');
      return;
    }

    const match = state.currentMatch;
    els.inputPanel.classList.add('hidden');
    els.resultCard.classList.remove('hidden');

    if (state.status === 'won') {
      const earned = calculateEarnedPoints(match, state.guesses.length);
      els.resultBanner.className = 'result-banner win';
      els.resultBanner.textContent = `🏆 Golaço! Cravou ${match.homeScore} × ${match.awayScore} em ${state.guesses.length}/${MAX_ATTEMPTS} (+${earned} pts)`;
    } else {
      els.resultBanner.className = 'result-banner loss';
      els.resultBanner.textContent = `⏱️ Apito final! O placar foi ${match.home.name} ${match.homeScore} × ${match.awayScore} ${match.away.name}`;
    }

    els.resultFact.textContent = match.fact;

    els.scorersHomeTitle.textContent = `${match.home.name} (${match.homeScore})`;
    els.scorersAwayTitle.textContent = `${match.away.name} (${match.awayScore})`;

    els.scorersHomeList.innerHTML = match.scorers.home.length
      ? match.scorers.home.map((s) => `<li>⚽ ${s}</li>`).join('')
      : `<li class="no-goals">${match.homeScore === 0 ? 'Sem gols' : 'Artilheiros indisponíveis'}</li>`;

    els.scorersAwayList.innerHTML = match.scorers.away.length
      ? match.scorers.away.map((s) => `<li>⚽ ${s}</li>`).join('')
      : `<li class="no-goals">${match.awayScore === 0 ? 'Sem gols' : 'Artilheiros indisponíveis'}</li>`;

    // Divisão separada para Disputa de Pênaltis quando houver
    const penHome = (match.shootoutScorers && match.shootoutScorers.home) || [];
    const penAway = (match.shootoutScorers && match.shootoutScorers.away) || [];
    if (penHome.length > 0 || penAway.length > 0) {
      const scoreText = match.shootoutScore
        ? ` (${match.shootoutScore.home} × ${match.shootoutScore.away})`
        : ` (${penHome.length} × ${penAway.length})`;
      els.shootoutTitle.textContent = `🎯 Disputa de Pênaltis${scoreText}`;
      els.shootoutHomeList.innerHTML = penHome.length
        ? penHome.map((s) => `<li>🎯 ${s}</li>`).join('')
        : '<li class="no-goals">—</li>';
      els.shootoutAwayList.innerHTML = penAway.length
        ? penAway.map((s) => `<li>🎯 ${s}</li>`).join('')
        : '<li class="no-goals">—</li>';
      els.shootoutSection.classList.remove('hidden');
    } else {
      els.shootoutSection.classList.add('hidden');
    }

    if (state.mode === 'daily') {
      if (state.isArchiveDay) {
        els.dailyCountdown.classList.add('hidden');
        els.btnNextAction.textContent = 'Escolher Outro Dia 📅';
      } else {
        els.dailyCountdown.classList.remove('hidden');
        startCountdown();
        els.btnNextAction.textContent = 'Jogar Modo Livre 🎲';
      }
    } else if (state.mode === 'challenge') {
      els.dailyCountdown.classList.add('hidden');
      const nextIdx = state.challenge.index + 1;
      if (nextIdx < state.challenge.matches.length) {
        els.btnNextAction.textContent = nextIdx === state.challenge.matches.length - 1
          ? 'Rodada Final (4/4) 🔥'
          : `Próxima Rodada (${nextIdx + 1}/4) →`;
      } else {
        els.btnNextAction.textContent = 'Ver Placar Final 🏆';
      }
    } else {
      els.dailyCountdown.classList.add('hidden');
      els.btnNextAction.textContent = 'Próxima Partida ⚽';
    }
  }

  function renderFreeStreak() {
    const dailyStats = Storage.getDailyStats();
    const freeStats = Storage.getFreeStats();
    if (els.dailyPointsPill) {
      els.dailyPointsPill.textContent = `⭐ ${(dailyStats.totalPoints || 0).toLocaleString('pt-BR')}`;
    }
    els.freeStreakPill.textContent = `🔥 ${freeStats.streak}`;
    if (els.freePointsPill) {
      els.freePointsPill.textContent = `⭐ ${(freeStats.totalPoints || 0).toLocaleString('pt-BR')}`;
    }
  }

  // Submissão de palpite
  function clampScore(val) {
    const n = parseInt(val, 10);
    if (Number.isNaN(n) || n < 0) return 0;
    if (n > 15) return 15;
    return n;
  }

  function submitGuess() {
    if (state.status !== 'playing' || state.isLoading || !state.currentMatch) return;

    const home = clampScore(els.inputHome.value);
    const away = clampScore(els.inputAway.value);
    els.inputHome.value = String(home);
    els.inputAway.value = String(away);

    const duplicate = state.guesses.some((g) => g.home === home && g.away === away);
    if (duplicate) {
      showToast('Você já chutou esse placar!');
      Sound.miss();
      return;
    }

    const match = state.currentMatch;
    const guess = { home, away };
    state.guesses.push(guess);

    const result = evaluateGuess(guess, match);

    if (result.isWin) {
      state.status = 'won';
      Sound.win();
      launchConfetti();
      onMatchFinished(true);
    } else if (state.guesses.length >= MAX_ATTEMPTS) {
      state.status = 'lost';
      Sound.lose();
      onMatchFinished(false);
    } else {
      if (result.home.status === 'exact' || result.away.status === 'exact') {
        Sound.partial();
      } else {
        Sound.miss();
      }
      showToast('Nova dica desbloqueada! 💡');
    }

    if (state.mode === 'daily') {
      Storage.saveDailyState({
        dateKey: state.dateKey,
        matchId: match.id,
        guesses: state.guesses,
        status: state.status
      });
    }

    renderAll();
  }

  function onMatchFinished(won) {
    const earned = won ? calculateEarnedPoints(state.currentMatch, state.guesses.length) : 0;

    if (state.mode === 'daily') {
      Storage.recordDailyResult(state.dateKey, won, state.guesses.length, earned, !state.isArchiveDay);
    } else if (state.mode === 'challenge') {
      state.challenge.results[state.challenge.index] = {
        match: state.currentMatch,
        won,
        attempts: state.guesses.length,
        points: earned
      };
      renderChallengeBar();
    } else {
      const freeStats = Storage.getFreeStats();
      if (!freeStats.playedIds.includes(state.currentMatch.id)) {
        freeStats.playedIds.push(state.currentMatch.id);
      }
      freeStats.played = (freeStats.played || 0) + 1;
      if (won) {
        freeStats.won = (freeStats.won || 0) + 1;
        freeStats.streak += 1;
        freeStats.totalPoints = (freeStats.totalPoints || 0) + earned;
        const idx = Math.min(Math.max(state.guesses.length - 1, 0), MAX_ATTEMPTS - 1);
        freeStats.distribution[idx] = (freeStats.distribution[idx] || 0) + 1;
        if (freeStats.streak > freeStats.bestStreak) {
          freeStats.bestStreak = freeStats.streak;
        }
      } else {
        freeStats.streak = 0;
      }
      Storage.saveFreeStats(freeStats);
    }
  }

  // Compartilhamento estilo Termo/Wordle
  function tileToEmoji(evalObj) {
    return evalObj.status === 'exact' ? '🟩' : '⬛';
  }

  function buildShareText() {
    const match = state.currentMatch;
    const diff = match.difficulty || Api.computeDifficulty(match);
    const scoreLine = state.status === 'won' ? `${state.guesses.length}/${MAX_ATTEMPTS}` : `X/${MAX_ATTEMPTS}`;
    const ptsText = state.status === 'won' ? ` • +${calculateEarnedPoints(match, state.guesses.length)} pts` : '';
    const title = state.mode === 'daily'
      ? `⚽ Qual Placar? #${state.dailyNumber} (${scoreLine})${ptsText}`
      : state.mode === 'club' && state.selectedClub
        ? `⚽ Qual Placar? — ${state.selectedClub.name} (${scoreLine})${ptsText}`
        : `⚽ Qual Placar? — Modo Livre (${scoreLine})${ptsText}`;

    const matchInfo = `${match.home.name} × ${match.away.name} (${match.competition} ${match.year}) • ${diff.icon} ${diff.label}`;
    const gridLines = state.guesses.map((g) => {
      const res = evaluateGuess(g, match);
      const outcome = res.outcomeHit ? '✅' : '❌';
      return `${tileToEmoji(res.home)} ${tileToEmoji(res.away)} ${outcome}`;
    });

    const lines = [title, matchInfo, '', ...gridLines];
    if (window.location.protocol.startsWith('http') &&
        window.location.hostname !== 'localhost' &&
        window.location.hostname !== '127.0.0.1') {
      lines.push('', `Jogue também: ${window.location.origin}${window.location.pathname}`);
    }
    return lines.join('\n');
  }

  function copyToClipboard(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(successMsg || 'Copiado! 📋'))
        .catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function isMobileDevice() {
    if (navigator.userAgentData && typeof navigator.userAgentData.mobile === 'boolean') {
      return navigator.userAgentData.mobile;
    }
    return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '');
  }

  // Usa o seletor nativo de aplicativos APENAS no celular (WhatsApp, etc.); no PC sempre copia direto
  async function shareOrCopy({ title, text, url, clipboardText, toastMsg }) {
    const sharePayload = {};
    if (title) sharePayload.title = title;
    if (text) sharePayload.text = text;
    if (url) sharePayload.url = url;

    if (isMobileDevice() && navigator.share) {
      try {
        await navigator.share(sharePayload);
        return;
      } catch (err) {
        // Se o usuário apenas fechou o menu de compartilhamento, não faz nada
        if (err && err.name === 'AbortError') return;
      }
    }

    copyToClipboard(clipboardText || text || url || '', toastMsg);
  }

  function shareResult() {
    const text = buildShareText();
    shareOrCopy({
      title: 'Qual Placar?',
      text,
      clipboardText: text,
      toastMsg: 'Resultado copiado! 📋'
    });
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg || 'Resultado copiado! 📋');
    } catch (_) {
      showToast('Não foi possível copiar automaticamente.');
    }
    document.body.removeChild(ta);
  }

  function updateCountdown() {
    const { year, month, day, brtMs } = getBrasiliaDateParts();
    const nextBrtMidnight = Date.UTC(year, month, day + 1);
    const diff = Math.max(0, nextBrtMidnight - brtMs);
    const h = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const m = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const s = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    els.countdownTimer.textContent = `${h}:${m}:${s}`;
  }

  function startCountdown() {
    updateCountdown();
    state.countdownInterval = window.setInterval(updateCountdown, 1000);
  }

  function stopCountdown() {
    if (state.countdownInterval) {
      window.clearInterval(state.countdownInterval);
      state.countdownInterval = null;
    }
  }

  function renderStatsModal() {
    const dailyStats = Storage.getDailyStats();
    const freeStats = Storage.getFreeStats();
    const isDailyTab = state.statsTab === 'daily';

    els.statsTabDaily.classList.toggle('active', isDailyTab);
    els.statsTabFree.classList.toggle('active', !isDailyTab);

    const active = isDailyTab
      ? {
          pointsLabel: 'Pontuação no Desafio Diário',
          points: dailyStats.totalPoints || 0,
          played: dailyStats.played || 0,
          won: dailyStats.won || 0,
          streak: dailyStats.currentStreak || 0,
          maxStreak: dailyStats.maxStreak || 0,
          distribution: dailyStats.distribution || [0, 0, 0, 0, 0]
        }
      : {
          pointsLabel: 'Pontuação no Modo Livre',
          points: freeStats.totalPoints || 0,
          played: freeStats.played || 0,
          won: freeStats.won || 0,
          streak: freeStats.streak || 0,
          maxStreak: freeStats.bestStreak || 0,
          distribution: freeStats.distribution || [0, 0, 0, 0, 0]
        };

    const winRate = active.played > 0 ? Math.round((active.won / active.played) * 100) : 0;

    els.statModePointsLabel.textContent = active.pointsLabel;
    els.statModePoints.textContent = `⭐ ${active.points.toLocaleString('pt-BR')} pts`;
    els.statPlayed.textContent = String(active.played);
    els.statWinrate.textContent = `${winRate}%`;
    els.statStreak.textContent = String(active.streak);
    els.statMaxStreak.textContent = String(active.maxStreak);

    const combinedPoints = (dailyStats.totalPoints || 0) + (freeStats.totalPoints || 0);
    els.statTotalPoints.textContent = `${combinedPoints.toLocaleString('pt-BR')} pts`;

    const dist = (active.distribution || [0, 0, 0, 0]).slice(0, MAX_ATTEMPTS);
    while (dist.length < MAX_ATTEMPTS) dist.push(0);
    const maxVal = Math.max(1, ...dist);
    els.statsDist.innerHTML = dist.map((count, idx) => {
      const pct = count > 0 ? Math.max(12, Math.round((count / maxVal) * 100)) : 8;
      const zeroClass = count === 0 ? 'zero' : '';
      return `
        <div class="dist-row">
          <span>${idx + 1}</span>
          <div class="dist-bar-wrap">
            <div class="dist-bar ${zeroClass}" style="width: ${pct}%">${count}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function openModal(modalEl) {
    modalEl.classList.remove('hidden');
  }

  function closeModal(modalEl) {
    modalEl.classList.add('hidden');
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    if (state.toastTimeout) {
      window.clearTimeout(state.toastTimeout);
    }
    state.toastTimeout = window.setTimeout(() => {
      els.toast.classList.remove('show');
    }, 2400);
  }

  function launchConfetti() {
    const canvas = els.confettiCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ['#10b981', '#fbbf24', '#38bdf8', '#f8fafc', '#f43f5e'];
    const particles = Array.from({ length: 85 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.25,
      vx: (Math.random() - 0.5) * 9,
      vy: -(Math.random() * 8 + 4),
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.2,
      life: 1
    }));

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;

      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vrot;
        p.life -= 0.012;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        ctx.restore();
      });

      if (alive) {
        window.requestAnimationFrame(frame);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    window.requestAnimationFrame(frame);
  }

  function bindEvents() {
    const prefs = Storage.getPrefs();
    Sound.setEnabled(prefs.soundEnabled);
    els.soundIcon.textContent = prefs.soundEnabled ? '🔊' : '🔇';

    els.btnSound.addEventListener('click', () => {
      const next = !Sound.isEnabled();
      Sound.setEnabled(next);
      Storage.savePrefs({ soundEnabled: next });
      els.soundIcon.textContent = next ? '🔊' : '🔇';
      if (next) Sound.click();
      showToast(next ? 'Som ativado 🔊' : 'Som silenciado 🔇');
    });

    els.btnHelp.addEventListener('click', () => openModal(els.modalHelp));
    els.btnStats.addEventListener('click', () => {
      state.statsTab = state.mode === 'free' ? 'free' : 'daily';
      renderStatsModal();
      openModal(els.modalStats);
    });

    els.statsTabDaily.addEventListener('click', () => {
      state.statsTab = 'daily';
      Sound.click();
      renderStatsModal();
    });

    els.statsTabFree.addEventListener('click', () => {
      state.statsTab = 'free';
      Sound.click();
      renderStatsModal();
    });

    els.btnHints.addEventListener('click', () => {
      const match = state.currentMatch;
      if (match) {
        const wrongCount = state.guesses.filter(
          (g) => !(g.home === match.homeScore && g.away === match.awayScore)
        ).length;
        state.seenHintsCount = Math.min(wrongCount, 3);
      }
      Sound.click();
      renderHints();
      openModal(els.modalHints);
    });

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-close-modal');
        const modal = document.getElementById(id);
        if (modal) closeModal(modal);
      });
    });

    [els.modalHelp, els.modalStats, els.modalHints].forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal(backdrop);
      });
    });

    els.tabDaily.addEventListener('click', () => {
      if (state.mode !== 'daily' || state.isArchiveDay) {
        Sound.click();
        if (window.location.search) {
          window.history.replaceState({}, '', window.location.pathname);
        }
        loadDailyMode(getTodayInfo());
      }
    });

    els.tabFree.addEventListener('click', () => {
      if (state.mode !== 'free') {
        Sound.click();
        if (window.location.search) {
          window.history.replaceState({}, '', window.location.pathname);
        }
        loadFreeMode(true);
      }
    });

    els.tabClub.addEventListener('click', () => {
      Sound.click();
      if (window.location.search) {
        window.history.replaceState({}, '', window.location.pathname);
      }
      openClubPicker();
    });

    els.tabChallenge.addEventListener('click', () => {
      Sound.click();
      if (state.mode === 'challenge' && state.challenge.matches.length === 4) {
        return;
      }
      loadChallengeMode();
    });

    els.btnChallengeCopyLink.addEventListener('click', () => {
      Sound.click();
      const isHttp = window.location.protocol.startsWith('http');
      const url = isHttp ? getChallengeUrl(state.challenge.seed, false) : '';
      const text = `⚔️ Te desafio nas mesmas 4 partidas do Qual Placar? (#${state.challenge.seed})`;
      shareOrCopy({
        title: 'Qual Placar? — Desafio 4×',
        text,
        url: url || undefined,
        clipboardText: url || `#${state.challenge.seed}`,
        toastMsg: 'Link do Desafio 4× copiado! 🔗'
      });
    });

    els.btnChallengeNew.addEventListener('click', () => {
      Sound.click();
      loadChallengeMode();
    });

    els.btnChallengeShare.addEventListener('click', () => {
      Sound.click();
      const text = buildChallengeShareText();
      shareOrCopy({
        title: 'Qual Placar? — Desafio 4×',
        text,
        clipboardText: text,
        toastMsg: 'Desafio e link copiados! Envie pro seu amigo ⚔️'
      });
    });

    els.btnChallengeReplay.addEventListener('click', () => {
      Sound.click();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      loadChallengeMode();
    });

    els.btnChangeClub.addEventListener('click', () => {
      Sound.click();
      openClubPicker();
    });

    // Permite rolar horizontalmente a barra de categorias com a rodinha do mouse no PC
    els.categoryBar.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
        els.categoryBar.scrollLeft += e.deltaY;
      }
    }, { passive: false });

    els.categoryBar.querySelectorAll('.chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const cat = chip.getAttribute('data-category');
        if (cat === state.category) return;
        state.category = cat;
        els.categoryBar.querySelectorAll('.chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        Sound.click();
        loadFreeMode(true);
      });
    });

    document.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-target');
        const delta = parseInt(btn.getAttribute('data-delta'), 10);
        const input = target === 'home' ? els.inputHome : els.inputAway;
        const nextVal = clampScore(parseInt(input.value || '0', 10) + delta);
        input.value = String(nextVal);
        Sound.click();
      });
    });

    [els.inputHome, els.inputAway].forEach((input) => {
      input.addEventListener('blur', () => {
        input.value = String(clampScore(input.value));
      });
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitGuess();
        }
      });
    });

    els.btnSubmit.addEventListener('click', submitGuess);
    els.btnShare.addEventListener('click', shareResult);

    els.dataSourcePill.addEventListener('click', () => {
      if (state.dataSource === 'offline' && !state.isLoading) {
        Api.clearCache();
        showToast('Tentando conectar à API...');
        if (state.mode === 'daily') {
          loadDailyMode();
        } else if (state.mode === 'club' && state.selectedClub) {
          loadClubMode(state.selectedClub.key, true);
        } else {
          loadFreeMode(true);
        }
      }
    });

    els.btnNextAction.addEventListener('click', () => {
      Sound.click();
      if (state.mode === 'daily' && state.isArchiveDay) {
        window.location.href = 'arquivo.html';
        return;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (state.mode === 'challenge') {
        advanceChallengeRound();
        return;
      }
      if (state.mode === 'club' && state.selectedClub) {
        loadClubMode(state.selectedClub.key, true);
        return;
      }
      loadFreeMode(true);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal(els.modalHelp);
        closeModal(els.modalStats);
        closeModal(els.modalHints);
      }
    });
  }

  function init() {
    cacheDom();
    bindEvents();

    const params = new URLSearchParams(window.location.search);
    const desafioSeed = params.get('desafio');
    const desafioMeta = params.get('meta');

    if (desafioSeed && /^[a-zA-Z0-9]{3,12}$/.test(desafioSeed)) {
      loadChallengeMode(desafioSeed, desafioMeta);
    } else {
      loadDailyMode(getDateInfoFromUrl());
    }

    // Pré-carrega os escudos oficiais dos 25 clubes em segundo plano
    Api.getFeaturedClubs().then((clubs) => {
      if (clubs && clubs.some((c) => c.logo)) {
        state.clubCatalog = clubs;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
