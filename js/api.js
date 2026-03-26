/**
 * api.js — Service Layer
 * Handles all backend API calls with fallback to localStorage
 * when the server is not available (pure frontend mode).
 */

const API_BASE = '';  // Same origin — adjust if server is on different port
const LS_KEY   = 'ems_data_v2';

/* ─── Seeded Data ─── */
const SEED_DATA = {
  users: {
    faculty: [
      { id: 'f1', name: 'Dr. Alan Turing',   dept: 'Computer Science', email: 'turing@ems.edu',   subjects: ['CS101','CS202'], joinYear: 2015, classes: 2, enrolled: 45 },
      { id: 'f2', name: 'Dr. Marie Curie',   dept: 'Physics',          email: 'curie@ems.edu',    subjects: ['PHY101'],        joinYear: 2018, classes: 1, enrolled: 30 },
      { id: 'f3', name: 'Prof. Ada Lovelace',dept: 'Mathematics',      email: 'lovelace@ems.edu', subjects: ['MATH101'],       joinYear: 2019, classes: 1, enrolled: 38 },
    ],
    students: [
      { id:'s1', name:'Alice Johnson',   rollNo:'CS2024001', course:'B.Tech CS', year:2, status:'Active',   attendance:92, gpa:3.9, email:'alice@ems.edu',   phone:'+91-98000-00001', room:'A-101', feeStatus:'Paid' },
      { id:'s2', name:'Bob Williams',    rollNo:'CS2024002', course:'B.Tech CS', year:2, status:'Active',   attendance:88, gpa:3.5, email:'bob@ems.edu',     phone:'+91-98000-00002', room:'A-102', feeStatus:'Paid' },
      { id:'s3', name:'Carol Davis',     rollNo:'ME2024001', course:'B.Tech ME', year:1, status:'Active',   attendance:95, gpa:4.0, email:'carol@ems.edu',   phone:'+91-98000-00003', room:'B-201', feeStatus:'Paid' },
      { id:'s4', name:'David Brown',     rollNo:'CS2024003', course:'B.Tech CS', year:3, status:'Active',   attendance:78, gpa:3.2, email:'david@ems.edu',   phone:'+91-98000-00004', room:'A-102', feeStatus:'Pending' },
      { id:'s5', name:'Eva Martinez',    rollNo:'BBA2024001',course:'BBA',       year:1, status:'Active',   attendance:85, gpa:3.7, email:'eva@ems.edu',     phone:'+91-98000-00005', room:'B-201', feeStatus:'Paid' },
      { id:'s6', name:'Frank Wilson',    rollNo:'ME2024002', course:'B.Tech ME', year:2, status:'Inactive', attendance:60, gpa:2.4, email:'frank@ems.edu',   phone:'+91-98000-00006', room:'',      feeStatus:'Overdue' },
      { id:'s7', name:'Grace Lee',       rollNo:'CS2024004', course:'B.Tech CS', year:1, status:'Active',   attendance:97, gpa:4.0, email:'grace@ems.edu',   phone:'+91-98000-00007', room:'B-202', feeStatus:'Paid' },
      { id:'s8', name:'Henry Clark',     rollNo:'MTECH2024001',course:'M.Tech',  year:1, status:'Active',   attendance:90, gpa:3.8, email:'henry@ems.edu',   phone:'+91-98000-00008', room:'C-101', feeStatus:'Paid' },
    ]
  },
  courses: [
    { id:'c1', code:'CS101',  name:'Intro to Programming',      faculty:'Dr. Alan Turing',   credits:4, enrolled:45, dept:'CS' },
    { id:'c2', code:'CS202',  name:'Data Structures & Algo',    faculty:'Dr. Alan Turing',   credits:4, enrolled:40, dept:'CS' },
    { id:'c3', code:'PHY101', name:'Engineering Physics',       faculty:'Dr. Marie Curie',   credits:3, enrolled:30, dept:'Physics' },
    { id:'c4', code:'MATH101',name:'Advanced Calculus',         faculty:'Prof. Ada Lovelace',credits:3, enrolled:38, dept:'Math' },
    { id:'c5', code:'CS303',  name:'Operating Systems',         faculty:'Dr. Alan Turing',   credits:4, enrolled:32, dept:'CS' },
  ],
  attendance: {
    CS101:  { total:24, present:22 },
    CS202:  { total:20, present:18 },
    PHY101: { total:22, present:19 },
    MATH101:{ total:18, present:17 },
    CS303:  { total:20, present:16 },
  },
  grades: {
    CS101:   { ia1: 87, ia2: 92, assignment: 19, midterm: 76 },
    CS202:   { ia1: 78, ia2: 84, assignment: 17, midterm: 70 },
    PHY101:  { ia1: 91, ia2: 88, assignment: 18, midterm: 82 },
    MATH101: { ia1: 83, ia2: 79, assignment: 16, midterm: 74 },
    CS303:   { ia1: 75, ia2: 82, assignment: 18, midterm: 68 },
  },
  hostel: {
    rooms: [
      { id:'r1', roomNo:'A-101', block:'A', type:'2-Seater', capacity:2, occupied:2, status:'Full',      floor:1 },
      { id:'r2', roomNo:'A-102', block:'A', type:'2-Seater', capacity:2, occupied:1, status:'Available', floor:1 },
      { id:'r3', roomNo:'A-103', block:'A', type:'2-Seater', capacity:2, occupied:0, status:'Available', floor:1 },
      { id:'r4', roomNo:'B-201', block:'B', type:'4-Seater', capacity:4, occupied:2, status:'Available', floor:2 },
      { id:'r5', roomNo:'B-202', block:'B', type:'4-Seater', capacity:4, occupied:1, status:'Available', floor:2 },
      { id:'r6', roomNo:'B-203', block:'B', type:'4-Seater', capacity:4, occupied:0, status:'Available', floor:2 },
      { id:'r7', roomNo:'C-101', block:'C', type:'Single',   capacity:1, occupied:1, status:'Full',      floor:1 },
      { id:'r8', roomNo:'C-102', block:'C', type:'Single',   capacity:1, occupied:0, status:'Available', floor:1 },
    ],
    students: [
      { id:'hs1', name:'Alice Johnson', rollNo:'CS2024001', roomNo:'A-101', feeStatus:'Paid',    checkIn:'2024-07-15' },
      { id:'hs2', name:'Bob Williams',  rollNo:'CS2024002', roomNo:'A-102', feeStatus:'Paid',    checkIn:'2024-07-16' },
      { id:'hs3', name:'Carol Davis',   rollNo:'ME2024001', roomNo:'B-201', feeStatus:'Paid',    checkIn:'2024-07-14' },
      { id:'hs4', name:'David Brown',   rollNo:'CS2024003', roomNo:'A-102', feeStatus:'Pending', checkIn:'2024-07-18' },
      { id:'hs5', name:'Eva Martinez',  rollNo:'BBA2024001',roomNo:'B-201', feeStatus:'Paid',    checkIn:'2024-07-20' },
      { id:'hs6', name:'Grace Lee',     rollNo:'CS2024004', roomNo:'B-202', feeStatus:'Paid',    checkIn:'2024-07-15' },
      { id:'hs7', name:'Henry Clark',   rollNo:'MTECH2024001',roomNo:'C-101',feeStatus:'Paid',   checkIn:'2024-07-17' },
    ],
    complaints: [
      { id:'cmp1', studentName:'Bob Williams',   roomNo:'A-102', issue:'Water leakage in bathroom',         status:'Open',     date:'2024-10-01', priority:'High' },
      { id:'cmp2', studentName:'Carol Davis',    roomNo:'B-201', issue:'Fan not working properly',           status:'Resolved', date:'2024-09-28', priority:'Medium' },
      { id:'cmp3', studentName:'David Brown',    roomNo:'A-102', issue:'WiFi connectivity issues',           status:'In Progress', date:'2024-10-03', priority:'Low' },
      { id:'cmp4', studentName:'Eva Martinez',   roomNo:'B-201', issue:'Door lock is broken',               status:'Open',     date:'2024-10-05', priority:'High' },
      { id:'cmp5', studentName:'Grace Lee',      roomNo:'B-202', issue:'Requesting room change to A block',  status:'Open',     date:'2024-10-06', priority:'Low' },
    ]
  },
  finance: {
    revenue: { tuitionFees: 4200000, hostelFees: 840000, examFees: 180000, miscFees: 90000 },
    expenses: { salaries: 2100000, infrastructure: 650000, utilities: 280000, library: 120000, sports: 95000 },
    monthly: [
      { month:'Apr', collected:380000 }, { month:'May', collected:295000 },
      { month:'Jun', collected:410000 }, { month:'Jul', collected:520000 },
      { month:'Aug', collected:490000 }, { month:'Sep', collected:440000 },
      { month:'Oct', collected:310000 }, { month:'Nov', collected:360000 },
    ]
  },
  activities: [
    { id:'a1', title:'Mid-term Examinations',        date:'2024-10-15', type:'Exam',    desc:'All streams' },
    { id:'a2', title:'Tech Symposium 2024',          date:'2024-11-20', type:'Event',   desc:'Annual tech fest' },
    { id:'a3', title:'Sports Day',                   date:'2024-12-05', type:'Sports',  desc:'Inter-dept tournament' },
    { id:'a4', title:'Project Submission Deadline',  date:'2024-10-31', type:'Academic',desc:'All final year projects' },
    { id:'a5', title:'Fee Payment Last Date',        date:'2024-10-20', type:'Finance', desc:'Semester fee payment' },
  ]
};

