(function (global) {
  'use strict';

  const BASE_URL = 'https://site.api.espn.com/apis/site/v2/sports/soccer';
  const CACHE_PREFIX = 'qualplacar_espn_cache_v6_';
  const CACHE_TTL_MS = 1000 * 60 * 60 * 6; // 6 horas

  const memoryCache = new Map();

  const LEAGUES = [
    { slug: 'bra.1', category: 'brasil', label: 'Brasileirão Série A' },
    { slug: 'bra.copa_do_brazil', category: 'copabr', label: 'Copa do Brasil' },
    { slug: 'conmebol.libertadores', category: 'libertadores', label: 'Copa Libertadores' },
    { slug: 'uefa.champions', category: 'champions', label: 'Champions League' },
    { slug: 'fifa.world', category: 'copa', label: 'Copa do Mundo' }
  ];

  // Clubes brasileiros (normalizados sem acento) para filtrar a Libertadores
  const BRAZILIAN_CLUBS = [
    'flamengo', 'palmeiras', 'sao paulo', 'corinthians', 'gremio',
    'internacional', 'atletico mineiro', 'atletico-mg', 'atletico mg',
    'cruzeiro', 'botafogo', 'fluminense', 'vasco', 'athletico',
    'atletico paranaense', 'bahia', 'fortaleza', 'bragantino',
    'america mineiro', 'america-mg', 'america mg', 'cuiaba', 'goias',
    'coritiba', 'ceara', 'vitoria', 'sport recife', 'juventude',
    'criciuma', 'mirassol', 'chapecoense', 'parana', 'ponte preta',
    'sao caetano', 'santo andre', 'nautico', 'paysandu', 'guarani',
    'atletico goianiense', 'atletico-go', 'remo'
  ];

  // 13 clubes permitidos na Champions League (pelo menos 1 na partida)
  const CHAMPIONS_ALLOWED_CLUBS = [
    'real madrid',
    'atletico madrid', 'atletico de madrid',
    'barcelona',
    'manchester city', 'man city',
    'liverpool',
    'arsenal',
    'chelsea',
    'manchester united', 'man united', 'man utd',
    'tottenham',
    'bayern',
    'juventus',
    'inter milan', 'internazionale', 'inter de milao',
    'paris saint-germain', 'paris saint germain', 'paris sg', 'psg'
  ];

  function normalizeTeamName(name) {
    return String(name || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  function isBrazilianClub(teamName) {
    const n = normalizeTeamName(teamName);
    if (!n) return false;
    if (n === 'santos' || n === 'santos fc') return true;
    return BRAZILIAN_CLUBS.some((club) => n.includes(club));
  }

  function isAllowedChampionsClub(teamName) {
    const n = normalizeTeamName(teamName);
    if (!n) return false;
    if (n === 'inter') return true;
    return CHAMPIONS_ALLOWED_CLUBS.some((club) => n.includes(club));
  }

  function passesCompetitionFilter(match, homeFullName, awayFullName) {
    if (match.category === 'libertadores') {
      return isBrazilianClub(match.home.name) ||
        isBrazilianClub(match.away.name) ||
        isBrazilianClub(homeFullName) ||
        isBrazilianClub(awayFullName);
    }
    if (match.category === 'champions') {
      return isAllowedChampionsClub(match.home.name) ||
        isAllowedChampionsClub(match.away.name) ||
        isAllowedChampionsClub(homeFullName) ||
        isAllowedChampionsClub(awayFullName);
    }
    return true;
  }

  // Datas únicas de temporadas anteriores (para enriquecer o Modo Livre)
  const HISTORICAL_DATES = {
    'bra.1': ['20251130', '20250921', '20241208', '20240818', '20231101', '20221016'],
    'bra.copa_do_brazil': ['20241110', '20241103', '20241020', '20230924', '20230917', '20221019'],
    'conmebol.libertadores': ['20251129', '20241130', '20231104', '20221029', '20211127', '20191123'],
    'uefa.champions': ['20250531', '20240601', '20230610', '20230517', '20220528', '20200814'],
    'fifa.world': ['20221218', '20221214', '20221210', '20221209', '20221124', '20180715', '20140713', '20140708']
  };

  // Calendário imutável para o Desafio Diário: garante que TODOS os jogadores
  // recebam exatamente a mesma partida da ESPN no mesmo dia, independente de fuso ou cache.
  const DAILY_SCHEDULE = [
    { slug: 'bra.1', date: '20241208' },
    { slug: 'uefa.champions', date: '20240601' },
    { slug: 'conmebol.libertadores', date: '20241130' },
    { slug: 'bra.copa_do_brazil', date: '20241110' },
    { slug: 'fifa.world', date: '20221218' },
    { slug: 'bra.1', date: '20231101' },
    { slug: 'uefa.champions', date: '20230517' },
    { slug: 'conmebol.libertadores', date: '20231104' },
    { slug: 'bra.copa_do_brazil', date: '20241103' },
    { slug: 'fifa.world', date: '20221210' },
    { slug: 'bra.1', date: '20240818' },
    { slug: 'uefa.champions', date: '20250531' },
    { slug: 'conmebol.libertadores', date: '20221029' },
    { slug: 'bra.copa_do_brazil', date: '20230924' },
    { slug: 'fifa.world', date: '20180715' },
    { slug: 'bra.1', date: '20251130' },
    { slug: 'uefa.champions', date: '20200814' },
    { slug: 'conmebol.libertadores', date: '20211127' },
    { slug: 'bra.copa_do_brazil', date: '20241020' },
    { slug: 'fifa.world', date: '20140708' },
    { slug: 'bra.1', date: '20221016' },
    { slug: 'uefa.champions', date: '20220528' },
    { slug: 'conmebol.libertadores', date: '20191123' },
    { slug: 'bra.copa_do_brazil', date: '20230917' },
    { slug: 'fifa.world', date: '20221214' },
    { slug: 'bra.1', date: '20250921' },
    { slug: 'uefa.champions', date: '20230610' },
    { slug: 'conmebol.libertadores', date: '20251129' },
    { slug: 'bra.copa_do_brazil', date: '20221019' },
    { slug: 'fifa.world', date: '20221209' },
    { slug: 'fifa.world', date: '20140713' },
    { slug: 'fifa.world', date: '20221124' }
  ];

  // Hash determinístico simples para variar a escolha de forma uniforme entre dias
  function deterministicHash(n) {
    let x = (n + 0x9e3779b9) | 0;
    x = Math.imul(x ^ (x >>> 16), 0x21f0aaad);
    x = Math.imul(x ^ (x >>> 15), 0x735a2d97);
    return (x ^ (x >>> 15)) >>> 0;
  }

  // Classificação automática de dificuldade e pontuação da partida
  function computeDifficulty(match) {
    const currentYear = new Date().getFullYear();
    const age = Math.max(0, currentYear - (match.year || currentYear));
    const stageText = `${match.stage || ''} ${match.fact || ''}`.toLowerCase();

    let score = 50;
    const reasons = [];

    // 1. Peso da competição
    if (match.category === 'copa') {
      score -= 15;
      reasons.push('Copa do Mundo');
    } else if (match.category === 'champions' || match.category === 'libertadores') {
      score -= 5;
    } else if (match.category === 'copabr') {
      score += 4;
      reasons.push('Copa do Brasil');
    } else if (match.category === 'brasil') {
      score += 15;
      reasons.push('Liga nacional');
    }

    // 2. Importância da fase
    if (/\bfinal\b/.test(stageText) && !/semi|quarta|oitava/.test(stageText)) {
      score -= 35;
      reasons.push('Final');
    } else if (/semi|semifinal/.test(stageText)) {
      score -= 22;
      reasons.push('Semifinal');
    } else if (/quarta|quarter|oitava|round of 16|mata-mata|knockout/.test(stageText)) {
      score -= 12;
      reasons.push('Mata-mata');
    } else {
      score += 14;
      reasons.push('Rodada regular');
    }

    // 3. Antiguidade da partida
    if (age <= 0) {
      score -= 10;
      reasons.push('Recente');
    } else if (age <= 2) {
      score += 4;
      reasons.push(`${match.year}`);
    } else if (age <= 5) {
      score += 12;
      reasons.push(`${match.year}`);
    } else if (age <= 10) {
      score += 18;
      reasons.push(`${match.year}`);
    } else {
      score += 24;
      reasons.push(`Clássico de ${match.year}`);
    }

    // 4. Ajuste por perfil do placar
    const totalGoals = (match.homeScore || 0) + (match.awayScore || 0);
    const goalDiff = Math.abs((match.homeScore || 0) - (match.awayScore || 0));
    if (goalDiff >= 4 && totalGoals >= 5) {
      score -= 6;
    } else if (totalGoals >= 5 && goalDiff <= 1) {
      score += 5;
    }

    score = Math.max(5, Math.min(100, score));

    let tier, label, icon, basePoints;
    if (score <= 30) {
      tier = 'easy';
      label = 'Fácil';
      icon = '🟢';
      basePoints = 100;
    } else if (score <= 55) {
      tier = 'medium';
      label = 'Médio';
      icon = '🟡';
      basePoints = 200;
    } else if (score <= 78) {
      tier = 'hard';
      label = 'Difícil';
      icon = '🟠';
      basePoints = 300;
    } else {
      tier = 'legend';
      label = 'Lendário';
      icon = '🔴';
      basePoints = 500;
    }

    return {
      score,
      tier,
      label,
      icon,
      basePoints,
      reason: reasons.slice(0, 3).join(' • ')
    };
  }

  function fetchWithTimeout(url, timeoutMs) {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), timeoutMs) : null;

    return fetch(url, controller ? { signal: controller.signal } : undefined)
      .finally(() => {
        if (timer) window.clearTimeout(timer);
      });
  }

  async function fetchJson(url) {
    try {
      const res = await fetchWithTimeout(url, 8000);
      if (!res.ok) {
        console.warn(`[QualPlacar API] HTTP ${res.status} em ${url}`);
        return null;
      }
      return await res.json();
    } catch (err) {
      console.warn('[QualPlacar API] Erro de rede em:', url, err);
      return null;
    }
  }

  function toYMD(isoOrDate) {
    const dt = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
    if (Number.isNaN(dt.getTime())) return null;
    const y = dt.getUTCFullYear();
    const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
    const d = String(dt.getUTCDate()).padStart(2, '0');
    return `${y}${m}${d}`;
  }

  function normalizeHex(color, fallback) {
    if (!color || typeof color !== 'string') return fallback;
    const clean = color.replace(/^#/, '').trim();
    return /^[0-9a-fA-F]{6}$/.test(clean) ? `#${clean}` : fallback;
  }

  function getContrastText(hex) {
    const clean = hex.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.62 ? '#111111' : '#FFFFFF';
  }

  function formatDateBR(isoString) {
    if (!isoString) return '';
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return '';
    return dt.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  }

  function parseEvent(event, leagueMeta) {
    const comp = event && event.competitions && event.competitions[0];
    if (!comp) return null;

    const statusType = comp.status && comp.status.type;
    if (!statusType || !statusType.completed) return null;

    const competitors = comp.competitors || [];
    const homeComp = competitors.find((c) => c.homeAway === 'home');
    const awayComp = competitors.find((c) => c.homeAway === 'away');
    if (!homeComp || !awayComp) return null;

    const homeScore = parseInt(homeComp.score, 10);
    const awayScore = parseInt(awayComp.score, 10);
    if (Number.isNaN(homeScore) || Number.isNaN(awayScore)) return null;

    const homeTeam = homeComp.team || {};
    const awayTeam = awayComp.team || {};

    const homePrimary = normalizeHex(homeTeam.color, '#1e293b');
    const homeSecondary = normalizeHex(homeTeam.alternateColor, '#ffffff');
    const awayPrimary = normalizeHex(awayTeam.color, '#334155');
    const awaySecondary = normalizeHex(awayTeam.alternateColor, '#ffffff');

    const venue = comp.venue || {};
    const stadiumParts = [venue.fullName, venue.address && venue.address.city].filter(Boolean);
    const stadium = stadiumParts.length ? stadiumParts.join(', ') : 'Estádio não informado';

    const matchDate = new Date(event.date || comp.date || Date.now());
    const year = Number.isNaN(matchDate.getTime()) ? new Date().getFullYear() : matchDate.getFullYear();
    const dateBR = formatDateBR(event.date || comp.date);

    const homeScorers = [];
    const awayScorers = [];
    const details = Array.isArray(comp.details) ? comp.details : [];

    details.forEach((d) => {
      if (!d || !d.scoringPlay) return;
      const athlete = d.athletesInvolved && d.athletesInvolved[0];
      const name = (athlete && (athlete.displayName || athlete.shortName)) || 'Gol';
      const clock = d.clock && d.clock.displayValue
        ? ` (${d.clock.displayValue}${d.ownGoal ? ' contra' : d.penaltyKick ? ' pên.' : ''})`
        : '';
      const entry = `${name}${clock}`;
      const teamId = d.team && String(d.team.id);

      if (teamId === String(homeTeam.id)) {
        homeScorers.push(entry);
      } else if (teamId === String(awayTeam.id)) {
        awayScorers.push(entry);
      }
    });

    let note = '';
    const hasShootout = homeComp.shootoutScore != null || awayComp.shootoutScore != null;
    const statusDesc = (statusType.description || statusType.shortDetail || '').toLowerCase();
    if (hasShootout) {
      note = 'Placar antes dos pênaltis';
    } else if (statusDesc.includes('extra') || statusDesc.includes('prorr') || statusDesc.includes('aet')) {
      note = 'Placar após prorrogação';
    }

    const noteHeadline = comp.notes && comp.notes[0] && comp.notes[0].headline;
    const stage = noteHeadline || (dateBR ? `Disputado em ${dateBR}` : 'Partida oficial');

    const attendance = comp.attendance ? ` com público de ${Number(comp.attendance).toLocaleString('pt-BR')} torcedores` : '';
    const fact = dateBR
      ? `Partida oficial de ${leagueMeta.label} disputada em ${dateBR}${attendance}.`
      : `Partida oficial de ${leagueMeta.label} obtida via ESPN.`;

    const matchObj = {
      id: `espn-${leagueMeta.slug}-${event.id}`,
      source: 'espn',
      category: leagueMeta.category,
      competition: leagueMeta.label,
      year,
      dateBR,
      stage,
      note,
      stadium,
      home: {
        name: homeTeam.shortDisplayName || homeTeam.displayName || 'Mandante',
        code: (homeTeam.abbreviation || 'MAN').slice(0, 4).toUpperCase(),
        logo: homeTeam.logo || '',
        primary: homePrimary,
        secondary: homeSecondary,
        text: getContrastText(homePrimary)
      },
      away: {
        name: awayTeam.shortDisplayName || awayTeam.displayName || 'Visitante',
        code: (awayTeam.abbreviation || 'VIS').slice(0, 4).toUpperCase(),
        logo: awayTeam.logo || '',
        primary: awayPrimary,
        secondary: awaySecondary,
        text: getContrastText(awayPrimary)
      },
      homeScore,
      awayScore,
      scorers: {
        home: homeScorers,
        away: awayScorers
      },
      fact
    };

    if (!passesCompetitionFilter(matchObj, homeTeam.displayName, awayTeam.displayName)) {
      return null;
    }

    matchObj.difficulty = computeDifficulty(matchObj);
    return matchObj;
  }

  function extractSpreadCalendarDates(scoreboardJson, maxCount) {
    const leaguesArr = scoreboardJson && scoreboardJson.leagues;
    const calendar = leaguesArr && leaguesArr[0] && leaguesArr[0].calendar;
    if (!Array.isArray(calendar)) return [];

    const nowMs = Date.now() - (1000 * 60 * 60 * 6);
    const pastDates = [];
    const seen = new Set();

    calendar.forEach((item) => {
      const iso = typeof item === 'string' ? item : (item && (item.startDate || item.value));
      if (!iso) return;
      const ms = Date.parse(iso);
      if (!Number.isNaN(ms) && ms < nowMs) {
        const ymd = toYMD(iso);
        if (ymd && !seen.has(ymd)) {
          seen.add(ymd);
          pastDates.push({ ms, ymd });
        }
      }
    });

    pastDates.sort((a, b) => a.ms - b.ms);
    if (pastDates.length <= maxCount) {
      return pastDates.map((p) => p.ymd);
    }

    const picked = [];
    for (let i = 0; i < maxCount; i++) {
      const idx = Math.round((i * (pastDates.length - 1)) / (maxCount - 1));
      picked.push(pastDates[idx].ymd);
    }
    return picked;
  }

  function readSessionCache(key) {
    if (memoryCache.has(key)) return memoryCache.get(key);
    try {
      const raw = window.sessionStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
      memoryCache.set(key, parsed.data);
      return parsed.data;
    } catch (_) {
      return null;
    }
  }

  function writeSessionCache(key, data) {
    memoryCache.set(key, data);
    try {
      window.sessionStorage.setItem(CACHE_PREFIX + key, JSON.stringify({
        ts: Date.now(),
        data
      }));
    } catch (_) {}
  }

  function clearCache() {
    memoryCache.clear();
    try {
      LEAGUES.forEach((l) => window.sessionStorage.removeItem(CACHE_PREFIX + l.slug));
    } catch (_) {}
  }

  // DESAFIO DIÁRIO: 100% determinístico e igual para todos os jogadores no mesmo dia
  async function getDailyMatch(dayNumber) {
    const cacheKey = `daily_${dayNumber}`;
    const cached = readSessionCache(cacheKey);
    if (cached) return { match: cached, source: 'espn' };

    const baseIdx = deterministicHash(dayNumber) % DAILY_SCHEDULE.length;

    // Tenta o slot do dia; se por algum motivo a data não retornar jogos, tenta o próximo slot determinístico
    for (let offset = 0; offset < 4; offset++) {
      const slot = DAILY_SCHEDULE[(baseIdx + offset) % DAILY_SCHEDULE.length];
      const leagueMeta = LEAGUES.find((l) => l.slug === slot.slug);
      if (!leagueMeta) continue;

      const json = await fetchJson(`${BASE_URL}/${slot.slug}/scoreboard?dates=${slot.date}`);
      if (!json || !Array.isArray(json.events)) continue;

      const parsed = json.events
        .map((ev) => parseEvent(ev, leagueMeta))
        .filter(Boolean)
        .sort((a, b) => a.id.localeCompare(b.id));

      if (parsed.length > 0) {
        const pickIdx = deterministicHash(dayNumber * 31 + offset) % parsed.length;
        const chosen = parsed[pickIdx];
        writeSessionCache(cacheKey, chosen);
        return { match: chosen, source: 'espn' };
      }
    }

    // Fallback offline determinístico (também igual para todos)
    const fallbackAll = (global.QualPlacar.MATCHES || []).map((m) => ({
      ...m,
      difficulty: m.difficulty || computeDifficulty(m)
    }));
    const idx = deterministicHash(dayNumber) % fallbackAll.length;
    return { match: fallbackAll[idx], source: 'offline' };
  }

  async function fetchLeagueMatches(leagueMeta) {
    const cached = readSessionCache(leagueMeta.slug);
    if (cached && cached.length > 0) {
      return cached;
    }

    const collected = [];
    const seenIds = new Set();

    function ingestEvents(json) {
      if (!json || !Array.isArray(json.events)) return;
      json.events.forEach((ev) => {
        const parsed = parseEvent(ev, leagueMeta);
        if (parsed && !seenIds.has(parsed.id)) {
          seenIds.add(parsed.id);
          collected.push(parsed);
        }
      });
    }

    const baseJson = await fetchJson(`${BASE_URL}/${leagueMeta.slug}/scoreboard`);
    ingestEvents(baseJson);

    const seasonDates = extractSpreadCalendarDates(baseJson, 4);
    const histDates = (HISTORICAL_DATES[leagueMeta.slug] || []).slice(0, 4);
    const uniqueDates = Array.from(new Set([...seasonDates, ...histDates]));

    if (uniqueDates.length > 0) {
      const dayPayloads = await Promise.all(
        uniqueDates.map((ymd) => fetchJson(`${BASE_URL}/${leagueMeta.slug}/scoreboard?dates=${ymd}`))
      );
      dayPayloads.forEach(ingestEvents);
    }

    if (collected.length > 0) {
      collected.sort((a, b) => a.id.localeCompare(b.id));
      writeSessionCache(leagueMeta.slug, collected);
    }

    return collected;
  }

  // MODO LIVRE: chama a API das 5 competições (ou da competição filtrada)
  async function getMatchesByCategory(category) {
    const targetLeagues = category === 'all'
      ? LEAGUES
      : LEAGUES.filter((l) => l.category === category);

    const results = await Promise.all(targetLeagues.map((l) => fetchLeagueMatches(l)));
    const merged = results.flat();

    if (merged.length > 0) {
      merged.sort((a, b) => a.id.localeCompare(b.id));
      return { matches: merged, source: 'espn' };
    }

    const fallbackAll = (global.QualPlacar.MATCHES || []).map((m) => ({
      ...m,
      difficulty: m.difficulty || computeDifficulty(m)
    }));
    const fallbackFiltered = category === 'all'
      ? fallbackAll
      : fallbackAll.filter((m) => m.category === category);

    return {
      matches: fallbackFiltered.length ? fallbackFiltered : fallbackAll,
      source: 'offline'
    };
  }

  global.QualPlacar = global.QualPlacar || {};
  global.QualPlacar.Api = {
    getDailyMatch,
    getMatchesByCategory,
    computeDifficulty,
    clearCache,
    LEAGUES
  };
})(window);
