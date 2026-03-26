/**
 * pages/student.js — Student Dashboard Pages
 */

const STUDENT_NAV = [
  { id:'dashboard', icon:'ph-squares-four', label:'Dashboard' },
  { id:'courses',   icon:'ph-books',         label:'My Courses' },
  { id:'results',   icon:'ph-exam',           label:'Results' },
  { id:'timetable', icon:'ph-calendar',       label:'Timetable' },
  { id:'hostel',    icon:'ph-house',          label:'Hostel Info' },
];

async function renderStudentPage(page) {
  switch(page) {
    case 'dashboard': return await renderStudentDashboard();
    case 'courses':   return await renderStudentCourses();
    case 'results':   return await renderStudentResults();
    case 'timetable': return await renderStudentTimetable();
    case 'hostel':    return await renderStudentHostel();
    default:          return await renderStudentDashboard();
  }
}

/* ── Dashboard ── */
async function renderStudentDashboard() {
  const data = await api.getData();
  const me = data.users.students[0];
  const grades = data.grades || {};

  const overallPct = me.attendance;
  const totalClasses = data.courses.length;

  return `
  <div class="page-enter">
    <div class="page-header">
      <div>
        <h1>Student Dashboard</h1>
        <p>Welcome back, ${me.name} · ${me.rollNo}</p>
      </div>
      <div style="display:flex;gap:0.75rem;align-items:center">
        ${Badge(me.status)}
        <span class="badge badge-neutral">${me.course}</span>
      </div>
    </div>

    <div class="stats-grid">
      ${StatCard({icon:'ph-calendar-check', label:'Overall Attendance', value:overallPct+'%', sub: overallPct>=75?'Eligible for exams':'Below minimum', subUp: overallPct>=75, colorClass:'bg-primary-light'})}
      ${StatCard({icon:'ph-graduation-cap', label:'Current CGPA', value:me.gpa, sub:'Top 10% of class', subUp:true, colorClass:'bg-success-light'})}
      ${StatCard({icon:'ph-books', label:'Active Courses', value:totalClasses, colorClass:'bg-warning-light'})}
      ${StatCard({icon:'ph-house', label:'Room No', value:me.room||'N/A', sub:'Hostel Block A', colorClass:'bg-info-light'})}
    </div>

    <div class="grid-2-1">
      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <div class="section-header"><h3>Attendance per Subject</h3></div>
          ${data.courses.map(c => {
            const att = (data.attendance||{})[c.code];
            const pct = att ? Math.round(att.present/att.total*100) : 88;
            return `<div class="attendance-row">
              <span class="subj-name" title="${c.name}">${c.name}</span>
              ${ProgressBar(pct)}
              <span class="pct ${pct<75?'':''}' style="${pct<75?'color:var(--danger)':''}">${pct}%</span>
            </div>`;
          }).join('')}
        </div>

        <div class="card">
          <div class="section-header"><h3>Performance Overview</h3></div>
          <div class="chart-wrap"><canvas id="performance-chart"></canvas></div>
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <h3 style="margin-bottom:1rem">Fee Summary</h3>
          <div class="finance-breakdown">
            ${[['Semester Fee','₹45,000',me.feeStatus||'Paid'],['Hostel Fee','₹18,000','Paid'],['Exam Fee','₹2,500','Paid'],['Lab Fee','₹3,000','Pending']].map(([label, amt, status])=>`
              <div class="finance-item">
                <span class="finance-item-label">${label}</span>
                <div style="display:flex;align-items:center;gap:0.75rem">
                  <span class="finance-item-amount">${amt}</span>
                  ${Badge(status)}
                </div>
              </div>
            `).join('')}
          </div>
          <button class="btn btn-primary" style="width:100%;margin-top:1.25rem" onclick="studentActions.makePayment()">
            <i class="ph ph-currency-inr"></i> Pay Dues
          </button>
        </div>

        <div class="card">
          <h3 style="margin-bottom:1rem">Upcoming</h3>
          ${(data.activities||[]).slice(0,3).map(a => `
            <div style="display:flex;gap:0.75rem;padding:0.625rem 0;border-bottom:1px solid var(--border-subtle)">
              <div style="width:8px;height:8px;border-radius:50%;background:var(--primary);margin-top:6px;flex-shrink:0"></div>
              <div>
                <div style="font-size:0.875rem;font-weight:600">${a.title}</div>
                <div style="font-size:0.75rem;color:var(--text-muted)">${a.date}</div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  </div>
  <script>
    (function(){
      const ctx = document.getElementById('performance-chart');
      if(!ctx || ctx._chart) return;
      const isDark = document.body.classList.contains('dark');
      const textColor = isDark ? '#94A3B8' : '#64748B';
      ctx._chart = new Chart(ctx, {
        type: 'radar',
        data: {
          labels: ['CS101','CS202','PHY101','MATH101','CS303'],
          datasets: [{
            label: 'Score %',
            data: [89,83,90,86,78],
            backgroundColor: 'rgba(99,102,241,0.15)',
            borderColor: 'rgba(99,102,241,0.8)',
            borderWidth: 2,
            pointBackgroundColor: '#6366F1',
          }]
        },
        options: {
          plugins: { legend: { display: false } },
          scales: {
            r: {
              beginAtZero: true, max: 100,
              ticks: { display: false },
              pointLabels: { color: textColor, font: { size: 11 } },
              grid: { color: isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)' }
            }
          }
        }
      });
    })();
  </script>`;
}

/* ── My Courses ── */
async function renderStudentCourses() {
  const data = await api.getData();
  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>My Courses</h1><p>${data.courses.length} enrolled this semester</p></div></div>
    <div class="grid-2">
      ${data.courses.map(c => {
        const att = (data.attendance||{})[c.code];
        const pct = att ? Math.round(att.present/att.total*100) : 88;
        const grades = (data.grades||{})[c.code] || {};
        const avg = grades.ia1 ? Math.round((grades.ia1 + grades.ia2 + (grades.assignment*5) + grades.midterm) / 4) : '—';
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;margin-bottom:0.75rem">
            <span class="badge badge-purple" style="font-family:'DM Mono',monospace">${c.code}</span>
            <span class="badge badge-neutral">${c.credits} Credits</span>
          </div>
          <h3 style="font-size:1rem;margin-bottom:0.25rem">${c.name}</h3>
          <p style="font-size:0.8rem;margin-bottom:1rem">${c.faculty}</p>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.5rem;margin-bottom:1rem">
            <div style="background:var(--bg-main);padding:0.625rem;border-radius:var(--radius-md);text-align:center">
              <div style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase">Attendance</div>
              <div style="font-weight:700;font-size:1.125rem;font-family:'DM Mono',monospace;color:${pct<75?'var(--danger)':'var(--success)'}">${pct}%</div>
            </div>
            <div style="background:var(--bg-main);padding:0.625rem;border-radius:var(--radius-md);text-align:center">
              <div style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase">Avg Score</div>
              <div style="font-weight:700;font-size:1.125rem;font-family:'DM Mono',monospace">${avg}${avg!=='—'?'%':''}</div>
            </div>
          </div>
          <button class="btn btn-outline btn-sm" style="width:100%" onclick="studentActions.viewResult('${c.code}','${c.name}')">
            View Details
          </button>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

/* ── Results ── */
async function renderStudentResults() {
  const data = await api.getData();
  const grades = data.grades || {};

  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Results</h1><p>Mid-semester performance</p></div></div>
    <div style="display:flex;flex-direction:column;gap:1.25rem">
      ${data.courses.map(c => {
        const g = grades[c.code] || {};
        const total = (g.ia1||0)*0.15 + (g.ia2||0)*0.15 + (g.assignment||0)*5 + (g.midterm||0)*0.5;
        const grade = total >= 90 ? 'O' : total >= 80 ? 'A+' : total >= 70 ? 'A' : total >= 60 ? 'B+' : total >= 50 ? 'B' : 'F';
        const gradeColor = total >= 80 ? 'var(--success)' : total >= 60 ? 'var(--warning)' : 'var(--danger)';
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem">
            <div>
              <span class="badge badge-purple" style="font-family:'DM Mono',monospace;margin-right:0.5rem">${c.code}</span>
              <span style="font-weight:700">${c.name}</span>
            </div>
            <div style="text-align:center;background:var(--bg-main);padding:0.5rem 1rem;border-radius:var(--radius-md)">
              <div style="font-size:0.65rem;color:var(--text-muted);text-transform:uppercase">Grade</div>
              <div style="font-size:1.5rem;font-weight:900;color:${gradeColor};font-family:'DM Mono',monospace">${grade}</div>
            </div>
          </div>
          <div class="grid-3" style="gap:1rem">
            ${[['Internal 1',g.ia1||0,100],['Internal 2',g.ia2||0,100],['Assignment',g.assignment||0,20],['Midterm',g.midterm||0,100]].map(([label, score, max]) => {
              const pct = Math.round(score/max*100);
              return `<div style="background:var(--bg-main);padding:0.875rem;border-radius:var(--radius-md)">
                <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.5rem">${label}</div>
                <div style="font-size:1.375rem;font-weight:800;font-family:'DM Mono',monospace">${score}<span style="font-size:0.8rem;color:var(--text-muted);font-weight:400">/${max}</span></div>
                ${ProgressBar(pct)}
              </div>`;
            }).join('')}
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

/* ── Timetable ── */
async function renderStudentTimetable() {
  const days = ['MON','TUE','WED','THU','FRI'];
  const slots = [
    { time:'9:00', classes:['CS101','CS202',null,'MATH101',null] },
    { time:'10:00', classes:[null,'PHY101','CS101',null,'CS202'] },
    { time:'11:00', classes:['MATH101',null,null,'CS303','PHY101'] },
    { time:'12:00', classes:['BREAK','BREAK','BREAK','BREAK','BREAK'] },
    { time:'2:00', classes:['CS303',null,'MATH101','PHY101',null] },
    { time:'3:00', classes:[null,'CS303',null,null,'CS101'] },
  ];
  const info = { CS101:['Intro to Prog.','Dr. Turing','LH-1'], CS202:['Data Structures','Dr. Turing','LH-2'], PHY101:['Eng. Physics','Dr. Curie','Lab-3'], MATH101:['Calculus','Prof. Lovelace','LH-5'], CS303:['OS','Dr. Turing','LH-3'] };

  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Timetable</h1><p>Semester schedule — Odd Semester 2024</p></div></div>
    <div class="card" style="overflow-x:auto">
      <div class="timetable-grid" style="min-width:600px">
        <div class="tt-header"></div>
        ${days.map(d=>`<div class="tt-header">${d}</div>`).join('')}
        ${slots.map(slot => `
          <div class="tt-time">${slot.time}</div>
          ${slot.classes.map(code => {
            if (!code) return `<div class="tt-cell empty"></div>`;
            if (code === 'BREAK') return `<div class="tt-cell break">LUNCH</div>`;
            const [name, faculty, room] = info[code] || [code,'',''];
            return `<div class="tt-cell occupied">
              <div class="tt-subject">${name}</div>
              <div class="tt-faculty">${faculty}</div>
              <div class="tt-room">${room}</div>
            </div>`;
          }).join('')}
        `).join('')}
      </div>
    </div>
  </div>`;
}

