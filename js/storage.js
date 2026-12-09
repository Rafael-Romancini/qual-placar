(function (global) {
  'use strict';

  const KEYS = {
    DAILY_STATE: 'qualplacar_daily_state_v1',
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

  function getDailyState(dateKey) {
    const saved = safeGet(KEYS.DAILY_STATE, null);
    if (saved && saved.dateKey === dateKey) {
      return saved;
    }
    return null;
  }

  function saveDailyState(state) {
    safeSet(KEYS.DAILY_STATE, state);
  }

  function getDailyStats() {
    return safeGet(KEYS.DAILY_STATS, {
      played: 0,
      won: 0,
      currentStreak: 0,
      maxStreak: 0,
      totalPoints: 0,
      lastCompletedDate: null,
      distribution: [0, 0, 0, 0, 0]
    });
  }

  function recordDailyResult(dateKey, won, attemptsUsed, pointsEarned) {
    const stats = getDailyStats();
    if (stats.lastCompletedDate === dateKey) {
      return stats;
    }

    stats.played += 1;
    stats.totalPoints = (stats.totalPoints || 0) + (won ? (pointsEarned || 0) : 0);

    if (won) {
      stats.won += 1;
      const yesterday = getPreviousDateKey(dateKey);
      if (stats.lastCompletedDate === yesterday) {
        stats.currentStreak += 1;
      } else {
        stats.currentStreak = 1;
      }
      if (stats.currentStreak > stats.maxStreak) {
        stats.maxStreak = stats.currentStreak;
      }
      const idx = Math.min(Math.max(attemptsUsed - 1, 0), 4);
      stats.distribution[idx] = (stats.distribution[idx] || 0) + 1;
    } else {
      stats.currentStreak = 0;
    }

    stats.lastCompletedDate = dateKey;
    safeSet(KEYS.DAILY_STATS, stats);
    return stats;
  }

  function getFreeStats() {
    return safeGet(KEYS.FREE_STATS, {
      streak: 0,
      bestStreak: 0,
      totalPoints: 0,
      playedIds: []
    });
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
