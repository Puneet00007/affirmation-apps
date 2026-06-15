// Affirmations Database
const AFFIRMATIONS = {
  confidence: [
    { text: "I am confident, capable, and strong.", author: "I Am" },
    { text: "I believe in myself and my abilities.", author: "I Am" },
    { text: "I am worthy of every opportunity that comes my way.", author: "I Am" },
    { text: "My confidence grows every single day.", author: "I Am" },
    { text: "I trust myself to handle whatever comes.", author: "I Am" }
  ],
  success: [
    { text: "I am creating a life of success and abundance.", author: "I Am" },
    { text: "Every day I move closer to my goals.", author: "I Am" },
    { text: "I am focused, disciplined, and unstoppable.", author: "I Am" },
    { text: "Success flows to me with ease.", author: "I Am" },
    { text: "I am worthy of wealth and achievement.", author: "I Am" }
  ],
  love: [
    { text: "I am worthy of deep, meaningful love.", author: "I Am" },
    { text: "I attract love and respect effortlessly.", author: "I Am" },
    { text: "My heart is open to giving and receiving love.", author: "I Am" },
    { text: "I am kind, loving, and compassionate.", author: "I Am" },
    { text: "Love surrounds me in every moment.", author: "I Am" }
  ],
  health: [
    { text: "My body is strong, healthy, and full of energy.", author: "I Am" },
    { text: "I choose habits that nourish my body and mind.", author: "I Am" },
    { text: "Every breath fills me with vitality.", author: "I Am" },
    { text: "I am grateful for my health and well-being.", author: "I Am" },
    { text: "I listen to my body and honor its needs.", author: "I Am" }
  ],
  gratitude: [
    { text: "I am grateful for the abundance in my life.", author: "I Am" },
    { text: "Today I choose to notice the good all around me.", author: "I Am" },
    { text: "Gratitude turns what I have into enough.", author: "I Am" },
    { text: "I am thankful for this moment, right now.", author: "I Am" },
    { text: "My grateful heart attracts more to be grateful for.", author: "I Am" }
  ],
  peace: [
    { text: "I am calm, centered, and at peace.", author: "I Am" },
    { text: "Peace begins with me.", author: "I Am" },
    { text: "I release what I cannot control.", author: "I Am" },
    { text: "My mind is quiet and my heart is light.", author: "I Am" },
    { text: "I am safe, grounded, and present.", author: "I Am" }
  ]
};

const CATEGORIES = [
  { id: 'confidence', name: 'Confidence', icon: '💪', color: '#6C5CE7' },
  { id: 'success', name: 'Success', icon: '🏆', color: '#FDCB6E' },
  { id: 'love', name: 'Love', icon: '❤️', color: '#FD79A8' },
  { id: 'health', name: 'Health', icon: '🌿', color: '#00B894' },
  { id: 'gratitude', name: 'Gratitude', icon: '🙏', color: '#E17055' },
  { id: 'peace', name: 'Inner Peace', icon: '🧘', color: '#74B9FF' }
];

const THEMES = [
  { id: 'theme-midnight', color: '#6C5CE7' },
  { id: 'theme-ocean', color: '#0984E3' },
  { id: 'theme-forest', color: '#00B894' },
  { id: 'theme-rose', color: '#E84393' },
  { id: 'theme-sunset', color: '#E17055' }
];

// State
let state = {
  name: '',
  goals: [],
  theme: 'theme-midnight',
  reminderEnabled: true,
  reminderTime: '08:00',
  favorites: [],
  completedDates: [],
  currentCategory: null,
  onboardingComplete: false
};

let cardQueue = [];
let currentCardIndex = 0;
let touchStartX = 0;
let currentCardEl = null;

// Helpers
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const saveState = () => localStorage.setItem('iam_app_state', JSON.stringify(state));
const loadState = () => {
  const saved = localStorage.getItem('iam_app_state');
  if (saved) state = JSON.parse(saved);
};

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function formatDate(date) {
  return date.toISOString().split('T')[0];
}

// Onboarding
let currentStep = 1;
const totalSteps = 4;

function renderDots() {
  const dots = $('#onboarding-dots');
  dots.innerHTML = '';
  for (let i = 1; i <= totalSteps; i++) {
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === currentStep ? ' active' : '');
    dots.appendChild(dot);
  }
}

function nextStep() {
  $(`.step[data-step="${currentStep}"]`).classList.add('hidden');
  currentStep++;
  $(`.step[data-step="${currentStep}"]`).classList.remove('hidden');
  renderDots();
}

function saveName() {
  const name = $('#user-name').value.trim();
  if (!name) {
    showToast('Please enter your name');
    return;
  }
  state.name = name;
  nextStep();
}

