const FinancialReportsModule = (function() {
  function render() {
    const transactions = App.DB.get('transactions') || [];
    let totalDebit = 0, totalCredit = 0;
    transactions.forEach(function(t) { totalDebit += t.debit || 0; totalCredit += t.credit || 0; });
    const balance = totalCredit - totalDebit;

    const content = document.getElementById('financial-report-content');
    if(content) {
      content.innerHTML = '<div style="padding:24px;">' +
        '<h2 style="margin-top:0;">Reporte Financiero</h2>' +
        '<p><strong>Fecha:</strong> ' + new Date().toISOString().split('T')[0] + '</p>' +
        '<hr style="margin:16px 0;border-color:var(--border);">' +
        '<div style="display:flex;gap:24px;margin-bottom:24px;">' +
          '<div><strong>Ingresos:</strong> <span style="color:var(--success);">' + totalCredit.toFixed(2) + '</span></div>' +
          '<div><strong>Egresos:</strong> <span style="color:var(--danger);">' + totalDebit.toFixed(2) + '</span></div>' +
          '<div><strong>Balance:</strong> <span style="font-weight:700;color:' + (balance >= 0 ? 'var(--success)' : 'var(--danger)') + ';">' + balance.toFixed(2) + '</span></div>' +
          '<div><strong>Transacciones:</strong> ' + transactions.length + '</div>' +
        '</div>' +
        '<h3>Detalle de Transacciones</h3>' +
        '<table class="data-table"><thead><tr><th>Fecha</th><th>Tipo</th><th>Descripción</th><th>Débito</th><th>Crédito</th></tr></thead><tbody>';

      if(transactions.length === 0) {
        content.innerHTML += '<tr><td colspan="5" style="text-align:center;">Sin transacciones</td></tr>';
      } else {
        transactions.forEach(function(t) {
          content.innerHTML += '<tr><td>' + App.escapeHtml(t.date || '') + '</td>' +
            '<td>' + App.escapeHtml(t.type || '') + '</td>' +
            '<td>' + App.escapeHtml(t.description || '') + '</td>' +
            '<td style="text-align:right;">' + (t.debit > 0 ? t.debit.toFixed(2) : '') + '</td>' +
            '<td style="text-align:right;">' + (t.credit > 0 ? t.credit.toFixed(2) : '') + '</td></tr>';
        });
      }
      content.innerHTML += '</tbody></table></div>';
    }
  }

  function exportCSV() {
    const transactions = App.DB.get('transactions') || [];
    if(transactions.length === 0) { App.showToast('Error','No hay datos para exportar','error'); return; }
    let csv = 'Fecha,Tipo,Descripcion,Debito,Credito\n';
    transactions.forEach(function(t) {
      csv += (t.date||'') + ',' + (t.type||'') + ',"' + (t.description||'').replace(/"/g,'""') + '",' + (t.debit||0) + ',' + (t.credit||0) + '\n';
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'reporte_financiero_' + new Date().toISOString().split('T')[0] + '.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    App.showToast('Exportado','Reporte CSV descargado.','success');
  }

  function printPDF() {
    window.print();
  }

  function init() {
    const csvBtn = document.getElementById('btn-export-financial-csv');
    if(csvBtn) csvBtn.addEventListener('click', exportCSV);
    const pdfBtn = document.getElementById('btn-export-financial-pdf');
    if(pdfBtn) pdfBtn.addEventListener('click', printPDF);
    render();
  }

  return { init: init, render: render, exportCSV: exportCSV, printPDF: printPDF };
})();
