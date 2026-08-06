const CatalogModule = (function() {
  let currentTab = 'catalog-faculties';

  function renderTabs() {
    document.querySelectorAll('#section-catalog .tab').forEach(function(tab) {
      tab.classList.toggle('active', tab.dataset.tab === currentTab);
    });
    document.getElementById('tab-catalog-faculties').style.display = currentTab === 'catalog-faculties' ? 'block' : 'none';
    document.getElementById('tab-catalog-careers').style.display = currentTab === 'catalog-careers' ? 'block' : 'none';
    document.getElementById('tab-catalog-periods').style.display = currentTab === 'catalog-periods' ? 'block' : 'none';
  }

  function renderFaculties() {
    const list = App.DB.get('faculties');
    const user = AuthModule.getCurrentUser();
    const canEdit = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
    let html = '';
    if(list.length === 0) {
      html = '<tr><td colspan="3"><div class="empty-state"><div class="empty-icon">🏛️</div><h3>Sin facultades</h3></div></td></tr>';
    } else {
      list.forEach(function(f) {
        html += '<tr><td>'+App.escapeHtml(f.name)+'</td><td>'+App.escapeHtml(f.description||'')+'</td>' +
          '<td class="actions-cell">' + (canEdit ? '<button class="btn btn-sm btn-secondary" onclick="CatalogModule.editFaculty(\''+f.id+'\')">✏️</button><button class="btn btn-sm btn-danger" onclick="CatalogModule.deleteFaculty(\''+f.id+'\')">🗑️</button>' : '') + '</td></tr>';
      });
    }
    document.getElementById('table-faculties').innerHTML = html;
  }

  function renderCareers() {
    const list = App.DB.get('careers');
    const faculties = App.DB.get('faculties');
    const facultyMap = {};
    faculties.forEach(function(f){ facultyMap[f.id] = f.name; });
    const user = AuthModule.getCurrentUser();
    const canEdit = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
    let html = '';
    if(list.length === 0) {
      html = '<tr><td colspan="4"><div class="empty-state"><div class="empty-icon">🎓</div><h3>Sin carreras</h3></div></td></tr>';
    } else {
      list.forEach(function(c) {
        html += '<tr><td>'+App.escapeHtml(c.name)+'</td><td>'+(facultyMap[c.facultyId] ? App.escapeHtml(facultyMap[c.facultyId]) : 'N/A')+'</td><td>'+(c.duration||'')+'</td>' +
          '<td class="actions-cell">' + (canEdit ? '<button class="btn btn-sm btn-secondary" onclick="CatalogModule.editCareer(\''+c.id+'\')">✏️</button><button class="btn btn-sm btn-danger" onclick="CatalogModule.deleteCareer(\''+c.id+'\')">🗑️</button>' : '') + '</td></tr>';
      });
    }
    document.getElementById('table-careers').innerHTML = html;
  }

  function closePeriod(id) {
    App.showConfirm('Cerrar Periodo','Al cerrar el periodo se moverán las asignaturas al historial académico y no se podrán modificar calificaciones. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      const list = App.DB.get('periods');
      const idx = list.findIndex(function(p){ return p.id === id; });
      if(idx !== -1) {
        list[idx].status = 'Cerrado';
        App.DB.set('periods', list);
        moveEnrollmentsToHistory(id);
        App.showToast('Periodo cerrado','Las matrículas se movieron al historial académico.','success');
        render();
      }
    });
  }

  function moveEnrollmentsToHistory(periodId) {
    const enrollments = App.DB.get('enrollments').filter(function(e){ return e.periodId === periodId && e.status === 'Activa'; });
    const grades = App.DB.get('grades');
    const history = App.DB.get('academic_history');
    
    enrollments.forEach(function(enr) {
      const student = App.DB.get('students').find(function(s){ return s.id === enr.studentId; });
      enr.subjectIds.forEach(function(sid) {
        const subject = App.DB.get('subjects').find(function(s){ return s.id === sid; });
        const schedule = App.DB.get('schedules').find(function(s){ return s.subjectId === sid; });
        const teacher = schedule ? App.DB.get('teachers').find(function(t){ return t.id === schedule.teacherId; }) : null;
        const grade = grades.find(function(g){ return g.studentId === enr.studentId; });
        const gradeItem = grade ? grade.items.find(function(it){ return it.subjectId === sid; }) : null;
        const avg = gradeItem ? gradeItem.avg : null;
        const status = avg !== null ? (avg >= 70 ? 'Aprobado' : 'Reprobado') : 'Sin calificar';
        
        history.push({
          id: App.generateId(),
          studentId: enr.studentId,
          subjectId: sid,
          subjectCode: subject ? subject.code : '',
          subjectName: subject ? subject.name : '',
          credits: subject ? subject.credits : 0,
          teacherId: teacher ? teacher.id : null,
          teacherName: teacher ? teacher.name : '',
          periodId: periodId,
          avg: avg,
          status: status,
          date: new Date().toISOString().split('T')[0]
        });
      });
    });
    
    App.DB.set('academic_history', history);
    
    const updatedEnrollments = App.DB.get('enrollments').map(function(e) {
      if(e.periodId === periodId && e.status === 'Activa') {
        return Object.assign({}, e, { status: 'Historial' });
      }
      return e;
    });
    App.DB.set('enrollments', updatedEnrollments);
  }

  function renderPeriods() {
    const list = App.DB.get('periods');
    const user = AuthModule.getCurrentUser();
    const canEdit = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
    let html = '';
    if(list.length === 0) {
      html = '<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">📅</div><h3>Sin períodos</h3></div></td></tr>';
    } else {
      list.forEach(function(p) {
        html += '<tr><td>'+App.escapeHtml(p.name)+'</td><td>'+(p.start||'')+'</td><td>'+(p.end||'')+'</td><td><span class="badge '+(p.status==='Activo'?'badge-success':'badge-warning')+'">'+p.status+'</span></td>' +
          '<td class="actions-cell">' + (canEdit ? '<button class="btn btn-sm btn-secondary" onclick="CatalogModule.editPeriod(\''+p.id+'\')">✏️</button>' + (p.status==='Activo' ? '<button class="btn btn-sm btn-warning" onclick="CatalogModule.closePeriod(\''+p.id+'\')">🔒 Cerrar</button>' : '') + '<button class="btn btn-sm btn-danger" onclick="CatalogModule.deletePeriod(\''+p.id+'\')">🗑️</button>' : '') + '</td></tr>';
      });
    }
    document.getElementById('table-periods').innerHTML = html;
  }

  function saveFaculty(confirmed) {
    if(!confirmed) return;
    const name = document.getElementById('cf-name').value.trim();
    const desc = document.getElementById('cf-desc').value.trim();
    if(!name) { App.showToast('Error','Nombre requerido','error'); return; }
    const list = App.DB.get('faculties');
    if(editingFacultyId) {
      const idx = list.findIndex(function(f){ return f.id === editingFacultyId; });
      if(idx !== -1) { list[idx].name = name; list[idx].description = desc; }
    } else {
      list.push({ id: App.generateId(), name: name, description: desc });
    }
    App.DB.set('faculties', list);
    App.showToast('Éxito','Facultad guardada.','success');
    App.closeModal();
    render();
  }

  function saveCareer(confirmed) {
    if(!confirmed) return;
    const name = document.getElementById('cc-name').value.trim();
    const facultyId = document.getElementById('cc-faculty').value;
    const duration = document.getElementById('cc-duration').value.trim();
    if(!name || !facultyId) { App.showToast('Error','Complete los campos','error'); return; }
    const list = App.DB.get('careers');
    if(editingCareerId) {
      const idx = list.findIndex(function(c){ return c.id === editingCareerId; });
      if(idx !== -1) { list[idx].name = name; list[idx].facultyId = facultyId; list[idx].duration = duration; }
    } else {
      list.push({ id: App.generateId(), name: name, facultyId: facultyId, duration: duration });
    }
    App.DB.set('careers', list);
    App.showToast('Éxito','Carrera guardada.','success');
    App.closeModal();
    render();
  }

  function savePeriod(confirmed) {
    if(!confirmed) return;
    const name = document.getElementById('cp-name').value.trim();
    const start = document.getElementById('cp-start').value;
    const end = document.getElementById('cp-end').value;
    const status = document.getElementById('cp-status').value;
    if(!name || !start || !end) { App.showToast('Error','Complete los campos','error'); return; }
    const list = App.DB.get('periods');
    if(editingPeriodId) {
      const idx = list.findIndex(function(p){ return p.id === editingPeriodId; });
      if(idx !== -1) { list[idx].name = name; list[idx].start = start; list[idx].end = end; list[idx].status = status; }
    } else {
      list.push({ id: App.generateId(), name: name, start: start, end: end, status: status });
    }
    App.DB.set('periods', list);
    App.showToast('Éxito','Periodo guardado.','success');
    App.closeModal();
    render();
  }

  let editingFacultyId = null;
  let editingCareerId = null;
  let editingPeriodId = null;

  function openFacultyForm(id) {
    const isEdit = !!id;
    const data = isEdit ? App.DB.get('faculties').find(function(f){ return f.id === id; }) : {};
    editingFacultyId = isEdit ? id : null;
    const html = '<form id="catalog-form">' +
      '<div class="form-group"><label>Nombre *</label><input type="text" id="cf-name" value="'+App.escapeHtml(data.name||'')+'"><div class="form-error" id="err-cf-name">Requerido</div></div>' +
      '<div class="form-group"><label>Descripción</label><textarea id="cf-desc" rows="3">'+App.escapeHtml(data.description||'')+'</textarea></div>' +
    '</form>';
    App.openModal(isEdit ? 'Editar Facultad' : 'Nueva Facultad', html, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(saveFaculty);
  }

  function openCareerForm(id) {
    const isEdit = !!id;
    const data = isEdit ? App.DB.get('careers').find(function(c){ return c.id === id; }) : {};
    editingCareerId = isEdit ? id : null;
    const faculties = App.DB.get('faculties');
    let opts = '<option value="">Seleccionar</option>';
    faculties.forEach(function(f){ opts += '<option value="'+f.id+'"'+(data.facultyId===f.id?' selected':'')+'>'+App.escapeHtml(f.name)+'</option>'; });
    const html = '<form id="catalog-form">' +
      '<div class="form-group"><label>Nombre *</label><input type="text" id="cc-name" value="'+App.escapeHtml(data.name||'')+'"><div class="form-error" id="err-cc-name">Requerido</div></div>' +
      '<div class="form-group"><label>Facultad *</label><select id="cc-faculty">'+opts+'</select><div class="form-error" id="err-cc-faculty">Requerido</div></div>' +
      '<div class="form-group"><label>Duración</label><input type="text" id="cc-duration" value="'+App.escapeHtml(data.duration||'')+'" placeholder="Ej: 10 cuatrimestres"></div>' +
    '</form>';
    App.openModal(isEdit ? 'Editar Carrera' : 'Nueva Carrera', html, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(saveCareer);
  }

  function openPeriodForm(id) {
    const isEdit = !!id;
    const data = isEdit ? App.DB.get('periods').find(function(p){ return p.id === id; }) : {};
    editingPeriodId = isEdit ? id : null;
    const html = '<form id="catalog-form">' +
      '<div class="form-group"><label>Nombre *</label><input type="text" id="cp-name" value="'+App.escapeHtml(data.name||'')+'"><div class="form-error" id="err-cp-name">Requerido</div></div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Fecha Inicio *</label><input type="date" id="cp-start" value="'+(data.start||'')+'"><div class="form-error" id="err-cp-start">Requerido</div></div>' +
        '<div class="form-group"><label>Fecha Fin *</label><input type="date" id="cp-end" value="'+(data.end||'')+'"><div class="form-error" id="err-cp-end">Requerido</div></div>' +
      '</div>' +
      '<div class="form-group"><label>Estado</label><select id="cp-status"><option value="Activo"'+(data.status==='Activo'?' selected':'')+'>Activo</option><option value="Cerrado"'+(data.status==='Cerrado'?' selected':'')+'>Cerrado</option></select></div>' +
    '</form>';
    App.openModal(isEdit ? 'Editar Periodo' : 'Nuevo Periodo', html, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(savePeriod);
  }

  function deleteFaculty(id) {
    App.showConfirm('Eliminar Facultad','Esta acción es irreversible. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('faculties');
      list = list.filter(function(f){ return f.id !== id; });
      App.DB.set('faculties', list);
      App.showToast('Eliminado','Facultad eliminada.','success');
      render();
    });
  }

  function deleteCareer(id) {
    App.showConfirm('Eliminar Carrera','Esta acción es irreversible. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('careers');
      list = list.filter(function(c){ return c.id !== id; });
      App.DB.set('careers', list);
      App.showToast('Eliminado','Carrera eliminada.','success');
      render();
    });
  }

  function deletePeriod(id) {
    App.showConfirm('Eliminar Periodo','Esta acción es irreversible. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('periods');
      list = list.filter(function(p){ return p.id !== id; });
      App.DB.set('periods', list);
      App.showToast('Eliminado','Periodo eliminado.','success');
      render();
    });
  }

  function setTab(tab) {
    currentTab = tab;
  }

  function render() {
    renderTabs();
    if(currentTab === 'catalog-faculties') renderFaculties();
    else if(currentTab === 'catalog-careers') renderCareers();
    else if(currentTab === 'catalog-periods') renderPeriods();
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    const canManage = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
    if(!canManage) {
      const btns = document.querySelectorAll('#section-catalog .btn-primary');
      btns.forEach(function(btn) { btn.style.display = 'none'; });
    }
    document.querySelectorAll('#section-catalog .tab').forEach(function(tab) {
      tab.addEventListener('click', function() {
        document.querySelectorAll('#section-catalog .tab').forEach(function(t){ t.classList.remove('active'); });
        tab.classList.add('active');
        currentTab = tab.dataset.tab;
        render();
      });
    });
    document.getElementById('btn-new-faculty').addEventListener('click', function(){ openFacultyForm(); });
    document.getElementById('btn-new-career').addEventListener('click', function(){ openCareerForm(); });
    document.getElementById('btn-new-period').addEventListener('click', function(){ openPeriodForm(); });
    render();
  }

  return { init: init, render: render, setTab: setTab, editFaculty: openFacultyForm, deleteFaculty: deleteFaculty, editCareer: openCareerForm, deleteCareer: deleteCareer, editPeriod: openPeriodForm, deletePeriod: deletePeriod, closePeriod: closePeriod };
})();
