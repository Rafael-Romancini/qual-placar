(function (global) {
  'use strict';

  const { Storage } = global.QualPlacar;
  const MIN_YEAR = 2026;
  const MIN_MONTH = 11; // Dezembro de 2026
  const LAUNCH_DATE_UTC = Date.UTC(2026, 11, 9); // 09/12/2026 = Desafio #1

  const MONTHS_PT = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  function getBrasiliaToday() {
    const now = new Date();
    const brt = new Date(now.getTime() - (3 * 60 * 60 * 1000));
    return {
      year: brt.getUTCFullYear(),
      month: brt.getUTCMonth(),
      day: brt.getUTCDate()
    };
  }

  function toDateKey(year, month, day) {
    const mm = String(month + 1).padStart(2, '0');
    const dd = String(day).padStart(2, '0');
    return `${year}-${mm}-${dd}`;
  }

  function getDayNumber(year, month, day) {
    const targetUtc = Date.UTC(year, month, day);
    return Math.max(1, Math.floor((targetUtc - LAUNCH_DATE_UTC) / (1000 * 60 * 60 * 24)) + 1);
  }

  function init() {
    const today = getBrasiliaToday();
    const todayKey = toDateKey(today.year, today.month, today.day);
    const todayUtc = Date.UTC(today.year, today.month, today.day);

    let viewYear = today.year;
    let viewMonth = today.month;

    const history = Storage.getAllDailyHistory();

    const els = {
      played: document.getElementById('arch-played'),
      won: document.getElementById('arch-won'),
      rate: document.getElementById('arch-rate'),
      monthLabel: document.getElementById('calendar-month-label'),
      grid: document.getElementById('calendar-grid'),
      btnPrev: document.getElementById('btn-prev-month'),
      btnNext: document.getElementById('btn-next-month')
    };

    // Resumo geral
    const entries = Object.values(history).filter(
      (item) => item && (item.status === 'won' || item.status === 'lost')
    );
    const totalPlayed = entries.length;
    const totalWon = entries.filter((item) => item.status === 'won').length;
    const winRate = totalPlayed > 0 ? Math.round((totalWon / totalPlayed) * 100) : 0;

    els.played.textContent = String(totalPlayed);
    els.won.textContent = String(totalWon);
    els.rate.textContent = `${winRate}%`;

    function renderMonth() {
      els.monthLabel.textContent = `${MONTHS_PT[viewMonth]} ${viewYear}`;

      const isMinMonth = viewYear === MIN_YEAR && viewMonth === MIN_MONTH;
      const isMaxMonth = viewYear === today.year && viewMonth === today.month;
      els.btnPrev.disabled = isMinMonth;
      els.btnNext.disabled = isMaxMonth;

      const firstWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
      const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

      const cells = [];

      // Espaços vazios antes do dia 1
      for (let i = 0; i < firstWeekday; i++) {
        cells.push('<div class="cal-cell cal-empty" aria-hidden="true"></div>');
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const key = toDateKey(viewYear, viewMonth, day);
        const cellUtc = Date.UTC(viewYear, viewMonth, day);
        const isUnavailable = cellUtc < LAUNCH_DATE_UTC || cellUtc > todayUtc;
        const isToday = key === todayKey;

        if (isUnavailable) {
          cells.push(`
            <div class="cal-cell cal-future" aria-disabled="true">
              <span class="cal-day-num">${day}</span>
            </div>
          `);
          continue;
        }

        const dayNum = getDayNumber(viewYear, viewMonth, day);
        const saved = history[key];

        let stateClass = 'cal-available';
        let badge = `<span class="cal-meta">#${dayNum}</span>`;
        let titleText = `Jogar desafio #${dayNum} (${String(day).padStart(2, '0')}/${String(viewMonth + 1).padStart(2, '0')}/${viewYear})`;

        if (saved && (saved.status === 'won' || saved.status === 'lost')) {
          stateClass = 'cal-played';
          const guessesCount = Array.isArray(saved.guesses) ? saved.guesses.length : 0;
          badge = saved.status === 'won'
            ? `<span class="cal-meta cal-meta-win">✓ ${guessesCount}/5</span>`
            : '<span class="cal-meta cal-meta-loss">✕ X/5</span>';
          titleText = saved.status === 'won'
            ? `Desafio #${dayNum} concluído (Acertou em ${guessesCount}/5)`
            : `Desafio #${dayNum} já jogado`;
        } else if (saved && saved.status === 'playing' && Array.isArray(saved.guesses) && saved.guesses.length > 0) {
          stateClass = 'cal-progress';
          badge = `<span class="cal-meta">${saved.guesses.length}/5</span>`;
          titleText = `Continuar desafio #${dayNum} (${saved.guesses.length}/5 tentativas)`;
        }

        const todayClass = isToday ? ' cal-today' : '';
        const todayTag = isToday ? '<span class="cal-today-dot" title="Hoje"></span>' : '';
        const href = isToday ? 'index.html' : `index.html?date=${key}`;

        cells.push(`
          <a href="${href}" class="cal-cell ${stateClass}${todayClass}" title="${titleText}">
            ${todayTag}
            <span class="cal-day-num">${day}</span>
            ${badge}
          </a>
        `);
      }

      els.grid.innerHTML = cells.join('');
    }

    els.btnPrev.addEventListener('click', () => {
      if (viewYear === MIN_YEAR && viewMonth === MIN_MONTH) return;
      viewMonth -= 1;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear -= 1;
      }
      renderMonth();
    });

    els.btnNext.addEventListener('click', () => {
      if (viewYear === today.year && viewMonth === today.month) return;
      viewMonth += 1;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear += 1;
      }
      renderMonth();
    });

    renderMonth();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
