/**
 * pages/admin.js — Admin Dashboard Pages
 */

const ADMIN_NAV = [
  { id:'dashboard', icon:'ph-squares-four',         label:'Dashboard' },
  { id:'students',  icon:'ph-users',                 label:'Students' },
  { id:'faculty',   icon:'ph-chalkboard-teacher',    label:'Faculty' },
  { id:'courses',   icon:'ph-books',                 label:'Courses' },
  { id:'finance',   icon:'ph-currency-inr',          label:'Finance' },
  { id:'settings',  icon:'ph-gear',                  label:'Settings' },
];

async function renderAdminPage(page) {
  switch(page) {
    case 'dashboard': return await renderAdminDashboard();
    case 'students':  return await renderAdminStudents();
    case 'faculty':   return await renderAdminFaculty();
    case 'courses':   return await renderAdminCourses();
    case 'finance':   return await renderAdminFinance();
    case 'settings':  return renderAdminSettings();
    default:          return await renderAdminDashboard();
  }
}

/* ── Dashboard Overview ── */
async function renderAdminDashboard() {
  const data = await api.getData();
  const students = data.users.students;
  const active = students.filter(s => s.status === 'Active').length;
  const avgGpa  = (students.reduce((a,s) => a + (s.gpa||0), 0) / students.length).toFixed(2);
  const feesPending = students.filter(s => s.feeStatus !== 'Paid').length;

  return `
  <div class="page-enter">
    <div class="page-header">
      <div><h1>Admin Dashboard</h1><p>Educational Management System overview</p></div>
      <div class="page-header-actions">
        <button class="btn btn-outline btn-sm" onclick="adminActions.exportStudents()"><i class="ph ph-download-simple"></i> Export</button>
        <button class="btn btn-primary" onclick="adminActions.addStudent()"><i class="ph ph-plus"></i> Add Student</button>
      </div>
    </div>

    <div class="stats-grid">
      ${StatCard({icon:'ph-users', label:'Total Students', value:students.length, sub:active+' active', subUp:true, colorClass:'bg-primary-light'})}
      ${StatCard({icon:'ph-chalkboard-teacher', label:'Faculty Members', value:data.users.faculty.length, sub:'3 departments', subUp:true, colorClass:'bg-success-light'})}
      ${StatCard({icon:'ph-books', label:'Active Courses', value:data.courses.length, sub:'4 departments', subUp:true, colorClass:'bg-warning-light'})}
      ${StatCard({icon:'ph-chart-line-up', label:'Average GPA', value:avgGpa, sub:feesPending+' fee pending', subUp:false, colorClass:'bg-info-light'})}
    </div>

    <div class="grid-2-1">
      <div class="card">
        <div class="section-header">
          <h3>Recent Students</h3>
          <button class="btn btn-outline btn-sm" onclick="navigate('students')">View All</button>
        </div>
        ${Table({
          headers: ['Roll No','Name','Course','GPA','Status','Actions'],
          rows: students.slice(0,5).map(s => `
            <tr>
              <td><span style="font-family:'DM Mono',monospace;font-size:0.8rem">${s.rollNo}</span></td>
              <td><div style="font-weight:600;font-size:0.875rem">${s.name}</div><div style="font-size:0.75rem;color:var(--text-muted)">${s.email||''}</div></td>
              <td><span class="badge badge-neutral">${s.course}</span></td>
              <td><span style="font-family:'DM Mono',monospace;font-weight:600">${s.gpa}</span></td>
              <td>${Badge(s.status)}</td>
              <td>
                <div style="display:flex;gap:4px">
                  <button class="btn-icon" title="Edit" onclick="adminActions.editStudent('${s.id}')"><i class="ph ph-pencil"></i></button>
                  <button class="btn-icon danger" title="Delete" onclick="adminActions.deleteStudent('${s.id}','${s.name}')"><i class="ph ph-trash"></i></button>
                </div>
              </td>
            </tr>
          `)
        })}
      </div>

      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <div class="section-header"><h3>Upcoming Events</h3></div>
          ${data.activities.map(a => `
            <div style="display:flex;align-items:flex-start;gap:0.75rem;padding:0.75rem 0;border-bottom:1px solid var(--border-subtle)">
              <div style="width:36px;height:36px;border-radius:var(--radius-md);display:flex;align-items:center;justify-content:center;font-size:1rem;flex-shrink:0;${
                a.type==='Exam'?'background:#FEE2E2;color:var(--danger)':
                a.type==='Event'?'background:#EEF2FF;color:var(--primary)':
                a.type==='Finance'?'background:#D1FAE5;color:var(--success)':'background:#FEF3C7;color:var(--warning)'
              }"><i class="ph ${a.type==='Exam'?'ph-exam':a.type==='Finance'?'ph-currency-inr':'ph-calendar-blank'}"></i></div>
              <div>
                <div style="font-size:0.875rem;font-weight:600">${a.title}</div>
                <div style="font-size:0.75rem;color:var(--text-muted)">${a.date} · ${a.desc}</div>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="section-header"><h3>Fee Status</h3></div>
          <div style="margin-top:0.5rem">
            ${['Paid','Pending','Overdue'].map(status => {
              const count = students.filter(s => s.feeStatus === status).length;
              const pct = Math.round(count/students.length*100);
              return `<div style="margin-bottom:1rem">
                <div style="display:flex;justify-content:space-between;font-size:0.8125rem;margin-bottom:0.375rem">
                  <span>${Badge(status)} <span style="margin-left:0.5rem">${count} students</span></span>
                  <span style="font-weight:700;font-family:'DM Mono',monospace">${pct}%</span>
                </div>
                ${ProgressBar(pct)}
              </div>`;
            }).join('')}
          </div>
        </div>
      </div>
    </div>
  </div>`;
}

/* ── Students Management ── */
async function renderAdminStudents() {
  const data = await api.getData();
  const students = data.users.students;
  return `
  <div class="page-enter">
    <div class="page-header">
      <div><h1>Students</h1><p>${students.length} students enrolled</p></div>
      <div class="page-header-actions">
        <input class="form-input" id="student-search" style="width:220px" type="text" placeholder="Search by name..." oninput="filterStudentsTable(this.value)" />
        <button class="btn btn-primary" onclick="adminActions.addStudent()"><i class="ph ph-plus"></i> Add Student</button>
      </div>
    </div>
    <div class="card">
      ${Table({
        id:'students-table',
        headers:['Roll No','Name','Course','Year','GPA','Attendance','Fee','Status','Actions'],
        rows: students.map(s => `
          <tr>
            <td><span style="font-family:'DM Mono',monospace;font-size:0.8rem;color:var(--text-muted)">${s.rollNo}</span></td>
            <td>
              <div style="display:flex;align-items:center;gap:0.625rem">
                <div class="avatar" style="width:30px;height:30px;font-size:0.75rem">${s.name.charAt(0)}</div>
                <div><div style="font-weight:600;font-size:0.875rem">${s.name}</div><div style="font-size:0.72rem;color:var(--text-muted)">${s.email||''}</div></div>
              </div>
            </td>
            <td><span class="badge badge-neutral">${s.course}</span></td>
            <td style="color:var(--text-muted)">Year ${s.year||1}</td>
            <td><span style="font-family:'DM Mono',monospace;font-weight:700">${s.gpa}</span></td>
            <td>
              <div style="display:flex;align-items:center;gap:0.5rem">
                <div style="flex:1;max-width:80px">${ProgressBar(s.attendance)}</div>
                <span style="font-size:0.75rem;font-family:'DM Mono',monospace">${s.attendance}%</span>
              </div>
            </td>
            <td>${Badge(s.feeStatus || 'Pending')}</td>
            <td>${Badge(s.status)}</td>
            <td>
              <div style="display:flex;gap:4px">
                <button class="btn-icon" title="View" onclick="adminActions.viewStudent('${s.id}')"><i class="ph ph-eye"></i></button>
                <button class="btn-icon" title="Edit" onclick="adminActions.editStudent('${s.id}')"><i class="ph ph-pencil"></i></button>
                <button class="btn-icon danger" title="Delete" onclick="adminActions.deleteStudent('${s.id}','${s.name}')"><i class="ph ph-trash"></i></button>
              </div>
            </td>
          </tr>
        `)
      })}
    </div>
  </div>`;
}

/* ── Faculty Page ── */
async function renderAdminFaculty() {
  const data = await api.getData();
  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Faculty</h1><p>${data.users.faculty.length} faculty members</p></div></div>
    <div class="grid-3">
      ${data.users.faculty.map(f => `
        <div class="card">
          <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.25rem">
            <div class="avatar lg">${f.name.split(' ').map(w=>w[0]).join('').slice(0,2)}</div>
            <div>
              <div style="font-weight:700;font-size:0.9375rem">${f.name}</div>
              <div style="font-size:0.8rem;color:var(--text-muted)">${f.dept}</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.625rem;font-size:0.8125rem">
            <div style="display:flex;justify-content:space-between"><span style="color:var(--text-muted)">Email</span><span>${f.email||'—'}</span></div>
            <div style="display:flex;justify-content:space-between"><span style="color:var(--text-muted)">Subjects</span><span>${f.subjects.length}</span></div>
            <div style="display:flex;justify-content:space-between"><span style="color:var(--text-muted)">Students</span><span>${f.enrolled||0}</span></div>
            <div style="display:flex;justify-content:space-between"><span style="color:var(--text-muted)">Since</span><span>${f.joinYear||'N/A'}</span></div>
          </div>
          <div style="margin-top:1rem;display:flex;gap:0.5rem;flex-wrap:wrap">
            ${f.subjects.map(s=>`<span class="badge badge-info">${s}</span>`).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  </div>`;
}

/* ── Courses Page ── */
async function renderAdminCourses() {
  const data = await api.getData();
  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Courses</h1><p>${data.courses.length} active courses</p></div></div>
    <div class="card">
      ${Table({
        headers:['Code','Course Name','Faculty','Dept','Credits','Enrolled'],
        rows: data.courses.map(c => `
          <tr>
            <td><span class="badge badge-purple" style="font-family:'DM Mono',monospace">${c.code}</span></td>
            <td style="font-weight:600">${c.name}</td>
            <td>${c.faculty}</td>
            <td><span class="badge badge-neutral">${c.dept}</span></td>
            <td style="text-align:center;font-family:'DM Mono',monospace">${c.credits}</td>
            <td>
              <div style="display:flex;align-items:center;gap:0.5rem">
                <div style="flex:1;max-width:80px">${ProgressBar(Math.round(c.enrolled/50*100))}</div>
                <span style="font-size:0.8rem;font-family:'DM Mono',monospace">${c.enrolled}/50</span>
              </div>
            </td>
          </tr>
        `)
      })}
    </div>
  </div>`;
}

