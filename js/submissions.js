const SubmissionsModule = (function() {
  function render() {
    const list = App.DB.get('assignments') || [];
    const user = AuthModule.getCurrentUser();
    let filtered = list.filter(function(a){ return a.submission && a.submission.studentId === user.relatedId; });

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">📤</div><h3>Sin entregas</h3></div></td></tr>';
    } else {
      const subjects = App.DB.get('subjects');
      filtered.forEach(function(a) {
        const sub = subjects.find(function(s){ return s.id === a.subjectId; });
        const statusBadge = a.status==='pendiente'?'badge-warning':(a.status==='entregada'?'badge-info':'badge-success');
        html += '<tr><td><strong>'+App.escapeHtml(a.title)+'</strong></td>' +
          '<td>'+(sub?App.escapeHtml(sub.name):'N/A')+'</td>' +
          '<td>'+(a.submission.fileName?App.escapeHtml(a.submission.fileName):'N/A')+'</td>' +
          '<td>'+(a.submission.submittedAt||'')+'</td>' +
          '<td><span class="badge '+statusBadge+'">'+a.status+'</span></td>' +
          '<td class="actions-cell">' +
            '<button class="btn btn-sm btn-secondary" onclick="AssignmentsModule.viewSubmission(\''+a.id+'\')">👁️ Ver</button>' +
            (a.submission.fileData ? '<button class="btn btn-sm btn-secondary" onclick="AssignmentsModule.downloadSubmission(\''+a.id+'\')" style="margin-left:4px;">📥 Descargar</button>' : '') +
          '</td></tr>';
      });
    }
    const tbody = document.getElementById('table-submissions');
    if(tbody) tbody.innerHTML = html;
  }

  function init() {
    const btn = document.getElementById('btn-new-submission');
    if(btn) {
      btn.style.display = 'none';
    }
    render();
  }

  return { init: init, render: render };
})();
