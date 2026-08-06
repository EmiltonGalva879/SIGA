const AdmissionsModule = (function() {
  function render() {
    const list = App.DB.get('admissions') || [];
    const students = App.DB.get('students');
    const careers = App.DB.get('careers');
    const careerMap = {};
    careers.forEach(function(c) { careerMap[c.id] = c.name; });
    const statusFilter = document.getElementById('filter-admission-status');
    const statusVal = statusFilter ? statusFilter.value : '';
    let filtered = list;
    if(statusVal) filtered = list.filter(function(a){ return a.status === statusVal; });

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">🎯</div><h3>Sin admisiones</h3></div></td></tr>';
    } else {
      filtered.forEach(function(a) {
        html += '<tr><td>' + App.escapeHtml(a.id || '') + '</td>' +
          '<td>' + App.escapeHtml(a.applicantName || 'N/A') + '</td>' +
          '<td>' + App.escapeHtml(careerMap[a.careerId] || 'N/A') + '</td>' +
          '<td>' + App.escapeHtml(a.date || '') + '</td>' +
          '<td><span class="badge badge-' + (a.status==='Aprobado'?'success':(a.status==='Rechazado'?'danger':'warning')) + '">' + App.escapeHtml(a.status || '') + '</span></td>' +
          '<td class="actions-cell">' +
            (a.status === 'Pendiente' ? '<button class="btn btn-sm btn-success" onclick="AdmissionsModule.approve(\'' + a.id + '\')">✅ Aprobar</button> ' : '') +
            (a.status === 'Pendiente' ? '<button class="btn btn-sm btn-danger" onclick="AdmissionsModule.reject(\'' + a.id + '\')">❌ Rechazar</button>' : '') +
          '</td></tr>';
      });
    }
    const tbody = document.getElementById('table-admissions');
    if(tbody) tbody.innerHTML = html;
  }

  function approve(id) {
    const list = App.DB.get('admissions') || [];
    const idx = list.findIndex(function(a){ return a.id === id; });
    if(idx !== -1) { list[idx].status = 'Aprobado'; App.DB.set('admissions', list); App.showToast('Aprobado','Admisión aprobada.','success'); render(); }
  }

  function reject(id) {
    const list = App.DB.get('admissions') || [];
    const idx = list.findIndex(function(a){ return a.id === id; });
    if(idx !== -1) { list[idx].status = 'Rechazado'; App.DB.set('admissions', list); App.showToast('Rechazado','Admisión rechazada.','info'); render(); }
  }

  function init() {
    const filter = document.getElementById('filter-admission-status');
    if(filter) filter.addEventListener('change', render);
    render();
  }

  return { init: init, render: render, approve: approve, reject: reject };
})();
