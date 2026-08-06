const AccountsModule = (function() {
  let selectedStudentId = null;
  let editingTransactionId = null;

  const TRANSACTION_TYPES = [
    'MATRÍCULA', 'CRÉDITOS', 'CRÉDITOS PRÁCTICOS', 'INTERNADO',
    'COBRO CAFETERÍA', 'COMPLETIVO MATRÍCULA', 'BECAS POR SERVICIOS',
    'BECA', 'RECARGO', 'PAGO', 'OTRO'
  ];

  function fmtNum(n) {
    const num = parseFloat(n);
    if(isNaN(num)) return '0.00';
    return num.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function getFormHtml(data, isEdit) {
    data = data || {};
    const students = App.DB.get('students');
    let studOpts = '<option value="">Seleccionar estudiante</option>';
    students.forEach(function(s) { studOpts += '<option value="'+s.id+'"'+(data.studentId===s.id?' selected':'')+'>'+App.escapeHtml(s.firstName+' '+s.lastName+' ('+s.enrollment+')')+'</option>'; });
    
    let typeOpts = '<option value="">Seleccionar</option>';
    TRANSACTION_TYPES.forEach(function(t) { typeOpts += '<option value="'+t+'"'+(data.type===t?' selected':'')+'>'+t+'</option>'; });

    return '<form id="transaction-form">' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Estudiante/Tutor *</label><select id="af-student">'+studOpts+'</select><div class="form-error" id="err-af-student">Seleccione</div></div>' +
        '<div class="form-group"><label>Tipo *</label><select id="af-type">'+typeOpts+'</select><div class="form-error" id="err-af-type">Seleccione tipo</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Fecha *</label><input type="date" id="af-date" value="'+(data.date||new Date().toISOString().split('T')[0])+'"><div class="form-error" id="err-af-date">Fecha requerida</div></div>' +
        '<div class="form-group"><label>Código referencia</label><input type="text" id="af-code" value="'+(App.escapeHtml(data.code||''))+'" placeholder="Ej: TRA-132402-1"></div>' +
      '</div>' +
      '<div class="form-group"><label>Descripción *</label><input type="text" id="af-desc" value="'+(App.escapeHtml(data.description||''))+'" placeholder="Descripción del cargo/abono"><div class="form-error" id="err-af-desc">Descripción requerida</div></div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Débito (cargo)</label><input type="number" id="af-debit" value="'+(parseFloat(data.debit)||0)+'" min="0" step="0.01" placeholder="0.00"><div class="form-error" id="err-af-debit">Debe ser >= 0</div></div>' +
        '<div class="form-group"><label>Crédito (abono)</label><input type="number" id="af-credit" value="'+(parseFloat(data.credit)||0)+'" min="0" step="0.01" placeholder="0.00"><div class="form-error" id="err-af-credit">Debe ser >= 0</div></div>' +
      '</div>' +
    '</form>';
  }

  function validate(data) {
    let ok = true;
    function showErr(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); if(el) document.getElementById(id).classList.toggle('error', show); }
    if(!data.studentId) { showErr('af-student',true); ok=false; } else showErr('af-student',false);
    if(!data.type) { showErr('af-type',true); ok=false; } else showErr('af-type',false);
    if(!data.date) { showErr('af-date',true); ok=false; } else showErr('af-date',false);
    if(!data.description) { showErr('af-desc',true); ok=false; } else showErr('af-desc',false);
    if(data.debit < 0) { showErr('af-debit',true); ok=false; } else showErr('af-debit',false);
    if(data.credit < 0) { showErr('af-credit',true); ok=false; } else showErr('af-credit',false);
    if(data.debit == 0 && data.credit == 0) { ok = false; }
    return ok;
  }

  function collect() {
    return {
      studentId: document.getElementById('af-student').value,
      type: document.getElementById('af-type').value,
      date: document.getElementById('af-date').value,
      code: document.getElementById('af-code').value.trim(),
      description: document.getElementById('af-desc').value.trim(),
      debit: parseFloat(document.getElementById('af-debit').value) || 0,
      credit: parseFloat(document.getElementById('af-credit').value) || 0
    };
  }

  function openNew() {
    selectedStudentId = null;
    editingTransactionId = null;
    App.openModal('Nueva Transacción', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(saveTransaction);
  }

  function openEdit(id) {
    const list = App.DB.get('transactions');
    const t = list.find(function(x){ return x.id === id; });
    if(!t) return;
    editingTransactionId = id;
    selectedStudentId = t.studentId;
    App.openModal('Editar Transacción', getFormHtml(t, true), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(saveTransaction);
  }

  function saveTransaction(confirmed) {
    if(!confirmed) return;
    const data = collect();
    if(!validate(data)) return;
    
    const list = App.DB.get('transactions');
    if(editingTransactionId) {
      const idx = list.findIndex(function(x){ return x.id === editingTransactionId; });
      if(idx !== -1) { list[idx] = Object.assign({}, list[idx], data); }
    } else {
      list.push({
        id: App.generateId(),
        studentId: data.studentId,
        type: data.type,
        date: data.date,
        code: data.code || '',
        description: data.description,
        debit: data.debit,
        credit: data.credit
      });
    }
    App.DB.set('transactions', list);
    App.showToast('Éxito','Transacción guardada.','success');
    App.closeModal();
    render();
  }

  function deleteTransaction(id) {
    App.showConfirm('Eliminar Transacción','¿Deseas eliminar este registro?').then(function(confirmed) {
      if(!confirmed) return;
      const list = App.DB.get('transactions').filter(function(t){ return t.id !== id; });
      App.DB.set('transactions', list);
      App.showToast('Eliminado','Transacción eliminada.','success');
      render();
    });
  }

  function calculateRunningBalance(list, studentId) {
    let balance = 0;
    const filtered = list.filter(function(t){ return t.studentId === studentId; });
    filtered.sort(function(a,b){ return new Date(a.date) - new Date(b.date) || (a.id > b.id ? 1 : -1); });
    filtered.forEach(function(t) {
      t._runningBalance = balance + t.credit - t.debit;
      balance = t._runningBalance;
    });
    return filtered;
  }

  function render() {
    const user = AuthModule.getCurrentUser();
    const allTransactions = App.DB.get('transactions');
    let filtered = allTransactions;

    if(user && user.role === AuthModule.ROLES.STUDENT) {
      filtered = allTransactions.filter(function(t){ return t.studentId === user.relatedId; });
    } else if(user && user.role === AuthModule.ROLES.TEACHER) {
      filtered = [];
    }

    const studentIds = [];
    filtered.forEach(function(t) { if(studentIds.indexOf(t.studentId)===-1) studentIds.push(t.studentId); });
    
    const students = App.DB.get('students');
    const studentMap = {};
    students.forEach(function(s) { studentMap[s.id] = s; });

    let html = '';
    
    if(filtered.length === 0) {
      html = '<tbody><tr><td colspan="7"><div class="empty-state"><div class="empty-icon">💳</div><h3>Sin transacciones</h3><p>No hay movimientos registrados.</p></div></td></tr></tbody>';
    } else {
      html += '<tbody>';
      
      const grouped = {};
      filtered.forEach(function(t) {
        if(!grouped[t.studentId]) grouped[t.studentId] = [];
        grouped[t.studentId].push(t);
      });

      Object.keys(grouped).forEach(function(sid) {
        const student = studentMap[sid];
        const name = student ? App.escapeHtml(student.firstName+' '+student.lastName) : 'N/A';
        const rows = calculateRunningBalance(grouped[sid], sid);
        const last = rows[rows.length - 1];
        const finalBalance = last ? last._runningBalance : 0;
        
        html += '<tr style="background:#f1f3f4;"><td colspan="7"><strong>'+name+'</strong> <span style="float:right;">Balance final: <strong>'+fmtNum(finalBalance)+'</strong></span></td></tr>';
        
        rows.forEach(function(t) {
          const balanceClass = t._runningBalance < 0 ? 'color:var(--danger);' : '';
          html += '<tr>' +
            '<td>'+(t.date||'')+'</td>' +
            '<td>'+(t.code||'')+'</td>' +
            '<td><span class="badge '+(t.type.includes('BECA')||t.type.includes('CRÉDITO')?'badge-success':(t.type.includes('COBRO')||t.type.includes('MATRÍCULA')?'badge-danger':'badge-info'))+'">'+t.type+'</span></td>' +
            '<td>'+App.escapeHtml(t.description)+'</td>' +
            '<td style="text-align:right;">'+(t.debit > 0 ? fmtNum(t.debit) : '')+'</td>' +
            '<td style="text-align:right;">'+(t.credit > 0 ? fmtNum(t.credit) : '')+'</td>' +
            '<td style="text-align:right;font-weight:600;'+balanceClass+'">'+fmtNum(t._runningBalance)+'</td>' +
            (user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_CAJA) ? '<td class="actions-cell"><button class="btn btn-sm btn-secondary" onclick="AccountsModule.openEdit(\''+t.id+'\')">✏️</button><button class="btn btn-sm btn-danger" onclick="AccountsModule.deleteTransaction(\''+t.id+'\')">🗑️</button></td>' : '') +
          '</tr>';
        });
      });
      
      html += '</tbody>';
    }

    const theadStart = '<thead><tr><th>Fecha</th><th>Código</th><th>Tipo</th><th>Descripción</th><th>Débito</th><th>Crédito</th><th>Balance</th>';
    if(user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_CAJA)) theadStart += '<th>Acciones</th>';
    const theadEnd = '</tr></thead>';
    
    const fullHtml = theadStart + theadEnd + html;
    document.getElementById('table-accounts').innerHTML = fullHtml;

    let totalsDebit = 0, totalsCredit = 0, totalsBalance = 0;
    filtered.forEach(function(t) { totalsDebit += t.debit; totalsCredit += t.credit; });
    
    const summaryHtml = '<div id="accounts-summary" style="display:flex;gap:24px;margin-top:16px;padding:16px;background:#f1f3f4;border-radius:8px;">' +
      '<div><strong>Total Débito:</strong> '+fmtNum(totalsDebit)+'</div>' +
      '<div><strong>Total Crédito:</strong> '+fmtNum(totalsCredit)+'</div>' +
      '<div><strong>Balance General:</strong> <span style="'+(totalsCredit-totalsDebit<0?'color:var(--danger)':'')+'">'+fmtNum(totalsCredit-totalsDebit)+'</span></div>' +
      '<div><strong>Registros:</strong> '+filtered.length+'</div>' +
    '</div>';
    
    const existingSummary = document.getElementById('accounts-summary');
    if(existingSummary) existingSummary.outerHTML = summaryHtml;
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    if(user && (user.role === AuthModule.ROLES.TEACHER || user.role === AuthModule.ROLES.STUDENT || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES)) {
      const btn = document.getElementById('btn-new-account');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-account').addEventListener('click', openNew);
    render();
  }

  return { init: init, openEdit: openEdit, deleteTransaction: deleteTransaction, render: render };
})();
