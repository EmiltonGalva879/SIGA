const AttendanceModule = (function() {
  let currentSubjectId = '';
  let currentMonth = '';
  let currentTeacherId = null;

  function getDaysInMonth(monthStr) {
    if(!monthStr) return [];
    const parts = monthStr.split('-');
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const date = new Date(year, month - 1, 1);
    const days = [];
    while(date.getMonth() === month - 1) {
      const d = date.getDate();
      const dayOfWeek = date.getDay();
      if(dayOfWeek !== 0 && dayOfWeek !== 6) {
        days.push({
          value: monthStr + '-' + (d < 10 ? '0' + d : d),
          label: d
        });
      }
      date.setDate(date.getDate() + 1);
    }
    return days;
  }

  function getAttendanceMap() {
    const list = App.DB.get('attendance');
    const map = {};
    list.forEach(function(a) {
      const key = a.studentId + '|' + a.subjectId + '|' + a.date;
      map[key] = a.status;
    });
    return map;
  }

  function toggleAttendance(studentId, subjectId, date, currentStatus) {
    const list = App.DB.get('attendance');
    const idx = list.findIndex(function(a){ return a.studentId === studentId && a.subjectId === subjectId && a.date === date; });
    let newStatus = 'Presente';
    if(currentStatus === 'Presente') newStatus = 'Ausente';
    else if(currentStatus === 'Ausente') newStatus = 'Tardanza';
    else if(currentStatus === 'Tardanza') newStatus = 'Presente';
    if(idx !== -1) {
      list[idx].status = newStatus;
    } else {
      list.push({
        id: App.generateId(),
        studentId: studentId,
        subjectId: subjectId,
        date: date,
        status: newStatus
      });
    }
    App.DB.set('attendance', list);
    render();
    renderMonthlyTable();
  }

  function renderMonthlyTable() {
    const user = AuthModule.getCurrentUser();
    if(!user) return;

    const subjects = App.DB.get('subjects');
    let subjectOptions = '<option value="">Seleccionar asignatura</option>';
    if(user.role === AuthModule.ROLES.TEACHER) {
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      subjects.forEach(function(s){ if(mySubjects.indexOf(s.id) !== -1) subjectOptions += '<option value="'+s.id+'">'+App.escapeHtml(s.code+' - '+s.name)+'</option>'; });
    } else {
      subjects.forEach(function(s){ subjectOptions += '<option value="'+s.id+'">'+App.escapeHtml(s.code+' - '+s.name)+'</option>'; });
    }

    const monthInput = document.getElementById('attendance-month');
    if(!currentMonth && monthInput) currentMonth = monthInput.value || new Date().toISOString().slice(0, 7);
    if(monthInput) monthInput.value = currentMonth;
    if(!currentMonth) currentMonth = new Date().toISOString().slice(0, 7);

    const days = getDaysInMonth(currentMonth);
    const attendanceMap = getAttendanceMap();

    let enrollments = App.DB.get('enrollments').filter(function(e){ return e.status === 'Activa'; });
    if(user.role === AuthModule.ROLES.TEACHER) {
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      enrollments = enrollments.filter(function(e){ return e.subjectIds.some(function(sid){ return mySubjects.indexOf(sid) !== -1; }); });
    }
    if(currentSubjectId) enrollments = enrollments.filter(function(e){ return e.subjectIds.indexOf(currentSubjectId) !== -1; });

    const students = App.DB.get('students');
    const studentMap = {};
    students.forEach(function(s){ studentMap[s.id] = s; });

    const seenStudents = {};
    const tableStudents = [];
    enrollments.forEach(function(enr) {
      if(!seenStudents[enr.studentId]) {
        seenStudents[enr.studentId] = true;
        tableStudents.push(enr.studentId);
      }
    });

    const subjectFilter = document.getElementById('filter-attendance-subject');
    if(subjectFilter) {
      if(!subjectFilter.querySelector('option[value=""]')) {
        subjectFilter.innerHTML = '<option value="">Seleccionar asignatura</option>' + subjectFilter.innerHTML.replace('<option value="">Seleccionar asignatura</option>', '');
      }
    }

    let headHtml = '<tr><th>Estudiante</th>';
    days.forEach(function(d) { headHtml += '<th style="min-width:40px;text-align:center;">'+d.label+'</th>'; });
    headHtml += '<th style="text-align:center;">Presentes</th><th style="text-align:center;">Ausentes</th><th style="text-align:center;">Tardanzas</th><th style="text-align:center;">%</th></tr>';

    let bodyHtml = '';
    if(tableStudents.length === 0) {
      bodyHtml = '<tr><td colspan="'+(days.length + 5)+'" style="text-align:center;padding:20px;color:var(--text-secondary);">Sin estudiantes para mostrar en este mes.</td></tr>';
    } else {
      tableStudents.forEach(function(sid) {
        const student = studentMap[sid];
        if(!student) return;
        let presentCount = 0;
        let absentCount = 0;
        let lateCount = 0;
        let rowHtml = '<td style="white-space:nowrap;">'+App.escapeHtml(student.firstName+' '+student.lastName)+'</td>';
        days.forEach(function(d) {
          const status = attendanceMap[sid + '|' + (currentSubjectId || sid) + '|' + d.value] || attendanceMap[sid + '|' + '' + '|' + d.value] || '';
          if(status === 'Presente') { presentCount++; } else if(status === 'Ausente') { absentCount++; } else if(status === 'Tardanza') { lateCount++; }
          const bg = status === 'Presente' ? '#d4edda' : (status === 'Ausente' ? '#f8d7da' : (status === 'Tardanza' ? '#fff3cd' : 'transparent'));
          const textColor = status === 'Presente' ? '#155724' : (status === 'Ausente' ? '#721c24' : (status === 'Tardanza' ? '#856404' : 'inherit'));
          rowHtml += '<td style="text-align:center;cursor:pointer;background:'+bg+';color:'+textColor+';font-weight:600;" onclick="AttendanceModule.toggleAttendance(\''+sid+'\',\''+(currentSubjectId || '')+'\',\''+d.value+'\',\''+status+'\')" title="Clic para cambiar">' +
            (status === 'Presente' ? '✔' : (status === 'Ausente' ? '✖' : (status === 'Tardanza' ? '🕒' : '-'))) +
          '</td>';
        });
        const total = presentCount + absentCount + lateCount;
        const percentage = total > 0 ? Math.round((presentCount / total) * 100) : 0;
        rowHtml += '<td style="text-align:center;font-weight:600;">'+presentCount+'</td>';
        rowHtml += '<td style="text-align:center;font-weight:600;">'+absentCount+'</td>';
        rowHtml += '<td style="text-align:center;font-weight:600;">'+lateCount+'</td>';
        rowHtml += '<td style="text-align:center;font-weight:600;">'+percentage+'%</td>';
        bodyHtml += '<tr>'+rowHtml+'</tr>';
      });
    }

    document.getElementById('attendance-monthly-head').innerHTML = headHtml;
    document.getElementById('attendance-monthly-body').innerHTML = bodyHtml;

    const monthlyContainer = document.getElementById('attendance-monthly-table');
    if(monthlyContainer) {
      monthlyContainer.style.display = tableStudents.length > 0 ? 'table' : 'none';
    }
    const regularContainer = document.getElementById('attendance-regular-container');
    if(regularContainer) {
      regularContainer.style.display = tableStudents.length > 0 ? 'none' : 'block';
    }
  }

  function render() {
    const user = AuthModule.getCurrentUser();
    const subjectFilter = document.getElementById('filter-attendance-subject').value;
    const dateFilter = document.getElementById('filter-attendance-date').value;
    let list = App.DB.get('attendance');

    if(user && user.role === AuthModule.ROLES.TEACHER) {
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      list = list.filter(function(a){ return mySubjects.indexOf(a.subjectId) !== -1; });
    }

    if(subjectFilter) list = list.filter(function(a){ return a.subjectId === subjectFilter; });
    if(dateFilter) list = list.filter(function(a){ return a.date === dateFilter; });

    const students = App.DB.get('students');
    const subjects = App.DB.get('subjects');
    const subjectMap = {};
    subjects.forEach(function(s){ subjectMap[s.id] = s; });
    const studentMap = {};
    students.forEach(function(s){ studentMap[s.id] = s; });

    let html = '';
    if(list.length === 0) {
      html = '<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">✅</div><h3>Sin registros</h3></div></td></tr>';
    } else {
      list.forEach(function(a) {
        const student = studentMap[a.studentId];
        const subject = subjectMap[a.subjectId];
        const canChange = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.TEACHER);
        html += '<tr><td>'+(student ? App.escapeHtml(student.firstName+' '+student.lastName) : 'N/A')+'</td>' +
          '<td>'+(subject ? App.escapeHtml(subject.code+' - '+subject.name) : 'N/A')+'</td>' +
          '<td>'+(a.date||'')+'</td>' +
          '<td><span class="badge '+(a.status==='Presente'?'badge-success':(a.status==='Ausente'?'badge-danger':(a.status==='Tardanza'?'badge-warning':'badge-warning')))+'">'+a.status+'</span></td>' +
          '<td class="actions-cell">'+(canChange ? '<button class="btn btn-sm btn-secondary" onclick="AttendanceModule.toggleStatus(\''+a.id+'\')">Cambiar</button>' : '')+'</td></tr>';
      });
    }
    document.getElementById('table-attendance').innerHTML = html;
  }

  function populateSubjectFilter() {
    const sel = document.getElementById('filter-attendance-subject');
    const user = AuthModule.getCurrentUser();
    const subjects = App.DB.get('subjects');
    let html = '<option value="">Seleccionar asignatura</option>';
    if(user && user.role === AuthModule.ROLES.TEACHER) {
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      subjects.forEach(function(s){ if(mySubjects.indexOf(s.id) !== -1) html += '<option value="'+s.id+'">'+App.escapeHtml(s.code+' - '+s.name)+'</option>'; });
    } else {
      subjects.forEach(function(s){ html += '<option value="'+s.id+'">'+App.escapeHtml(s.code+' - '+s.name)+'</option>'; });
    }
    sel.innerHTML = html;
  }

  function toggleStatus(id) {
    const list = App.DB.get('attendance');
    const idx = list.findIndex(function(a){ return a.id === id; });
    if(idx !== -1) {
      const current = list[idx].status;
      list[idx].status = current === 'Presente' ? 'Ausente' : (current === 'Ausente' ? 'Tardanza' : 'Presente');
      App.DB.set('attendance', list);
      App.showToast('Actualizado','Asistencia actualizada.','success');
      render();
      renderMonthlyTable();
    }
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    const canManage = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.TEACHER);
    if(!canManage) {
      const btn = document.getElementById('btn-daily-attendance');
      if(btn) btn.style.display = 'none';
    }
    currentTeacherId = user ? user.relatedId : null;
    currentMonth = new Date().toISOString().slice(0, 7);
    populateSubjectFilter();
    document.getElementById('filter-attendance-subject').addEventListener('change', function() {
      currentSubjectId = this.value || '';
      renderMonthlyTable();
      render();
    });
    document.getElementById('filter-attendance-date').addEventListener('change', render);
    document.getElementById('btn-daily-attendance').addEventListener('click', renderMonthlyTable);
    const monthInput = document.getElementById('attendance-month');
    if(monthInput) {
      monthInput.addEventListener('change', function() {
        currentMonth = this.value || new Date().toISOString().slice(0, 7);
        renderMonthlyTable();
      });
    }
    renderMonthlyTable();
    render();
  }

  return { init: init, render: render, toggleStatus: toggleStatus, toggleAttendance: toggleAttendance };
})();
