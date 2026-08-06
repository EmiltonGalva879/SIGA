const PaymentsModule = (function() {
  function render() {
    const list = App.DB.get('transactions') || [];
    const user = AuthModule.getCurrentUser();
    let filtered = list;
    const studentFilter = document.getElementById('filter-payment-student');
    const dateFilter = document.getElementById('filter-payment-date');
    if(user && user.role === AuthModule.ROLES.STUDENT) {
      filtered = list.filter(function(t){ return t.studentId === user.relatedId; });
    } else if(studentFilter && studentFilter.value) {
      filtered = filtered.filter(function(t){ return t.studentId === studentFilter.value; });
    }
    if(dateFilter && dateFilter.value) {
      filtered = filtered.filter(function(t){ return t.date === dateFilter.value; });
    }

    const students = App.DB.get('students');
    const studentMap = {};
    students.forEach(function(s) { studentMap[s.id] = s.firstName + ' ' + s.lastName; });

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">💰</div><h3>Sin pagos</h3></div></td></tr>';
    } else {
      filtered.forEach(function(t) {
        html += '<tr><td>' + App.escapeHtml(t.id || '') + '</td>' +
          '<td>' + App.escapeHtml(studentMap[t.studentId] || 'N/A') + '</td>' +
          '<td><span class="badge badge-' + (t.type.includes('BECA')||t.type.includes('CRÉDITO')?'success':(t.type.includes('PAGO')?'info':'warning')) + '">' + App.escapeHtml(t.type || '') + '</span></td>' +
          '<td style="text-align:right;">' + App.escapeHtml(t.description || '') + '</td>' +
          '<td style="text-align:right;">' + (t.debit > 0 ? '<span style="color:var(--danger);font-weight:600;">' + t.debit.toFixed(2) + '</span>' : '') + '</td>' +
          '<td style="text-align:right;">' + (t.credit > 0 ? '<span style="color:var(--success);font-weight:600;">' + t.credit.toFixed(2) + '</span>' : '') + '</td>' +
          '<td>' + App.escapeHtml(t.date || '') + '</td></tr>';
      });
    }
    const tbody = document.getElementById('table-payments');
    if(tbody) tbody.innerHTML = html;

    if(studentFilter) {
      let opts = '<option value="">Todos los estudiantes</option>';
      students.forEach(function(s) { opts += '<option value="'+s.id+'">'+App.escapeHtml(s.firstName+' '+s.lastName)+'</option>'; });
      studentFilter.innerHTML = opts;
    }
  }

  function init() {
    const studentFilter = document.getElementById('filter-payment-student');
    if(studentFilter) studentFilter.addEventListener('change', render);
    const dateFilter = document.getElementById('filter-payment-date');
    if(dateFilter) dateFilter.addEventListener('change', render);
    render();
  }

  return { init: init, render: render };
})();
