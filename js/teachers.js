const TeachersModule = (function() {
  let editingId = null;

  function getFormHtml(isEdit, data) {
    data = data || {};
    return '<form id="teacher-form">' +
      '<div class="form-group"><label>Nombre *</label><input type="text" id="tf-name" value="'+(App.escapeHtml(data.name||''))+'" placeholder="Nombre completo"><div class="form-error" id="err-tf-name">Nombre requerido</div></div>' +
      '<div class="form-group"><label>Especialidad *</label><input type="text" id="tf-spec" value="'+(App.escapeHtml(data.specialty||''))+'" placeholder="Ej: Matemáticas"><div class="form-error" id="err-tf-spec">Especialidad requerida</div></div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Correo *</label><input type="email" id="tf-email" value="'+(App.escapeHtml(data.email||''))+'" placeholder="docente@universidad.edu"><div class="form-error" id="err-tf-email">Correo inválido o duplicado</div></div>' +
        '<div class="form-group"><label>Teléfono *</label><input type="tel" id="tf-phone" value="'+(App.escapeHtml(data.phone||''))+'" placeholder="+58 0414-0000000"><div class="form-error" id="err-tf-phone">Teléfono inválido</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Foto personal</label><input type="file" id="tf-photo-file" accept="image/*"><div id="photo-preview-container" style="margin-top:8px;">' + (data.photo ? '<img src="'+App.escapeHtml(data.photo)+'" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid var(--border);">' : '<span style="color:var(--text-secondary);font-size:12px;">Sin foto</span>') + '</div></div>' +
        '<div class="form-group"><label>Dirección</label><input type="text" id="tf-address" value="'+(App.escapeHtml(data.address||''))+'" placeholder="Dirección personal"></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Fecha de nacimiento</label><input type="date" id="tf-dob" value="'+(App.escapeHtml(data.birthDate||''))+'"></div>' +
        '<div class="form-group"><label>Oficina</label><input type="text" id="tf-office" value="'+(App.escapeHtml(data.office||''))+'" placeholder="Ej: Oficina 201"></div>' +
      '</div>' +
      '<div class="form-group"><label>Biografía</label><textarea id="tf-bio" rows="3" placeholder="Información personal y profesional breve...">'+(App.escapeHtml(data.bio||''))+'</textarea></div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Horario de oficina</label><input type="text" id="tf-office-hours" value="'+(App.escapeHtml(data.officeHours||''))+'" placeholder="Ej: Lunes 8am-12pm"></div>' +
        '<div class="form-group"><label>Twitter / X</label><input type="url" id="tf-twitter" value="'+(App.escapeHtml(data.twitter||''))+'" placeholder="https://twitter.com/usuario"></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>LinkedIn</label><input type="url" id="tf-linkedin" value="'+(App.escapeHtml(data.linkedin||''))+'" placeholder="https://linkedin.com/in/usuario"></div>' +
        '<div class="form-group"><label>GitHub</label><input type="url" id="tf-github" value="'+(App.escapeHtml(data.github||''))+'" placeholder="https://github.com/usuario"></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Instagram</label><input type="url" id="tf-instagram" value="'+(App.escapeHtml(data.instagram||''))+'" placeholder="https://instagram.com/usuario"></div>' +
        '<div class="form-group"><label>Facebook</label><input type="url" id="tf-facebook" value="'+(App.escapeHtml(data.facebook||''))+'" placeholder="https://facebook.com/usuario"></div>' +
      '</div>' +
    '</form>';
  }

  function validate(data) {
    let ok = true;
    function showErr(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); if(el) document.getElementById(id).classList.toggle('error', show); }
    if(!App.Validators.required(data.name)) { showErr('tf-name',true); ok=false; } else showErr('tf-name',false);
    if(!App.Validators.required(data.specialty)) { showErr('tf-spec',true); ok=false; } else showErr('tf-spec',false);
    if(!App.Validators.email(data.email)) { showErr('tf-email',true); ok=false; } else {
      const list = App.DB.get('teachers');
      const dup = list.find(function(t){ return t.email === data.email && t.id !== editingId; });
      if(dup) { showErr('tf-email',true); ok=false; } else showErr('tf-email',false);
    }
    if(!App.Validators.phone(data.phone)) { showErr('tf-phone',true); ok=false; } else showErr('tf-phone',false);
    return ok;
  }

  function collect(existingPhoto) {
    const fileInput = document.getElementById('tf-photo-file');
    const photoBase64 = fileInput && fileInput.dataset.base64 ? fileInput.dataset.base64 : (existingPhoto || '');
    return {
      name: document.getElementById('tf-name').value.trim(),
      specialty: document.getElementById('tf-spec').value.trim(),
      email: document.getElementById('tf-email').value.trim(),
      phone: document.getElementById('tf-phone').value.trim(),
      address: document.getElementById('tf-address').value.trim(),
      birthDate: document.getElementById('tf-dob').value,
      bio: document.getElementById('tf-bio').value.trim(),
      office: document.getElementById('tf-office').value.trim(),
      officeHours: document.getElementById('tf-office-hours').value.trim(),
      photo: photoBase64,
      twitter: document.getElementById('tf-twitter').value.trim(),
      linkedin: document.getElementById('tf-linkedin').value.trim(),
      github: document.getElementById('tf-github').value.trim(),
      instagram: document.getElementById('tf-instagram').value.trim(),
      facebook: document.getElementById('tf-facebook').value.trim()
    };
  }

  function openNew() {
    editingId = null;
    App.openModal('Nuevo Docente', getFormHtml(false), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const data = collect('');
      if(!validate(data)) return;
      const list = App.DB.get('teachers');
      const newTeacher = { id: App.generateId(), ...data, status: 'active' };
      list.push(newTeacher);
      App.DB.set('teachers', list);
      
      const username = 'docente' + Date.now().toString().slice(-4);
      const password = 'doc' + Math.floor(Math.random() * 9000 + 1000);
      const userResult = AuthModule.register(username, password, AuthModule.ROLES.TEACHER, data.name, data.email, newTeacher.id);
      
      App.showToast('Éxito','Docente creado. Usuario: ' + username + ' / Contraseña: ' + password,'success');
      App.closeModal();
      render();
    });
    setTimeout(setupPhotoUpload, 50);
  }

  function openEdit(id) {
    const list = App.DB.get('teachers');
    const t = list.find(function(x){ return x.id === id; });
    if(!t) return;
    editingId = id;
    App.openModal('Editar Docente', getFormHtml(true, t), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const data = collect(t.photo);
      if(!validate(data)) return;
      const list = App.DB.get('teachers');
      const idx = list.findIndex(function(x){ return x.id === id; });
      if(idx !== -1) { list[idx] = Object.assign({}, list[idx], data); App.DB.set('teachers', list); App.showToast('Éxito','Docente actualizado.','success'); App.closeModal(); render(); }
    });
    setTimeout(setupPhotoUpload, 50);
  }

  function editMyProfile() {
    const user = AuthModule.getCurrentUser();
    if(!user || user.role !== AuthModule.ROLES.TEACHER) return;
    const t = App.DB.get('teachers').find(function(x){ return x.id === user.relatedId; });
    if(!t) return;
    editingId = t.id;
    App.openModal('Mi Perfil', getFormHtml(true, t), '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar Perfil</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const data = collect(t.photo);
      const list = App.DB.get('teachers');
      const idx = list.findIndex(function(x){ return x.id === editingId; });
      if(idx !== -1) {
        const updated = Object.assign({}, list[idx], data);
        list[idx] = updated;
        App.DB.set('teachers', list);
        App.showToast('Éxito','Perfil actualizado.','success');
        App.closeModal();
        var route = (window.location.hash || '#/dashboard').replace('#/','') || 'dashboard';
        if(route === 'profile') App.renderProfilePage();
        else App.renderDashboard();
      }
    });
    setTimeout(setupPhotoUpload, 50);
  }

  function setupPhotoUpload() {
    const fileInput = document.getElementById('tf-photo-file');
    if(!fileInput) return;
    
    fileInput.addEventListener('change', function(e) {
      const file = e.target.files[0];
      if(!file) return;
      
      if(!file.type.startsWith('image/')) {
        App.showToast('Error','Seleccione un archivo de imagen válido','error');
        return;
      }
      
      if(file.size > 5 * 1024 * 1024) {
        App.showToast('Error','La imagen no debe superar 5MB','error');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = function(evt) {
        const base64 = evt.target.result;
        const previewContainer = document.getElementById('photo-preview-container');
        if(previewContainer) {
          previewContainer.innerHTML = '<img src="'+base64+'" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:2px solid var(--border);">';
        }
        fileInput.dataset.base64 = base64;
      };
      reader.readAsDataURL(file);
    });
  }

  function deleteTeacher(id) {
    const scheds = App.DB.get('schedules').filter(function(s){ return s.teacherId === id; });
    if(scheds.length > 0) {
      App.showToast('Error','No se puede eliminar un docente con horarios asignados. Elimine los horarios primero.','error');
      return;
    }
    App.showConfirm('Eliminar Docente','Esta acción es irreversible. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('teachers');
      list = list.filter(function(t){ return t.id !== id; });
      App.DB.set('teachers', list);
      App.showToast('Eliminado','Docente eliminado.','success');
      render();
    });
  }

  function render() {
    const list = App.DB.get('teachers');
    const user = AuthModule.getCurrentUser();
    let filtered = list;
    if(user && (user.role === AuthModule.ROLES.TEACHER || user.role === AuthModule.ROLES.STUDENT || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES)) {
      filtered = [];
    }
    const search = document.getElementById('search-teachers').value.toLowerCase();
    if(search) filtered = filtered.filter(function(t){ return (t.name+t.specialty+t.email).toLowerCase().indexOf(search) !== -1; });
    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="6"><div class="empty-state"><div class="empty-icon">👩‍🏫</div><h3>Sin docentes</h3></div></td></tr>';
    } else {
      filtered.forEach(function(t) {
        const canEdit = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN);
        const actions = canEdit ? '<button class="btn btn-sm btn-secondary" onclick="TeachersModule.openEdit(\''+t.id+'\')">✏️</button><button class="btn btn-sm btn-danger" onclick="TeachersModule.deleteTeacher(\''+t.id+'\')">🗑️</button>' : '';
        html += '<tr><td>'+t.id.slice(-6)+'</td><td>'+App.escapeHtml(t.name)+'</td><td>'+App.escapeHtml(t.specialty)+'</td><td>'+App.escapeHtml(t.email)+'</td><td>'+App.escapeHtml(t.phone)+'</td>' +
          '<td class="actions-cell">'+actions+'</td></tr>';
      });
    }
    document.getElementById('table-teachers').innerHTML = html;
  }

  function search(q) { document.getElementById('search-teachers').value = q; render(); }

  function init() {
    const user = AuthModule.getCurrentUser();
    if(user && (user.role === AuthModule.ROLES.TEACHER || user.role === AuthModule.ROLES.STUDENT || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES)) {
      const btn = document.getElementById('btn-new-teacher');
      if(btn) btn.style.display = 'none';
    }
    document.getElementById('btn-new-teacher').addEventListener('click', openNew);
    document.getElementById('search-teachers').addEventListener('input', render);
    render();
  }

  return { init: init, openEdit: openEdit, openNew: openNew, deleteTeacher: deleteTeacher, search: search, render: render, editMyProfile: editMyProfile };
})();
