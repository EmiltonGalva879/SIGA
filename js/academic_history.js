const AcademicHistoryModule = (function() {
  function render() {
    const user = AuthModule.getCurrentUser();
    const history = App.DB.get('academic_history') || [];
    let filtered = history;

    if(user.role === AuthModule.ROLES.STUDENT) {
      filtered = history.filter(function(h){ return h.studentId === user.relatedId; });
    }

    const filterSel = document.getElementById('filter-history-student');
    if(filterSel && user.role !== AuthModule.ROLES.STUDENT) {
      const selVal = filterSel.value;
      if(selVal) filtered = filtered.filter(function(h){ return h.studentId === selVal; });
    }

    const students = App.DB.get('students');
    const studentMap = {};
    students.forEach(function(s) { studentMap[s.id] = s.firstName + ' ' + s.lastName; });

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📜</div><h3>Sin historial</h3></div></td></tr>';
    } else {
      filtered.forEach(function(h) {
        html += '<tr><td>' + App.escapeHtml(studentMap[h.studentId] || 'N/A') + '</td>' +
          '<td>' + App.escapeHtml(h.subjectName || '') + '</td>' +
          '<td>' + App.escapeHtml(h.teacherName || 'N/A') + '</td>' +
          '<td>' + App.escapeHtml(h.credits || '') + '</td>' +
          '<td><strong>' + App.escapeHtml(h.avg || '') + '</strong></td>' +
          '<td><span class="badge badge-' + (h.status==='Aprobado'?'success':'danger') + '">' + App.escapeHtml(h.status || '') + '</span></td>' +
          '<td>' + App.escapeHtml(h.periodName || '') + '</td></tr>';
      });
    }
    const tbody = document.getElementById('table-academic-history');
    if(tbody) tbody.innerHTML = html;

    if(filterSel && user.role !== AuthModule.ROLES.STUDENT) {
      let opts = '<option value="">Todos los estudiantes</option>';
      students.forEach(function(s) { opts += '<option value="'+s.id+'">'+App.escapeHtml(s.firstName+' '+s.lastName)+'</option>'; });
      filterSel.innerHTML = opts;
      filterSel.value = filterSel.value || '';
    }
  }

  function init() {
    const filter = document.getElementById('filter-history-student');
    if(filter) filter.addEventListener('change', render);
    render();
  }

  return { init: init, render: render };
})();