/* ── Hostel Info ── */
async function renderStudentHostel() {
  const data = await api.getData();
  const me = data.users.students[0];
  const hostelStudent = data.hostel.students.find(s => s.name === me.name) || data.hostel.students[0];
  const room = data.hostel.rooms.find(r => r.roomNo === hostelStudent?.roomNo);

  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Hostel Info</h1><p>Room & fee details</p></div></div>
    <div class="grid-2">
      <div class="card">
        <h3 style="margin-bottom:1.25rem">Room Details</h3>
        ${[['Room Number', hostelStudent?.roomNo || me.room || 'A-101'],['Block', room?.block || 'A'],['Type', room?.type || '2-Seater'],['Floor', 'Floor '+(room?.floor||1)],['Check-in', hostelStudent?.checkIn||'2024-07-15']].map(([k,v])=>`
          <div style="display:flex;justify-content:space-between;padding:0.75rem 0;border-bottom:1px solid var(--border-subtle)">
            <span style="color:var(--text-muted);font-size:0.875rem">${k}</span>
            <span style="font-weight:600;font-size:0.875rem">${v}</span>
          </div>
        `).join('')}
      </div>

      <div class="card">
        <h3 style="margin-bottom:1.25rem">Fee Status</h3>
        <div class="finance-breakdown">
          ${[['Hostel Fee (Sem 1)','₹18,000','Paid'],['Hostel Fee (Sem 2)','₹18,000','Pending'],['Maintenance','₹1,200','Paid'],['Mess Deposit','₹5,000','Paid']].map(([label, amt, status])=>`
            <div class="finance-item">
              <span class="finance-item-label">${label}</span>
              <div style="display:flex;align-items:center;gap:0.625rem">
                <span class="finance-item-amount">${amt}</span>
                ${Badge(status)}
              </div>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-primary" style="width:100%;margin-top:1.25rem" onclick="studentActions.makePayment()">
          <i class="ph ph-currency-inr"></i> Pay Hostel Fee
        </button>
      </div>
    </div>
  </div>`;
}

/* ── Student Actions ── */
window.studentActions = {
  viewResult: (code, name) => {
    const grades = api.getSeedData().grades[code] || {};
    Modal.open({
      title: `${name} — ${code}`,
      content: `
        <div class="grid-2" style="gap:0.875rem;margin-bottom:1rem">
          ${[['IA-1', grades.ia1||0, 100],['IA-2', grades.ia2||0, 100],['Assignment', grades.assignment||0, 20],['Midterm', grades.midterm||0, 100]].map(([l,s,m])=>`
            <div style="background:var(--bg-main);padding:1rem;border-radius:var(--radius-md);text-align:center">
              <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.5rem">${l}</div>
              <div style="font-size:1.75rem;font-weight:900;font-family:'DM Mono',monospace">${s}<span style="font-size:0.875rem;color:var(--text-muted);font-weight:400">/${m}</span></div>
              ${ProgressBar(Math.round(s/m*100))}
            </div>
          `).join('')}
        </div>
        <div style="padding:0.875rem;border:1px dashed var(--success);color:var(--success);border-radius:var(--radius-md);text-align:center;font-weight:600;font-size:0.875rem">
          <i class="ph ph-check-circle"></i> Attendance Status: Satisfactory
        </div>
      `,
      footer: `<button class="btn btn-outline" onclick="Modal.close()">Close</button>`
    });
  },
  makePayment: () => {
    Modal.open({
      title: 'Payment Portal',
      content: `
        <div style="text-align:center;padding:1.5rem 0">
          <div style="width:64px;height:64px;background:#D1FAE5;border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 1rem;font-size:2rem;color:var(--success)">
            <i class="ph ph-check-circle"></i>
          </div>
          <h3 style="margin-bottom:0.5rem">All dues cleared!</h3>
          <p style="font-size:0.875rem">You have no pending payments at this time.</p>
        </div>
      `,
      footer: `<button class="btn btn-primary" onclick="Modal.close()">Done</button>`
    });
  }
};
