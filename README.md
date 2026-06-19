# FocusPoint v2.0 – Smart Productivity Dashboard

FocusPoint is a premium, single-page, highly responsive productivity center built strictly using semantic HTML5, modern CSS3 (with CSS variables and custom scrollbars), and vanilla JavaScript. Version 2.0 transforms this application from a student project into an internship-ready, feature-rich productivity workspace while completely preserving the original dark glassmorphism theme.

---

## 🚀 Live Demo & Visuals

- **Aesthetics**: Glassmorphism cards with multi-layered real-time CSS backdrops, smooth scale transforms, custom checkboxes, and responsive multi-column layouts.
- **Theme Engines**: Implements a dark mode by default, switchable to light mode via a micro-animated top-right button, persisted dynamically via `localStorage`.

---

## 🛠️ Upgraded Features (v2.0)

1. **Personalized Welcome Section**
   - Welcomes users with an interactive setup modal on their first visit.
   - Saves name in local storage and greets them dynamically: `Good [Morning/Afternoon/Evening], [Name] 👋`.

2. **Daily Streak Counter**
   - Logs consecutive days of dashboard usage.
   - Shows active daily streak counts with a glowing flame indicator in the header.

3. **Performance Insights (7-Metric Grid)**
   - Replaces basic statistics with an exhaustive real-time tracker:
     - **Total Tasks**: Overall logged tasks.
     - **Completed Tasks**: Overall checked tasks.
     - **Pending Tasks**: Remaining tasks to perform.
     - **Goals Progress**: Daily targets progress percentage.
     - **Focus Sessions**: Count of completed focus cycles.
     - **Success Rate**: Combined percentage of tasks and daily goals completed.
     - **Productivity Score**: Compounding score rewarding task completion (+10), goals completion (+20), and focus cycles (+15).

4. **Weekly Productivity Chart**
   - Fully custom-designed chart displaying Monday-Sunday productivity tracking.
   - Written using pure HTML/CSS flex elements (no external chart libraries).
   - Animates bar heights dynamically and reveals tooltips on hover.

5. **Achievement Badges System**
   - Automatically unlocks glowing reward badges as conditions are met:
     - 🏆 **First Task Completed** (1+ tasks completed)
     - 🔥 **3-Day Streak** (3+ days usage streak)
     - ⚡ **Focus Champion** (5+ Pomodoro sessions completed)
     - 🚀 **Productivity Master** (90%+ success rate and 5+ tasks completed)

6. **Interactive Calendar Card**
   - Displays a compact mini-monthly calendar showing the current month and year.
   - Highlights today's date automatically matching the active dashboard theme.

7. **Export Productivity Report**
   - A button that generates a beautifully formatted report file (`FocusPoint_Productivity_Report_[Date].txt`) with all summary metrics, stats, and download triggers.

8. **Task & Daily Goals Manager**
   - Add, edit, check, or delete tasks/goals with instant localStorage saving.
   - Upgraded empty states displaying friendly Lucide icons, motivational prompts, and quick action buttons (e.g. "Add Sample Task") to start quickly.

9. **Focus Timer (Pomodoro)**
   - 25-minute Pomodoro, 5-minute Short Break, and 15-minute Long Break intervals.
   - Smooth circular SVG progress ring.
   - Web Audio API synthesized chimes on completion (no external `.mp3` dependencies).

---

## 📁 Project Structure

```text
focuspoint/
├── index.html   # Main semantic page layout, SVG components, and CDN script loaders
├── style.css    # Responsive grid styles, typography presets, glass effects, animations
├── script.js     # State management, local storage, timer handlers, Web Audio synth, and DOM updates
└── README.md    # Project overview, features, and setup documentation