/**
 * pages/faculty.js — Faculty Dashboard Pages
 */

const FACULTY_NAV = [
  { id:'dashboard',  icon:'ph-squares-four',      label:'Dashboard' },
  { id:'classes',    icon:'ph-chalkboard',          label:'My Classes' },
  { id:'attendance', icon:'ph-calendar-check',      label:'Attendance' },
  { id:'grades',     icon:'ph-exam',                label:'Grades' },
];

async function renderFacultyPage(page) {
  switch(page) {
    case 'dashboard':  return await renderFacultyDashboard();
    case 'classes':    return await renderFacultyClasses();
    case 'attendance': return await renderFacultyAttendance();
    case 'grades':     return await renderFacultyGrades();
    default:           return await renderFacultyDashboard();
  }
}

/* ── Dashboard ── */
async function renderFacultyDashboard() {
  const data = await api.getData();
  const me = data.users.faculty[0];
  const myCourses = data.courses.filter(c => me.subjects.includes(c.code));
  const totalStudents = myCourses.reduce((a,c) => a + c.enrolled, 0);

  const attendanceData = data.attendance || {};
  const avgAttendance = me.subjects.map(s => {
    const a = attendanceData[s];
    return a ? Math.round(a.present / a.total * 100) : 0;
  }).reduce((a,b,_,arr) => a + b/arr.length, 0).toFixed(0);

  return `
  <div class="page-enter">
    <div class="page-header">
      <div>
        <h1>Faculty Dashboard</h1>
        <p>Welcome back, ${me.name} — ${me.dept}</p>
      </div>
      <button class="btn btn-primary" onclick="facultyActions.markAttendance()">
        <i class="ph ph-calendar-check"></i> Mark Attendance
      </button>
    </div>

    <div class="stats-grid">
      ${StatCard({icon:'ph-books', label:'Active Classes', value:myCourses.length, colorClass:'bg-primary-light'})}
      ${StatCard({icon:'ph-users', label:'Total Students', value:totalStudents, colorClass:'bg-success-light'})}
      ${StatCard({icon:'ph-chart-bar', label:'Avg Attendance', value:avgAttendance+'%', colorClass:'bg-warning-light', sub: avgAttendance >= 75 ? 'On track':'Below target', subUp: avgAttendance >= 75})}
    </div>

    <div class="grid-2-1">
      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <div class="section-header"><h3>My Classes</h3><button class="btn btn-outline btn-sm" onclick="navigate('classes')">View All</button></div>
          ${Table({
            headers:['Code','Course','Students','Attendance','Actions'],
            rows: myCourses.map(c => {
              const att = attendanceData[c.code];
              const pct = att ? Math.round(att.present/att.total*100) : 0;
              return `<tr>
                <td><span class="badge badge-purple" style="font-family:'DM Mono',monospace">${c.code}</span></td>
                <td style="font-weight:600">${c.name}</td>
                <td style="font-family:'DM Mono',monospace">${c.enrolled}</td>
                <td>
                  <div style="display:flex;align-items:center;gap:0.5rem">
                    <div style="width:80px">${ProgressBar(pct)}</div>
                    <span style="font-size:0.8rem;font-family:'DM Mono',monospace">${pct}%</span>
                  </div>
                </td>
                <td>
                  <button class="btn btn-outline btn-sm" onclick="facultyActions.uploadGrades('${c.code}','${c.name}')">Upload Grades</button>
                </td>
              </tr>`;
            })
          })}
        </div>

        <div class="card">
          <div class="section-header"><h3>Attendance by Subject</h3></div>
          ${me.subjects.map(s => {
            const att = attendanceData[s];
            const course = data.courses.find(c => c.code === s);
            const pct = att ? Math.round(att.present/att.total*100) : 0;
            return `<div class="attendance-row">
              <span class="subj-name">${course?.name || s}</span>
              ${ProgressBar(pct)}
              <span class="pct">${pct}%</span>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <div class="section-header"><h3>Announcements</h3></div>
          ${data.activities.map(a => `
            <div style="padding:0.75rem;background:var(--bg-main);border-radius:var(--radius-md);margin-bottom:0.75rem">
              <div style="font-size:0.875rem;font-weight:600;margin-bottom:0.25rem">${a.title}</div>
              <div style="font-size:0.75rem;color:var(--text-muted)">${a.date} · ${a.desc}</div>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="section-header"><h3>Quick Actions</h3></div>
          <div style="display:flex;flex-direction:column;gap:0.75rem">
            <button class="btn btn-outline" style="justify-content:flex-start" onclick="facultyActions.markAttendance()"><i class="ph ph-calendar-check"></i> Mark Today's Attendance</button>
            <button class="btn btn-outline" style="justify-content:flex-start" onclick="facultyActions.uploadGrades('${me.subjects[0]}','')"><i class="ph ph-upload-simple"></i> Upload Grade Sheet</button>
            <button class="btn btn-outline" style="justify-content:flex-start" onclick="navigate('grades')"><i class="ph ph-chart-bar"></i> View Grade Analytics</button>
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── Classes ── */
async function renderFacultyClasses() {
  const data = await api.getData();
  const me = data.users.faculty[0];
  const myCourses = data.courses.filter(c => me.subjects.includes(c.code));

  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>My Classes</h1><p>${myCourses.length} assigned courses</p></div></div>
    <div class="grid-2">
      ${myCourses.map(c => {
        const att = (data.attendance||{})[c.code];
        const pct = att ? Math.round(att.present/att.total*100) : 0;
        return `<div class="card">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:1rem">
            <div>
              <span class="badge badge-purple" style="font-family:'DM Mono',monospace;margin-bottom:0.5rem">${c.code}</span>
              <h3 style="font-size:1rem;margin-top:0.25rem">${c.name}</h3>
            </div>
            <span class="badge badge-neutral">${c.dept}</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:0.75rem;margin-bottom:1rem">
            ${[['Students',c.enrolled],['Credits',c.credits],['Classes Held',att?.total||0],['Avg Attendance',pct+'%']].map(([k,v])=>`
              <div style="background:var(--bg-main);padding:0.75rem;border-radius:var(--radius-md)">
                <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em">${k}</div>
                <div style="font-weight:700;font-size:1rem;margin-top:0.125rem">${v}</div>
              </div>
            `).join('')}
          </div>
          ${ProgressBar(pct)}
          <div style="display:flex;gap:0.5rem;margin-top:1rem">
            <button class="btn btn-outline btn-sm" onclick="facultyActions.markAttendance('${c.code}')"><i class="ph ph-calendar-check"></i> Attendance</button>
            <button class="btn btn-primary btn-sm" onclick="facultyActions.uploadGrades('${c.code}','${c.name}')"><i class="ph ph-upload-simple"></i> Grades</button>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

/* ── Attendance History ── */
async function renderFacultyAttendance() {
  const data = await api.getData();
  const me = data.users.faculty[0];

  // Generate mock attendance history
  const history = [];
  const today = new Date();
  for(let i = 0; i < 10; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i * 2);
    history.push({
      date: d.toISOString().split('T')[0],
      subject: me.subjects[i % me.subjects.length],
      present: 38 + Math.floor(Math.random()*8),
      total: 45
    });
  }

  return `
  <div class="page-enter">
    <div class="page-header">
      <div><h1>Attendance</h1><p>History & management</p></div>
      <button class="btn btn-primary" onclick="facultyActions.markAttendance()"><i class="ph ph-plus"></i> Mark Attendance</button>
    </div>

    <div class="card">
      <div class="section-header"><h3>Recent Attendance Records</h3></div>
      ${Table({
        headers:['Date','Subject','Present','Absent','Percentage'],
        rows: history.map(h => {
          const absent = h.total - h.present;
          const pct = Math.round(h.present/h.total*100);
          const course = data.courses.find(c => c.code === h.subject);
          return `<tr>
            <td style="font-family:'DM Mono',monospace;font-size:0.8rem">${h.date}</td>
            <td><span class="badge badge-info">${h.subject}</span> <span style="font-size:0.8rem;color:var(--text-muted)">${course?.name||''}</span></td>
            <td style="color:var(--success);font-weight:600">${h.present}</td>
            <td style="color:var(--danger);font-weight:600">${absent}</td>
            <td>
              <div style="display:flex;align-items:center;gap:0.5rem">
                <div style="width:60px">${ProgressBar(pct)}</div>
                <span style="font-size:0.8rem;font-family:'DM Mono',monospace">${pct}%</span>
              </div>
            </td>
          </tr>`;
        })
      })}
    </div>
  </div>`;
}

/* ── Grades ── */
async function renderFacultyGrades() {
  const data = await api.getData();
  const me = data.users.faculty[0];
  const gradesData = data.grades || {};

  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Grades</h1><p>Academic performance overview</p></div></div>
    <div style="display:flex;flex-direction:column;gap:1.25rem">
      ${me.subjects.map(code => {
        const g = gradesData[code] || {};
        const course = data.courses.find(c => c.code === code);
        return `<div class="card">
          <div class="section-header">
            <h3>${course?.name || code} <span class="badge badge-purple" style="margin-left:0.5rem">${code}</span></h3>
            <button class="btn btn-outline btn-sm" onclick="facultyActions.uploadGrades('${code}','${course?.name||code}')"><i class="ph ph-upload-simple"></i> Update</button>
          </div>
          <div class="grid-3" style="gap:1rem">
            ${[['IA-1', g.ia1||0, 100],['IA-2', g.ia2||0, 100],['Assignment', g.assignment||0, 20],['Midterm', g.midterm||0, 100]].map(([label, score, max]) => `
              <div style="background:var(--bg-main);padding:0.875rem;border-radius:var(--radius-md);text-align:center">
                <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.375rem">${label}</div>
                <div style="font-size:1.5rem;font-weight:800;font-family:'DM Mono',monospace;color:${score/max>=0.75?'var(--success)':score/max>=0.5?'var(--warning)':'var(--danger)'}">${score}</div>
                <div style="font-size:0.7rem;color:var(--text-muted)">out of ${max}</div>
              </div>
            `).join('')}
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

/* ── Faculty Actions ── */
window.facultyActions = {
  markAttendance: (preselect = '') => {
    api.getData().then(data => {
      const me = data.users.faculty[0];
      Modal.open({
        title: 'Mark Attendance',
        content: `<form onsubmit="handleFormSubmit(event, async(d)=>{Toast.success('Attendance for '+d.subject+' marked successfully!')})">
          ${FormField({label:'Subject', name:'subject', type:'select', value:preselect, options:me.subjects.map(s => { const c=data.courses.find(x=>x.code===s); return {value:s,label:s+(c?' — '+c.name:'')}; })})}
          ${FormField({label:'Date', name:'date', type:'date', value:new Date().toISOString().split('T')[0]})}
          <div class="form-row">
            ${FormField({label:'Students Present', name:'present', type:'number', placeholder:'0'})}
            ${FormField({label:'Total Students', name:'total', type:'number', placeholder:'45'})}
          </div>
          <div class="modal-footer" style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">
            <button type="button" class="btn btn-outline" onclick="Modal.close()">Cancel</button>
            <button type="submit" class="btn btn-primary">Submit</button>
          </div>
        </form>`
      });
    });
  },

  uploadGrades: (code, name) => {
    Modal.open({
      title: `Upload Grades — ${code}`,
      content: `<form onsubmit="handleFormSubmit(event, async(d)=>{Toast.success('Grade sheet for '+d.subject+' uploaded!')})">
        <input type="hidden" name="subject" value="${code}" />
        <div class="form-group">
          <label class="form-label">Course</label>
          <input class="form-input" type="text" value="${name || code}" disabled />
        </div>
        ${FormField({label:'Assessment Name', name:'assessment', placeholder:'Midterm 1 / Assignment 2...'})}
        <div class="form-group">
          <label class="form-label">Upload Grade File</label>
          <input class="form-input" type="file" accept=".csv,.xlsx" />
          <div class="form-hint">Accepts .csv or .xlsx format. Max 5MB.</div>
        </div>
        <div class="modal-footer" style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">
          <button type="button" class="btn btn-outline" onclick="Modal.close()">Cancel</button>
          <button type="submit" class="btn btn-primary"><i class="ph ph-upload-simple"></i> Upload</button>
        </div>
      </form>`
    });
  }
};
