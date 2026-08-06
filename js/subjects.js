const SubjectsModule = (function() {
  let editingId = null;

  function getFormHtml(isEdit, data) {
    data = data || {};
    const faculties = App.DB.get('faculties');
    const careers = App.DB.get('careers');
    const teachers = App.DB.get('teachers');
    let facOpts = '<option value="">Seleccionar</option>';
    faculties.forEach(function(f){ facOpts += '<option value="'+f.id+'"'+(data.facultyId===f.id?' selected':'')+'>'+App.escapeHtml(f.name)+'</option>'; });
    let carOpts = '<option value="">Seleccionar</option>';
    careers.forEach(function(c){ carOpts += '<option value="'+c.id+'"'+(data.careerId===c.id?' selected':'')+'>'+App.escapeHtml(c.name)+'</option>'; });
    let teachOpts = '<option value="">Seleccionar</option>';
    teachers.forEach(function(t){ teachOpts += '<option value="'+t.id+'"'+(data.teacherId===t.id?' selected':'')+'>'+App.escapeHtml(t.name+' ('+t.specialty+')')+'</option>'; });

    return '<form id="subject-form">' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Código *</label><input type="text" id="sbf-code" value="'+(App.escapeHtml(data.code||''))+'" placeholder="MAT-101"><div class="form-error" id="err-sbf-code">Código requerido y único</div></div>' +
        '<div class="form-group"><label>Créditos *</label><input type="number" id="sbf-credits" value="'+(data.credits||'')+'" min="1" max="10"><div class="form-error" id="err-sbf-credits">Créditos requeridos (1-10)</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Nombre *</label><input type="text" id="sbf-name" value="'+(App.escapeHtml(data.name||''))+'" placeholder="Nombre de la asignatura"><div class="form-error" id="err-sbf-name">Nombre requerido</div></div>' +
        '<div class="form-group"><label>Facultad *</label><select id="sbf-faculty">'+facOpts+'</select><div class="form-error" id="err-sbf-faculty">Seleccione facultad</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Carrera *</label><select id="sbf-career">'+carOpts+'</select><div class="form-error" id="err-sbf-career">Seleccione carrera</div></div>' +
        '<div class="form-group"><label>Docente</label><select id="sbf-teacher">'+teachOpts+'</select><div class="form-error" id="err-sbf-teacher">Seleccione docente</div></div>' +
      '</div>' +
    '</form>';
  }

  function validate(data) {
    let ok = true;
    function showErr(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); if(el) document.getElementById(id).classList.toggle('error', show); }
    if(!App.Validators.required(data.code)) { showErr('sbf-code',true); ok=false; } else {
      const list = App.DB.get('subjects');
      const dup = list.find(function(s){ return s.code === data.code && s.id !== editingId; });
      if(dup) { showErr('sbf-code',true); ok=false; } else showErr('sbf-code',false);
    }
    if(!data.credits || data.credits < 1 || data.credits > 10) { showErr('sbf-credits',true); ok=false; } else showErr('sbf-credits',false);
    if(!App.Validators.required(data.name)) { showErr('sbf-name',true); ok=false; } else showErr('sbf-name',false);
    if(!data.facultyId) { showErr('sbf-faculty',true); ok=false; } else showErr('sbf-faculty',false);
    if(!data.careerId) { showErr('sbf-career',true); ok=false; } else showErr('sbf-career',false);
    return ok;
  }

  function collect() {
    return {
      code: document.getElementById('sbf-code').value.trim(),
      credits: parseInt(document.getElementById('sbf-credits').value) || 0,
      name: document.getElementById('sbf-name').value.trim(),
      facultyId: document.getElementById('sbf-faculty').value,
      careerId: document.getElementById('sbf-career').value,
      teacherId: document.getElementById('sbf-teacher').value || null
    };
  }

  function openNew() {
    editingId = null;
    App.openModal('Nueva Asignatura', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const data = collect();
      if(!validate(data)) return;
      const list = App.DB.get('subjects');
      const newSubject = { id: App.generateId(), ...data, status: 'active' };
      list.push(newSubject);
      App.DB.set('subjects', list);

      if(data.teacherId) {
        const schedules = App.DB.get('schedules');
        schedules.push({
          id: App.generateId(),
          day: 'Lunes',
          start: '08:00',
          end: '10:00',
          subjectId: newSubject.id,
          teacherId: data.teacherId,
          aula: 'Aula 101',
          date: new Date().toISOString().split('T')[0]
        });
        App.DB.set('schedules', schedules);
      }

      App.showToast('Éxito','Asignatura creada.','success');
      App.closeModal();
      render();
    });
  }

  function openEdit(id) {
    const list = App.DB.get('subjects');
    const s = list.find(function(x){ return x.id === id; });
    if(!s) return;
    editingId = id;
    App.openModal('Editar Asignatura', getFormHtml(true, s), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const data = collect();
      if(!validate(data)) return;
      const list = App.DB.get('subjects');
      const idx = list.findIndex(function(x){ return x.id === id; });
      if(idx !== -1) { list[idx] = Object.assign({}, list[idx], data); App.DB.set('subjects', list); App.showToast('Éxito','Asignatura actualizada.','success'); App.closeModal(); render(); }
    });
  }

  function deleteSubject(id) {
    const enr = App.DB.get('enrollments').filter(function(e){ return e.status==='Activa' && e.subjectIds.indexOf(id) !== -1; });
    if(enr.length > 0) { App.showToast('Error','No se puede eliminar una asignatura con matrículas activas.','error'); return; }
    App.showConfirm('Eliminar Asignatura','Esta acción es irreversible. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('subjects');
      list = list.filter(function(s){ return s.id !== id; });
      App.DB.set('subjects', list);
      App.showToast('Eliminado','Asignatura eliminada.','success');
      render();
    });
  }

  function render() {
    const list = App.DB.get('subjects');
    const user = AuthModule.getCurrentUser();
    let filtered = list;
    if(user.role === AuthModule.ROLES.STUDENT) {
      const enr = App.DB.get('enrollments').find(function(e){ return e.studentId === user.relatedId && e.status==='Activa'; });
      if(enr) {
        filtered = list.filter(function(s){ return enr.subjectIds.indexOf(s.id) !== -1; });
      } else {
        filtered = [];
      }
    } else if(user && (user.role === AuthModule.ROLES.TEACHER || user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES)) {
      filtered = [];
    }
    const careerFilter = document.getElementById('filter-subject-career').value;
    const search = document.getElementById('search-subjects').value.toLowerCase();
    if(careerFilter) filtered = filtered.filter(function(s){ return s.career === careerFilter; });
    if(search) filtered = filtered.filter(function(s){ return (s.code+s.name+s.career).toLowerCase().indexOf(search) !== -1; });

    populateCareerFilter(list);

    const faculties = App.DB.get('faculties');
    const careers = App.DB.get('careers');
    const teachers = App.DB.get('teachers');
    const facultyMap = {};
    faculties.forEach(function(f){ facultyMap[f.id] = f.name; });
    const careerMap = {};
    careers.forEach(function(c){ careerMap[c.id] = c.name; });
    const teacherMap = {};
    teachers.forEach(function(t){ teacherMap[t.id] = t.name; });

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📚</div><h3>Sin asignaturas</h3></div></td></tr>';
    } else {
      filtered.forEach(function(s) {
        const canEdit = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
        const actions = canEdit ? '<button class="btn btn-sm btn-secondary" onclick="SubjectsModule.openEdit(\''+s.id+'\')">✏️</button><button class="btn btn-sm btn-danger" onclick="SubjectsModule.deleteSubject(\''+s.id+'\')">🗑️</button>' : '';
        html += '<tr><td>'+App.escapeHtml(s.code)+'</td><td>'+App.escapeHtml(s.name)+'</td><td>'+s.credits+'</td>' +
          '<td>'+(facultyMap[s.facultyId] ? App.escapeHtml(facultyMap[s.facultyId]) : 'N/A')+'</td>' +
          '<td>'+(careerMap[s.careerId] ? App.escapeHtml(careerMap[s.careerId]) : 'N/A')+'</td>' +
          '<td>'+(s.teacherId && teacherMap[s.teacherId] ? App.escapeHtml(teacherMap[s.teacherId]) : 'N/A')+'</td>' +
          '<td class="actions-cell">'+actions+'</td></tr>';
      });
    }
    document.getElementById('table-subjects').innerHTML = html;
  }

  function populateCareerFilter(list) {
    const sel = document.getElementById('filter-subject-career');
    const cur = sel.value;
    const careers = [];
    list.forEach(function(s) { if(careers.indexOf(s.career)===-1) careers.push(s.career); });
    let html = '<option value="">Todas las carreras</option>';
    careers.forEach(function(c) { html += '<option value="'+App.escapeHtml(c)+'"'+(cur===c?' selected':'')+'>'+App.escapeHtml(c)+'</option>'; });
    sel.innerHTML = html;
  }

  function search(q) { document.getElementById('search-subjects').value = q; render(); }

  function init() {
    const user = AuthModule.getCurrentUser();
    if(user && (user.role === AuthModule.ROLES.TEACHER || user.role === AuthModule.ROLES.STUDENT || user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES)) {
      const btn = document.getElementById('btn-new-subject');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-subject').addEventListener('click', openNew);
    document.getElementById('filter-subject-career').addEventListener('change', render);
    document.getElementById('search-subjects').addEventListener('input', render);
    render();
  }

  return { init: init, openEdit: openEdit, openNew: openNew, deleteSubject: deleteSubject, search: search, render: render };
})();