/* ── Finance Page ── */
async function renderAdminFinance() {
  const data = await api.getData();
  const finance = data.finance;
  const totalRevenue = Object.values(finance.revenue).reduce((a,b)=>a+b,0);
  const totalExpenses = Object.values(finance.expenses).reduce((a,b)=>a+b,0);
  const profit = totalRevenue - totalExpenses;

  const fmt = n => '₹' + (n/100000).toFixed(1) + 'L';

  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Finance</h1><p>FY 2024-25 overview</p></div></div>

    <div class="stats-grid">
      ${StatCard({icon:'ph-arrow-circle-up', label:'Total Revenue', value:fmt(totalRevenue), colorClass:'bg-success-light', sub:'This fiscal year', subUp:true})}
      ${StatCard({icon:'ph-arrow-circle-down', label:'Total Expenses', value:fmt(totalExpenses), colorClass:'bg-danger-light', sub:'Operational costs', subUp:false})}
      ${StatCard({icon:'ph-trend-up', label:'Net Surplus', value:fmt(profit), colorClass:'bg-primary-light', sub:'Healthy margin', subUp:true})}
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="section-header"><h3>Revenue Breakdown</h3></div>
        <div class="chart-wrap"><canvas id="revenue-chart"></canvas></div>
        <div class="finance-breakdown" style="margin-top:1rem">
          ${Object.entries(finance.revenue).map(([k,v]) => `
            <div class="finance-item">
              <span class="finance-item-label"><i class="ph ph-dot-outline" style="color:var(--primary)"></i>${k.replace(/([A-Z])/g,' $1').replace(/^./,s=>s.toUpperCase())}</span>
              <span class="finance-item-amount">${fmt(v)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <div class="section-header"><h3>Monthly Collections</h3></div>
        <div class="chart-wrap"><canvas id="monthly-chart"></canvas></div>
      </div>
    </div>
  </div>
  <script>
    (function(){
      const isDark = document.body.classList.contains('dark');
      const textColor = isDark ? '#94A3B8' : '#64748B';
      const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
      Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
      Chart.defaults.font.size = 12;

      // Revenue donut
      const revCtx = document.getElementById('revenue-chart');
      if(revCtx && !revCtx._chart) {
        revCtx._chart = new Chart(revCtx, {
          type:'doughnut',
          data:{
            labels:['Tuition Fees','Hostel Fees','Exam Fees','Misc Fees'],
            datasets:[{data:[4200000,840000,180000,90000],backgroundColor:['#6366F1','#10B981','#F59E0B','#3B82F6'],borderWidth:0}]
          },
          options:{plugins:{legend:{position:'bottom',labels:{color:textColor,padding:16}}},cutout:'65%'}
        });
      }

      // Monthly bar
      const monthCtx = document.getElementById('monthly-chart');
      if(monthCtx && !monthCtx._chart) {
        monthCtx._chart = new Chart(monthCtx, {
          type:'bar',
          data:{
            labels:['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'],
            datasets:[{label:'Collections (₹)',data:[380000,295000,410000,520000,490000,440000,310000,360000],
              backgroundColor:'rgba(99,102,241,0.8)',borderRadius:6}]
          },
          options:{
            plugins:{legend:{display:false}},
            scales:{
              x:{grid:{display:false},ticks:{color:textColor}},
              y:{grid:{color:gridColor},ticks:{color:textColor,callback:v=>'₹'+(v/1000)+'K'}}
            }
          }
        });
      }
    })();
  </script>`;
}

/* ── Settings Page ── */
function renderAdminSettings() {
  const dark = AppState.get().darkMode;
  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Settings</h1><p>System preferences</p></div></div>
    <div class="grid-2">
      <div class="card">
        <h3 style="margin-bottom:1.25rem">Appearance</h3>
        <div style="display:flex;justify-content:space-between;align-items:center;padding:1rem 0;border-bottom:1px solid var(--border)">
          <div>
            <div style="font-weight:600;font-size:0.875rem">Dark Mode</div>
            <div style="font-size:0.8rem;color:var(--text-muted)">Switch to dark theme</div>
          </div>
          <button class="btn ${dark?'btn-primary':'btn-outline'}" onclick="AppState.toggleDark(); navigate('settings')">
            <i class="ph ${dark?'ph-sun':'ph-moon'}"></i> ${dark?'Light Mode':'Dark Mode'}
          </button>
        </div>
      </div>
      <div class="card">
        <h3 style="margin-bottom:1.25rem">Data Management</h3>
        <div style="font-size:0.875rem;color:var(--text-muted);margin-bottom:1rem">Reset all data to default seed values</div>
        <button class="btn btn-danger btn-sm" onclick="Modal.confirm({title:'Reset Data',message:'This will erase all changes and restore sample data. This action cannot be undone.',danger:true,confirmLabel:'Reset',onConfirm:()=>{localStorage.clear();window.location.reload();}})">
          <i class="ph ph-trash"></i> Reset to Defaults
        </button>
      </div>
    </div>
  </div>`;
}

/* ── Admin Actions ── */
window.adminActions = {
  addStudent: () => {
    Modal.open({
      title: 'Add New Student',
      content: `<form onsubmit="handleFormSubmit(event, async (d)=>{await api.addStudent(d);Toast.success('Student added!')})">
        <div class="form-row">
          ${FormField({label:'Full Name', name:'name', placeholder:'Alice Johnson'})}
          ${FormField({label:'Roll Number', name:'rollNo', placeholder:'CS2024010'})}
        </div>
        <div class="form-row">
          ${FormField({label:'Course', name:'course', type:'select', options:['B.Tech CS','B.Tech ME','BBA','M.Tech']})}
          ${FormField({label:'Year', name:'year', type:'select', options:[{label:'Year 1',value:'1'},{label:'Year 2',value:'2'},{label:'Year 3',value:'3'},{label:'Year 4',value:'4'}]})}
        </div>
        <div class="form-row">
          ${FormField({label:'Email', name:'email', type:'email', placeholder:'student@ems.edu', required:false})}
          ${FormField({label:'Phone', name:'phone', placeholder:'+91-98000-00000', required:false})}
        </div>
        <div class="modal-footer" style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">
          <button type="button" class="btn btn-outline" onclick="Modal.close()">Cancel</button>
          <button type="submit" class="btn btn-primary">Add Student</button>
        </div>
      </form>`
    });
  },

  editStudent: async (id) => {
    const data = await api.getData();
    const s = data.users.students.find(s => s.id === id);
    if (!s) return;
    Modal.open({
      title: 'Edit Student',
      content: `<form onsubmit="handleFormSubmit(event, async (d)=>{await api.updateStudent('${id}',d);Toast.success('Student updated!')})">
        <div class="form-row">
          ${FormField({label:'Full Name', name:'name', value:s.name})}
          ${FormField({label:'Roll Number', name:'rollNo', value:s.rollNo})}
        </div>
        <div class="form-row">
          ${FormField({label:'GPA', name:'gpa', type:'number', value:s.gpa, placeholder:'0.0'})}
          ${FormField({label:'Attendance %', name:'attendance', type:'number', value:s.attendance, placeholder:'0'})}
        </div>
        ${FormField({label:'Status', name:'status', type:'select', value:s.status, options:['Active','Inactive']})}
        ${FormField({label:'Fee Status', name:'feeStatus', type:'select', value:s.feeStatus||'Pending', options:['Paid','Pending','Overdue']})}
        <div class="modal-footer" style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">
          <button type="button" class="btn btn-outline" onclick="Modal.close()">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>`
    });
  },

  viewStudent: async (id) => {
    const data = await api.getData();
    const s = data.users.students.find(s => s.id === id);
    if (!s) return;
    Modal.open({
      title: `${s.name}`,
      size: 'md',
      content: `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
          ${[['Roll No',s.rollNo],['Course',s.course],['Year','Year '+(s.year||1)],['GPA',s.gpa],['Attendance',s.attendance+'%'],['Status',s.status],['Fee Status',s.feeStatus||'Pending'],['Room',s.room||'N/A']].map(([k,v])=>`
            <div style="background:var(--bg-main);padding:0.75rem;border-radius:var(--radius-md)">
              <div style="font-size:0.7rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:0.05em;margin-bottom:0.25rem">${k}</div>
              <div style="font-weight:600;font-size:0.9rem">${v}</div>
            </div>
          `).join('')}
        </div>
      `,
      footer: `<button class="btn btn-outline" onclick="Modal.close()">Close</button><button class="btn btn-primary" onclick="Modal.close();adminActions.editStudent('${id}')">Edit</button>`
    });
  },

  deleteStudent: (id, name) => {
    Modal.confirm({
      title: 'Delete Student',
      message: `Are you sure you want to remove <strong>${name}</strong>? This action cannot be undone.`,
      danger: true,
      confirmLabel: 'Delete',
      onConfirm: async () => {
        await api.deleteStudent(id);
        Toast.success(`${name} removed successfully`);
        await navigate('students');
      }
    });
  },

  exportStudents: async () => {
    const students = await api.getStudents();
    const csv = ['Roll No,Name,Course,GPA,Attendance,Status,Fee Status',
      ...students.map(s=>`${s.rollNo},${s.name},${s.course},${s.gpa},${s.attendance}%,${s.status},${s.feeStatus||'Pending'}`)
    ].join('\n');
    const blob = new Blob([csv], { type:'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'students.csv';
    a.click();
    Toast.success('Students exported as CSV');
  }
};

window.filterStudentsTable = (query) => {
  const rows = document.querySelectorAll('#students-table tbody tr');
  query = query.toLowerCase();
  rows.forEach(row => {
    const text = row.innerText.toLowerCase();
    row.style.display = text.includes(query) ? '' : 'none';
  });
};
