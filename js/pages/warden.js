/**
 * pages/warden.js — Warden Dashboard Pages
 */

const WARDEN_NAV = [
  { id:'overview',    icon:'ph-squares-four',     label:'Overview' },
  { id:'rooms',       icon:'ph-house',             label:'Rooms' },
  { id:'residents',   icon:'ph-users',             label:'Residents' },
  { id:'complaints',  icon:'ph-bell-ringing',      label:'Complaints' },
  { id:'fees',        icon:'ph-receipt',           label:'Fee Records' },
];

async function renderWardenPage(page) {
  switch(page) {
    case 'overview':   return await renderWardenOverview();
    case 'rooms':      return await renderWardenRooms();
    case 'residents':  return await renderWardenResidents();
    case 'complaints': return await renderWardenComplaints();
    case 'fees':       return await renderWardenFees();
    default:           return await renderWardenOverview();
  }
}

/* ── Overview ── */
async function renderWardenOverview() {
  const data = await api.getData();
  const { rooms, students, complaints } = data.hostel;
  const totalBeds = rooms.reduce((a,r) => a+r.capacity, 0);
  const occupiedBeds = rooms.reduce((a,r) => a+r.occupied, 0);
  const availableBeds = totalBeds - occupiedBeds;
  const openComplaints = complaints.filter(c => c.status !== 'Resolved').length;

  return `
  <div class="page-enter">
    <div class="page-header">
      <div><h1>Hostel Dashboard</h1><p>Manage rooms, residents and maintenance</p></div>
      <button class="btn btn-primary" onclick="wardenActions.allocateRoom()">
        <i class="ph ph-door"></i> Allocate Room
      </button>
    </div>

    <div class="stats-grid">
      ${StatCard({icon:'ph-house', label:'Total Rooms', value:rooms.length, sub:`${totalBeds} total beds`, colorClass:'bg-primary-light'})}
      ${StatCard({icon:'ph-users', label:'Residents', value:students.length, sub:`${occupiedBeds}/${totalBeds} beds filled`, colorClass:'bg-success-light'})}
      ${StatCard({icon:'ph-door-open', label:'Available Beds', value:availableBeds, sub:'Ready to allocate', subUp:true, colorClass:'bg-warning-light'})}
      ${StatCard({icon:'ph-bell-ringing', label:'Open Complaints', value:openComplaints, sub: openComplaints > 0 ? 'Needs attention':'All resolved', subUp: openComplaints === 0, colorClass:'bg-danger-light'})}
    </div>

    <div class="grid-2-1">
      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <div class="section-header"><h3>Room Occupancy</h3><button class="btn btn-outline btn-sm" onclick="navigate('rooms')">View All</button></div>
          <div class="room-grid">
            ${rooms.map(r => {
              const cls = r.occupied >= r.capacity ? 'full' : r.occupied > 0 ? 'partial' : 'empty-room';
              const beds = Array(r.capacity).fill(0).map((_,i) => `<div class="room-bed ${i<r.occupied?'taken':'free'}"></div>`).join('');
              return `<div class="room-card ${cls}">
                <div class="room-no">${r.roomNo}</div>
                <div class="room-occ">${r.type}</div>
                <div class="room-beds">${beds}</div>
                <div class="room-occ" style="margin-top:0.25rem">${r.occupied}/${r.capacity}</div>
              </div>`;
            }).join('')}
          </div>
        </div>

        <div class="card">
          <div class="section-header"><h3>Recent Residents</h3><button class="btn btn-outline btn-sm" onclick="navigate('residents')">View All</button></div>
          ${Table({
            headers:['Name','Room','Check-in','Fee Status'],
            rows: students.slice(0,5).map(s => `<tr>
              <td style="font-weight:600;font-size:0.875rem">${s.name}</td>
              <td><span style="font-family:'DM Mono',monospace">${s.roomNo}</span></td>
              <td style="color:var(--text-muted);font-size:0.8rem">${s.checkIn||'—'}</td>
              <td>${Badge(s.feeStatus)}</td>
            </tr>`)
          })}
        </div>
      </div>

      <div style="display:flex;flex-direction:column;gap:1.25rem">
        <div class="card">
          <div class="section-header"><h3>Complaints</h3><button class="btn btn-outline btn-sm" onclick="navigate('complaints')">All</button></div>
          ${complaints.slice(0,4).map(c => `
            <div class="complaint-item">
              <div class="complaint-header">
                <span class="complaint-title">${c.issue.length>40?c.issue.slice(0,40)+'...':c.issue}</span>
                ${Badge(c.status)}
              </div>
              <div class="complaint-meta">
                <span>${c.studentName} · ${c.roomNo}</span>
                <span>${c.date}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="card">
          <div class="section-header"><h3>Occupancy Chart</h3></div>
          <div class="chart-wrap" style="height:180px"><canvas id="occ-chart"></canvas></div>
        </div>
      </div>
    </div>
  </div>
  <script>
    (function(){
      const ctx = document.getElementById('occ-chart');
      if(!ctx || ctx._chart) return;
      const isDark = document.body.classList.contains('dark');
      ctx._chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['Occupied', 'Available'],
          datasets: [{ data: [${occupiedBeds}, ${availableBeds}], backgroundColor: ['#6366F1','#E2E8F0'], borderWidth: 0 }]
        },
        options: {
          plugins: {
            legend: { position: 'bottom', labels: { color: isDark?'#94A3B8':'#64748B', padding: 16 } }
          },
          cutout: '68%'
        }
      });
    })();
  </script>`;
}

/* ── Rooms ── */
async function renderWardenRooms() {
  const data = await api.getData();
  const { rooms } = data.hostel;

  return `
  <div class="page-enter">
    <div class="page-header">
      <div><h1>Rooms</h1><p>${rooms.length} rooms across 3 blocks</p></div>
      <button class="btn btn-primary" onclick="wardenActions.allocateRoom()"><i class="ph ph-plus"></i> Allocate Room</button>
    </div>
    <div class="card">
      ${Table({
        headers:['Room No','Block','Type','Capacity','Occupied','Available Beds','Status'],
        rows: rooms.map(r => {
          const free = r.capacity - r.occupied;
          const beds = Array(r.capacity).fill(0).map((_,i) => `<div class="room-bed ${i<r.occupied?'taken':'free'}" style="display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:2px"></div>`).join('');
          return `<tr>
            <td style="font-family:'DM Mono',monospace;font-weight:700">${r.roomNo}</td>
            <td><span class="badge badge-neutral">Block ${r.block}</span></td>
            <td>${r.type}</td>
            <td style="text-align:center">${r.capacity}</td>
            <td style="text-align:center">${r.occupied}</td>
            <td><div style="display:flex;align-items:center;gap:0.375rem">${beds}<span style="font-size:0.8rem;color:var(--text-muted)">${free} free</span></div></td>
            <td>${Badge(r.status)}</td>
          </tr>`;
        })
      })}
    </div>
  </div>`;
}

/* ── Residents ── */
async function renderWardenResidents() {
  const data = await api.getData();
  const { students } = data.hostel;

  return `
  <div class="page-enter">
    <div class="page-header">
      <div><h1>Residents</h1><p>${students.length} students in hostel</p></div>
    </div>
    <div class="card">
      ${Table({
        headers:['Name','Roll No','Room','Check-in','Fee Status','Actions'],
        rows: students.map(s => `<tr>
          <td>
            <div style="display:flex;align-items:center;gap:0.625rem">
              <div class="avatar" style="width:30px;height:30px;font-size:0.75rem">${s.name.charAt(0)}</div>
              <span style="font-weight:600;font-size:0.875rem">${s.name}</span>
            </div>
          </td>
          <td><span style="font-family:'DM Mono',monospace;font-size:0.8rem;color:var(--text-muted)">${s.rollNo}</span></td>
          <td><span style="font-family:'DM Mono',monospace;font-weight:600">${s.roomNo}</span></td>
          <td style="color:var(--text-muted);font-size:0.8rem">${s.checkIn||'—'}</td>
          <td>${Badge(s.feeStatus)}</td>
          <td>
            <button class="btn-icon" title="Change Room" onclick="wardenActions.changeRoom('${s.id}','${s.name}')"><i class="ph ph-arrows-clockwise"></i></button>
          </td>
        </tr>`)
      })}
    </div>
  </div>`;
}

/* ── Complaints ── */
async function renderWardenComplaints() {
  const data = await api.getData();
  const { complaints } = data.hostel;
  const open = complaints.filter(c=>c.status==='Open').length;

  return `
  <div class="page-enter">
    <div class="page-header">
      <div><h1>Complaints</h1><p>${open} open · ${complaints.length} total</p></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:0.875rem">
      ${complaints.map(c => {
        const priorityColor = c.priority==='High'?'var(--danger)':c.priority==='Medium'?'var(--warning)':'var(--text-muted)';
        return `<div class="complaint-item">
          <div class="complaint-header">
            <div>
              <span class="complaint-title">${c.issue}</span>
              <div class="complaint-meta" style="margin-top:0.25rem">
                <span><i class="ph ph-user"></i> ${c.studentName}</span>
                <span><i class="ph ph-house"></i> ${c.roomNo}</span>
                <span><i class="ph ph-calendar-blank"></i> ${c.date}</span>
                <span style="color:${priorityColor};font-weight:600"><i class="ph ph-flag"></i> ${c.priority}</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:0.5rem">
              ${Badge(c.status)}
              ${c.status !== 'Resolved' ? `<button class="btn btn-success btn-sm" onclick="wardenActions.resolveComplaint('${c.id}')"><i class="ph ph-check"></i> Resolve</button>` : ''}
            </div>
          </div>
        </div>`;
      }).join('')}
    </div>
  </div>`;
}

/* ── Fee Records ── */
async function renderWardenFees() {
  const data = await api.getData();
  const { students } = data.hostel;
  const paid = students.filter(s=>s.feeStatus==='Paid').length;
  const pending = students.filter(s=>s.feeStatus==='Pending').length;

  return `
  <div class="page-enter">
    <div class="page-header"><div><h1>Fee Records</h1><p>Hostel fee tracking</p></div></div>

    <div class="stats-grid">
      ${StatCard({icon:'ph-check-circle', label:'Fees Collected', value:paid, sub:'Students paid', subUp:true, colorClass:'bg-success-light'})}
      ${StatCard({icon:'ph-clock', label:'Fee Pending', value:pending, sub:'Follow up needed', subUp:false, colorClass:'bg-warning-light'})}
      ${StatCard({icon:'ph-currency-inr', label:'Collected Amount', value:'₹'+(paid*18000/1000).toFixed(0)+'K', sub:'This semester', subUp:true, colorClass:'bg-primary-light'})}
    </div>

    <div class="card">
      ${Table({
        headers:['Student','Room','Fee Amount','Status','Action'],
        rows: students.map(s => `<tr>
          <td style="font-weight:600">${s.name}<div style="font-size:0.75rem;color:var(--text-muted)">${s.rollNo}</div></td>
          <td><span style="font-family:'DM Mono',monospace">${s.roomNo}</span></td>
          <td style="font-family:'DM Mono',monospace;font-weight:600">₹18,000</td>
          <td>${Badge(s.feeStatus)}</td>
          <td>${s.feeStatus !== 'Paid' ? `<button class="btn btn-outline btn-sm" onclick="wardenActions.markFeePaid('${s.id}')">Mark Paid</button>` : '—'}</td>
        </tr>`)
      })}
    </div>
  </div>`;
}

/* ── Warden Actions ── */
window.wardenActions = {
  allocateRoom: async () => {
    const data = await api.getData();
    const available = data.hostel.rooms.filter(r => r.occupied < r.capacity);
    Modal.open({
      title: 'Allocate Room',
      content: `<form onsubmit="handleFormSubmit(event, async(d)=>{await api.allocateRoom(d);Toast.success('Room '+d.roomNo+' allocated!')})">
        ${FormField({label:'Student Name / Roll No', name:'student', placeholder:'Search student...'})}
        ${FormField({label:'Roll Number', name:'rollNo', placeholder:'CS2024000'})}
        ${FormField({label:'Select Room', name:'roomNo', type:'select', options: available.map(r => ({value:r.roomNo, label:`${r.roomNo} (${r.type}) — ${r.capacity-r.occupied} bed${r.capacity-r.occupied>1?'s':''} free`}))})}
        <div class="modal-footer" style="margin-top:1rem;padding-top:1rem;border-top:1px solid var(--border)">
          <button type="button" class="btn btn-outline" onclick="Modal.close()">Cancel</button>
          <button type="submit" class="btn btn-primary">Confirm Allocation</button>
        </div>
      </form>`
    });
  },

  resolveComplaint: async (id) => {
    await api.resolveComplaint(id);
    Toast.success('Complaint marked as resolved');
    await renderCurrentPage('warden', 'complaints');
  },

  markFeePaid: async (id) => {
    const data = await api.getData();
    const s = data.hostel.students.find(s=>s.id===id);
    if(s) s.feeStatus = 'Paid';
    // save via api
    Toast.success('Fee marked as paid');
    await navigate('fees');
  },

  changeRoom: (id, name) => {
    Toast.info(`Room change request for ${name} noted`);
  }
};
