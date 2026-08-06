const AnnouncementsModule = (function() {
  function getFormHtml(isEdit, data) {
    data = data || {};
    const subjects = App.DB.get('subjects');
    let subjOpts = '<option value="">General (todas)</option>';
    subjects.forEach(function(s){ subjOpts += '<option value="'+s.id+'"'+(data.subjectId===s.id?' selected':'')+'>'+App.escapeHtml(s.code+' - '+s.name)+'</option>'; });
    const teachers = App.DB.get('teachers');
    let teachOpts = '<option value="">General (todos)</option>';
    teachers.forEach(function(t){ teachOpts += '<option value="'+t.id+'"'+(data.teacherId===t.id?' selected':'')+'>'+App.escapeHtml(t.name)+'</option>'; });

    return '<form id="announcement-form">' +
      '<div class="form-group"><label>Título *</label><input type="text" id="anf-title" value="'+(App.escapeHtml(data.title||''))+'" placeholder="Título del aviso"><div class="form-error" id="err-anf-title">Requerido</div></div>' +
      '<div class="form-group"><label>Mensaje *</label><textarea id="anf-message" rows="4" placeholder="Mensaje...">'+App.escapeHtml(data.message||'')+'</textarea><div class="form-error" id="err-anf-message">Requerido</div></div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Asignatura</label><select id="anf-subject">'+subjOpts+'</select></div>' +
        '<div class="form-group"><label>Docente</label><select id="anf-teacher">'+teachOpts+'</select></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Fecha Inicio</label><input type="date" id="anf-start" value="'+(data.start||'')+'"></div>' +
        '<div class="form-group"><label>Fecha Fin</label><input type="date" id="anf-end" value="'+(data.end||'')+'"></div>' +
      '</div>' +
      '<div class="form-group"><label>Estado</label><select id="anf-status"><option value="Activo"'+(data.status==='Activo'?' selected':'')+'>Activo</option><option value="Inactivo"'+(data.status==='Inactivo'?' selected':'')+'>Inactivo</option></select></div>' +
    '</form>';
  }

  function validate(data) {
    let ok = true;
    function showErr(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); if(el) document.getElementById(id).classList.toggle('error', show); }
    if(!data.title) { showErr('anf-title',true); ok=false; } else showErr('anf-title',false);
    if(!data.message) { showErr('anf-message',true); ok=false; } else showErr('anf-message',false);
    return ok;
  }

  function collect() {
    return {
      title: document.getElementById('anf-title').value.trim(),
      message: document.getElementById('anf-message').value.trim(),
      subjectId: document.getElementById('anf-subject').value || null,
      teacherId: document.getElementById('anf-teacher').value || null,
      start: document.getElementById('anf-start').value,
      end: document.getElementById('anf-end').value,
      status: document.getElementById('anf-status').value
    };
  }

  let editingId = null;

  function openNew() {
    editingId = null;
    App.openModal('Nuevo Aviso', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Publicar</button>');
    App.setModalCallback(saveAnnouncement);
  }

  function openEdit(id) {
    const list = App.DB.get('announcements');
    const a = list.find(function(x){ return x.id === id; });
    if(!a) return;
    editingId = id;
    App.openModal('Editar Aviso', getFormHtml(true, a), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
  }

  function saveAnnouncement(confirmed) {
    if(!confirmed) return;
    const data = collect();
    if(!validate(data)) return;
    const list = App.DB.get('announcements');
    if(editingId) {
      const idx = list.findIndex(function(x){ return x.id === editingId; });
      if(idx !== -1) { list[idx] = Object.assign({}, list[idx], data); }
    } else {
      list.push({ id: App.generateId(), ...data, createdAt: new Date().toISOString().split('T')[0] });
    }
    App.DB.set('announcements', list);
    App.showToast('Éxito','Aviso guardado.','success');
    App.closeModal();
    render();
  }

  function deleteAnnouncement(id) {
    App.showConfirm('Eliminar Aviso','¿Deseas eliminar este aviso?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('announcements');
      list = list.filter(function(a){ return a.id !== id; });
      App.DB.set('announcements', list);
      App.showToast('Eliminado','Aviso eliminado.','success');
      render();
    });
  }

  function render() {
    const list = App.DB.get('announcements');
    const user = AuthModule.getCurrentUser();
    let filtered = list;
    if(user && user.role === AuthModule.ROLES.TEACHER) {
      filtered = list.filter(function(a){ return !a.teacherId || a.teacherId === user.relatedId; });
    } else if(user && user.role === AuthModule.ROLES.STUDENT) {
      filtered = list.filter(function(a){ return a.status === 'Activo'; });
    }

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">📢</div><h3>Sin avisos</h3></div></td></tr>';
    } else {
      filtered.forEach(function(a) {
        const subject = a.subjectId ? App.DB.get('subjects').find(function(s){ return s.id === a.subjectId; }) : null;
        const canEdit = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_CAJA);
        html += '<tr><td><strong>'+App.escapeHtml(a.title)+'</strong></td>' +
          '<td>'+App.escapeHtml(a.message.substring(0,100))+(a.message.length>100?'...':'')+'</td>' +
          '<td>'+(subject ? App.escapeHtml(subject.code+' - '+subject.name) : 'General')+'</td>' +
          '<td>'+(a.start||'')+'</td>' +
          '<td class="actions-cell">'+(canEdit ? '<button class="btn btn-sm btn-secondary" onclick="AnnouncementsModule.openEdit(\''+a.id+'\')">✏️</button><button class="btn btn-sm btn-danger" onclick="AnnouncementsModule.deleteAnnouncement(\''+a.id+'\')">🗑️</button>' : '')+'</td></tr>';
      });
    }
    document.getElementById('table-announcements').innerHTML = html;
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    const canCreate = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_CAJA);
    if(!canCreate) {
      const btn = document.getElementById('btn-new-announcement');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-announcement').addEventListener('click', openNew);
    render();
  }

  return { init: init, render: render, openEdit: openEdit, deleteAnnouncement: deleteAnnouncement };
})();
