const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// ── Helpers ──
function readData() {
  if (!fs.existsSync(DATA_FILE)) {
    return getInitialData();
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
}

function writeData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function getInitialData() {
  return {
    users: {
      faculty: [
        { id:'f1', name:'Dr. Alan Turing',    dept:'Computer Science', email:'turing@ems.edu',   subjects:['CS101','CS202'], joinYear:2015, enrolled:45 },
        { id:'f2', name:'Dr. Marie Curie',    dept:'Physics',          email:'curie@ems.edu',    subjects:['PHY101'],        joinYear:2018, enrolled:30 },
        { id:'f3', name:'Prof. Ada Lovelace', dept:'Mathematics',      email:'lovelace@ems.edu', subjects:['MATH101'],       joinYear:2019, enrolled:38 },
      ],
      students: [
        { id:'s1', name:'Alice Johnson', rollNo:'CS2024001', course:'B.Tech CS', year:2, status:'Active',   attendance:92, gpa:3.9, email:'alice@ems.edu', feeStatus:'Paid',    room:'A-101' },
        { id:'s2', name:'Bob Williams',  rollNo:'CS2024002', course:'B.Tech CS', year:2, status:'Active',   attendance:88, gpa:3.5, email:'bob@ems.edu',   feeStatus:'Paid',    room:'A-102' },
        { id:'s3', name:'Carol Davis',   rollNo:'ME2024001', course:'B.Tech ME', year:1, status:'Active',   attendance:95, gpa:4.0, email:'carol@ems.edu', feeStatus:'Paid',    room:'B-201' },
        { id:'s4', name:'David Brown',   rollNo:'CS2024003', course:'B.Tech CS', year:3, status:'Active',   attendance:78, gpa:3.2, email:'david@ems.edu', feeStatus:'Pending', room:'A-102' },
        { id:'s5', name:'Eva Martinez',  rollNo:'BBA2024001',course:'BBA',       year:1, status:'Active',   attendance:85, gpa:3.7, email:'eva@ems.edu',   feeStatus:'Paid',    room:'B-201' },
        { id:'s6', name:'Frank Wilson',  rollNo:'ME2024002', course:'B.Tech ME', year:2, status:'Inactive', attendance:60, gpa:2.4, email:'frank@ems.edu', feeStatus:'Overdue', room:'' },
        { id:'s7', name:'Grace Lee',     rollNo:'CS2024004', course:'B.Tech CS', year:1, status:'Active',   attendance:97, gpa:4.0, email:'grace@ems.edu', feeStatus:'Paid',    room:'B-202' },
        { id:'s8', name:'Henry Clark',   rollNo:'MTECH2024001',course:'M.Tech',  year:1, status:'Active',   attendance:90, gpa:3.8, email:'henry@ems.edu', feeStatus:'Paid',    room:'C-101' },
      ]
    },
    courses: [
      { id:'c1', code:'CS101',  name:'Intro to Programming',   faculty:'Dr. Alan Turing',    credits:4, enrolled:45, dept:'CS' },
      { id:'c2', code:'CS202',  name:'Data Structures & Algo', faculty:'Dr. Alan Turing',    credits:4, enrolled:40, dept:'CS' },
      { id:'c3', code:'PHY101', name:'Engineering Physics',    faculty:'Dr. Marie Curie',    credits:3, enrolled:30, dept:'Physics' },
      { id:'c4', code:'MATH101',name:'Advanced Calculus',      faculty:'Prof. Ada Lovelace', credits:3, enrolled:38, dept:'Math' },
      { id:'c5', code:'CS303',  name:'Operating Systems',      faculty:'Dr. Alan Turing',    credits:4, enrolled:32, dept:'CS' },
    ],
    hostel: {
      rooms: [
        { id:'r1', roomNo:'A-101', block:'A', type:'2-Seater', capacity:2, occupied:2, status:'Full',      floor:1 },
        { id:'r2', roomNo:'A-102', block:'A', type:'2-Seater', capacity:2, occupied:1, status:'Available', floor:1 },
        { id:'r3', roomNo:'B-201', block:'B', type:'4-Seater', capacity:4, occupied:2, status:'Available', floor:2 },
        { id:'r4', roomNo:'B-202', block:'B', type:'4-Seater', capacity:4, occupied:1, status:'Available', floor:2 },
        { id:'r5', roomNo:'C-101', block:'C', type:'Single',   capacity:1, occupied:1, status:'Full',      floor:1 },
      ],
      students: [
        { id:'hs1', name:'Alice Johnson', rollNo:'CS2024001', roomNo:'A-101', feeStatus:'Paid',    checkIn:'2024-07-15' },
        { id:'hs2', name:'Bob Williams',  rollNo:'CS2024002', roomNo:'A-102', feeStatus:'Paid',    checkIn:'2024-07-16' },
        { id:'hs3', name:'David Brown',   rollNo:'CS2024003', roomNo:'A-102', feeStatus:'Pending', checkIn:'2024-07-18' },
        { id:'hs4', name:'Henry Clark',   rollNo:'MTECH2024001',roomNo:'C-101',feeStatus:'Paid',   checkIn:'2024-07-17' },
      ],
      complaints: [
        { id:'cmp1', studentName:'Bob Williams', roomNo:'A-102', issue:'Water leakage in bathroom', status:'Open', date:'2024-10-01', priority:'High' },
        { id:'cmp2', studentName:'David Brown',  roomNo:'A-102', issue:'WiFi connectivity issues',  status:'In Progress', date:'2024-10-03', priority:'Low' },
      ]
    },
    attendance: {
      CS101:  { total:24, present:22 },
      CS202:  { total:20, present:18 },
      PHY101: { total:22, present:19 },
      MATH101:{ total:18, present:17 },
      CS303:  { total:20, present:16 },
    },
    grades: {
      CS101:   { ia1:87, ia2:92, assignment:19, midterm:76 },
      CS202:   { ia1:78, ia2:84, assignment:17, midterm:70 },
      PHY101:  { ia1:91, ia2:88, assignment:18, midterm:82 },
      MATH101: { ia1:83, ia2:79, assignment:16, midterm:74 },
      CS303:   { ia1:75, ia2:82, assignment:18, midterm:68 },
    },
    finance: {
      revenue:  { tuitionFees:4200000, hostelFees:840000, examFees:180000, miscFees:90000 },
      expenses: { salaries:2100000, infrastructure:650000, utilities:280000, library:120000, sports:95000 },
      monthly:  [
        {month:'Apr',collected:380000},{month:'May',collected:295000},
        {month:'Jun',collected:410000},{month:'Jul',collected:520000},
        {month:'Aug',collected:490000},{month:'Sep',collected:440000},
        {month:'Oct',collected:310000},{month:'Nov',collected:360000},
      ]
    },
    activities: [
      { id:'a1', title:'Mid-term Examinations',       date:'2024-10-15', type:'Exam',     desc:'All streams' },
      { id:'a2', title:'Tech Symposium 2024',         date:'2024-11-20', type:'Event',    desc:'Annual tech fest' },
      { id:'a3', title:'Project Submission Deadline', date:'2024-10-31', type:'Academic', desc:'Final year projects' },
      { id:'a4', title:'Fee Payment Last Date',       date:'2024-10-20', type:'Finance',  desc:'Semester fee payment' },
    ]
  };
}

// ── Routes ──
app.get('/api/data', (req, res) => {
  try { res.json(readData()); }
  catch { res.json(getInitialData()); }
});

app.post('/api/students', (req, res) => {
  const data = readData();
  const newStudent = { id:'s'+Date.now(), status:'Active', attendance:0, gpa:0.0, feeStatus:'Pending', ...req.body };
  data.users.students.unshift(newStudent);
  writeData(data);
  res.status(201).json(newStudent);
});

app.put('/api/students/:id', (req, res) => {
  const data = readData();
  const idx = data.users.students.findIndex(s => s.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error:'Student not found' });
  data.users.students[idx] = { ...data.users.students[idx], ...req.body };
  writeData(data);
  res.json(data.users.students[idx]);
});

app.delete('/api/students/:id', (req, res) => {
  const data = readData();
  data.users.students = data.users.students.filter(s => s.id !== req.params.id);
  writeData(data);
  res.json({ success: true });
});

app.get('/api/hostel', (req, res) => res.json(readData().hostel));
app.get('/api/finance', (req, res) => res.json(readData().finance));
app.get('/api/activities', (req, res) => res.json(readData().activities));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ EMS Server running at http://localhost:${PORT}`);
  console.log(`   Open your browser and navigate to http://localhost:${PORT}`);
});
