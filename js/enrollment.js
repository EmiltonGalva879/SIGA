const EnrollmentModule = (function() {
  let editingId = null;

  function getFormHtml(isEdit, data) {
    data = data || {};
    const students = App.DB.get('students');
    const subjects = App.DB.get('subjects');
    const careers = App.DB.get('careers');
    const periods = App.DB.get('periods');
    const existing = isEdit ? App.DB.get('enrollments').find(function(e){ return e.id === editingId; }) : null;
    const checked = existing ? existing.subjectIds : [];

    let studOpts = '<option value="">Seleccionar estudiante</option>';
    students.forEach(function(s) { studOpts += '<option value="'+s.id+'"'+(existing && existing.studentId===s.id?' selected':'')+'>'+App.escapeHtml(s.firstName+' '+s.lastName+' ('+s.enrollment+')')+'</option>'; });

    let careerOpts = '<option value="">Seleccionar</option>';
    careers.forEach(function(c){ careerOpts += '<option value="'+c.id+'"'+(existing && existing.careerId===c.id?' selected':'')+'>'+App.escapeHtml(c.name)+'</option>'; });

    let periodOpts = '<option value="">Seleccionar</option>';
    periods.forEach(function(p){ periodOpts += '<option value="'+p.id+'"'+(existing && existing.periodId===p.id?' selected':'')+'>'+App.escapeHtml(p.name+' ('+p.start+' - '+p.end+')')+'</option>'; });

    let subjHtml = '';
    subjects.forEach(function(sub) {
      const isChecked = checked.indexOf(sub.id) !== -1;
      subjHtml += '<label class="checkbox-item'+(isChecked?' checked':'')+'"><input type="checkbox" value="'+sub.id+'"'+(isChecked?' checked':'')+' class="subj-check"> '+App.escapeHtml(sub.code+' - '+sub.name+' ('+sub.credits+' créditos)')+'</label>';
    });

    return '<form id="enrollment-form">' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Estudiante *</label><select id="ef-student">'+studOpts+'</select><div class="form-error" id="err-ef-student">Seleccione un estudiante</div></div>' +
        '<div class="form-group"><label>Carrera *</label><select id="ef-career">'+careerOpts+'</select><div class="form-error" id="err-ef-career">Seleccione una carrera</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Periodo *</label><select id="ef-period">'+periodOpts+'</select><div class="form-error" id="err-ef-period">Seleccione un periodo</div></div>' +
        '<div class="form-group"><label>Créditos totales: <strong id="ef-total-credits">0</strong></label></div>' +
      '</div>' +
      '<div class="form-group"><label>Asignaturas *</label><div class="checkbox-group" id="ef-subjects">'+subjHtml+'</div><div class="form-error" id="err-ef-subjects">Seleccione al menos una asignatura</div></div>' +
      (isEdit ? '<div class="form-group"><label>Estado</label><select id="ef-status"><option value="Activa">Activa</option><option value="Cancelada">Cancelada</option></select></div>' : '') +
    '</form>';
  }

  function setupCheckboxes() {
    document.querySelectorAll('.subj-check').forEach(function(ch) {
      ch.addEventListener('change', updateCredits);
      ch.closest('.checkbox-item').addEventListener('click', function(e) {
        if(e.target !== ch) { ch.checked = !ch.checked; ch.dispatchEvent(new Event('change')); }
      });
    });
    updateCredits();
  }

  function updateCredits() {
    const checks = document.querySelectorAll('.subj-check:checked');
    let total = 0;
    const subjects = App.DB.get('subjects');
    checks.forEach(function(ch) {
      const sub = subjects.find(function(s){ return s.id === ch.value; });
      if(sub) total += sub.credits;
    });
    const el = document.getElementById('ef-total-credits');
    if(el) el.textContent = total;
    return total;
  }

  function validate() {
    let ok = true;
    const studentId = document.getElementById('ef-student').value;
    const careerId = document.getElementById('ef-career').value;
    const periodId = document.getElementById('ef-period').value;
    const checks = document.querySelectorAll('.subj-check:checked');
    if(!studentId) { var el=document.getElementById('err-ef-student'); if(el) el.classList.add('visible'); ok=false; } else { var el=document.getElementById('err-ef-student'); if(el) el.classList.remove('visible'); }
    if(!careerId) { var el=document.getElementById('err-ef-career'); if(el) el.classList.add('visible'); ok=false; } else { var el=document.getElementById('err-ef-career'); if(el) el.classList.remove('visible'); }
    if(!periodId) { var el=document.getElementById('err-ef-period'); if(el) el.classList.add('visible'); ok=false; } else { var el=document.getElementById('err-ef-period'); if(el) el.classList.remove('visible'); }
    if(checks.length === 0) { var el=document.getElementById('err-ef-subjects'); if(el) el.classList.add('visible'); ok=false; } else { var el=document.getElementById('err-ef-subjects'); if(el) el.classList.remove('visible'); }
    return ok;
  }

  function collect() {
    const checks = Array.from(document.querySelectorAll('.subj-check:checked')).map(function(c){ return c.value; });
    const subjects = App.DB.get('subjects');
    let total = 0;
    checks.forEach(function(id) { const sub = subjects.find(function(s){ return s.id === id; }); if(sub) total += sub.credits; });
    return {
      studentId: document.getElementById('ef-student').value,
      careerId: document.getElementById('ef-career').value,
      periodId: document.getElementById('ef-period').value,
      subjectIds: checks,
      totalCredits: total,
      status: document.getElementById('ef-status') ? document.getElementById('ef-status').value : 'Activa'
    };
  }

  function autoGenerateRelatedRecords(enrollmentData) {
    const subjects = App.DB.get('subjects');
    const teachers = App.DB.get('teachers');
    const schedules = App.DB.get('schedules');
    const grades = App.DB.get('grades');
    const student = App.DB.get('students').find(function(s){ return s.id === enrollmentData.studentId; });

    enrollmentData.subjectIds.forEach(function(sid) {
      const subject = subjects.find(function(s){ return s.id === sid; });
      if(!subject) return;

      const teacherId = subject.teacherId || null;
      const teacher = teacherId ? teachers.find(function(t){ return t.id === teacherId; }) : null;

      const hasSchedule = schedules.some(function(s){ return s.subjectId === sid && s.teacherId === teacherId; });
      if(!hasSchedule && teacherId) {
        const days = ['Lunes','Martes','Miércoles','Jueves','Viernes'];
        const day = days[Math.floor(Math.random() * days.length)];
        const startHour = 7 + Math.floor(Math.random() * 10);
        schedules.push({
          id: App.generateId(),
          day: day,
          start: startHour + ':00',
          end: (startHour + 2) + ':00',
          subjectId: sid,
          teacherId: teacherId,
          aula: 'Aula ' + String(100 + Math.floor(Math.random() * 50)),
          date: new Date().toISOString().split('T')[0]
        });
      }

      const existingGrade = grades.find(function(g){ return g.studentId === enrollmentData.studentId; });
      if(existingGrade) {
        if(!existingGrade.items.some(function(it){ return it.subjectId === sid; })) {
          existingGrade.items.push({ subjectId: sid, p1: '', p2: '', p3: '', exam: '', avg: null });
        }
      } else {
        grades.push({
          id: App.generateId(),
          studentId: enrollmentData.studentId,
          items: [{ subjectId: sid, p1: '', p2: '', p3: '', exam: '', avg: null }],
          date: new Date().toISOString().split('T')[0]
        });
      }
    });

    App.DB.set('schedules', schedules);
    App.DB.set('grades', grades);
  }

  function openNew() {
    editingId = null;
    App.openModal('Nueva Matrícula', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      if(!validate()) return;
      const data = collect();
      const list = App.DB.get('enrollments');
      const exists = list.find(function(e){ return e.studentId === data.studentId && e.periodId === data.periodId && e.status === 'Activa'; });
      if(exists) {
        App.showToast('Error','Este estudiante ya tiene una matrícula activa para este periodo.','error');
        return;
      }
      const newEnrollment = {
        id: App.generateId(),
        studentId: data.studentId,
        careerId: data.careerId,
        periodId: data.periodId,
        subjectIds: data.subjectIds,
        totalCredits: data.totalCredits,
        date: new Date().toISOString().split('T')[0],
        status: data.status
      };
      list.push(newEnrollment);
      App.DB.set('enrollments', list);
      autoGenerateRelatedRecords(newEnrollment);
      App.showToast('Éxito','Matrícula creada. Se generaron registros automáticos.','success');
      App.closeModal();
      render();
    });
    setTimeout(setupCheckboxes, 50);
  }

  function openEdit(id) {
    const list = App.DB.get('enrollments');
    const e = list.find(function(x){ return x.id === id; });
    if(!e) return;
    editingId = id;
    App.openModal('Editar Matrícula', getFormHtml(true, e), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      if(!validate()) return;
      const data = collect();
      const list = App.DB.get('enrollments');
      const idx = list.findIndex(function(x){ return x.id === id; });
      if(idx !== -1) {
        list[idx] = Object.assign({}, list[idx], data);
        App.DB.set('enrollments', list);
        autoGenerateRelatedRecords(list[idx]);
        App.showToast('Éxito','Matrícula actualizada.','success');
        App.closeModal();
        render();
      }
    });
    setTimeout(setupCheckboxes, 50);
  }

  function cancelEnrollment(id) {
    App.showConfirm('Cancelar Matrícula','Esta acción cambiará el estado a Cancelada. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      const list = App.DB.get('enrollments');
      const idx = list.findIndex(function(e){ return e.id === id; });
      if(idx !== -1) { list[idx].status = 'Cancelada'; App.DB.set('enrollments', list); App.showToast('Actualizado','Matrícula cancelada.','warning'); render(); }
    });
  }

  function viewEnrollment(id) {
    const list = App.DB.get('enrollments');
    const e = list.find(function(x){ return x.id === id; });
    if(!e) return;
    const student = App.DB.get('students').find(function(s){ return s.id === e.studentId; });
    const subjects = App.DB.get('subjects');
    const careers = App.DB.get('careers');
    const periods = App.DB.get('periods');
    const career = careers.find(function(c){ return c.id === e.careerId; });
    const period = periods.find(function(p){ return p.id === e.periodId; });
    const subjNames = e.subjectIds.map(function(sid) { const s = subjects.find(function(x){ return x.id === sid; }); return s ? App.escapeHtml(s.name+' ('+s.code+')') : 'N/A'; }).join('<br>');
    let html = '<div style="line-height:1.8;">' +
      '<p><strong>Estudiante:</strong> '+(student ? App.escapeHtml(student.firstName+' '+student.lastName) : 'N/A')+'</p>' +
      '<p><strong>Matrícula:</strong> '+(student ? App.escapeHtml(student.enrollment) : 'N/A')+'</p>' +
      '<p><strong>Carrera:</strong> '+(career ? App.escapeHtml(career.name) : 'N/A')+'</p>' +
      '<p><strong>Periodo:</strong> '+(period ? App.escapeHtml(period.name) : 'N/A')+'</p>' +
      '<p><strong>Fecha:</strong> '+(e.date||'N/A')+'</p>' +
      '<p><strong>Estado:</strong> <span class="badge '+(e.status==='Activa'?'badge-success':'badge-warning')+'">'+e.status+'</span></p>' +
      '<p><strong>Créditos totales:</strong> '+e.totalCredits+'</p>' +
      '<p><strong>Asignaturas:</strong><br>'+subjNames+'</p>' +
    '</div>';
    App.openModal('Detalle de Matrícula', html, '<button class="btn btn-secondary" data-action="modal-close">Cerrar</button>');
  }

  function render() {
    const list = App.DB.get('enrollments');
    const statusFilter = document.getElementById('filter-enrollment-status').value;
    let filtered = list;
    if(statusFilter) filtered = filtered.filter(function(e){ return e.status === statusFilter; });

    const user = AuthModule.getCurrentUser();
    if(user) {
      if(user.role === AuthModule.ROLES.STUDENT) {
        filtered = filtered.filter(function(e){ return e.studentId === user.relatedId; });
      } else if(user.role === AuthModule.ROLES.TEACHER) {
        const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
        filtered = filtered.filter(function(e){ return e.subjectIds.some(function(sid){ return mySubjects.indexOf(sid) !== -1; }); });
      }
    }

    const canManage = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="8"><div class="empty-state"><div class="empty-icon">📝</div><h3>Sin matrículas</h3></div></td></tr>';
    } else {
      filtered.forEach(function(e) {
        const student = App.DB.get('students').find(function(s){ return s.id === e.studentId; });
        const subjects = App.DB.get('subjects');
        const careers = App.DB.get('careers');
        const career = careers.find(function(c){ return c.id === e.careerId; });
        let subjStr = [];
        e.subjectIds.forEach(function(sid) { const s = subjects.find(function(x){ return x.id === sid; }); if(s) subjStr.push(App.escapeHtml(s.code)); });
        html += '<tr><td>'+e.id.slice(-6)+'</td><td>'+(student ? App.escapeHtml(student.firstName+' '+student.lastName) : 'N/A')+'</td>' +
          '<td>'+(career ? App.escapeHtml(career.name) : 'N/A')+'</td>' +
          '<td>'+(subjStr.length > 0 ? subjStr.join(', ') : 'N/A')+'</td>' +
          '<td>'+e.totalCredits+'</td><td>'+(e.date||'')+'</td>' +
          '<td><span class="badge '+(e.status==='Activa'?'badge-success':'badge-warning')+'">'+e.status+'</span></td>' +
          '<td class="actions-cell"><button class="btn btn-sm btn-secondary" onclick="EnrollmentModule.viewEnrollment(\''+e.id+'\')">👁️</button>' +
          (canManage && e.status==='Activa' ? '<button class="btn btn-sm btn-secondary" onclick="EnrollmentModule.openEdit(\''+e.id+'\')">✏️</button><button class="btn btn-sm btn-warning" onclick="EnrollmentModule.cancelEnrollment(\''+e.id+'\')">🚫</button>' : '') + '</td></tr>';
      });
    }
    document.getElementById('table-enrollment').innerHTML = html;
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    const canManage = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
    if(!canManage) {
      const btn = document.getElementById('btn-new-enrollment');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-enrollment').addEventListener('click', openNew);
    document.getElementById('filter-enrollment-status').addEventListener('change', render);
    render();
  }

  return { init: init, openEdit: openEdit, cancelEnrollment: cancelEnrollment, viewEnrollment: viewEnrollment, render: render };
})();
