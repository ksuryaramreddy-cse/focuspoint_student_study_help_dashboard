/**
 * FocusPoint v2.0 – Smart Productivity Dashboard
 * Core Application Logic (Vanilla ES6 JavaScript)
 */

document.addEventListener('DOMContentLoaded', () => {
  // ==========================================================================
  // 1. Initial State Definition & Safe LocalStorage Parser
  // ==========================================================================
  
  // Safe localStorage parser helper
  function getSafeLocalStorageArray(key) {
    try {
      const data = localStorage.getItem(key);
      if (!data) return [];
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed)) {
        return parsed.filter(item => item && typeof item === 'object' && 'id' in item && 'text' in item);
      }
      return [];
    } catch (e) {
      console.error(`Error parsing localStorage key "${key}":`, e);
      return [];
    }
  }

  // Safe localStorage object parser helper
  function getSafeLocalStorageObject(key, defaultValue) {
    try {
      const data = localStorage.getItem(key);
      if (!data) return defaultValue;
      return { ...defaultValue, ...JSON.parse(data) };
    } catch (e) {
      console.error(`Error parsing localStorage key "${key}":`, e);
      return defaultValue;
    }
  }

  const state = {
    username: localStorage.getItem('focuspoint_username') || '',
    tasks: getSafeLocalStorageArray('focuspoint_tasks'),
    goals: getSafeLocalStorageArray('focuspoint_goals'),
    theme: localStorage.getItem('focuspoint_theme') || 'dark',
    filter: 'all',
    timer: {
      type: 'pomodoro', // 'pomodoro', 'shortBreak', 'longBreak'
      duration: 1500,   // seconds (25 mins default)
      timeLeft: 1500,
      isRunning: false,
      intervalId: null
    },
    streak: getSafeLocalStorageObject('focuspoint_streak', {
      current: 1,
      best: 1,
      lastActiveDate: ''
    }),
    focusSessions: getSafeLocalStorageObject('focuspoint_focus_sessions', {
      countToday: 0,
      timeToday: 0, // in minutes
      totalCount: 0,
      lastSessionDate: ''
    }),
    weeklyCompletions: getSafeLocalStorageObject('focuspoint_weekly_completions', {
      Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0
    }),
    achievements: getSafeLocalStorageObject('focuspoint_achievements', {
      firstTask: false,
      streak3: false,
      focus5: false,
      master: false
    })
  };

  // Timer configuration presets (in seconds)
  const TIMER_PRESETS = {
    pomodoro: 25 * 60,
    shortBreak: 5 * 60,
    longBreak: 15 * 60
  };

  // Curated motivational quotes
  const QUOTES = [
    { text: "Focus is a matter of deciding what things you're not going to do.", author: "John Carmack" },
    { text: "Your mind is for having ideas, not holding them.", author: "David Allen" },
    { text: "Simplify. Organize. Execute.", author: "Unknown" },
    { text: "Amateurs sit and wait for inspiration, the rest of us just get up and go to work.", author: "Stephen King" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "It is not that we have a short time to live, but that we waste a lot of it.", author: "Seneca" },
    { text: "Deep work is the superpower of the 21st century.", author: "Cal Newport" },
    { text: "Concentrate all your thoughts upon the work at hand. The sun's rays do not burn until brought to a focus.", author: "Alexander Graham Bell" },
    { text: "There is no traffic jam on the extra mile.", author: "Zig Ziglar" },
    { text: "Only put off until tomorrow what you are willing to die having left undone.", author: "Pablo Picasso" },
    { text: "Discipline is choosing between what you want now and what you want most.", author: "Abraham Lincoln" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "Continuous improvement is better than delayed perfection.", author: "Mark Twain" },
    { text: "The best way to predict the future is to create it.", author: "Peter Drucker" },
    { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" },
    { text: "You do not rise to the level of your goals. You fall to the level of your systems.", author: "James Clear" },
    { text: "Action is the foundational key to all success.", author: "Pablo Picasso" }
  ];

  // ==========================================================================
  // 2. DOM Elements Selection
  // ==========================================================================
  // Theme & Clock & Welcome
  const htmlElement = document.documentElement;
  const themeToggleBtn = document.getElementById('theme-toggle');
  const liveDateEl = document.getElementById('live-date');
  const liveTimeEl = document.getElementById('live-time');
  const welcomeTitleEl = document.getElementById('welcome-title');
  const welcomeSubtitleEl = document.getElementById('welcome-subtitle');
  const welcomeModal = document.getElementById('welcome-modal');
  const welcomeForm = document.getElementById('welcome-form');
  const usernameInput = document.getElementById('username-input');

  // Streak Widget
  const streakCountEl = document.getElementById('streak-count');

  // Focus Timer
  const timerTabs = document.querySelectorAll('.timer-tab');
  const timerProgressCircle = document.getElementById('timer-progress');
  const timerCountdownEl = document.getElementById('timer-countdown');
  const timerStatusTextEl = document.getElementById('timer-status-text');
  const timerPlayPauseBtn = document.getElementById('timer-play-pause');
  const timerIconContainer = document.getElementById('timer-icon-container');
  const timerPlayPauseText = document.getElementById('timer-btn-text');
  const timerResetBtn = document.getElementById('timer-reset');

  // Quotes
  const quoteTextEl = document.getElementById('quote-text');
  const quoteAuthorEl = document.getElementById('quote-author');
  const refreshQuoteBtn = document.getElementById('refresh-quote-btn');

  // Tasks
  const addTaskForm = document.getElementById('add-task-form');
  const taskInput = document.getElementById('task-input');
  const taskListEl = document.getElementById('task-list');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const tasksEmptyState = document.getElementById('tasks-empty-state');
  const addSampleTaskBtn = document.getElementById('add-sample-task-btn');

  // Goals
  const addGoalForm = document.getElementById('add-goal-form');
  const goalInput = document.getElementById('goal-input');
  const goalListEl = document.getElementById('goal-list');
  const goalsRatioEl = document.getElementById('goals-ratio');
  const goalsProgressText = document.getElementById('goals-progress-text');
  const goalsProgressBar = document.getElementById('goals-progress-bar');
  const goalsEmptyState = document.getElementById('goals-empty-state');
  const addSampleGoalBtn = document.getElementById('add-sample-goal-btn');

  // Analytics v2
  const statTotalTasks = document.getElementById('stat-total-tasks');
  const statCompletedTasks = document.getElementById('stat-completed-tasks');
  const statPendingTasks = document.getElementById('stat-pending-tasks');
  const statGoalsProgress = document.getElementById('stat-goals-progress');
  const statFocusSessions = document.getElementById('stat-focus-sessions');
  const statSuccessRate = document.getElementById('stat-success-rate');
  const statProductivityScore = document.getElementById('stat-productivity-score');
  const analyticsProgressBar = document.getElementById('analytics-progress-bar');
  const exportReportBtn = document.getElementById('export-report-btn');

  // Achievements
  const badgeFirstTask = document.getElementById('badge-first-task');
  const badgeStreak = document.getElementById('badge-streak');
  const badgeFocus = document.getElementById('badge-focus');
  const badgeMaster = document.getElementById('badge-master');

  // Calendar
  const calendarMonthYear = document.getElementById('calendar-month-year');
  const calendarDaysGrid = document.getElementById('calendar-days-grid');


  // ==========================================================================
  // 3. Safe Icons & Audio Utilities
  // ==========================================================================
  
  /**
   * Synthesizes a chime notification using Web Audio API when focus completes.
   */
  function playTimerCompletionSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime);
      gain1.gain.setValueAtTime(0, ctx.currentTime);
      gain1.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc1.start(ctx.currentTime);
      osc1.stop(ctx.currentTime + 0.8);

      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15);
      gain2.gain.setValueAtTime(0, ctx.currentTime + 0.15);
      gain2.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.2);
      gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.95);
      osc2.start(ctx.currentTime + 0.15);
      osc2.stop(ctx.currentTime + 0.95);
    } catch (e) {
      console.warn("AudioContext chime fail:", e);
    }
  }

  /**
   * Safely renders Lucide icons.
   */
  function safeCreateIcons() {
    if (typeof lucide !== 'undefined' && typeof lucide.createIcons === 'function') {
      lucide.createIcons();
    }
  }


  // ==========================================================================
  // 4. Live Date & Time Engine
  // ==========================================================================
  function updateDateTime() {
    const now = new Date();
    const optionsDate = { weekday: 'long', month: 'long', day: 'numeric' };
    if (liveDateEl) liveDateEl.textContent = now.toLocaleDateString('en-US', optionsDate);
    
    const optionsTime = { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true };
    if (liveTimeEl) liveTimeEl.textContent = now.toLocaleTimeString('en-US', optionsTime);
  }

  updateDateTime();
  setInterval(updateDateTime, 1000);


  // ==========================================================================
  // 5. Welcome Modal & Personalized Greetings
  // ==========================================================================
  function updateGreeting() {
    if (!state.username) {
      welcomeTitleEl.textContent = 'FocusPoint';
      welcomeSubtitleEl.textContent = 'Smart Productivity Dashboard';
      return;
    }

    const hour = new Date().getHours();
    let timeGreeting = 'Good Morning';
    if (hour >= 12 && hour < 17) {
      timeGreeting = 'Good Afternoon';
    } else if (hour >= 17 || hour < 4) {
      timeGreeting = 'Good Evening';
    }

    welcomeTitleEl.textContent = `${timeGreeting}, ${state.username} 👋`;
    welcomeSubtitleEl.textContent = 'Ready to achieve your goals today?';
  }

  function checkFirstVisit() {
    if (!state.username) {
      if (welcomeModal) welcomeModal.style.display = 'flex';
    } else {
      if (welcomeModal) welcomeModal.style.display = 'none';
      updateGreeting();
    }
  }

  if (welcomeForm) {
    welcomeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const enteredName = usernameInput.value.trim();
      if (enteredName) {
        state.username = enteredName;
        localStorage.setItem('focuspoint_username', enteredName);
        if (welcomeModal) welcomeModal.style.display = 'none';
        updateGreeting();
        initStreakCounter(); // initialize streak on name setup
        updateAnalytics();
      }
    });
  }


  // ==========================================================================
  // 6. Streak Tracker Logic
  // ==========================================================================
  function getTodayString() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function getYesterdayString() {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function initStreakCounter() {
    if (!state.username) return; // wait for name setup

    const today = getTodayString();
    const yesterday = getYesterdayString();
    let { current, best, lastActiveDate } = state.streak;

    if (!lastActiveDate) {
      // First active day ever
      current = 1;
      best = 1;
      lastActiveDate = today;
    } else if (lastActiveDate === yesterday) {
      // Consecutive active day
      current += 1;
      if (current > best) best = current;
      lastActiveDate = today;
    } else if (lastActiveDate !== today) {
      // Streak broken (more than 1 day difference)
      current = 1;
      lastActiveDate = today;
    }

    state.streak = { current, best, lastActiveDate };
    localStorage.setItem('focuspoint_streak', JSON.stringify(state.streak));
    
    // Render widget
    if (streakCountEl) {
      streakCountEl.textContent = `${current} ${current === 1 ? 'Day' : 'Days'}`;
    }
    
    checkAchievements();
  }


  // ==========================================================================
  // 7. Theme Toggle Logic
  // ==========================================================================
  function applyTheme(theme) {
    htmlElement.setAttribute('data-theme', theme);
    localStorage.setItem('focuspoint_theme', theme);
    state.theme = theme;
  }

  themeToggleBtn.addEventListener('click', () => {
    const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
  });

  applyTheme(state.theme);


  // ==========================================================================
  // 8. Focus Timer Engine & Session Analytics
  // ==========================================================================
  function updateTimerDisplay() {
    const minutes = Math.floor(state.timer.timeLeft / 60);
    const seconds = state.timer.timeLeft % 60;
    const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    
    if (timerCountdownEl) timerCountdownEl.textContent = formattedTime;
    
    const typeLabel = state.timer.type === 'pomodoro' ? 'Focus' : 'Break';
    document.title = `(${formattedTime}) ${typeLabel} | FocusPoint`;

    const radius = timerProgressCircle ? (parseFloat(timerProgressCircle.getAttribute('r')) || 105) : 105;
    const circumference = 2 * Math.PI * radius;
    
    if (timerProgressCircle) {
      timerProgressCircle.style.strokeDasharray = circumference;
      const fraction = state.timer.timeLeft / state.timer.duration;
      const offset = circumference * (1 - fraction);
      timerProgressCircle.style.strokeDashoffset = offset;
    }
  }

  function setTimerType(type) {
    if (state.timer.intervalId) {
      clearInterval(state.timer.intervalId);
      state.timer.intervalId = null;
    }
    
    state.timer.type = type;
    state.timer.isRunning = false;
    state.timer.duration = TIMER_PRESETS[type];
    state.timer.timeLeft = TIMER_PRESETS[type];

    timerTabs.forEach(tab => {
      if (tab.dataset.type === type) {
        tab.classList.add('active');
      } else {
        tab.classList.remove('active');
      }
    });

    switch (type) {
      case 'pomodoro':
        timerStatusTextEl.textContent = 'Time to focus!';
        timerPlayPauseBtn.className = 'btn btn-primary btn-icon';
        timerPlayPauseText.textContent = 'Start Focus';
        break;
      case 'shortBreak':
        timerStatusTextEl.textContent = 'Take a breather!';
        timerPlayPauseBtn.className = 'btn btn-success btn-icon';
        timerPlayPauseText.textContent = 'Start Break';
        break;
      case 'longBreak':
        timerStatusTextEl.textContent = 'Time for a long break!';
        timerPlayPauseBtn.className = 'btn btn-accent btn-icon';
        timerPlayPauseText.textContent = 'Start Break';
        break;
    }

    if (timerIconContainer) {
      timerIconContainer.innerHTML = '<i data-lucide="play" class="btn-icon-symbol"></i>';
    }
    
    updateTimerDisplay();
    safeCreateIcons();
  }

  function logFocusSession() {
    const today = getTodayString();
    let { countToday, timeToday, totalCount, lastSessionDate } = state.focusSessions;

    if (lastSessionDate !== today) {
      // Reset day stats on first session of a new day
      countToday = 0;
      timeToday = 0;
    }

    countToday += 1;
    timeToday += 25; // 25 min default
    totalCount += 1;
    lastSessionDate = today;

    state.focusSessions = { countToday, timeToday, totalCount, lastSessionDate };
    localStorage.setItem('focuspoint_focus_sessions', JSON.stringify(state.focusSessions));
    
    updateAnalytics();
    checkAchievements();
  }

  function startTimer() {
    if (state.timer.isRunning) return;
    
    state.timer.isRunning = true;
    if (timerIconContainer) {
      timerIconContainer.innerHTML = '<i data-lucide="pause" class="btn-icon-symbol"></i>';
    }
    timerPlayPauseText.textContent = 'Pause';
    
    state.timer.intervalId = setInterval(() => {
      if (state.timer.timeLeft > 0) {
        state.timer.timeLeft--;
        updateTimerDisplay();
      } else {
        // Timer completed!
        clearInterval(state.timer.intervalId);
        state.timer.intervalId = null;
        state.timer.isRunning = false;
        
        playTimerCompletionSound();
        
        if (state.timer.type === 'pomodoro') {
          logFocusSession();
          alert("Focus session complete! Take a well-deserved break.");
          setTimerType('shortBreak');
        } else {
          alert("Break finished! Let's get back to focus.");
          setTimerType('pomodoro');
        }
      }
    }, 1000);
    
    safeCreateIcons();
  }

  function pauseTimer() {
    if (!state.timer.isRunning) return;
    
    state.timer.isRunning = false;
    clearInterval(state.timer.intervalId);
    state.timer.intervalId = null;
    
    if (timerIconContainer) {
      timerIconContainer.innerHTML = '<i data-lucide="play" class="btn-icon-symbol"></i>';
    }
    timerPlayPauseText.textContent = state.timer.type === 'pomodoro' ? 'Resume Focus' : 'Resume Break';
    
    safeCreateIcons();
  }

  timerPlayPauseBtn.addEventListener('click', () => {
    if (state.timer.isRunning) {
      pauseTimer();
    } else {
      startTimer();
    }
  });

  timerResetBtn.addEventListener('click', () => setTimerType(state.timer.type));

  timerTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      setTimerType(tab.dataset.type);
    });
  });

  // ==========================================================================
  // 9. Weekly Chart Logger & Renderer
  // ==========================================================================
  function logCompletionToWeekly(change = 1) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const currentDayName = days[new Date().getDay()]; // e.g. "Mon"
    
    let dayCount = state.weeklyCompletions[currentDayName] || 0;
    dayCount = Math.max(0, dayCount + change);
    state.weeklyCompletions[currentDayName] = dayCount;
    
    localStorage.setItem('focuspoint_weekly_completions', JSON.stringify(state.weeklyCompletions));
    renderWeeklyChart();
  }

  function renderWeeklyChart() {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const values = days.map(d => state.weeklyCompletions[d] || 0);
    const maxVal = Math.max(1, ...values); // prevent divide-by-zero, minimum scaling height

    days.forEach(day => {
      const valEl = document.getElementById(`val-${day.toLowerCase()}`);
      const barEl = document.getElementById(`bar-${day.toLowerCase()}`);
      const count = state.weeklyCompletions[day] || 0;
      
      if (valEl) valEl.textContent = count;
      if (barEl) {
        const percent = Math.round((count / maxVal) * 100);
        barEl.style.height = `${percent}%`;
      }
    });
  }


  // ==========================================================================
  // 10. Performance Insights (Analytics Engine v2)
  // ==========================================================================
  function updateAnalytics() {
    const totalTasks = state.tasks.length;
    const completedTasks = state.tasks.filter(t => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;

    const totalGoals = state.goals.length;
    const completedGoals = state.goals.filter(g => g.completed).length;

    // Goals text ratio
    goalsRatioEl.textContent = `${completedGoals}/${totalGoals}`;
    const goalsRate = totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0;
    goalsProgressText.textContent = `${goalsRate}%`;
    goalsProgressBar.style.width = `${goalsRate}%`;

    // Success Rate (combined completion rate)
    const totalItems = totalTasks + totalGoals;
    const completedItems = completedTasks + completedGoals;
    const successRate = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    // Productivity Score: tasks (10pt), goals (20pt), focus time (15pt per session)
    const score = (completedTasks * 10) + (completedGoals * 20) + (state.focusSessions.totalCount * 15);

    // Update performance card text content
    if (statTotalTasks) statTotalTasks.textContent = totalTasks;
    if (statCompletedTasks) statCompletedTasks.textContent = completedTasks;
    if (statPendingTasks) statPendingTasks.textContent = pendingTasks;
    if (statGoalsProgress) statGoalsProgress.textContent = `${goalsRate}%`;
    if (statFocusSessions) statFocusSessions.textContent = state.focusSessions.totalCount;
    if (statSuccessRate) statSuccessRate.textContent = `${successRate}%`;
    if (statProductivityScore) statProductivityScore.textContent = score;

    // Update global performance bar
    if (analyticsProgressBar) analyticsProgressBar.style.width = `${successRate}%`;

    checkAchievements();
  }


  // ==========================================================================
  // 11. Achievements Badges System
  // ==========================================================================
  function checkAchievements() {
    const completedTasks = state.tasks.filter(t => t.completed).length;
    const totalTasks = state.tasks.length;
    const totalGoals = state.goals.length;
    const completedGoals = state.goals.filter(g => g.completed).length;
    
    const totalItems = totalTasks + totalGoals;
    const completedItems = completedTasks + completedGoals;
    const successRate = totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

    // Check conditions
    if (!state.achievements.firstTask && completedTasks >= 1) {
      state.achievements.firstTask = true;
      triggerUnlockNotification("🏆 First Task Completed!");
    }
    if (!state.achievements.streak3 && state.streak.best >= 3) {
      state.achievements.streak3 = true;
      triggerUnlockNotification("🔥 3-Day Daily Streak!");
    }
    if (!state.achievements.focus5 && state.focusSessions.totalCount >= 5) {
      state.achievements.focus5 = true;
      triggerUnlockNotification("⚡ Focus Champion (5 Sessions)!");
    }
    if (!state.achievements.master && successRate >= 90 && completedTasks >= 5) {
      state.achievements.master = true;
      triggerUnlockNotification("🚀 Productivity Master Unlocked!");
    }

    localStorage.setItem('focuspoint_achievements', JSON.stringify(state.achievements));
    renderAchievements();
  }

  function triggerUnlockNotification(title) {
    alert(`Achievement Unlocked: ${title}`);
  }

  function renderAchievements() {
    const renderBadge = (element, isUnlocked) => {
      if (!element) return;
      const statusEl = element.querySelector('.badge-status');
      if (isUnlocked) {
        element.classList.remove('locked');
        if (statusEl) statusEl.textContent = 'Unlocked';
      } else {
        element.classList.add('locked');
        if (statusEl) statusEl.textContent = 'Locked';
      }
    };

    renderBadge(badgeFirstTask, state.achievements.firstTask);
    renderBadge(badgeStreak, state.achievements.streak3);
    renderBadge(badgeFocus, state.achievements.focus5);
    renderBadge(badgeMaster, state.achievements.master);
  }


  // ==========================================================================
  // 12. Calendar Widget Engine
  // ==========================================================================
  function renderCalendar() {
    if (!calendarMonthYear || !calendarDaysGrid) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-indexed
    const today = now.getDate();

    // Months labels
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    calendarMonthYear.textContent = `${months[month]} ${year}`;

    // Get first weekday index of month (0 = Sunday)
    const firstDay = new Date(year, month, 1).getDay();
    // Get total days in month
    const totalDays = new Date(year, month + 1, 0).getDate();

    calendarDaysGrid.innerHTML = '';

    // Create empty cells for offsets
    for (let i = 0; i < firstDay; i++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day empty';
      calendarDaysGrid.appendChild(cell);
    }

    // Populate day values
    for (let d = 1; d <= totalDays; d++) {
      const cell = document.createElement('div');
      cell.className = 'calendar-day';
      cell.textContent = d;
      
      if (d === today) {
        cell.classList.add('today');
      }
      
      calendarDaysGrid.appendChild(cell);
    }
  }


  // ==========================================================================
  // 13. Export Report Logic
  // ==========================================================================
  if (exportReportBtn) {
    exportReportBtn.addEventListener('click', () => {
      const totalTasks = state.tasks.length;
      const completedTasks = state.tasks.filter(t => t.completed).length;
      const pendingTasks = totalTasks - completedTasks;
      const totalGoals = state.goals.length;
      const completedGoals = state.goals.filter(g => g.completed).length;
      const combinedItems = totalTasks + totalGoals;
      const combinedCompleted = completedTasks + completedGoals;
      const rate = combinedItems > 0 ? Math.round((combinedCompleted / combinedItems) * 100) : 0;
      const score = (completedTasks * 10) + (completedGoals * 20) + (state.focusSessions.totalCount * 15);

      const reportText = `==================================================
FOCUSPOINT PRODUCTIVITY REPORT
==================================================
Date Generated: ${new Date().toLocaleDateString('en-US')}
User Name: ${state.username || 'Productive User'}

--- Streaks ---
Current Streak: ${state.streak.current} Days
Best Streak: ${state.streak.best} Days

--- Tasks Summary ---
Total Tasks: ${totalTasks}
Completed Tasks: ${completedTasks}
Pending Tasks: ${pendingTasks}
Tasks Completion: ${totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0}%

--- Daily Goals ---
Total Set Goals: ${totalGoals}
Completed Goals: ${completedGoals}
Goals Completion: ${totalGoals > 0 ? Math.round((completedGoals / totalGoals) * 100) : 0}%

--- Focus Sessions ---
Focus Sessions Today: ${state.focusSessions.countToday}
Total Focus Time Today: ${state.focusSessions.timeToday} minutes
Total Focus Sessions Overall: ${state.focusSessions.totalCount}

--- Overall Efficiency ---
Combined Success Rate: ${rate}%
Productivity Score: ${score}

==================================================
Generated by FocusPoint Smart Productivity Dashboard.
==================================================`;

      // Create download anchor
      const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `FocusPoint_Productivity_Report_${getTodayString()}.txt`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }


  // ==========================================================================
  // 14. Quotes Engine
  // ==========================================================================
  function displayRandomQuote() {
    const randomIndex = Math.floor(Math.random() * QUOTES.length);
    const quote = QUOTES[randomIndex];
    
    quoteTextEl.style.opacity = 0;
    quoteAuthorEl.style.opacity = 0;
    
    setTimeout(() => {
      quoteTextEl.textContent = `"${quote.text}"`;
      quoteAuthorEl.textContent = `— ${quote.author}`;
      quoteTextEl.style.opacity = 1;
      quoteAuthorEl.style.opacity = 1;
    }, 200);
  }

  refreshQuoteBtn.addEventListener('click', () => {
    const sparklesIcon = refreshQuoteBtn.querySelector('i');
    if (sparklesIcon) {
      sparklesIcon.style.transform = 'rotate(180deg)';
      setTimeout(() => {
        sparklesIcon.style.transform = 'none';
      }, 300);
    }
    displayRandomQuote();
  });

  displayRandomQuote();


  // ==========================================================================
  // 15. Task Manager Logic
  // ==========================================================================
  function saveTasks() {
    localStorage.setItem('focuspoint_tasks', JSON.stringify(state.tasks));
  }

  function renderTasks() {
    taskListEl.innerHTML = '';
    
    const filteredTasks = state.tasks.filter(task => {
      if (state.filter === 'active') return !task.completed;
      if (state.filter === 'completed') return task.completed;
      return true; // 'all'
    });

    if (state.tasks.length === 0) {
      tasksEmptyState.style.display = 'flex';
      tasksEmptyState.querySelector('p').textContent = 'No tasks found. Add one above to get started!';
      if (addSampleTaskBtn) addSampleTaskBtn.style.display = 'inline-flex';
    } else if (filteredTasks.length === 0) {
      tasksEmptyState.style.display = 'flex';
      tasksEmptyState.querySelector('p').textContent = 'All caught up! No tasks in this filter.';
      if (addSampleTaskBtn) addSampleTaskBtn.style.display = 'none';
    } else {
      tasksEmptyState.style.display = 'none';
      
      filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.className = `list-item ${task.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', task.id);
        
        li.innerHTML = `
          <div class="list-item-left">
            <span class="checkbox-custom" aria-label="Toggle Complete">
              <i data-lucide="check"></i>
            </span>
            <span class="list-item-text">${escapeHTML(task.text)}</span>
          </div>
          <button class="delete-btn" aria-label="Delete Task">
            <i data-lucide="trash-2"></i>
          </button>
        `;

        li.querySelector('.list-item-left').addEventListener('click', () => {
          toggleTask(task.id);
        });

        li.querySelector('.delete-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          deleteTask(task.id);
        });

        taskListEl.appendChild(li);
      });
    }

    updateAnalytics();
    safeCreateIcons();
  }

  function addTask(text) {
    const newTask = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false
    };
    state.tasks.push(newTask);
    saveTasks();
    renderTasks();
  }

  function toggleTask(id) {
    state.tasks = state.tasks.map(task => {
      if (task.id === id) {
        const nextCompleted = !task.completed;
        // Log to weekly chart counts
        logCompletionToWeekly(nextCompleted ? 1 : -1);
        return { ...task, completed: nextCompleted };
      }
      return task;
    });
    saveTasks();
    renderTasks();
  }

  function deleteTask(id) {
    const taskToDelete = state.tasks.find(task => task.id === id);
    if (taskToDelete && taskToDelete.completed) {
      // Reduce weekly completion count on delete if completed
      logCompletionToWeekly(-1);
    }
    state.tasks = state.tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
  }

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.filter = btn.dataset.filter;
      renderTasks();
    });
  });

  addTaskForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const taskText = taskInput.value.trim();
    if (taskText) {
      addTask(taskText);
      taskInput.value = '';
    }
  });

  // Empty state sample action
  if (addSampleTaskBtn) {
    addSampleTaskBtn.addEventListener('click', () => {
      addTask("Plan weekly project goals 🎯");
    });
  }


  // ==========================================================================
  // 16. Daily Goals Logic
  // ==========================================================================
  function saveGoals() {
    localStorage.setItem('focuspoint_goals', JSON.stringify(state.goals));
  }

  function renderGoals() {
    goalListEl.innerHTML = '';
    const totalGoals = state.goals.length;

    if (totalGoals === 0) {
      goalsEmptyState.style.display = 'flex';
      if (addSampleGoalBtn) addSampleGoalBtn.style.display = 'inline-flex';
    } else {
      goalsEmptyState.style.display = 'none';

      state.goals.forEach(goal => {
        const li = document.createElement('li');
        li.className = `list-item ${goal.completed ? 'goal-completed' : ''}`;
        li.setAttribute('data-id', goal.id);

        li.innerHTML = `
          <div class="list-item-left">
            <span class="checkbox-custom" aria-label="Toggle Complete">
              <i data-lucide="check"></i>
            </span>
            <span class="list-item-text">${escapeHTML(goal.text)}</span>
          </div>
          <button class="delete-btn" aria-label="Delete Goal">
            <i data-lucide="trash-2"></i>
          </button>
        `;

        li.querySelector('.list-item-left').addEventListener('click', () => {
          toggleGoal(goal.id);
        });

        li.querySelector('.delete-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          deleteGoal(goal.id);
        });

        goalListEl.appendChild(li);
      });
    }

    updateAnalytics();
    safeCreateIcons();
  }

  function addGoal(text) {
    const newGoal = {
      id: Date.now().toString(),
      text: text.trim(),
      completed: false
    };
    state.goals.push(newGoal);
    saveGoals();
    renderGoals();
  }

  function toggleGoal(id) {
    state.goals = state.goals.map(goal => {
      if (goal.id === id) {
        const nextCompleted = !goal.completed;
        // Log to weekly chart counts
        logCompletionToWeekly(nextCompleted ? 1 : -1);
        return { ...goal, completed: nextCompleted };
      }
      return goal;
    });
    saveGoals();
    renderGoals();
  }

  function deleteGoal(id) {
    const goalToDelete = state.goals.find(g => g.id === id);
    if (goalToDelete && goalToDelete.completed) {
      logCompletionToWeekly(-1);
    }
    state.goals = state.goals.filter(g => g.id !== id);
    saveGoals();
    renderGoals();
  }

  addGoalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const goalText = goalInput.value.trim();
    if (goalText) {
      addGoal(goalText);
      goalInput.value = '';
    }
  });

  // Empty state sample action
  if (addSampleGoalBtn) {
    addSampleGoalBtn.addEventListener('click', () => {
      addGoal("Complete at least 2 Focus blocks today ⏰");
    });
  }


  // ==========================================================================
  // 17. Helper / Security Functions
  // ==========================================================================
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        "'": '&#39;',
        '"': '&quot;'
      }[tag] || tag)
    );
  }


  // ==========================================================================
  // 18. App Bootstrapping
  // ==========================================================================
  checkFirstVisit();
  initStreakCounter();
  renderTasks();
  renderGoals();
  renderWeeklyChart();
  renderAchievements();
  renderCalendar();
  updateTimerDisplay();
  
  window.addEventListener('resize', () => {
    updateTimerDisplay();
  });
});
