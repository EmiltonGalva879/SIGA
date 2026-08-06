const SchedulesModule = (function() {
  let editingId = null;

  const DAYS = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado'];
  const START_HOUR = 7;
  const END_HOUR = 21;

  function getFormHtml(isEdit, data) {
    data = data || {};
    const subjects = App.DB.get('subjects');
    const teachers = App.DB.get('teachers');
    let subjOpts = '<option value="">Seleccionar</option>';
    subjects.forEach(function(s){ subjOpts += '<option value="'+s.id+'"'+(data.subjectId===s.id?' selected':'')+'>'+App.escapeHtml(s.code+' - '+s.name)+'</option>'; });
    let teachOpts = '<option value="">Seleccionar</option>';
    teachers.forEach(function(t){ teachOpts += '<option value="'+t.id+'"'+(data.teacherId===t.id?' selected':'')+'>'+App.escapeHtml(t.name+' ('+t.specialty+')')+'</option>'; });

    return '<form id="schedule-form">' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Día *</label><select id="sf-day"><option value="">Seleccionar</option>'+DAYS.map(function(d){ return '<option value="'+d+'"'+(data.day===d?' selected':'')+'>'+d+'</option>'; }).join('')+'</select><div class="form-error" id="err-sf-day">Día requerido</div></div>' +
        '<div class="form-group"><label>Aula *</label><input type="text" id="sf-aula" value="'+(App.escapeHtml(data.aula||''))+'" placeholder="Aula 101"><div class="form-error" id="err-sf-aula">Aula requerida</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Hora Inicio *</label><input type="time" id="sf-start" value="'+(data.start||'')+'"><div class="form-error" id="err-sf-start">Hora inicio requerida</div></div>' +
        '<div class="form-group"><label>Hora Fin *</label><input type="time" id="sf-end" value="'+(data.end||'')+'"><div class="form-error" id="err-sf-end">Hora fin requerida y posterior a inicio</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Asignatura *</label><select id="sf-subject">'+subjOpts+'</select><div class="form-error" id="err-sf-subject">Seleccione asignatura</div></div>' +
        '<div class="form-group"><label>Docente *</label><select id="sf-teacher">'+teachOpts+'</select><div class="form-error" id="err-sf-teacher">Seleccione docente</div></div>' +
      '</div>' +
    '</form>';
  }

  function validate(data) {
    let ok = true;
    function showErr(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); if(el) document.getElementById(id).classList.toggle('error', show); }
    if(!data.day) { showErr('sf-day',true); ok=false; } else showErr('sf-day',false);
    if(!data.aula) { showErr('sf-aula',true); ok=false; } else showErr('sf-aula',false);
    if(!data.start) { showErr('sf-start',true); ok=false; } else showErr('sf-start',false);
    if(!data.end || data.end <= data.start) { showErr('sf-end',true); ok=false; } else showErr('sf-end',false);
    if(!data.subjectId) { showErr('sf-subject',true); ok=false; } else showErr('sf-subject',false);
    if(!data.teacherId) { showErr('sf-teacher',true); ok=false; } else showErr('sf-teacher',false);
    return ok;
  }

  function collect() {
    return {
      day: document.getElementById('sf-day').value,
      start: document.getElementById('sf-start').value,
      end: document.getElementById('sf-end').value,
      subjectId: document.getElementById('sf-subject').value,
      teacherId: document.getElementById('sf-teacher').value,
      aula: document.getElementById('sf-aula').value.trim()
    };
  }

  function checkConflict(data, excludeId) {
    const list = App.DB.get('schedules').filter(function(s){ return s.id !== excludeId; });
    return list.find(function(s) {
      if(s.day !== data.day) return false;
      const aStart = timeToMinutes(s.start), aEnd = timeToMinutes(s.end);
      const bStart = timeToMinutes(data.start), bEnd = timeToMinutes(data.end);
      const overlap = (aStart < bEnd && bStart < aEnd);
      if(!overlap) return false;
      if(s.teacherId === data.teacherId) return true;
      if(s.aula === data.aula) return true;
      return false;
    });
  }

  function timeToMinutes(t) {
    const [h,m] = t.split(':').map(Number);
    return h*60+m;
  }

  function openNew() {
    editingId = null;
    App.openModal('Nuevo Horario', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(saveSchedule);
  }

  function openEdit(id) {
    const list = App.DB.get('schedules');
    const s = list.find(function(x){ return x.id === id; });
    if(!s) return;
    editingId = id;
    App.openModal('Editar Horario', getFormHtml(true, s), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(saveSchedule);
  }

  function saveSchedule(confirmed) {
    if(!confirmed) return;
    const data = collect();
    if(!validate(data)) return;
    const conflict = checkConflict(data, editingId);
    if(conflict) {
      const subjects = App.DB.get('subjects');
      const sub = subjects.find(function(s){ return s.id === conflict.subjectId; });
      App.showToast('Conflicto de Horario','El docente o aula ya está ocupado en ese horario ('+(sub?App.escapeHtml(sub.code):'')+' '+conflict.start+'-'+conflict.end+').','error');
      return;
    }
    const list = App.DB.get('schedules');
    if(editingId) {
      const idx = list.findIndex(function(x){ return x.id === editingId; });
      if(idx !== -1) { list[idx] = Object.assign({}, list[idx], data); }
    } else {
      list.push({ id: App.generateId(), date: new Date().toISOString().split('T')[0], ...data });
    }
    App.DB.set('schedules', list);
    App.showToast('Éxito','Horario guardado.','success');
    App.closeModal();
    render();
  }

  function deleteSchedule(id) {
    App.showConfirm('Eliminar Horario','¿Deseas eliminar este horario?').then(function(confirmed) {
      if(!confirmed) return;
      const list = App.DB.get('schedules');
      const filtered = list.filter(function(s){ return s.id !== id; });
      App.DB.set('schedules', filtered);
      App.showToast('Eliminado','Horario eliminado.','success');
      render();
    });
  }

  function render() {
    const list = App.DB.get('schedules');
    const user = AuthModule.getCurrentUser();
    let filtered = list;
    if(user) {
      if(user.role === AuthModule.ROLES.TEACHER) {
        filtered = list.filter(function(s){ return s.teacherId === user.relatedId; });
      } else if(user.role === AuthModule.ROLES.STUDENT) {
        const myEnrollments = App.DB.get('enrollments').filter(function(e){ return e.studentId === user.relatedId && e.status==='Activa'; });
        const mySubjectIds = [];
        myEnrollments.forEach(function(enr){ enr.subjectIds.forEach(function(sid){ if(mySubjectIds.indexOf(sid)===-1) mySubjectIds.push(sid); }); });
        filtered = list.filter(function(s){ return mySubjectIds.indexOf(s.subjectId) !== -1; });
      }
    }

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📅</div><h3>Sin horarios</h3></div></td></tr>';
    } else {
      filtered.forEach(function(s) {
        const sub = App.DB.get('subjects').find(function(x){ return x.id === s.subjectId; });
        const teach = App.DB.get('teachers').find(function(x){ return x.id === s.teacherId; });
        const canEdit = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
        const actions = canEdit ? '<button class="btn btn-sm btn-secondary" onclick="SchedulesModule.openEdit(\''+s.id+'\')">✏️</button><button class="btn btn-sm btn-danger" onclick="SchedulesModule.deleteSchedule(\''+s.id+'\')">🗑️</button>' : '';
        html += '<tr><td>'+s.day+'</td><td>'+s.start+'</td><td>'+s.end+'</td><td>'+(sub?App.escapeHtml(sub.name):'N/A')+'</td><td>'+App.escapeHtml(s.aula)+'</td><td>'+(teach?App.escapeHtml(teach.name):'N/A')+'</td>' +
          '<td class="actions-cell">'+actions+'</td></tr>';
      });
    }
    document.getElementById('table-schedules').innerHTML = html;
    renderCalendar(filtered);
  }

  function renderCalendar(list) {
    list = list || App.DB.get('schedules');
    const grid = document.getElementById('calendar-grid');
    let html = '<div class="cal-header"></div>';
    DAYS.forEach(function(d) { html += '<div class="cal-header">'+d+'</div>'; });

    for(let h = START_HOUR; h < END_HOUR; h++) {
      const label = h+':00';
      html += '<div class="cal-time">'+label+'</div>';
      DAYS.forEach(function(d) {
        const dayEvents = list.filter(function(s) { return s.day === d && timeToMinutes(s.start) >= h*60 && timeToMinutes(s.start) < (h+1)*60; });
        let evHtml = '';
        dayEvents.forEach(function(ev) {
          const sub = App.DB.get('subjects').find(function(x){ return x.id === ev.subjectId; });
          const overlap = list.find(function(o){ return o.id !== ev.id && o.day === ev.day && ((timeToMinutes(o.start) < timeToMinutes(ev.end) && timeToMinutes(ev.start) < timeToMinutes(o.end))); });
          evHtml += '<div class="cal-event'+(overlap?' conflict':'')+'">'+(sub?App.escapeHtml(sub.code):'')+' '+ev.start+'-'+ev.end+' '+App.escapeHtml(ev.aula)+'</div>';
        });
        html += '<div class="cal-cell">'+evHtml+'</div>';
      });
    }
    grid.innerHTML = html;
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    if(user && user.role !== AuthModule.ROLES.ADMIN && user.role !== AuthModule.ROLES.SUPER_ADMIN && user.role !== AuthModule.ROLES.ADMIN_REGISTRO) {
      const btn = document.getElementById('btn-new-schedule');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-schedule').addEventListener('click', openNew);
    render();

    document.querySelectorAll('#section-schedules .tab').forEach(function(tab) {
      tab.addEventListener('click', function() {
        document.querySelectorAll('#section-schedules .tab').forEach(function(t){ t.classList.remove('active'); });
        tab.classList.add('active');
        const target = tab.dataset.tab;
        document.getElementById('tab-schedule-table').style.display = target==='schedule-table' ? 'block' : 'none';
        document.getElementById('tab-schedule-calendar').style.display = target==='schedule-calendar' ? 'block' : 'none';
      });
    });
  }

  return { init: init, openEdit: openEdit, deleteSchedule: deleteSchedule, render: render };
})();
