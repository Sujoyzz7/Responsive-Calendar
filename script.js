// Responsive Calendar - Vanilla JS
(function () {
  const monthYear = document.getElementById('monthYear');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const todayBtn = document.getElementById('todayBtn');
  const monthSelect = document.getElementById('monthSelect');
  const yearInput = document.getElementById('yearInput');
  const goBtn = document.getElementById('goBtn');
  const daysGrid = document.getElementById('daysGrid');
  const weekdayRow = document.getElementById('weekdayRow');
  const weekStartToggle = document.getElementById('weekStartToggle');
  const selectedInfo = document.getElementById('selectedInfo');

  const locale = navigator.language || 'en-US';
  const monthNames = Array.from({length:12}, (_,i) =>
    new Date(2020, i, 1).toLocaleString(locale, { month: 'long' })
  );
  const shortWeekdays = Array.from({length:7}, (_,i) =>
    new Date(2021, 7, i+1).toLocaleString(locale, { weekday: 'short' })
  );

  // Fill month select
  monthNames.forEach((m, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = m;
    monthSelect.appendChild(opt);
  });

  // State
  let state = {
    date: new Date(),
    weekStartsOnMonday: JSON.parse(localStorage.getItem('weekStartsOnMonday')) || false,
    selectedDate: null
  };

  weekStartToggle.checked = state.weekStartsOnMonday;
  weekStartToggle.addEventListener('change', () => {
    state.weekStartsOnMonday = weekStartToggle.checked;
    localStorage.setItem('weekStartsOnMonday', JSON.stringify(state.weekStartsOnMonday));
    render();
  });

  function renderWeekdays() {
    weekdayRow.innerHTML = '';
    // build order based on week start
    const order = state.weekStartsOnMonday ? [1,2,3,4,5,6,0] : [0,1,2,3,4,5,6];
    order.forEach(i => {
      const d = document.createElement('div');
      d.className = 'weekday';
      d.textContent = shortWeekdays[i];
      d.setAttribute('role','columnheader');
      weekdayRow.appendChild(d);
    });
  }

  function startOfMonth(date){
    return new Date(date.getFullYear(), date.getMonth(), 1);
  }
  function endOfMonth(date){
    return new Date(date.getFullYear(), date.getMonth()+1, 0);
  }

  function buildCalendar(date) {
    daysGrid.innerHTML = '';
    const first = startOfMonth(date);
    const last = endOfMonth(date);
    const firstWeekday = first.getDay(); // 0 (Sun) - 6 (Sat)
    // compute offset depending on week start
    const offset = state.weekStartsOnMonday ? ((firstWeekday + 6) % 7) : firstWeekday;

    // previous month filler
    const prevMonthLastDay = new Date(date.getFullYear(), date.getMonth(), 0).getDate();

    // total tiles = offset + daysInMonth; may add fillers to complete final week
    const totalDays = offset + last.getDate();
    const tiles = (Math.ceil(totalDays / 7) * 7);

    for (let i = 0; i < tiles; i++) {
      const cell = document.createElement('button');
      cell.className = 'day';
      cell.setAttribute('role','gridcell');
      cell.tabIndex = 0;

      const dayNum = i - offset + 1;
      if (i < offset) {
        // previous month
        cell.classList.add('inactive');
        const num = prevMonthLastDay - (offset - i) + 1;
        cell.innerHTML = `<div class="date-num">${num}</div>`;
        cell.disabled = true;
      } else if (dayNum > last.getDate()) {
        // next month
        cell.classList.add('inactive');
        const num = dayNum - last.getDate();
        cell.innerHTML = `<div class="date-num">${num}</div>`;
        cell.disabled = true;
      } else {
        // current month
        cell.innerHTML = `<div class="date-num">${dayNum}</div>`;
        const cellDate = new Date(date.getFullYear(), date.getMonth(), dayNum);
        // today highlight
        const today = new Date();
        if (cellDate.toDateString() === today.toDateString()) {
          cell.classList.add('today');
        }
        // selection
        if (state.selectedDate && cellDate.toDateString() === state.selectedDate.toDateString()) {
          cell.classList.add('selected');
        }
        cell.addEventListener('click', () => {
          state.selectedDate = cellDate;
          updateSelection();
        });
      }
      daysGrid.appendChild(cell);
    }
  }

  function updateSelection(){
    // update DOM selection classes
    document.querySelectorAll('.day.selected').forEach(el => el.classList.remove('selected'));
    if (!state.selectedDate) {
      selectedInfo.textContent = 'No date selected';
      return;
    }
    const tiles = Array.from(daysGrid.children);
    tiles.forEach(tile => {
      if (tile.classList.contains('inactive')) return;
      const num = parseInt(tile.querySelector('.date-num').textContent,10);
      const cellDate = new Date(state.date.getFullYear(), state.date.getMonth(), num);
      if (cellDate.toDateString() === state.selectedDate.toDateString()) {
        tile.classList.add('selected');
      }
    });
    selectedInfo.textContent = `Selected: ${state.selectedDate.toLocaleDateString(locale, { weekday:'short', year:'numeric', month:'short', day:'numeric' })}`;
  }

  function syncControls() {
    monthSelect.value = state.date.getMonth();
    yearInput.value = state.date.getFullYear();
    monthYear.textContent = `${monthNames[state.date.getMonth()]} ${state.date.getFullYear()}`;
  }

  function render() {
    renderWeekdays();
    buildCalendar(state.date);
    syncControls();
    updateSelection();
  }

  prevBtn.addEventListener('click', () => {
    state.date = new Date(state.date.getFullYear(), state.date.getMonth() - 1, 1);
    render();
  });
  nextBtn.addEventListener('click', () => {
    state.date = new Date(state.date.getFullYear(), state.date.getMonth() + 1, 1);
    render();
  });
  todayBtn.addEventListener('click', () => {
    state.date = new Date();
    render();
  });
  goBtn.addEventListener('click', () => {
    const m = parseInt(monthSelect.value,10);
    const y = parseInt(yearInput.value,10);
    if (!Number.isFinite(m) || !Number.isFinite(y)) return;
    state.date = new Date(y, m, 1);
    render();
  });

  // keyboard navigation: left/right = prev/next, t = today
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
    if (e.key === 'ArrowLeft') prevBtn.click();
    if (e.key === 'ArrowRight') nextBtn.click();
    if (e.key.toLowerCase() === 't') todayBtn.click();
  });

  // Init to first of current month
  state.date = new Date(state.date.getFullYear(), state.date.getMonth(), 1);

  // Fill year input to a reasonable default range
  const now = new Date();
  yearInput.value = now.getFullYear();

  render();
})();