const StudentsModule = (function() {
  let editingId = null;

  function getFormHtml(isEdit, data) {
    data = data || {};
    return '<form id="student-form">' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Nombre *</label><input type="text" id="sf-fname" value="'+(App.escapeHtml(data.firstName||''))+'" placeholder="Nombre"><div class="form-error" id="err-sf-fname">Ingrese el nombre</div></div>' +
        '<div class="form-group"><label>Apellido *</label><input type="text" id="sf-lname" value="'+(App.escapeHtml(data.lastName||''))+'" placeholder="Apellido"><div class="form-error" id="err-sf-lname">Ingrese el apellido</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Matrícula *</label><input type="text" id="sf-enrollment" value="'+(App.escapeHtml(data.enrollment||''))+'" placeholder="MAT-000001"><div class="form-error" id="err-sf-enrollment">Matrícula requerida y única</div></div>' +
        '<div class="form-group"><label>Carrera *</label><select id="sf-career"><option value="">Seleccionar</option><option value="Ingeniería en Sistemas">Ingeniería en Sistemas</option><option value="Ingeniería Civil">Ingeniería Civil</option><option value="Medicina">Medicina</option><option value="Derecho">Derecho</option><option value="Administración">Administración</option><option value="Psicología">Psicología</option><option value="Arquitectura">Arquitectura</option></select><div class="form-error" id="err-sf-career">Seleccione una carrera</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Correo *</label><input type="email" id="sf-email" value="'+(App.escapeHtml(data.email||''))+'" placeholder="correo@universidad.edu"><div class="form-error" id="err-sf-email">Correo inválido o duplicado</div></div>' +
        '<div class="form-group"><label>Teléfono *</label><input type="tel" id="sf-phone" value="'+(App.escapeHtml(data.phone||''))+'" placeholder="+58 0414-0000000"><div class="form-error" id="err-sf-phone">Teléfono inválido</div></div>' +
      '</div>' +
      '<div class="form-group"><label>Fecha de Nacimiento</label><input type="date" id="sf-dob" value="'+(App.escapeHtml(data.dob||''))+'"><div class="form-error" id="err-sf-dob">Fecha requerida</div></div>' +
    '</form>';
  }

  function validateStudent(data) {
    let ok = true;
    function showErr(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); if(el) document.getElementById(id).classList.toggle('error', show); }
    if(!App.Validators.required(data.firstName)) { showErr('sf-fname',true); ok=false; } else showErr('sf-fname',false);
    if(!App.Validators.required(data.lastName)) { showErr('sf-lname',true); ok=false; } else showErr('sf-lname',false);
    if(!App.Validators.required(data.enrollment)) { showErr('sf-enrollment',true); ok=false; } else {
      const list = App.DB.get('students');
      const dup = list.find(function(s){ return s.enrollment === data.enrollment && s.id !== editingId; });
      if(dup) { showErr('sf-enrollment',true); ok=false; } else showErr('sf-enrollment',false);
    }
    if(!App.Validators.required(data.career)) { showErr('sf-career',true); ok=false; } else showErr('sf-career',false);
    if(!App.Validators.email(data.email)) { showErr('sf-email',true); ok=false; } else {
      const list = App.DB.get('students');
      const dup = list.find(function(s){ return s.email === data.email && s.id !== editingId; });
      if(dup) { showErr('sf-email',true); ok=false; } else showErr('sf-email',false);
    }
    if(!App.Validators.phone(data.phone)) { showErr('sf-phone',true); ok=false; } else showErr('sf-phone',false);
    if(!App.Validators.required(data.dob)) { showErr('sf-dob',true); ok=false; } else showErr('sf-dob',false);
    return ok;
  }

  function collectForm() {
    return {
      firstName: document.getElementById('sf-fname').value.trim(),
      lastName: document.getElementById('sf-lname').value.trim(),
      enrollment: document.getElementById('sf-enrollment').value.trim(),
      career: document.getElementById('sf-career').value,
      email: document.getElementById('sf-email').value.trim(),
      phone: document.getElementById('sf-phone').value.trim(),
      dob: document.getElementById('sf-dob').value
    };
  }

  function openNew() {
    editingId = null;
    App.openModal('Nuevo Estudiante', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const data = collectForm();
      if(!validateStudent(data)) return;
      const list = App.DB.get('students');
      const newStudent = { id: App.generateId(), ...data, status: 'active', createdAt: new Date().toISOString() };
      list.push(newStudent);
      App.DB.set('students', list);
      
      const username = 'estudiante' + Date.now().toString().slice(-4);
      const password = 'est' + Math.floor(Math.random() * 9000 + 1000);
      const userResult = AuthModule.register(username, password, AuthModule.ROLES.STUDENT, data.firstName + ' ' + data.lastName, data.email, newStudent.id);
      
      App.showToast('Éxito','Estudiante creado. Usuario: ' + username + ' / Contraseña: ' + password,'success');
      App.closeModal();
      render();
    });
  }

  function openEdit(id) {
    const list = App.DB.get('students');
    const s = list.find(function(x){ return x.id === id; });
    if(!s) return;
    editingId = id;
    App.openModal('Editar Estudiante', getFormHtml(true, s), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const data = collectForm();
      if(!validateStudent(data)) return;
      const list = App.DB.get('students');
      const idx = list.findIndex(function(x){ return x.id === id; });
      if(idx !== -1) { list[idx] = Object.assign({}, list[idx], data); App.DB.set('students', list); App.showToast('Éxito','Estudiante actualizado.','success'); App.closeModal(); render(); }
    });
  }

  function deleteStudent(id) {
    App.showConfirm('Eliminar Estudiante','Esta acción eliminará al estudiante y todas sus matrículas y calificaciones asociadas. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('students');
      list = list.filter(function(s){ return s.id !== id; });
      App.DB.set('students', list);
      let enr = App.DB.get('enrollments').filter(function(e){ return e.studentId !== id; });
      App.DB.set('enrollments', enr);
      let grades = App.DB.get('grades').filter(function(g){ return g.studentId !== id; });
      App.DB.set('grades', grades);
      let reqs = App.DB.get('requests').filter(function(r){ return r.studentId !== id; });
      App.DB.set('requests', reqs);
      App.showToast('Eliminado','El estudiante fue eliminado correctamente.','success');
      render();
    });
  }

  function render() {
    const list = App.DB.get('students');
    const user = AuthModule.getCurrentUser();
    let filtered = list;
    
    if(user && user.role === AuthModule.ROLES.TEACHER) {
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      const enrolledStudentIds = [];
      App.DB.get('enrollments').forEach(function(e) {
        if(e.status === 'Activa' && e.subjectIds.some(function(sid){ return mySubjects.indexOf(sid) !== -1; })) {
          if(enrolledStudentIds.indexOf(e.studentId) === -1) enrolledStudentIds.push(e.studentId);
        }
      });
      filtered = list.filter(function(s){ return enrolledStudentIds.indexOf(s.id) !== -1; });
    } else if(user && user.role === AuthModule.ROLES.STUDENT) {
      filtered = [];
    } else if(user && (user.role === AuthModule.ROLES.ADMIN_CAJA)) {
      filtered = [];
    }
    
    const careerFilter = document.getElementById('filter-student-career').value;
    const search = document.getElementById('search-students').value.toLowerCase();
    if(careerFilter) filtered = filtered.filter(function(s){ return s.career === careerFilter; });
    if(search) filtered = filtered.filter(function(s){ return (s.firstName+' '+s.lastName+' '+s.enrollment+' '+s.email).toLowerCase().indexOf(search) !== -1; });

    populateCareerFilter(list);

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="8"><div class="empty-state"><div class="empty-icon">👨‍🎓</div><h3>Sin estudiantes</h3><p>No hay estudiantes matriculados en tus materias.</p></div></td></tr>';
    } else {
      filtered.forEach(function(s) {
        const canEdit = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
        const contactActions = (user && user.role === AuthModule.ROLES.TEACHER) ? '<button class="btn btn-sm btn-secondary" onclick="StudentsModule.contactStudent(\''+s.id+'\', \'email\')">📧</button><button class="btn btn-sm btn-secondary" onclick="StudentsModule.contactStudent(\''+s.id+'\', \'phone\')">📞</button>' : '';
        const actions = (canEdit ? '<button class="btn btn-sm btn-secondary" onclick="StudentsModule.openEdit(\''+s.id+'\')">✏️</button><button class="btn btn-sm btn-danger" onclick="StudentsModule.deleteStudent(\''+s.id+'\')">🗑️</button>' : '') + contactActions;
        html += '<tr><td>'+s.id.slice(-6)+'</td><td>'+App.escapeHtml(s.enrollment)+'</td><td>'+App.escapeHtml(s.firstName)+'</td><td>'+App.escapeHtml(s.lastName)+'</td><td>'+App.escapeHtml(s.career)+'</td><td>'+App.escapeHtml(s.email)+'</td><td>'+App.escapeHtml(s.phone)+'</td>' +
          '<td class="actions-cell">'+actions+'</td></tr>';
      });
    }
    document.getElementById('table-students').innerHTML = html;
  }

  function populateCareerFilter(list) {
    const sel = document.getElementById('filter-student-career');
    const cur = sel.value;
    const careers = [];
    list.forEach(function(s) { if(careers.indexOf(s.career)===-1) careers.push(s.career); });
    let html = '<option value="">Todas las carreras</option>';
    careers.forEach(function(c) { html += '<option value="'+App.escapeHtml(c)+'"'+(cur===c?' selected':'')+'>'+App.escapeHtml(c)+'</option>'; });
    sel.innerHTML = html;
  }

  function search(q) {
    document.getElementById('search-students').value = q;
    render();
  }

  function contactStudent(id, type) {
    const student = App.DB.get('students').find(function(s){ return s.id === id; });
    if(!student) return;
    if(type === 'email') {
      window.location.href = 'mailto:' + student.email + '?subject=Contacto desde SIGA&body=Estimado ' + App.escapeHtml(student.firstName) + ', ';
    } else if(type === 'phone') {
      const phone = (student.phone || '').replace(/[^0-9+]/g, '');
      if(phone) {
        window.open('https://wa.me/' + phone + '?text=Hola%20' + encodeURIComponent(student.firstName) + ',%20te%20contacto%20desde%20SIGA.', '_blank');
      } else {
        App.showToast('Error','El estudiante no tiene número de teléfono registrado.','error');
      }
    }
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    if(user && (user.role === AuthModule.ROLES.TEACHER || user.role === AuthModule.ROLES.STUDENT || user.role === AuthModule.ROLES.ADMIN_CAJA)) {
      const btn = document.getElementById('btn-new-student');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-student').addEventListener('click', openNew);
    document.getElementById('filter-student-career').addEventListener('change', render);
    document.getElementById('search-students').addEventListener('input', render);
    render();
  }

  return { init: init, openEdit: openEdit, openNew: openNew, deleteStudent: deleteStudent, search: search, contactStudent: contactStudent, render: render };
})();