function saveGoals() {
  const selected = $$('.goal-chip.selected');
  if (selected.length === 0) {
    showToast('Select at least one goal');
    return;
  }
  state.goals = Array.from(selected).map(btn => btn.dataset.goal);
  nextStep();
}

function finishOnboarding() {
  state.reminderEnabled = $('#reminder-toggle').checked;
  state.reminderTime = $('#reminder-time').value;
  state.onboardingComplete = true;
  saveState();
  completeToday();
  requestNotificationPermission();
  scheduleNotification();
  initApp();
}

// Notifications
function requestNotificationPermission() {
  if ('Notification' in window && state.reminderEnabled) {
    Notification.requestPermission();
  }
}

function scheduleNotification() {
  if (!('Notification' in window) || !state.reminderEnabled) return;
  if (Notification.permission !== 'granted') return;

  // Clear existing scheduled notification if service worker supports it
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready.then(registration => {
      registration.showNotification('I Am — Daily Affirmation', {
        body: getDailyAffirmation().text,
        icon: 'icons/icon-192.png',
        badge: 'icons/icon-192.png',
        tag: 'daily-reminder'
      });
    });
  }
}

function getDailyAffirmation() {
  const cats = state.goals.length ? state.goals : ['confidence'];
  const cat = cats[Math.floor(Math.random() * cats.length)];
  const items = AFFIRMATIONS[cat];
  return items[Math.floor(Math.random() * items.length)];
}

