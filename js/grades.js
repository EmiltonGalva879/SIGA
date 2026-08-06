const GradesModule = (function() {
  let currentStudentId = null;

  function populateStudentSelect() {
    const sel = document.getElementById('select-grade-student');
    const user = AuthModule.getCurrentUser();
    sel.innerHTML = '<option value="">Seleccionar estudiante</option>';
    sel.disabled = false;

    if(AuthModule.isAdmin() || AuthModule.isSuperAdmin()) {
      App.DB.get('students').forEach(function(s) {
        sel.innerHTML += '<option value="'+s.id+'">'+App.escapeHtml(s.firstName+' '+s.lastName+' ('+s.enrollment+')')+'</option>';
      });
    } else if(AuthModule.isStudent()) {
      const me = App.DB.get('students').find(function(st){ return st.id === user.relatedId; });
      if(me) {
        sel.innerHTML = '<option value="">Seleccionar estudiante</option>';
        sel.innerHTML += '<option value="'+me.id+'" selected>' + App.escapeHtml(me.firstName+' '+me.lastName+' ('+me.enrollment+')') + '</option>';
        currentStudentId = me.id;
        sel.disabled = true;
      }
    } else if(AuthModule.isTeacher()) {
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      const students = App.DB.get('students');
      const seen = {};
      students.forEach(function(st) {
        const enr = App.DB.get('enrollments').filter(function(e){ return e.studentId === st.id && e.status==='Activa'; });
        const hasMySubject = enr.some(function(e){ return e.subjectIds.some(function(sid){ return mySubjects.indexOf(sid) !== -1; }); });
        if(hasMySubject && !seen[st.id]) {
          seen[st.id] = true;
          sel.innerHTML += '<option value="'+st.id+'">'+App.escapeHtml(st.firstName+' '+st.lastName+' ('+st.enrollment+')')+'</option>';
        }
      });
    }
  }

  function renderGradesTable() {
    const tbody = document.getElementById('table-grades');
    if(!currentStudentId) { tbody.innerHTML = ''; return; }
    const student = App.DB.get('students').find(function(s){ return s.id === currentStudentId; });
    const enrollments = App.DB.get('enrollments').filter(function(e){ return e.studentId === currentStudentId && e.status==='Activa'; });
    const subjects = App.DB.get('subjects');
    const grades = App.DB.get('grades');
    let studentGrades = grades.find(function(g){ return g.studentId === currentStudentId; });

    if(!enrollments || enrollments.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state"><p>El estudiante no tiene asignaturas matriculadas activas.</p></div></td></tr>';
      document.getElementById('grade-avg-display').textContent = '';
      return;
    }

    const user = AuthModule.getCurrentUser();
    const isStudentView = user && user.role === AuthModule.ROLES.STUDENT;
    const isPublished = studentGrades && studentGrades.published;

    if(isStudentView && !isPublished) {
      tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📊</div><h3>Calificaciones no publicadas</h3><p>Las calificaciones aún no han sido publicadas por el docente. Por favor, espera a que sean publicadas.</p></div></td></tr>';
      document.getElementById('grade-avg-display').textContent = '';
      return;
    }

    const canEdit = !isStudentView;
    let html = '';
    let sumAvg = 0, cntAvg = 0;
    enrollments.forEach(function(enr) {
      enr.subjectIds.forEach(function(sid) {
        const sub = subjects.find(function(s){ return s.id === sid; });
        if(!sub) return;
        let pg = studentGrades ? studentGrades.items.find(function(g){ return g.subjectId === sid; }) : null;
        const p1 = pg ? pg.p1 : '';
        const p2 = pg ? pg.p2 : '';
        const p3 = pg ? pg.p3 : '';
        const pf = pg ? pg.exam : '';
        let avg = pg ? pg.avg : null;
        const status = avg !== null ? (avg >= 70 ? 'Aprobado' : 'Reprobado') : '';
        const avgDisplay = avg !== null ? avg.toFixed(1)+'%' : '-';
        if(avg !== null) { sumAvg += avg; cntAvg++; }

        const readOnly = !canEdit;
        const inputStyle = readOnly ? 'background:#f8f9fa;cursor:not-allowed;' : '';
        
        html += '<tr>' +
          '<td><strong>'+App.escapeHtml(sub.name)+'</strong><br><small>'+App.escapeHtml(sub.code)+'</small></td>' +
          '<td><input type="number" class="form-control grade-input" data-sub="'+sid+'" data-field="p1" value="'+(p1!==''?p1:'')+'" min="0" max="100" style="width:80px;'+inputStyle+'"'+(readOnly?' readonly':'')+'></td>' +
          '<td><input type="number" class="form-control grade-input" data-sub="'+sid+'" data-field="p2" value="'+(p2!==''?p2:'')+'" min="0" max="100" style="width:80px;'+inputStyle+'"'+(readOnly?' readonly':'')+'></td>' +
          '<td><input type="number" class="form-control grade-input" data-sub="'+sid+'" data-field="p3" value="'+(p3!==''?p3:'')+'" min="0" max="100" style="width:80px;'+inputStyle+'"'+(readOnly?' readonly':'')+'></td>' +
          '<td><input type="number" class="form-control grade-input" data-sub="'+sid+'" data-field="exam" value="'+(pf!==''?pf:'')+'" min="0" max="100" style="width:80px;'+inputStyle+'"'+(readOnly?' readonly':'')+'></td>' +
          '<td><span id="avg-'+sid+'">'+avgDisplay+'</span></td>' +
          '<td><span class="badge '+(status==='Aprobado'?'badge-success':'badge-danger')+'">'+status+'</span></td>' +
        '</tr>';
      });
    });

    tbody.innerHTML = html;
    document.getElementById('grade-avg-display').textContent = cntAvg > 0 ? 'Promedio General: '+(sumAvg/cntAvg).toFixed(1)+'%' : '';
  }

  function calculateRow(subjectId, changedField) {
    const row = document.querySelector('.grade-input[data-sub="'+subjectId+'"]');
    if(!row) return;
    const inputs = document.querySelectorAll('.grade-input[data-sub="'+subjectId+'"]');
    let p1=0,p2=0,p3=0,exam=0;
    inputs.forEach(function(inp) {
      const v = parseFloat(inp.value);
      if(inp.dataset.field === 'p1') p1 = isNaN(v)?0:v;
      if(inp.dataset.field === 'p2') p2 = isNaN(v)?0:v;
      if(inp.dataset.field === 'p3') p3 = isNaN(v)?0:v;
      if(inp.dataset.field === 'exam') exam = isNaN(v)?0:v;
    });
    const avg = ((p1*0.20)+(p2*0.20)+(p3*0.20)+(exam*0.40));
    const avgEl = document.getElementById('avg-'+subjectId);
    if(avgEl) avgEl.textContent = avg > 0 || (p1===0 && p2===0 && p3===0 && exam===0) ? avg.toFixed(1)+'%' : avg.toFixed(1)+'%';
  }

  function saveGrades() {
    if(!currentStudentId) return;
    const user = AuthModule.getCurrentUser();
    if(user.role === AuthModule.ROLES.STUDENT) {
      App.showToast('Acceso denegado','No tienes permisos para guardar calificaciones.','warning');
      return;
    }

    if(user.role === AuthModule.ROLES.TEACHER) {
      const enrollments = App.DB.get('enrollments').filter(function(e){ return e.studentId === currentStudentId && e.status==='Activa'; });
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      const hasAccess = enrollments.some(function(e){ return e.subjectIds.some(function(sid){ return mySubjects.indexOf(sid) !== -1; }); });
      if(!hasAccess) {
        App.showToast('Acceso denegado','Solo puedes guardar calificaciones de tus propios estudiantes.','warning');
        return;
      }
    }

    const enrollments = App.DB.get('enrollments').filter(function(e){ return e.studentId === currentStudentId && e.status==='Activa'; });
    const subjects = App.DB.get('subjects');
    let items = [];
    enrollments.forEach(function(enr) {
      enr.subjectIds.forEach(function(sid) {
        const inputs = document.querySelectorAll('.grade-input[data-sub="'+sid+'"]');
        let p1=null,p2=null,p3=null,exam=null;
        inputs.forEach(function(inp) {
          const v = parseFloat(inp.value);
          if(inp.dataset.field === 'p1') p1 = isNaN(v)?null:v;
          if(inp.dataset.field === 'p2') p2 = isNaN(v)?null:v;
          if(inp.dataset.field === 'p3') p3 = isNaN(v)?null:v;
          if(inp.dataset.field === 'exam') exam = isNaN(v)?null:v;
        });
        if(p1!==null && p2!==null && p3!==null && exam!==null) {
          const avg = (p1*0.20)+(p2*0.20)+(p3*0.20)+(exam*0.40);
          items.push({ subjectId: sid, p1:p1, p2:p2, p3:p3, exam:exam, avg: parseFloat(avg.toFixed(2)) });
        }
      });
    });

    if(items.length === 0) {
      App.showToast('Advertencia','Complete al menos una fila de calificaciones antes de guardar.','warning');
      return;
    }

    let list = App.DB.get('grades').filter(function(g){ return g.studentId !== currentStudentId; });
    list.push({ id: App.generateId(), studentId: currentStudentId, items: items, date: new Date().toISOString().split('T')[0], published: false });
    App.DB.set('grades', list);
    App.showToast('Éxito','Calificaciones guardadas. Publíquelas para que el estudiante las vea.','success');
    renderGradesTable();
  }

  function publishGrades() {
    if(!currentStudentId) return;
    const user = AuthModule.getCurrentUser();
    if(user.role === AuthModule.ROLES.STUDENT) {
      App.showToast('Acceso denegado','No tienes permisos para publicar calificaciones.','warning');
      return;
    }

    const grades = App.DB.get('grades');
    const idx = grades.findIndex(function(g){ return g.studentId === currentStudentId; });
    if(idx === -1) return;

    if(user.role === AuthModule.ROLES.TEACHER) {
      const studentGrades = grades[idx];
      const enrollments = App.DB.get('enrollments').filter(function(e){ return e.studentId === currentStudentId && e.status==='Activa'; });
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      const hasAccess = enrollments.some(function(e){ return e.subjectIds.some(function(sid){ return mySubjects.indexOf(sid) !== -1; }); });
      if(!hasAccess) {
        App.showToast('Acceso denegado','Solo puedes publicar calificaciones de tus propios estudiantes.','warning');
        return;
      }
    }

    grades[idx].published = true;
    App.DB.set('grades', grades);
    App.showToast('Éxito','Calificaciones publicadas. El estudiante ya puede verlas.','success');
    renderGradesTable();
  }

  function render() {
    document.getElementById('grades-form-area').style.display = 'none';
    document.getElementById('grades-empty').style.display = 'block';
    document.getElementById('btn-save-grades').disabled = true;
    currentStudentId = null;
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    
    if(user && user.role === AuthModule.ROLES.STUDENT && user.relatedId) {
      currentStudentId = user.relatedId;
      document.getElementById('select-grade-student').style.display = 'none';
      document.getElementById('btn-save-grades').style.display = 'none';
      document.getElementById('grades-form-area').style.display = 'block';
      document.getElementById('grades-empty').style.display = 'none';
      
      const grades = App.DB.get('grades');
      const studentGrades = grades.find(function(g){ return g.studentId === currentStudentId; });
      
      if(studentGrades && studentGrades.published) {
        renderGradesTable();
      } else {
        document.getElementById('table-grades').innerHTML = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📊</div><h3>Calificaciones no publicadas</h3><p>Las calificaciones aún no han sido publicadas por el docente. Por favor, espera a que sean publicadas.</p></div></td></tr>';
        document.getElementById('grade-avg-display').textContent = '';
      }
    } else if(user && (user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES)) {
      document.getElementById('grades-form-area').style.display = 'none';
      document.getElementById('grades-empty').style.display = 'block';
      document.getElementById('btn-save-grades').disabled = true;
      render();
    } else {
      document.getElementById('select-grade-student').style.display = '';
      document.getElementById('btn-save-grades').style.display = '';
      document.getElementById('btn-save-grades').disabled = true;
      document.getElementById('grades-form-area').style.display = 'none';
      document.getElementById('grades-empty').style.display = 'block';
      
      document.getElementById('select-grade-student').addEventListener('change', function() {
        currentStudentId = this.value || null;
        document.getElementById('grades-form-area').style.display = currentStudentId ? 'block' : 'none';
        document.getElementById('grades-empty').style.display = currentStudentId ? 'none' : 'block';
        document.getElementById('btn-save-grades').disabled = !currentStudentId;
        renderGradesTable();
      });
    }
    
    const toolbar = document.querySelector('#section-grades .toolbar-left');
    const existingPublishBtn = document.getElementById('btn-publish-grades');
    if(existingPublishBtn) existingPublishBtn.remove();
    
    if(user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.TEACHER)) {
      const canPublish = user.role !== AuthModule.ROLES.TEACHER || function() {
        const enrollments = App.DB.get('enrollments').filter(function(e){ return e.status==='Activa'; });
        const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
        return enrollments.some(function(e){ return e.subjectIds.some(function(sid){ return mySubjects.indexOf(sid) !== -1; }); });
      }();
      if(canPublish) {
        const publishBtn = document.createElement('button');
        publishBtn.id = 'btn-publish-grades';
        publishBtn.className = 'btn btn-success';
        publishBtn.textContent = '📢 Publicar Calificaciones';
        publishBtn.style.marginLeft = '8px';
        publishBtn.addEventListener('click', publishGrades);
        toolbar.appendChild(publishBtn);
      }
    }
    
    document.getElementById('btn-save-grades').addEventListener('click', saveGrades);
  }

  return { init: init, render: render };
})();
