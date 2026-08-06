const UsersModule = (function() {
  function render() {
    const list = App.DB.get('users');
    const q = document.getElementById('search-users');
    const search = q ? q.value.toLowerCase().trim() : '';
    const filtered = search ? list.filter(function(u) {
      return (u.name||'').toLowerCase().indexOf(search) !== -1 ||
             (u.username||'').toLowerCase().indexOf(search) !== -1 ||
             (u.email||'').toLowerCase().indexOf(search) !== -1;
    }) : list;

    const roleLabels = { superadmin:'Super Admin', admin:'Administrador', admin_registro:'Admin Registro', admin_caja:'Admin Caja', admin_admisiones:'Admin Admisiones', teacher:'Docente', student:'Estudiante' };
    const roleColors = { superadmin:'#ef4444', admin:'#3b82f6', admin_registro:'#f59e0b', admin_caja:'#10b981', admin_admisiones:'#8b5cf6', teacher:'#06b6d4', student:'#22c55e' };

    let html = '';
    if(filtered.length === 0) {
      html = '<tr><td colspan="7"><div class="empty-state"><div class="empty-icon">👥</div><h3>Sin usuarios</h3></div></td></tr>';
    } else {
      filtered.forEach(function(u) {
        const rl = roleLabels[u.role] || u.role;
        const rc = roleColors[u.role] || '#94a3b8';
        html += '<tr><td>' + App.escapeHtml(u.id || '') + '</td>' +
          '<td>' + App.escapeHtml(u.name || '') + '</td>' +
          '<td>' + App.escapeHtml(u.username || '') + '</td>' +
          '<td><span style="display:inline-block;padding:3px 10px;border-radius:12px;font-size:12px;font-weight:600;background:' + rc + ';color:#fff;">' + rl + '</span></td>' +
          '<td>' + App.escapeHtml(u.email || '') + '</td>' +
          '<td><span class="badge badge-' + (u.status === 'active' ? 'success' : 'danger') + '">' + (u.status === 'active' ? 'Activo' : 'Inactivo') + '</span></td>' +
          '<td class="actions-cell">' +
            '<button class="btn btn-sm btn-secondary" onclick="UsersModule.editUser(\'' + u.id + '\')">✏️</button>' +
            '<button class="btn btn-sm btn-danger" onclick="UsersModule.deleteUser(\'' + u.id + '\')">🗑️</button>' +
          '</td></tr>';
      });
    }
    const tbody = document.getElementById('table-users');
    if(tbody) tbody.innerHTML = html;
  }

  function getAccessBadges(role) {
    const menu = App.getRoleMenu ? App.getRoleMenu(role) : [];
    const seen = {};
    let html = '';
    menu.forEach(function(item) {
      if(seen[item.route]) return;
      seen[item.route] = true;
      html += '<span class="badge badge-info" style="margin:2px;">' + App.escapeHtml(item.label) + '</span>';
    });
    return html || '<span style="color:var(--text-secondary);font-size:13px;">Sin accesos definidos</span>';
  }

  function openUserForm(id) {
    const isEdit = !!id;
    const list = App.DB.get('users');
    const data = isEdit ? list.find(function(u){ return u.id === id; }) : {};
    editingId = isEdit ? id : null;

    const roleOptions = ['superadmin','admin','admin_registro','admin_caja','admin_admisiones','teacher','student'];
    const roleLabels = { superadmin:'Super Admin', admin:'Administrador', admin_registro:'Admin Registro', admin_caja:'Admin Caja', admin_admisiones:'Admin Admisiones', teacher:'Docente', student:'Estudiante' };
    let roleOpts = '<option value="">Seleccionar</option>';
    roleOptions.forEach(function(r) {
      roleOpts += '<option value="' + r + '"' + (data.role === r ? ' selected' : '') + '>' + roleLabels[r] + '</option>';
    });

    const html = '<form id="user-form">' +
      '<div class="form-group"><label>Nombre *</label><input type="text" id="uf-name" value="' + App.escapeHtml(data.name || '') + '"><div class="form-error" id="err-uf-name">Requerido</div></div>' +
      '<div class="form-group"><label>Usuario *</label><input type="text" id="uf-username" value="' + App.escapeHtml(data.username || '') + '" ' + (isEdit ? 'readonly' : '') + '><div class="form-error" id="err-uf-username">Requerido</div></div>' +
      '<div class="form-group"><label>Correo *</label><input type="email" id="uf-email" value="' + App.escapeHtml(data.email || '') + '"><div class="form-error" id="err-uf-email">Correo inválido</div></div>' +
      (!isEdit ? '<div class="form-group"><label>Contraseña *</label><input type="password" id="uf-pass"><div class="form-error" id="err-uf-pass">Mínimo 6 caracteres</div></div>' : '') +
      '<div class="form-group"><label>Rol *</label><select id="uf-role">' + roleOpts + '</select><div class="form-error" id="err-uf-role">Seleccione un rol</div></div>' +
      '<div class="form-group"><label>Estado</label><select id="uf-status"><option value="active"' + (data.status === 'inactive' ? '' : ' selected') + '>Activo</option><option value="inactive"' + (data.status === 'inactive' ? ' selected' : '') + '>Inactivo</option></select></div>' +
      '<div style="margin-top:12px;"><label style="font-weight:600;font-size:13px;">Accesos del rol:</label><div id="uf-access-preview" style="margin-top:8px;">' + getAccessBadges(data.role || 'student') + '</div></div>' +
    '</form>';

    App.openModal(isEdit ? 'Editar Usuario' : 'Nuevo Usuario', html, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      saveUser();
    });

    const roleSelect = document.getElementById('uf-role');
    if(roleSelect) {
      roleSelect.addEventListener('change', function() {
        const preview = document.getElementById('uf-access-preview');
        if(preview) preview.innerHTML = getAccessBadges(roleSelect.value);
      });
    }
  }

  function saveUser() {
    const name = document.getElementById('uf-name').value.trim();
    const username = document.getElementById('uf-username').value.trim();
    const email = document.getElementById('uf-email').value.trim();
    const role = document.getElementById('uf-role').value;
    const status = document.getElementById('uf-status').value;

    let ok = true;
    function err(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); var inp=document.getElementById(id); if(inp) inp.classList.toggle('error', show); }
    if(!name) { err('uf-name',true); ok=false; } else err('uf-name',false);
    if(!username) { err('uf-username',true); ok=false; } else err('uf-username',false);
    if(!App.Validators.email(email)) { err('uf-email',true); ok=false; } else err('uf-email',false);
    if(!role) { err('uf-role',true); ok=false; } else err('uf-role',false);
    if(!ok) return;

    const passEl = document.getElementById('uf-pass');
    const pass = passEl ? passEl.value : '';
    if(!editingId && (!pass || pass.length < 6)) {
      if(passEl) { err('uf-pass',true); }
      App.showToast('Error','La contraseña debe tener al menos 6 caracteres','error');
      return;
    }

    const list = App.DB.get('users');
    const dup = list.find(function(u) { return (u.username === username || u.email === email) && u.id !== editingId; });
    if(dup) {
      App.showToast('Error','Usuario o correo ya existe','error');
      return;
    }

    if(editingId) {
      const idx = list.findIndex(function(u){ return u.id === editingId; });
      if(idx !== -1) {
        list[idx].name = name;
        list[idx].email = email;
        list[idx].role = role;
        list[idx].status = status;
      }
    } else {
      list.push({
        id: App.generateId(),
        username: username,
        password: AuthModule.hashPassword(pass),
        role: role,
        name: name,
        email: email,
        relatedId: null,
        status: status,
        createdAt: new Date().toISOString(),
        lastAccess: new Date().toISOString()
      });
    }
    App.DB.set('users', list);
    App.closeModal();
    App.showToast('Éxito', editingId ? 'Usuario actualizado.' : 'Usuario creado.', 'success');
    render();
  }

  function deleteUser(id) {
    App.showConfirm('Eliminar Usuario','Esta acción es irreversible. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('users');
      list = list.filter(function(u){ return u.id !== id; });
      App.DB.set('users', list);
      App.showToast('Eliminado','Usuario eliminado.','success');
      render();
    });
  }

  function init() {
    document.getElementById('search-users').addEventListener('input', render);
    const btn = document.getElementById('btn-new-user');
    if(btn) btn.addEventListener('click', function() { openUserForm(); });
    render();
  }

  let editingId = null;
  return { init: init, render: render, openEdit: openUserForm, deleteUser: deleteUser, search: function(q) { document.getElementById('search-users').value = q; render(); } };
})();
