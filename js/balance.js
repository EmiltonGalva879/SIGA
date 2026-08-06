const BalanceModule = (function() {
  function render() {
    const transactions = App.DB.get('transactions') || [];
    const students = App.DB.get('students');
    const studentMap = {};
    students.forEach(function(s) { studentMap[s.id] = s; });

    let totalDebit = 0, totalCredit = 0;
    transactions.forEach(function(t) { totalDebit += t.debit || 0; totalCredit += t.credit || 0; });
    const generalBalance = totalCredit - totalDebit;

    const cardsHtml = '<div class="cards-grid">' +
      '<div class="card"><div class="card-title">Ingresos Totales</div><div class="card-value" style="color:var(--success);">' + totalCredit.toFixed(2) + '</div></div>' +
      '<div class="card"><div class="card-title">Egresos Totales</div><div class="card-value" style="color:var(--danger);">' + totalDebit.toFixed(2) + '</div></div>' +
      '<div class="card"><div class="card-title">Balance General</div><div class="card-value" style="color:' + (generalBalance >= 0 ? 'var(--success)' : 'var(--danger)') + ';">' + generalBalance.toFixed(2) + '</div></div>' +
      '<div class="card"><div class="card-title">Transacciones</div><div class="card-value">' + transactions.length + '</div></div>' +
    '</div>';

    const cardsContainer = document.getElementById('balance-cards');
    if(cardsContainer) cardsContainer.innerHTML = cardsHtml;

    let html = '';
    const grouped = {};
    transactions.forEach(function(t) {
      if(!grouped[t.studentId]) grouped[t.studentId] = [];
      grouped[t.studentId].push(t);
    });

    Object.keys(grouped).forEach(function(sid) {
      const student = studentMap[sid];
      const name = student ? App.escapeHtml(student.firstName + ' ' + student.lastName) : 'N/A';
      const items = grouped[sid];
      let sDebit = 0, sCredit = 0;
      items.forEach(function(t) { sDebit += t.debit || 0; sCredit += t.credit || 0; });
      const sBalance = sCredit - sDebit;
      html += '<tr style="background:#f1f3f4;"><td colspan="4"><strong>' + name + '</strong> <span style="float:right;">Balance: <strong style="color:' + (sBalance >= 0 ? 'var(--success)' : 'var(--danger)') + ';">' + sBalance.toFixed(2) + '</strong></span></td></tr>';
      items.forEach(function(t) {
        html += '<tr><td>' + App.escapeHtml(t.date || '') + '</td>' +
          '<td style="text-align:right;">' + (t.debit > 0 ? t.debit.toFixed(2) : '') + '</td>' +
          '<td style="text-align:right;">' + (t.credit > 0 ? t.credit.toFixed(2) : '') + '</td>' +
          '<td style="text-align:right;font-weight:600;">' + (t.credit - t.debit).toFixed(2) + '</td></tr>';
      });
    });

    if(!html) {
      html = '<tr><td colspan="4"><div class="empty-state"><div class="empty-icon">⚖️</div><h3>Sin datos</h3></div></td></tr>';
    }

    const tbody = document.getElementById('table-balance');
    if(tbody) tbody.innerHTML = html;
  }

  function init() {
    render();
  }

  return { init: init, render: render };
})();
