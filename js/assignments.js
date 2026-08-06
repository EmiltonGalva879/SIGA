const AssignmentsModule = (function() {
  let editingId = null;
  let taskFileData = null;
  let submissionFileData = null;

  function getFormHtml(isEdit, data) {
    data = data || {};
    const subjects = App.DB.get('subjects');
    const user = AuthModule.getCurrentUser();
    
    let subjOpts = '<option value="">Seleccionar</option>';
    if(AuthModule.isTeacher()) {
      const mySubjects = App.DB.get('schedules').filter(function(s){ return s.teacherId === user.relatedId; }).map(function(s){ return s.subjectId; });
      subjects.forEach(function(s){ if(mySubjects.indexOf(s.id) !== -1) subjOpts += '<option value="'+s.id+'"'+(data.subjectId===s.id?' selected':'')+'>'+App.escapeHtml(s.code+' - '+s.name)+'</option>'; });
    } else {
      subjects.forEach(function(s){ subjOpts += '<option value="'+s.id+'"'+(data.subjectId===s.id?' selected':'')+'>'+App.escapeHtml(s.code+' - '+s.name)+'</option>'; });
    }

    const currentFile = isEdit && data.taskFile ? '<div style="padding:8px;background:#f1f3f4;border-radius:4px;font-size:13px;margin-bottom:8px;">📎 '+App.escapeHtml(data.taskFile)+'</div>' : '';

    return '<form id="assignment-form">' +
      '<div class="form-group"><label>Título *</label><input type="text" id="af-title" value="'+(App.escapeHtml(data.title||''))+'" placeholder="Título de la tarea"><div class="form-error" id="err-af-title">Título requerido</div></div>' +
      '<div class="form-group"><label>Descripción *</label><textarea id="af-desc" rows="4" placeholder="Instrucciones de la tarea...">'+App.escapeHtml(data.description||'')+'</textarea><div class="form-error" id="err-af-desc">Descripción requerida</div></div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Asignatura *</label><select id="af-subject">'+subjOpts+'</select><div class="form-error" id="err-af-subject">Seleccione asignatura</div></div>' +
        '<div class="form-group"><label>Fecha de entrega *</label><input type="date" id="af-due" value="'+(data.dueDate||'')+'"><div class="form-error" id="err-af-due">Fecha requerida</div></div>' +
      '</div>' +
      '<div class="form-group"><label>Puntuación máxima</label><input type="number" id="af-max-score" value="'+(data.maxScore||100)+'" min="1" max="1000"></div>' +
      '<div class="form-group"><label>Documento de la tarea (PDF, DOC, etc.)</label>' +
        currentFile +
        '<input type="file" id="af-task-file" accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.zip" style="padding:8px;border:1px dashed var(--border);border-radius:4px;cursor:pointer;">' +
        '<small style="color:var(--text-secondary);">Sube el documento que el estudiante debe descargar y completar.</small>' +
      '</div>' +
    '</form>';
  }

  function validate(data) {
    let ok = true;
    function showErr(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); if(el) document.getElementById(id).classList.toggle('error', show); }
    if(!data.title) { showErr('af-title',true); ok=false; } else showErr('af-title',false);
    if(!data.description) { showErr('af-desc',true); ok=false; } else showErr('af-desc',false);
    if(!data.subjectId) { showErr('af-subject',true); ok=false; } else showErr('af-subject',false);
    if(!data.dueDate) { showErr('af-due',true); ok=false; } else showErr('af-due',false);
    return ok;
  }

  function collect() {
    return {
      title: document.getElementById('af-title').value.trim(),
      description: document.getElementById('af-desc').value.trim(),
      subjectId: document.getElementById('af-subject').value,
      dueDate: document.getElementById('af-due').value,
      maxScore: parseInt(document.getElementById('af-max-score').value) || 100
    };
  }

  function readFileAsBase64(file) {
    return new Promise(function(resolve, reject) {
      if(!file) { resolve(null); return; }
      const reader = new FileReader();
      reader.onload = function(e) { resolve(e.target.result); };
      reader.onerror = function() { reject(new Error('Error al leer archivo')); };
      reader.readAsDataURL(file);
    });
  }

  function openNew() {
    editingId = null;
    taskFileData = null;
    App.openModal('Nueva Tarea', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Publicar</button>');
    App.setModalCallback(saveAssignment);
    setupFileInput('af-task-file', function(data) { taskFileData = data; });
  }

  function openEdit(id) {
    const list = App.DB.get('assignments');
    const a = list.find(function(x){ return x.id === id; });
    if(!a) return;
    editingId = id;
    taskFileData = a.taskFileData || null;
    App.openModal('Editar Tarea', getFormHtml(true, a), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(saveAssignment);
    setupFileInput('af-task-file', function(data) { taskFileData = data; });
  }

  function setupFileInput(inputId, callback) {
    setTimeout(function() {
      const input = document.getElementById(inputId);
      if(!input) return;
      input.addEventListener('change', function() {
        const file = input.files[0];
        if(!file) { callback(null); return; }
        if(file.size > 10 * 1024 * 1024) {
          App.showToast('Error','El archivo es muy grande (máximo 10MB)','error');
          input.value = '';
          callback(null);
          return;
        }
        readFileAsBase64(file).then(function(base64) {
          callback({ data: base64, name: file.name, size: file.size, type: file.type });
        }).catch(function() {
          App.showToast('Error','No se pudo leer el archivo','error');
          callback(null);
        });
      });
    }, 100);
  }

  function getFileNameFromBase64(base64) {
    if(!base64) return null;
    const match = base64.match(/data:([^;]+);/);
    const ext = match ? match[1].split('/').pop() : 'bin';
    return 'tarea_' + Date.now() + '.' + ext;
  }

  function saveAssignment(confirmed) {
    if(!confirmed) return;
    const data = collect();
    if(!validate(data)) return;
    const list = App.DB.get('assignments');
    const user = AuthModule.getCurrentUser();
    
    if(editingId) {
      const idx = list.findIndex(function(x){ return x.id === editingId; });
      if(idx !== -1) {
        list[idx].title = data.title;
        list[idx].description = data.description;
        list[idx].subjectId = data.subjectId;
        list[idx].dueDate = data.dueDate;
        list[idx].maxScore = data.maxScore;
        if(taskFileData) {
          list[idx].taskFile = taskFileData.name;
          list[idx].taskFileData = taskFileData.data;
          list[idx].taskFileType = taskFileData.type;
        }
      }
    } else {
      const fileName = taskFileData ? taskFileData.name : ('tarea_' + Date.now() + '.pdf');
      const fileData = taskFileData ? taskFileData.data : null;
      list.push({
        id: App.generateId(),
        title: data.title,
        description: data.description,
        subjectId: data.subjectId,
        dueDate: data.dueDate,
        maxScore: data.maxScore,
        teacherId: user.relatedId,
        status: 'pendiente',
        taskFile: fileName,
        taskFileData: fileData,
        taskFileType: taskFileData ? taskFileData.type : 'application/pdf',
        createdAt: new Date().toISOString().split('T')[0]
      });
    }
    App.DB.set('assignments', list);
    App.showToast('Éxito','Tarea guardada.','success');
    App.closeModal();
    render();
  }

  function deleteAssignment(id) {
    App.showConfirm('Eliminar Tarea','¿Deseas eliminar esta tarea?').then(function(confirmed) {
      if(!confirmed) return;
      const list = App.DB.get('assignments');
      const filtered = list.filter(function(a){ return a.id !== id; });
      App.DB.set('assignments', filtered);
      App.showToast('Eliminado','Tarea eliminada.','success');
      render();
    });
  }

  function downloadTask(id) {
    const list = App.DB.get('assignments');
    const a = list.find(function(x){ return x.id === id; });
    if(!a) return;
    if(a.taskFileData) {
      const link = document.createElement('a');
      link.href = a.taskFileData;
      link.download = a.taskFile || 'tarea.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      App.showToast('Descarga','Archivo descargado.','success');
    } else {
      const content = a.title + '\n\n' + a.description + '\n\nFecha límite: ' + a.dueDate;
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = (a.taskFile || 'tarea') + '.txt';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      App.showToast('Descarga','Tarea descargada.','success');
    }
  }

  function downloadSubmission(id) {
    const list = App.DB.get('assignments');
    const a = list.find(function(x){ return x.id === id; });
    if(!a || !a.submission) return;
    if(a.submission.fileData) {
      const link = document.createElement('a');
      link.href = a.submission.fileData;
      link.download = a.submission.fileName || 'entrega.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      App.showToast('Descarga','Entrega descargada.','success');
    } else {
      const content = 'Tarea: ' + a.title + '\n\nEstudiante: Estudiante\n\nArchivo: ' + (a.submission.fileName || 'N/A') + '\n\nComentario: ' + (a.submission.comment || 'Sin comentario') + '\n\nCalificación: ' + (a.submission.grade !== null ? a.submission.grade + '/' + a.maxScore : 'Sin calificar') + '\n\nRetroalimentación: ' + (a.submission.feedback || 'Sin retroalimentación');
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = (a.submission.fileName || 'entrega') + '.txt';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      App.showToast('Descarga','Entrega descargada.','success');
    }
  }

  function submitAssignment(id) {
    const list = App.DB.get('assignments');
    const a = list.find(function(x){ return x.id === id; });
    if(!a) return;
    
    const today = new Date().toISOString().split('T')[0];
    if(today > a.dueDate) {
      App.showToast('Error','La fecha límite ha pasado. No se puede entregar.','error');
      return;
    }

    const existingFile = a.submission && a.submission.fileData ? '<div style="padding:8px;background:#f1f3f4;border-radius:4px;font-size:13px;margin-bottom:8px;">📎 '+App.escapeHtml(a.submission.fileName||'')+'</div>' : '';

    const modalHtml = '<form id="submission-form">' +
      '<div class="form-group"><label>Archivo de entrega (PDF, DOC, etc.)</label>' +
        existingFile +
        '<input type="file" id="sub-file" accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.zip" style="padding:8px;border:1px dashed var(--border);border-radius:4px;cursor:pointer;">' +
        '<small style="color:var(--text-secondary);">Sube tu tarea completada.</small>' +
      '</div>' +
      '<div class="form-group"><label>Comentario (opcional)</label><textarea id="sub-comment" rows="3" placeholder="Comentarios sobre la entrega...">'+(a.submission ? App.escapeHtml(a.submission.comment || '') : '')+'</textarea></div>' +
    '</form>';
    
    App.openModal('Entregar Tarea', modalHtml, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Entregar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const fileInput = document.getElementById('sub-file');
      const file = fileInput ? fileInput.files[0] : null;
      if(!file && !a.submission) {
        App.showToast('Error','Selecciona un archivo para entregar','error');
        return;
      }
      const comment = document.getElementById('sub-comment').value.trim();
      const idx = list.findIndex(function(x){ return x.id === id; });
      if(idx !== -1) {
        const processSubmission = function(fileData) {
          list[idx].submission = {
            studentId: AuthModule.getCurrentUser().relatedId,
            fileName: file ? file.name : a.submission.fileName,
            fileData: fileData,
            fileType: file ? file.type : a.submission.fileType,
            comment: comment,
            submittedAt: new Date().toISOString().split('T')[0],
            grade: null,
            feedback: ''
          };
          list[idx].status = 'entregada';
          App.DB.set('assignments', list);
          App.showToast('Éxito','Tarea entregada.','success');
          App.closeModal();
          render();
        };
        if(file) {
          readFileAsBase64(file).then(processSubmission).catch(function() {
            App.showToast('Error','No se pudo leer el archivo','error');
          });
        } else {
          processSubmission(a.submission.fileData);
        }
      }
    });
  }

  function replaceSubmission(id) {
    const list = App.DB.get('assignments');
    const a = list.find(function(x){ return x.id === id; });
    if(!a || !a.submission) return;
    
    const today = new Date().toISOString().split('T')[0];
    if(today > a.dueDate) {
      App.showToast('Error','La fecha límite ha pasado. No se puede reemplazar la entrega.','error');
      return;
    }

    const currentFile = a.submission.fileData ? '<div style="padding:8px;background:#f1f3f4;border-radius:4px;font-size:13px;margin-bottom:8px;">📎 '+App.escapeHtml(a.submission.fileName||'')+'</div>' : '';

    const modalHtml = '<form id="submission-form">' +
      '<div class="form-group"><label>Nuevo archivo de entrega</label>' +
        currentFile +
        '<input type="file" id="sub-file" accept=".pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.zip" style="padding:8px;border:1px dashed var(--border);border-radius:4px;cursor:pointer;">' +
        '<small style="color:var(--text-secondary);">Sube el archivo actualizado.</small>' +
      '</div>' +
      '<div class="form-group"><label>Comentario (opcional)</label><textarea id="sub-comment" rows="3" placeholder="Comentarios sobre la entrega...">'+(a.submission ? App.escapeHtml(a.submission.comment || '') : '')+'</textarea></div>' +
    '</form>';
    
    App.openModal('Reemplazar Entrega', modalHtml, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Actualizar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const fileInput = document.getElementById('sub-file');
      const file = fileInput ? fileInput.files[0] : null;
      if(!file) {
        App.showToast('Error','Selecciona un archivo','error');
        return;
      }
      const comment = document.getElementById('sub-comment').value.trim();
      const idx = list.findIndex(function(x){ return x.id === id; });
      if(idx !== -1) {
        readFileAsBase64(file).then(function(base64) {
          list[idx].submission.fileName = file.name;
          list[idx].submission.fileData = base64;
          list[idx].submission.fileType = file.type;
          list[idx].submission.comment = comment;
          list[idx].submission.submittedAt = new Date().toISOString().split('T')[0];
          list[idx].status = 'entregada';
          App.DB.set('assignments', list);
          App.showToast('Éxito','Entrega actualizada.','success');
          App.closeModal();
          render();
        }).catch(function() {
          App.showToast('Error','No se pudo leer el archivo','error');
        });
      }
    });
  }

  function gradeAssignment(id) {
    const list = App.DB.get('assignments');
    const a = list.find(function(x){ return x.id === id; });
    if(!a || !a.submission) return;
    
    const students = App.DB.get('students');
    const student = students.find(function(s){ return s.id === a.submission.studentId; });
    const studentName = student ? App.escapeHtml(student.firstName + ' ' + student.lastName) : 'N/A';
    
    const fileDownloadBtn = a.submission.fileData ? '<button type="button" class="btn btn-sm btn-secondary" onclick="AssignmentsModule.downloadSubmission(\''+a.id+'\')" style="margin-left:8px;">📥 Descargar</button>' : '';
    const taskDownloadBtn = a.taskFileData ? '<button type="button" class="btn btn-sm btn-secondary" onclick="AssignmentsModule.downloadTask(\''+a.id+'\')" style="margin-left:8px;">📥 Ver tarea original</button>' : '';
    
    const modalHtml = '<form id="grade-form">' +
      '<div class="form-group"><label>Estudiante</label><input type="text" value="'+studentName+'" disabled></div>' +
      '<div class="form-group"><label>Archivo entregado</label><div style="padding:8px;background:#f1f3f4;border-radius:4px;font-size:13px;">📎 '+App.escapeHtml(a.submission.fileName||'N/A')+fileDownloadBtn+'</div></div>' +
      '<div class="form-group"><label>Comentario del estudiante</label><div style="padding:8px;background:#f8f9fa;border-radius:4px;font-size:13px;">'+App.escapeHtml(a.submission.comment||'Sin comentario')+'</div></div>' +
      '<div class="form-group"><label>Calificación (0-'+a.maxScore+') *</label><input type="number" id="gf-grade" value="'+(a.submission.grade||'')+'" min="0" max="'+a.maxScore+'" step="0.1"><div class="form-error" id="err-gf-grade">Calificación inválida</div></div>' +
      '<div class="form-group"><label>Retroalimentación</label><textarea id="gf-feedback" rows="4" placeholder="Comentarios para el estudiante...">'+App.escapeHtml(a.submission.feedback||'')+'</textarea></div>' +
    '</form>';
    
    App.openModal('Calificar Tarea', modalHtml, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar Calificación</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const gradeVal = parseFloat(document.getElementById('gf-grade').value);
      if(isNaN(gradeVal) || gradeVal < 0 || gradeVal > a.maxScore) {
        App.showToast('Error','Calificación inválida (0-'+a.maxScore+')','error');
        return;
      }
      const feedback = document.getElementById('gf-feedback').value.trim();
      const idx = list.findIndex(function(x){ return x.id === id; });
      if(idx !== -1) {
        list[idx].submission.grade = gradeVal;
        list[idx].submission.feedback = feedback;
        list[idx].status = 'calificada';
        App.DB.set('assignments', list);
        App.showToast('Éxito','Tarea calificada.','success');
        App.closeModal();
        render();
      }
    });
  }

  function viewSubmission(id) {
    const list = App.DB.get('assignments');
    const a = list.find(function(x){ return x.id === id; });
    if(!a || !a.submission) return;
    
    const downloadBtn = a.submission.fileData ? '<button class="btn btn-sm btn-secondary" onclick="AssignmentsModule.downloadSubmission(\''+a.id+'\')" style="margin-left:8px;">📥 Descargar archivo</button>' : '';
    const taskBtn = a.taskFileData ? '<button class="btn btn-sm btn-secondary" onclick="AssignmentsModule.downloadTask(\''+a.id+'\')" style="margin-left:8px;">📥 Ver tarea original</button>' : '';
    
    let html = '<div style="line-height:1.8;">' +
      '<p><strong>Tarea:</strong> '+App.escapeHtml(a.title)+'</p>' +
      '<p><strong>Archivo entregado:</strong> '+App.escapeHtml(a.submission.fileName||'N/A')+' '+downloadBtn+'</p>' +
      '<p><strong>Fecha de entrega:</strong> '+App.escapeHtml(a.submission.submittedAt||'N/A')+'</p>' +
      '<p><strong>Comentario del estudiante:</strong> '+App.escapeHtml(a.submission.comment||'Sin comentario')+'</p>';
    
    if(a.status === 'calificada') {
      html += '<hr style="margin:12px 0;border-color:var(--border);">' +
        '<p><strong>Calificación:</strong> <span style="font-size:18px;font-weight:700;color:var(--primary);">'+a.submission.grade+'</span> / '+a.maxScore+'</p>' +
        '<p><strong>Retroalimentación:</strong> '+App.escapeHtml(a.submission.feedback||'Sin comentarios')+'</p>';
    } else {
      html += '<p><em>Esta tarea aún no ha sido calificada.</em></p>';
    }
    html += '</div>';
    
    App.openModal('Detalle de Entrega', html, '<button class="btn btn-secondary" data-action="modal-close">Cerrar</button>');
  }

  function render() {
    const list = App.DB.get('assignments');
    const user = AuthModule.getCurrentUser();
    let filtered = list;

    if(user.role === AuthModule.ROLES.STUDENT) {
      filtered = list.filter(function(a){ return isMySubject(a.subjectId); });
    } else if(user.role === AuthModule.ROLES.TEACHER) {
      filtered = list.filter(function(a){ return a.teacherId === user.relatedId; });
    }

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">📝</div><h3>Sin tareas</h3><p>Crea una nueva tarea para comenzar.</p></div></td></tr>';
    } else {
      const students = App.DB.get('students');
      const subjects = App.DB.get('subjects');
      filtered.forEach(function(a) {
        const sub = subjects.find(function(s){ return s.id === a.subjectId; });
        const teacher = App.DB.get('teachers').find(function(t){ return t.id === a.teacherId; });
        const statusBadge = a.status==='pendiente'?'badge-warning':(a.status==='entregada'?'badge-info':'badge-success');
        const today = new Date().toISOString().split('T')[0];
        const overdue = a.status === 'pendiente' && today > a.dueDate;
        const displayStatus = overdue ? 'vencida' : a.status;
        
        let actions = '';
        if(user.role === AuthModule.ROLES.STUDENT) {
          if(a.status === 'pendiente') {
            actions += '<button class="btn btn-sm btn-primary" onclick="AssignmentsModule.downloadTask(\''+a.id+'\')">📥 Descargar</button> ';
            actions += '<button class="btn btn-sm btn-success" onclick="AssignmentsModule.submitAssignment(\''+a.id+'\')">Entregar</button>';
          } else if(a.status === 'entregada') {
            actions += '<span class="badge badge-info">Entregada</span> ';
            actions += '<button class="btn btn-sm btn-secondary" onclick="AssignmentsModule.replaceSubmission(\''+a.id+'\')">Reemplazar</button> ';
            actions += '<button class="btn btn-sm btn-secondary" onclick="AssignmentsModule.viewSubmission(\''+a.id+'\')">Ver</button>';
          } else if(a.status === 'calificada') {
            actions += '<span class="badge badge-success">'+(a.submission.grade||'')+'/'+a.maxScore+'</span> ';
            actions += '<button class="btn btn-sm btn-secondary" onclick="AssignmentsModule.viewSubmission(\''+a.id+'\')">Ver</button>';
          } else if(a.status === 'vencida') {
            actions += '<span class="badge badge-danger">Vencida</span>';
          }
        } else if(user.role === AuthModule.ROLES.TEACHER || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.SUPER_ADMIN) {
          if(a.status === 'entregada') {
            actions += '<button class="btn btn-sm btn-success" onclick="AssignmentsModule.gradeAssignment(\''+a.id+'\')">Calificar</button>';
          }
          actions += '<button class="btn btn-sm btn-secondary" onclick="AssignmentsModule.openEdit(\''+a.id+'\')">✏️</button>';
          actions += '<button class="btn btn-sm btn-danger" onclick="AssignmentsModule.deleteAssignment(\''+a.id+'\')">🗑️</button>';
        }

        const fileInfo = a.taskFile ? '<br><small style="color:var(--text-secondary);">📎 '+App.escapeHtml(a.taskFile)+'</small>' : '';

        html += '<tr><td><strong>'+App.escapeHtml(a.title)+'</strong>'+fileInfo+'<br><small>'+App.escapeHtml(a.description.substring(0,100))+(a.description.length>100?'...':'')+'</small></td>' +
          '<td>'+(sub?App.escapeHtml(sub.name):'N/A')+'</td>' +
          '<td>'+(teacher?App.escapeHtml(teacher.name):'N/A')+'</td>' +
          '<td>'+(a.dueDate||'')+'</td>' +
          '<td><span class="badge '+(overdue?'badge-danger':statusBadge)+'">'+displayStatus+'</span></td>' +
          '<td class="actions-cell">'+actions+'</td></tr>';
      });
    }
    document.getElementById('table-assignments').innerHTML = html;
  }

  function isMySubject(subjectId) {
    const user = AuthModule.getCurrentUser();
    if(user.role === AuthModule.ROLES.STUDENT) {
      const enr = App.DB.get('enrollments').find(function(e){ return e.studentId === user.relatedId && e.status==='Activa'; });
      return enr && enr.subjectIds.indexOf(subjectId) !== -1;
    } else if(user.role === AuthModule.ROLES.TEACHER) {
      const sched = App.DB.get('schedules').find(function(s){ return s.teacherId === user.relatedId && s.subjectId === subjectId; });
      return !!sched;
    }
    return false;
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    const canCreate = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.TEACHER);
    if(!canCreate) {
      const btn = document.getElementById('btn-new-assignment');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-assignment').addEventListener('click', openNew);
    render();
  }

  return { init: init, openEdit: openEdit, openNew: openNew, deleteAssignment: deleteAssignment, submitAssignment: submitAssignment, replaceSubmission: replaceSubmission, gradeAssignment: gradeAssignment, viewSubmission: viewSubmission, downloadTask: downloadTask, downloadSubmission: downloadSubmission, render: render, readFileAsBase64: readFileAsBase64, setupFileInput: setupFileInput };
})();
