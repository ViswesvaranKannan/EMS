# EMS Portal v2.0 — Upgrade Documentation

## What Changed

### 1. Architecture (Modular)
```
ems/
├── index.html              # Entry point
├── server.js               # Express backend (REST API)
├── package.json
├── css/
│   └── styles.css          # Upgraded UI tokens + full theme system
└── js/
    ├── api.js              # ★ NEW: Service layer (fetch + localStorage fallback)
    ├── state.js            # ★ NEW: Global state management
    ├── components.js       # ★ NEW: Reusable Toast, Modal, Table, FormField
    ├── app.js              # ★ REWRITTEN: Router + layout renderer
    └── pages/
        ├── admin.js        # ★ REWRITTEN: 5 pages with full data
        ├── faculty.js      # ★ REWRITTEN: 4 pages
        ├── student.js      # ★ REWRITTEN: 5 pages
        └── warden.js       # ★ REWRITTEN: 5 pages
```

### 2. Backend Integration (api.js)
- All data flows through `api.*` methods (no direct localStorage reads)
- Tries server first (`GET /api/data`), falls back to localStorage automatically
- CRUD: `api.addStudent()`, `api.updateStudent()`, `api.deleteStudent()`
- Server endpoints: `GET/POST/PUT/DELETE /api/students`, `GET /api/hostel`, etc.

### 3. Working Sidebar Navigation
- Every sidebar button calls `navigate(pageId)`
- `navigate()` updates `AppState.currentPage` + re-renders page content
- Active tab highlighted with left border indicator
- No full page reload — only `#page-content` div is swapped

### 4. Realistic Sample Data
Each dashboard has rich mock data:
- **Admin**: 8 students, 3 faculty, 5 courses, finance breakdown, fee status
- **Faculty**: Attendance history (10 records), per-subject grade analytics, radar chart
- **Student**: Timetable (5-day grid), per-subject grades, attendance bars, fee breakdown
- **Warden**: Room occupancy visual (bed-level), 5 complaints with priorities, fee tracking

### 5. Premium UI Features
- **Dark mode** toggle (persisted in localStorage)
- **Toast notifications** (replaces all `alert()` calls)
- **Confirm modals** (replaces `confirm()` for deletes)
- **Chart.js** charts: doughnut, bar, radar
- **Skeleton loaders** (available via `skeletonTable()`, `skeletonCards()`)
- **Page transitions** (`page-enter` animation on every navigation)
- **Glassmorphism login** with mesh gradient background
- **Dark sidebar** with glowing active indicator

### 6. Component API
```js
// Toast
Toast.success('Student added!')
Toast.error('Something went wrong')
Toast.info('Searching...')
Toast.warning('Below attendance threshold')

// Modal
Modal.open({ title, content, size:'sm|md|lg', footer })
Modal.close()
Modal.confirm({ title, message, danger:true, onConfirm: () => {} })

// Helpers
Badge('Active')          // → <span class="badge badge-success">Active</span>
ProgressBar(85)          // → progress bar HTML
StatCard({ icon, label, value, sub, colorClass })
Table({ headers, rows, emptyMessage })
FormField({ label, name, type, value, options })
```

## Running the Project

### Option A — Static (No Node.js)
Just open `index.html` in a browser. Uses localStorage automatically.

### Option B — With Express Server
```bash
cd ems
npm install
npm start
# → http://localhost:3000
```

## Login Roles (Demo)
| Role | Name | Features |
|------|------|----------|
| Admin | System Admin | Students CRUD, Faculty, Courses, Finance charts |
| Faculty | Dr. Alan Turing | Classes, Attendance, Grades |
| Student | Alice Johnson | Courses, Results, Timetable, Hostel |
| Warden | Warden Office | Rooms, Residents, Complaints, Fees |