// App init
function initApp() {
  $('#onboarding').classList.remove('active');
  $('#app').classList.add('active');
  applyTheme(state.theme);
  renderCategories();
  renderFavorites();
  renderSettings();
  loadCards();
  updateStreak();
  renderCalendar();
  setupNavigation();
  setupSwipe();
  setupActions();

  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

function applyTheme(themeId) {
  document.body.className = themeId;
  state.theme = themeId;
  saveState();
  renderThemeOptions();
}

function renderThemeOptions() {
  const container = $('#theme-options');
  if (!container) return;
  container.innerHTML = '';
  THEMES.forEach(theme => {
    const dot = document.createElement('div');
    dot.className = 'theme-dot' + (state.theme === theme.id ? ' active' : '');
    dot.style.background = theme.color;
    dot.onclick = () => applyTheme(theme.id);
    container.appendChild(dot);
  });
}

// Cards
function buildQueue() {
  const categories = state.currentCategory
    ? [state.currentCategory]
    : (state.goals.length ? state.goals : Object.keys(AFFIRMATIONS));

  const pool = [];
  categories.forEach(cat => {
    AFFIRMATIONS[cat].forEach(item => {
      pool.push({ ...item, category: cat });
    });
  });

  // Shuffle
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool;
}

function loadCards() {
  cardQueue = buildQueue();
  currentCardIndex = 0;
  renderCard();
}

function renderCard() {
  const stack = $('#card-stack');
  if (cardQueue.length === 0) {
    stack.innerHTML = '<div class="card-placeholder"><p>No affirmations found.</p></div>';
    return;
  }

  const item = cardQueue[currentCardIndex];
  const cat = CATEGORIES.find(c => c.id === item.category);

  stack.innerHTML = `
    <div class="card card-enter" id="current-card" data-index="${currentCardIndex}">
      <div class="card-bg"></div>
      <div class="card-content">
        <span class="card-category">${cat.icon} ${cat.name}</span>
        <p class="card-text">${item.text}</p>
        <p class="card-author">— ${item.author}</p>
      </div>
      <div class="card-footer">
        <div class="card-progress">
          ${Array(5).fill(0).map((_, i) => `<span class="${i === currentCardIndex % 5 ? 'active' : ''}"></span>`).join('')}
        </div>
        <span>${currentCardIndex + 1} / ${cardQueue.length}</span>
      </div>
    </div>
  `;

  currentCardEl = $('#current-card');
  updateFavoriteButton();
  setupSwipe();
}

function nextCard() {
  if (currentCardEl) {
    currentCardEl.classList.add('like');
  }
  setTimeout(() => {
    currentCardIndex = (currentCardIndex + 1) % cardQueue.length;
    renderCard();
  }, 300);
}

function skipCard() {
  if (currentCardEl) {
    currentCardEl.classList.add('pass');
  }
  setTimeout(() => {
    currentCardIndex = (currentCardIndex + 1) % cardQueue.length;
    renderCard();
  }, 300);
}

// Swipe
function setupSwipe() {
  const card = $('#current-card');
  if (!card) return;

  let startX = 0;
  let startY = 0;
  let currentX = 0;
  let currentY = 0;
  let isDragging = false;
  let startTime = 0;
  let moved = false;
  const threshold = 100;
  const screenWidth = window.innerWidth;

  function onPointerDown(x, y) {
    startX = x;
    startY = y;
    currentX = x;
    currentY = y;
    isDragging = true;
    moved = false;
    startTime = Date.now();
    card.style.transition = 'none';
  }

  function onPointerMove(x, y) {
    if (!isDragging) return;
    currentX = x;
    currentY = y;
    const diffX = currentX - startX;
    const diffY = currentY - startY;

    if (Math.abs(diffX) > 8 || Math.abs(diffY) > 8) moved = true;

    // Prevent vertical scroll interference when horizontal drag dominates
    if (Math.abs(diffX) > Math.abs(diffY) * 1.5 && Math.abs(diffX) > 20) {
      // handled by CSS touch-action: pan-y pinch-zoom
    }

    const rotate = diffX * 0.06;
    const opacity = 1 - Math.min(Math.abs(diffX) / (screenWidth * 0.8), 0.35);
    const scale = 1 - Math.min(Math.abs(diffX) / (screenWidth * 1.5), 0.04);
    card.style.transform = `translateX(${diffX}px) rotate(${rotate}deg) scale(${scale})`;
    card.style.opacity = opacity;
  }

  function onPointerUp() {
    if (!isDragging) return;
    isDragging = false;
    card.style.transition = '';

    const diffX = currentX - startX;
    const elapsed = Date.now() - startTime;
    const velocity = Math.abs(diffX) / Math.max(elapsed, 1);
    const flickThreshold = 0.6;

    if (diffX > threshold || (diffX > 40 && velocity > flickThreshold)) {
      card.classList.add('like');
      setTimeout(() => {
        currentCardIndex = (currentCardIndex + 1) % cardQueue.length;
        renderCard();
      }, 420);
    } else if (diffX < -threshold || (diffX < -40 && velocity > flickThreshold)) {
      card.classList.add('pass');
      setTimeout(() => {
        currentCardIndex = (currentCardIndex + 1) % cardQueue.length;
        renderCard();
      }, 420);
    } else {
      // Spring back
      card.style.transform = 'translateX(0) rotate(0deg) scale(1)';
      card.style.opacity = '1';
    }
  }

  card.addEventListener('touchstart', e => {
    onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  card.addEventListener('touchmove', e => {
    onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  card.addEventListener('touchend', () => onPointerUp());

  card.addEventListener('mousedown', e => {
    onPointerDown(e.clientX, e.clientY);
  });

  card.addEventListener('mousemove', e => {
    onPointerMove(e.clientX, e.clientY);
  });

  card.addEventListener('mouseup', () => onPointerUp());

  card.addEventListener('mouseleave', () => {
    if (isDragging) onPointerUp();
  });

  // Prevent text selection during drag
  card.addEventListener('selectstart', e => e.preventDefault());
  card.addEventListener('dragstart', e => e.preventDefault());
}

function setupActions() {
  $('#btn-favorite').onclick = toggleFavorite;
  $('#btn-share').onclick = shareAffirmation;
}

function toggleFavorite() {
  const item = cardQueue[currentCardIndex];
  const existing = state.favorites.find(f => f.text === item.text);
  if (existing) {
    state.favorites = state.favorites.filter(f => f.text !== item.text);
    showToast('Removed from favorites');
  } else {
    state.favorites.push({ ...item, savedAt: new Date().toISOString() });
    showToast('Saved to favorites');
  }
  saveState();
  updateFavoriteButton();
  renderFavorites();
  completeToday();
}

function updateFavoriteButton() {
  const item = cardQueue[currentCardIndex];
  const isFav = state.favorites.some(f => f.text === item.text);
  const btn = $('#btn-favorite');
  if (isFav) btn.classList.add('favorite');
  else btn.classList.remove('favorite');
}

function shareAffirmation() {
  const item = cardQueue[currentCardIndex];
  const text = `"${item.text}" — I Am Daily Affirmations`;
  if (navigator.share) {
    navigator.share({ title: 'Daily Affirmation', text });
  } else {
    navigator.clipboard.writeText(text).then(() => showToast('Copied to clipboard'));
  }
}

// Categories
function renderCategories() {
  const grid = $('#category-grid');
  grid.innerHTML = '';
  CATEGORIES.forEach(cat => {
    const card = document.createElement('div');
    card.className = 'category-card';
    card.style.background = `linear-gradient(135deg, ${cat.color} 0%, ${cat.color}aa 100%)`;
    card.innerHTML = `
      <div class="category-icon">${cat.icon}</div>
      <div class="category-name">${cat.name}</div>
      <div class="category-count">${AFFIRMATIONS[cat.id].length} affirmations</div>
    `;
    card.onclick = () => {
      state.currentCategory = cat.id;
      loadCards();
      switchTab('home');
      showToast(`${cat.name} affirmations`);
    };
    grid.appendChild(card);
  });
}

// Favorites
function renderFavorites() {
  const list = $('#favorites-list');
  const empty = $('#favorites-empty');
  list.innerHTML = '';

  if (state.favorites.length === 0) {
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  state.favorites.forEach(item => {
    const cat = CATEGORIES.find(c => c.id === item.category);
    const el = document.createElement('div');
    el.className = 'favorite-item';
    el.innerHTML = `
      <div>
        <p class="favorite-text">${item.text}</p>
        <p class="favorite-category" style="color:${cat.color}">${cat.icon} ${cat.name}</p>
      </div>
      <button class="favorite-delete" aria-label="Delete">✕</button>
    `;
    el.querySelector('.favorite-delete').onclick = () => {
      state.favorites = state.favorites.filter(f => f.text !== item.text);
      saveState();
      renderFavorites();
      updateFavoriteButton();
      showToast('Removed from favorites');
    };
    list.appendChild(el);
  });
}

// Streak & Calendar
function completeToday() {
  const today = formatDate(new Date());
  if (!state.completedDates.includes(today)) {
    state.completedDates.push(today);
    saveState();
    updateStreak();
    renderCalendar();
  }
}

function updateStreak() {
  const streak = calculateStreak();
  $('#streak-count').textContent = streak;
  $('#streak-number').textContent = streak;
}

function calculateStreak() {
  const dates = [...state.completedDates].sort();
  if (dates.length === 0) return 0;

  const today = formatDate(new Date());
  const yesterday = formatDate(new Date(Date.now() - 86400000));
  if (!state.completedDates.includes(today) && !state.completedDates.includes(yesterday)) {
    return 0;
  }

  let streak = 0;
  let d = new Date();
  while (true) {
    const ds = formatDate(d);
    if (state.completedDates.includes(ds)) {
      streak++;
      d.setDate(d.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

let calendarDate = new Date();

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = formatDate(new Date());

  $('#calendar-month').textContent = calendarDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const container = $('#calendar-days');
  container.innerHTML = '';

  // Previous month padding
  const prevDays = new Date(year, month, 0).getDate();
  for (let i = firstDay - 1; i >= 0; i--) {
    const day = document.createElement('div');
    day.className = 'calendar-day other-month';
    day.textContent = prevDays - i;
    container.appendChild(day);
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const day = document.createElement('div');
    day.className = 'calendar-day';
    if (dateStr === today) day.classList.add('today');
    if (state.completedDates.includes(dateStr)) day.classList.add('completed');
    day.textContent = d;
    container.appendChild(day);
  }

  // Next month padding
  const remaining = (7 - ((firstDay + daysInMonth) % 7)) % 7;
  for (let d = 1; d <= remaining; d++) {
    const day = document.createElement('div');
    day.className = 'calendar-day other-month';
    day.textContent = d;
    container.appendChild(day);
  }
}

// Navigation
function setupNavigation() {
  $$('.nav-btn').forEach(btn => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });

  $('#prev-month').onclick = () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
  };
  $('#next-month').onclick = () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
  };
}

function switchTab(tabName) {
  $$('.tab').forEach(t => t.classList.remove('active'));
  $$('.nav-btn').forEach(b => b.classList.remove('active'));
  $(`#tab-${tabName}`).classList.add('active');
  $(`.nav-btn[data-tab="${tabName}"]`).classList.add('active');

  if (tabName === 'streak') {
    updateStreak();
    renderCalendar();
  }
  if (tabName === 'favorites') renderFavorites();
}

// Settings
function renderSettings() {
  $('#setting-name').textContent = state.name || '—';
  $('#setting-goals').textContent = state.goals.map(g => g.charAt(0).toUpperCase() + g.slice(1)).join(', ') || '—';
  $('#setting-time').value = state.reminderTime;
  $('#setting-reminder').checked = state.reminderEnabled;
  renderThemeOptions();

  $('#setting-time').onchange = (e) => {
    state.reminderTime = e.target.value;
    saveState();
    scheduleNotification();
    showToast('Reminder time updated');
  };

  $('#setting-reminder').onchange = (e) => {
    state.reminderEnabled = e.target.checked;
    saveState();
    if (state.reminderEnabled) {
      requestNotificationPermission();
      scheduleNotification();
      showToast('Reminders enabled');
    } else {
      showToast('Reminders disabled');
    }
  };
}

function resetApp() {
  if (confirm('Clear all app data? This cannot be undone.')) {
    localStorage.removeItem('iam_app_state');
    location.reload();
  }
}

// Goal selection
$$('.goal-chip').forEach(btn => {
  btn.onclick = () => btn.classList.toggle('selected');
});

// Initialization
loadState();
renderDots();

if (state.onboardingComplete) {
  initApp();
} else {
  $('#onboarding').classList.add('active');
}

// Mark daily engagement when app opens
if (state.onboardingComplete) {
  completeToday();
}
