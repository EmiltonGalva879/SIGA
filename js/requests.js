const RequestsModule = (function() {
  function getFormHtml(data) {
    data = data || {};
    const students = App.DB.get('students');
    const user = AuthModule.getCurrentUser();
    let studOpts = '<option value="">Seleccionar</option>';
    students.forEach(function(s) { studOpts += '<option value="'+s.id+'">'+App.escapeHtml(s.firstName+' '+s.lastName+' ('+s.enrollment+')')+'</option>'; });
    
    let studentField = '<select id="rf-student" ' + (user && user.role === AuthModule.ROLES.STUDENT ? 'disabled' : '') + '>'+studOpts+'</select>';
    if(user && user.role === AuthModule.ROLES.STUDENT) {
      const me = students.find(function(st){ return st.id === user.relatedId; });
      if(me) {
        studentField = '<select id="rf-student" disabled><option value="'+me.id+'">'+App.escapeHtml(me.firstName+' '+me.lastName+' ('+me.enrollment+')')+'</option></select>';
      }
    }
    
    return '<form id="request-form">' +
      '<div class="form-group"><label>Estudiante *</label>'+studentField+'<div class="form-error" id="err-rf-student">Seleccione un estudiante</div></div>' +
      '<div class="form-group"><label>Tipo de Solicitud *</label><select id="rf-type"><option value="">Seleccionar</option><option value="Récord de notas">Récord de notas</option><option value="Carta de estudios">Carta de estudios</option><option value="Certificación">Certificación</option></select><div class="form-error" id="err-rf-type">Seleccione un tipo</div></div>' +
      (data && data.description ? '<div class="form-group"><label>Observaciones</label><textarea id="rf-desc" rows="3">'+App.escapeHtml(data.description||'')+'</textarea></div>' : '') +
    '</form>';
  }

  function validate() {
    let ok = true;
    const sid = document.getElementById('rf-student').value;
    const type = document.getElementById('rf-type').value;
    if(!sid) { var el=document.getElementById('err-rf-student'); if(el) el.classList.add('visible'); ok=false; } else { var el=document.getElementById('err-rf-student'); if(el) el.classList.remove('visible'); }
    if(!type) { var el=document.getElementById('err-rf-type'); if(el) el.classList.add('visible'); ok=false; } else { var el=document.getElementById('err-rf-type'); if(el) el.classList.remove('visible'); }
    return ok;
  }

  function openNew() {
    App.openModal('Nueva Solicitud', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Crear</button>');
    App.setModalCallback(saveRequest);
  }

  function saveRequest(confirmed) {
    if(!confirmed) return;
    if(!validate()) return;
    const user = AuthModule.getCurrentUser();
    const data = {
      id: App.generateId(),
      studentId: user && user.role === AuthModule.ROLES.STUDENT ? user.relatedId : document.getElementById('rf-student').value,
      type: document.getElementById('rf-type').value,
      description: document.getElementById('rf-desc') ? document.getElementById('rf-desc').value.trim() : '',
      status: 'Pendiente',
      date: new Date().toISOString().split('T')[0]
    };
    const list = App.DB.get('requests');
    list.push(data);
    App.DB.set('requests', list);
    App.showToast('Éxito','Solicitud creada.','success');
    App.closeModal();
    render();
  }

  function changeStatus(id, newStatus) {
    const list = App.DB.get('requests');
    const idx = list.findIndex(function(r){ return r.id === id; });
    if(idx !== -1) { list[idx].status = newStatus; App.DB.set('requests', list); App.showToast('Actualizado','Estado cambiado a '+newStatus+'.','success'); render(); }
  }

  function deleteRequest(id) {
    App.showConfirm('Eliminar Solicitud','¿Deseas eliminar esta solicitud?').then(function(confirmed) {
      if(!confirmed) return;
      const list = App.DB.get('requests');
      const filtered = list.filter(function(r){ return r.id !== id; });
      App.DB.set('requests', filtered);
      App.showToast('Eliminado','Solicitud eliminada.','success');
      render();
    });
  }

  function render() {
    const list = App.DB.get('requests');
    const statusFilter = document.getElementById('filter-request-status').value;
    let filtered = list;
    if(statusFilter) filtered = filtered.filter(function(r){ return r.status === statusFilter; });

    const user = AuthModule.getCurrentUser();
    if(user && user.role === AuthModule.ROLES.STUDENT) {
      filtered = filtered.filter(function(r){ return r.studentId === user.relatedId; });
    } else if(user && user.role === AuthModule.ROLES.TEACHER) {
      filtered = [];
    }

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">📋</div><h3>Sin solicitudes</h3></div></td></tr>';
    } else {
      filtered.forEach(function(r) {
        const student = App.DB.get('students').find(function(s){ return s.id === r.studentId; });
        let statusBadge = '';
        if(r.status==='Pendiente') statusBadge = 'badge-warning';
        else if(r.status==='En proceso') statusBadge = 'badge-info';
        else statusBadge = 'badge-success';

        let actions = '';
        if(user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES)) {
          if(r.status==='Pendiente') actions += '<button class="btn btn-sm btn-secondary" onclick="RequestsModule.changeStatus(\''+r.id+'\',\'En proceso\')">Iniciar</button>';
          if(r.status==='En proceso') actions += '<button class="btn btn-sm btn-success" onclick="RequestsModule.changeStatus(\''+r.id+'\',\'Completada\')">Completar</button>';
          actions += '<button class="btn btn-sm btn-danger" onclick="RequestsModule.deleteRequest(\''+r.id+'\')">🗑️</button>';
        }

        html += '<tr><td>'+r.id.slice(-6)+'</td><td>'+(student?App.escapeHtml(student.firstName+' '+student.lastName):'N/A')+'</td><td>'+App.escapeHtml(r.type)+'</td><td>'+(r.date||'')+'</td><td><span class="badge '+statusBadge+'">'+r.status+'</span></td><td class="actions-cell">'+actions+'</td></tr>';
      });
    }
    document.getElementById('table-requests').innerHTML = html;
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    const canCreate = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES || user.role === AuthModule.ROLES.STUDENT);
    if(!canCreate) {
      const btn = document.getElementById('btn-new-request');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-request').addEventListener('click', openNew);
    document.getElementById('filter-request-status').addEventListener('change', render);
    render();
  }

  return { init: init, changeStatus: changeStatus, deleteRequest: deleteRequest, render: render, openNew: openNew };
})();
