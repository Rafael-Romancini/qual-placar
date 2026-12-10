(function (global) {
  'use strict';

  const KEYS = {
    DAILY_STATE_LEGACY: 'qualplacar_daily_state_v1',
    DAILY_HISTORY: 'qualplacar_daily_history_v1',
    DAILY_STATS: 'qualplacar_daily_stats_v1',
    FREE_STATS: 'qualplacar_free_stats_v1',
    PREFS: 'qualplacar_prefs_v1'
  };

  function safeGet(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeSet(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignora erro caso localStorage esteja indisponível
    }
  }

  function getAllDailyHistory() {
    const history = safeGet(KEYS.DAILY_HISTORY, {});
    // Migra estado antigo (de um único dia) caso ainda não esteja no histórico
    const legacy = safeGet(KEYS.DAILY_STATE_LEGACY, null);
    if (legacy && legacy.dateKey && !history[legacy.dateKey]) {
      history[legacy.dateKey] = legacy;
      safeSet(KEYS.DAILY_HISTORY, history);
    }
    return history;
  }

  function getDailyState(dateKey) {
    const history = getAllDailyHistory();
    return history[dateKey] || null;
  }

  function saveDailyState(state) {
    if (!state || !state.dateKey) return;
    const history = getAllDailyHistory();
    history[state.dateKey] = state;
    safeSet(KEYS.DAILY_HISTORY, history);
    safeSet(KEYS.DAILY_STATE_LEGACY, state);
  }

  function getDailyStats() {
    return safeGet(KEYS.DAILY_STATS, {
      played: 0,
      won: 0,
      currentStreak: 0,
      maxStreak: 0,
      totalPoints: 0,
      lastCompletedDate: null,
      recordedDates: [],
      distribution: [0, 0, 0, 0, 0]
    });
  }

  function recordDailyResult(dateKey, won, attemptsUsed, pointsEarned, isToday) {
    const stats = getDailyStats();
    const recorded = Array.isArray(stats.recordedDates) ? stats.recordedDates : [];

    // Evita contabilizar o mesmo dia duas vezes
    if (recorded.includes(dateKey) || stats.lastCompletedDate === dateKey) {
      return stats;
    }

    recorded.push(dateKey);
    stats.recordedDates = recorded;
    stats.played += 1;
    stats.totalPoints = (stats.totalPoints || 0) + (won ? (pointsEarned || 0) : 0);

    if (won) {
      stats.won += 1;
      const idx = Math.min(Math.max(attemptsUsed - 1, 0), 4);
      stats.distribution[idx] = (stats.distribution[idx] || 0) + 1;
    }

    // Sequência diária atualiza apenas quando o jogador conclui o desafio do dia atual
    if (isToday !== false) {
      if (won) {
        const yesterday = getPreviousDateKey(dateKey);
        if (stats.lastCompletedDate === yesterday) {
          stats.currentStreak += 1;
        } else {
          stats.currentStreak = 1;
        }
        if (stats.currentStreak > stats.maxStreak) {
          stats.maxStreak = stats.currentStreak;
        }
      } else {
        stats.currentStreak = 0;
      }
      stats.lastCompletedDate = dateKey;
    }

    safeSet(KEYS.DAILY_STATS, stats);
    return stats;
  }

  function getFreeStats() {
    const saved = safeGet(KEYS.FREE_STATS, {});
    return {
      played: saved.played || 0,
      won: saved.won || 0,
      streak: saved.streak || 0,
      bestStreak: saved.bestStreak || 0,
      totalPoints: saved.totalPoints || 0,
      distribution: Array.isArray(saved.distribution) && saved.distribution.length === 5
        ? saved.distribution
        : [0, 0, 0, 0, 0],
      playedIds: Array.isArray(saved.playedIds) ? saved.playedIds : []
    };
  }

  function saveFreeStats(freeStats) {
    safeSet(KEYS.FREE_STATS, freeStats);
  }

  function getPrefs() {
    return safeGet(KEYS.PREFS, {
      soundEnabled: true
    });
  }

  function savePrefs(prefs) {
    safeSet(KEYS.PREFS, prefs);
  }

  function getPreviousDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() - 1);
    const yy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  }

  global.QualPlacar = global.QualPlacar || {};
  global.QualPlacar.Storage = {
    getAllDailyHistory,
    getDailyState,
    saveDailyState,
    getDailyStats,
    recordDailyResult,
    getFreeStats,
    saveFreeStats,
    getPrefs,
    savePrefs
  };
})(window);
