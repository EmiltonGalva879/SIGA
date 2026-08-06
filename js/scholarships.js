const ScholarshipsModule = (function() {
  function render() {
    const list = App.DB.get('scholarships') || [];
    const students = App.DB.get('students');
    const studentMap = {};
    students.forEach(function(s) { studentMap[s.id] = s.firstName + ' ' + s.lastName; });

    let html = '';
    if(list.length === 0) {
      html = '<tr><td colspan="8"><div class="empty-state"><div class="empty-icon">🎓</div><h3>Sin becas</h3></div></td></tr>';
    } else {
      list.forEach(function(s) {
        html += '<tr><td>' + App.escapeHtml(s.id || '') + '</td>' +
          '<td>' + App.escapeHtml(studentMap[s.studentId] || 'N/A') + '</td>' +
          '<td>' + App.escapeHtml(s.type || '') + '</td>' +
          '<td>' + App.escapeHtml(s.amount || '') + '</td>' +
          '<td>' + App.escapeHtml(s.startDate || '') + '</td>' +
          '<td>' + App.escapeHtml(s.endDate || '') + '</td>' +
          '<td><span class="badge badge-' + (s.status === 'Activa' ? 'success' : 'danger') + '">' + App.escapeHtml(s.status || '') + '</span></td>' +
          '<td class="actions-cell">' +
            '<button class="btn btn-sm btn-secondary" onclick="ScholarshipsModule.editScholarship(\'' + s.id + '\')">✏️</button>' +
            '<button class="btn btn-sm btn-danger" onclick="ScholarshipsModule.deleteScholarship(\'' + s.id + '\')">🗑️</button>' +
          '</td></tr>';
      });
    }
    const tbody = document.getElementById('table-scholarships');
    if(tbody) tbody.innerHTML = html;
  }

  function openForm(id) {
    const isEdit = !!id;
    const list = App.DB.get('scholarships') || [];
    const data = isEdit ? list.find(function(s){ return s.id === id; }) : {};
    editingId = isEdit ? id : null;

    const students = App.DB.get('students');
    let studOpts = '<option value="">Seleccionar</option>';
    students.forEach(function(s) { studOpts += '<option value="'+s.id+'"'+(data.studentId===s.id?' selected':'')+'>'+App.escapeHtml(s.firstName+' '+s.lastName)+'</option>'; });

    const html = '<form id="scholarship-form">' +
      '<div class="form-group"><label>Estudiante *</label><select id="sf-student">'+studOpts+'</select><div class="form-error" id="err-sf-student">Seleccione</div></div>' +
      '<div class="form-group"><label>Tipo *</label><select id="sf-type"><option value="">Seleccionar</option><option value="Beca Académica"'+(data.type==='Beca Académica'?' selected':'')+'>Beca Académica</option><option value="Beca Socioeconómica"'+(data.type==='Beca Socioeconómica'?' selected':'')+'>Beca Socioeconómica</option><option value="Beca Deportiva"'+(data.type==='Beca Deportiva'?' selected':'')+'>Beca Deportiva</option><option value="Beca Cultural"'+(data.type==='Beca Cultural'?' selected':'')+'>Beca Cultural</option></select><div class="form-error" id="err-sf-type">Seleccione</div></div>' +
      '<div class="form-row"><div class="form-group"><label>Monto *</label><input type="number" id="sf-amount" value="'+(data.amount||'')+'" min="0" step="0.01"><div class="form-error" id="err-sf-amount">Requerido</div></div>' +
      '<div class="form-group"><label>Estado</label><select id="sf-status"><option value="Activa"'+(data.status!=='Cancelada'?' selected':'')+'>Activa</option><option value="Cancelada"'+(data.status==='Cancelada'?' selected':'')+'>Cancelada</option></select></div></div>' +
      '<div class="form-row"><div class="form-group"><label>Fecha Inicio *</label><input type="date" id="sf-start" value="'+(data.startDate||'')+'"><div class="form-error" id="err-sf-start">Requerida</div></div>' +
      '<div class="form-group"><label>Fecha Fin *</label><input type="date" id="sf-end" value="'+(data.endDate||'')+'"><div class="form-error" id="err-sf-end">Requerida</div></div></div>' +
    '</form>';

    App.openModal(isEdit ? 'Editar Beca' : 'Nueva Beca', html, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(saveScholarship);
  }

  function saveScholarship(ok) {
    if(!ok) return;
    const studentId = document.getElementById('sf-student').value;
    const type = document.getElementById('sf-type').value;
    const amount = parseFloat(document.getElementById('sf-amount').value) || 0;
    const status = document.getElementById('sf-status').value;
    const startDate = document.getElementById('sf-start').value;
    const endDate = document.getElementById('sf-end').value;

    let valid = true;
    function err(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); }
    if(!studentId) { err('sf-student',true); valid=false; } else err('sf-student',false);
    if(!type) { err('sf-type',true); valid=false; } else err('sf-type',false);
    if(!amount) { err('sf-amount',true); valid=false; } else err('sf-amount',false);
    if(!startDate) { err('sf-start',true); valid=false; } else err('sf-start',false);
    if(!endDate) { err('sf-end',true); valid=false; } else err('sf-end',false);
    if(!valid) return;

    const list = App.DB.get('scholarships') || [];
    if(editingId) {
      const idx = list.findIndex(function(s){ return s.id === editingId; });
      if(idx !== -1) { list[idx] = Object.assign({}, list[idx], { studentId: studentId, type: type, amount: amount, status: status, startDate: startDate, endDate: endDate }); }
    } else {
      list.push({ id: App.generateId(), studentId: studentId, type: type, amount: amount, status: status, startDate: startDate, endDate: endDate });
    }
    App.DB.set('scholarships', list);
    App.showToast('Éxito', editingId ? 'Beca actualizada.' : 'Beca creada.', 'success');
    App.closeModal();
    render();
  }

  function editScholarship(id) { openForm(id); }

  function deleteScholarship(id) {
    App.showConfirm('Eliminar Beca','¿Deseas eliminar esta beca?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('scholarships') || [];
      list = list.filter(function(s){ return s.id !== id; });
      App.DB.set('scholarships', list);
      App.showToast('Eliminado','Beca eliminada.','success');
      render();
    });
  }

  function init() {
    const btn = document.getElementById('btn-new-scholarship');
    if(btn) btn.addEventListener('click', function() { openForm(); });
    render();
  }

  let editingId = null;
  return { init: init, render: render, editScholarship: editScholarship, deleteScholarship: deleteScholarship };
})();
