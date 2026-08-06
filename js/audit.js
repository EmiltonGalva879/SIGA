const AuditModule = (function() {
  function render() {
    const list = App.DB.get('audit') || [];
    const dateFilter = document.getElementById('filter-audit-date');
    let filtered = list;
    if(dateFilter && dateFilter.value) {
      filtered = list.filter(function(a){ return a.date === dateFilter.value; });
    }

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">🔍</div><h3>Sin registros</h3></div></td></tr>';
    } else {
      filtered.forEach(function(a) {
        html += '<tr><td>' + App.escapeHtml(a.date || '') + '</td>' +
          '<td>' + App.escapeHtml(a.user || '') + '</td>' +
          '<td>' + App.escapeHtml(a.role || '') + '</td>' +
          '<td>' + App.escapeHtml(a.action || '') + '</td>' +
          '<td>' + App.escapeHtml(a.detail || '') + '</td>' +
          '<td>' + App.escapeHtml(a.ip || '') + '</td></tr>';
      });
    }
    const tbody = document.getElementById('table-audit');
    if(tbody) tbody.innerHTML = html;
  }

  function init() {
    const dateFilter = document.getElementById('filter-audit-date');
    if(dateFilter) dateFilter.addEventListener('change', render);
    render();
  }

  return { init: init, render: render };
})();