/* ─── Local-storage fallback DB ─── */
const localDB = {
  get() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  },
  set(data) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(data)); } catch {}
  },
  seed() {
    const existing = this.get();
    if (!existing) { this.set(SEED_DATA); }
    return this.get() || SEED_DATA;
  }
};

/* ─── API Client ─── */
const api = (() => {
  let _useServer = false;  // flip to true if server responds
  let _data = null;

  async function _tryServer(path, opts = {}) {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        headers: { 'Content-Type': 'application/json' },
        ...opts
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch {
      return null;
    }
  }

  function _getData() {
    if (!_data) _data = localDB.seed();
    return _data;
  }

  function _saveData(d) {
    _data = d;
    localDB.set(d);
  }

  return {
    /* ── Init ── */
    async init() {
      const serverData = await _tryServer('/api/data');
      if (serverData) { _useServer = true; _data = serverData; }
      else { _data = localDB.seed(); }
      return _data;
    },

    /* ── Read ── */
    async getData() {
      if (_useServer) {
        const d = await _tryServer('/api/data');
        if (d) { _data = d; return d; }
      }
      return _getData();
    },

    /* ── Students ── */
    async getStudents() { return (await this.getData()).users.students; },
    async addStudent(student) {
      const data = _getData();
      const newStudent = { id:'s'+Date.now(), status:'Active', attendance:0, gpa:0, feeStatus:'Pending', ...student };
      data.users.students.unshift(newStudent);
      _saveData(data);
      if (_useServer) await _tryServer('/api/students', { method:'POST', body: JSON.stringify(student) });
      return newStudent;
    },
    async updateStudent(id, updates) {
      const data = _getData();
      const idx = data.users.students.findIndex(s => s.id === id);
      if (idx !== -1) { data.users.students[idx] = { ...data.users.students[idx], ...updates }; _saveData(data); }
    },
    async deleteStudent(id) {
      const data = _getData();
      data.users.students = data.users.students.filter(s => s.id !== id);
      _saveData(data);
    },

    /* ── Faculty ── */
    async getFaculty() { return (await this.getData()).users.faculty; },

    /* ── Courses ── */
    async getCourses() { return (await this.getData()).courses; },

    /* ── Hostel ── */
    async getHostel() { return (await this.getData()).hostel; },
    async allocateRoom(allocation) {
      const data = _getData();
      const room = data.hostel.rooms.find(r => r.roomNo === allocation.roomNo);
      if (room) {
        room.occupied++;
        if (room.occupied >= room.capacity) room.status = 'Full';
        data.hostel.students.push({ id:'hs'+Date.now(), ...allocation, feeStatus:'Pending', checkIn: new Date().toISOString().split('T')[0] });
        _saveData(data);
      }
    },
    async resolveComplaint(id) {
      const data = _getData();
      const c = data.hostel.complaints.find(c => c.id === id);
      if (c) { c.status = 'Resolved'; _saveData(data); }
    },

    /* ── Finance ── */
    async getFinance() { return (await this.getData()).finance; },

    /* ── Activities ── */
    async getActivities() { return (await this.getData()).activities; },

    /* ── Misc ── */
    getSeedData() { return SEED_DATA; },
    isUsingServer() { return _useServer; },
  };
})();
