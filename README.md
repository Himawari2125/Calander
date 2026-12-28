# CALANDER — Personal Productivity & Planning App

CALANDER is a personal productivity and planning web application designed to help users organize their daily activities, manage tasks, track academic progress, plan projects, and monitor personal goals from one place.

The application provides a centralized dashboard with calendar integration, productivity tracking, and data backup features.

## ✨ Features

### 📊 Dashboard
- Overview of tasks, events, and goals.
- Today's task summary.
- Upcoming events.
- Mini calendar with task and event indicators.
- Quick navigation to application modules.

### ✅ Task Management
- Create, edit, and delete tasks.
- Set task priorities and deadlines.
- Organize tasks by category.
- Mark tasks as completed.
- Search and filter tasks.

### 📅 Calendar
- Monthly calendar view.
- Personal event management.
- Combined Punjab and Himachal Pradesh holiday calendar for 2027.
- Holiday categories and restricted holiday visibility.
- Event creation and deletion.

### 🎯 Goals Management
- Create and manage personal goals.
- Set target dates.
- Track progress.
- Monitor completed and active goals.

### 📁 Project Management
- Create and organize projects.
- Set project priorities and deadlines.
- Track project progress.
- Manage project status.

### 📝 Notes
- Create, edit, and delete notes.
- Pin important notes.
- Search and organize notes.

### 🎓 Academic Management
- Manage academic subjects.
- Record assessments and marks.
- Track academic performance.
- Monitor upcoming assessments.

### 📈 Analytics
- Productivity statistics.
- Task completion tracking.
- Goal and project progress.
- Academic performance overview.

### ⚙️ Settings
- Light and dark themes.
- Application preferences.
- Notification preferences.
- Profile settings.

### 💾 Data Backup & Restore
- Export application data as JSON.
- Import previously exported data.
- Create a safety backup before restoring.
- Store application data locally in the browser.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React 19 | Frontend UI |
| JavaScript | Application logic |
| Vite 6 | Development and build tool |
| CSS3 | Styling and responsive layouts |
| Lucide React | Icons |
| Browser LocalStorage | Local data persistence |
| Git & GitHub | Version control |

## 📂 Project Structure

```text
calander/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Calendar.jsx
│   │   ├── MiniCalendar.jsx
│   │   ├── DataBackup.jsx
│   │   └── ...
│   │
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Tasks.jsx
│   │   ├── Calendar.jsx
│   │   ├── Goals.jsx
│   │   ├── Projects.jsx
│   │   ├── Notes.jsx
│   │   ├── Academic.jsx
│   │   ├── Analytics.jsx
│   │   └── Settings.jsx
│   │
│   ├── styles/
│   │   └── Season.css
│   │
│   ├── utils/
│   │   └── itemColors.js
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

*The structure above highlights the main application files; additional files may exist.*

## 🚀 Getting Started

### Prerequisites

Install the following:

- [Node.js](https://nodejs.org/)
- npm
- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)

### 1. Clone the repository

```bash
git clone https://github.com/Himawari2125/Calander.git
```

### 2. Open the project folder

```bash
cd Calander
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## 🧪 Build and Quality Checks

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## 💽 Data Storage

CALANDER currently uses browser LocalStorage for application data.

- Data is stored locally in the browser.
- Clearing browser storage can remove application data.
- Export regular JSON backups to protect your information.
- Imported backups can restore previously exported data.

**Note:** The current application does not use cloud synchronization or a centralized database. Data is browser-specific.

## 🔐 Authentication

The current version is designed as a local, single-user productivity application. Login and registration functionality are not included.

## 🗺️ Development Roadmap

- [x] Core application structure
- [x] Dashboard
- [x] Task management
- [x] Calendar and holiday integration
- [x] Goal management
- [x] Project management
- [x] Notes management
- [x] Academic management
- [x] Analytics dashboard
- [x] Settings
- [x] Data backup and restore
- [x] Light and dark themes
- [ ] Complete UI consistency review
- [ ] Full functional testing
- [ ] Responsive design verification
- [ ] Final production deployment

## 🤝 Contributing

This project is currently under active development.

Suggestions, bug reports, and improvements are welcome.

## 📄 License

No open-source license has been specified yet.

---

**CALANDER — Plan Better. Stay Organized. Achieve More.**
