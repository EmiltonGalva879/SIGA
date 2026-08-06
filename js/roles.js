const RolesModule = (function() {
  var editingRole = null;

  var routeLabels = {
    dashboard:'Dashboard', students:'Estudiantes', teachers:'Docentes', subjects:'Asignaturas',
    enrollment:'Matrículas', grades:'Calificaciones', schedules:'Horarios', requests:'Solicitudes',
    assignments:'Tareas', accounts:'Cuentas', reports:'Reportes', config:'Configuración',
    catalog:'Catálogo', announcements:'Avisos', attendance:'Asistencias', profile:'Mi Perfil',
    users:'Usuarios', roles:'Roles y permisos', academic_history:'Historial académico',
    audit:'Auditoría', backups:'Copias de seguridad', submissions:'Entregas',
    admissions:'Admisiones', payments:'Pagos', scholarships:'Becas',
    balance:'Balances', financial_reports:'Reportes financieros'
  };

  var routeIcons = {
    dashboard:'📊', students:'👨‍🎓', teachers:'👩‍🏫', subjects:'📚', enrollment:'📝',
    grades:'📈', schedules:'🕐', requests:'📋', assignments:'📝', accounts:'💳',
    reports:'📄', config:'⚙️', catalog:'🏛️', announcements:'📢', attendance:'✅',
    profile:'👤', users:'👥', roles:'🔐', academic_history:'📜', audit:'🔍',
    backups:'💾', submissions:'📤', admissions:'🎯', payments:'💰',
    scholarships:'🎓', balance:'⚖️', financial_reports:'📄'
  };

  var roleDefs = [
    { key: 'superadmin', label: 'Super Administrador', desc: 'Acceso total al sistema.', color: '#ef4444' },
    { key: 'admin', label: 'Administrador General', desc: 'Administra toda la parte académica.', color: '#3b82f6' },
    { key: 'admin_registro', label: 'Admin Registro', desc: 'Proceso académico y matrículas.', color: '#f59e0b' },
    { key: 'admin_admisiones', label: 'Admin Admisiones', desc: 'Solo estudiantes nuevos.', color: '#8b5cf6' },
    { key: 'admin_caja', label: 'Admin Caja', desc: 'Solo maneja pagos.', color: '#10b981' },
    { key: 'teacher', label: 'Docente', desc: 'Solo administra sus materias.', color: '#06b6d4' },
    { key: 'student', label: 'Estudiante', desc: 'Portal de estudiante.', color: '#22c55e' }
  ];

  function getRolePermissions(roleKey) {
    return App.RolePermissions ? App.RolePermissions.get(roleKey) : [];
  }

  function getAllRoutes() {
    var all = [];
    var seen = {};
    roleDefs.forEach(function(r) {
      var perms = getRolePermissions(r.key);
      perms.forEach(function(p) {
        if(seen[p.route]) return;
        seen[p.route] = true;
        if(p.route !== 'dashboard') all.push(p);
      });
    });
    return all;
  }

  function render() {
    var tbody = document.getElementById('table-roles');
    if(!tbody) return;

    var user = AuthModule.getCurrentUser();
    var canEdit = user && user.role === AuthModule.ROLES.SUPER_ADMIN;

    var html = '';
    roleDefs.forEach(function(r) {
      var perms = getRolePermissions(r.key);
      var isEditing = editingRole === r.key;

      html += '<tr style="cursor:pointer;" onclick="RolesModule.editRole(\'' + r.key + '\')">';
      html += '<td><span style="display:inline-block;padding:4px 12px;border-radius:12px;font-size:12px;font-weight:600;background:' + r.color + ';color:#fff;">' + r.label + '</span></td>';
      html += '<td>' + r.desc + '</td>';
      html += '<td><div style="display:flex;flex-wrap:wrap;gap:4px;">';

      if(perms.length === 0) {
        html += '<span style="color:var(--text-secondary);font-size:13px;">Sin accesos</span>';
      } else {
        perms.forEach(function(p) {
          if(p.route === 'dashboard') return;
          html += '<span class="badge badge-info" style="margin:2px;">' + App.escapeHtml((routeIcons[p.route]||'') + ' ' + (p.label || routeLabels[p.route] || p.route)) + '</span>';
        });
      }
      html += '</div></td>';

      if(canEdit) {
        html += '<td class="actions-cell"><button class="btn btn-sm btn-secondary" onclick="event.stopPropagation(); RolesModule.editRole(\'' + r.key + '\')">✏️ Editar</button></td>';
      }
      html += '</tr>';

      if(isEditing) {
        html += '<tr class="role-editor-row"><td colspan="4"><div id="role-editor-' + r.key + '" style="padding:16px;background:#f8f9fa;border-radius:8px;margin-top:8px;">';
        html += '<h4 style="margin-bottom:12px;">Editar permisos: ' + r.label + '</h4>';
        html += '<div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:16px;">';

        var allRoutes = getAllRoutes();
        var routeList = allRoutes.length > 0 ? allRoutes : Object.keys(routeLabels).map(function(k) { return { route: k, label: routeLabels[k], icon: routeIcons[k] || '' }; });

        routeList.forEach(function(p) {
          var checked = perms.some(function(perm) { return perm.route === p.route; });
          html += '<label style="display:inline-flex;align-items:center;gap:6px;padding:8px 12px;background:#fff;border:1px solid var(--border);border-radius:6px;cursor:pointer;font-size:13px;user-select:none;">';
          html += '<input type="checkbox" value="' + p.route + '" data-label="' + App.escapeHtml(p.label || routeLabels[p.route] || p.route) + '" data-icon="' + (routeIcons[p.route] || '') + '" ' + (checked ? 'checked' : '') + '>';
          html += '<span>' + App.escapeHtml((routeIcons[p.route]||'') + ' ' + (p.label || routeLabels[p.route] || p.route)) + '</span>';
          html += '</label>';
        });

        html += '</div>';
        html += '<div style="display:flex;gap:8px;">';
        html += '<button class="btn btn-primary" onclick="RolesModule.saveRole()">💾 Guardar cambios</button>';
        html += '<button class="btn btn-secondary" onclick="RolesModule.cancelEdit()">Cancelar</button>';
        html += '<button class="btn btn-warning" onclick="RolesModule.resetRole()">🔄 Restablecer</button>';
        html += '</div></div></td></tr>';
      }
    });

    tbody.innerHTML = html;
  }

  function editRole(roleKey) {
    var user = AuthModule.getCurrentUser();
    if(!user || user.role !== AuthModule.ROLES.SUPER_ADMIN) {
      App.showToast('Acceso denegado', 'Solo el Super Administrador puede editar roles.', 'warning');
      return;
    }
    editingRole = roleKey;
    render();
  }

  function cancelEdit() {
    editingRole = null;
    render();
  }

  function saveRole() {
    if(!editingRole) return;

    var checkboxes = document.querySelectorAll('#role-editor-' + editingRole + ' input[type="checkbox"]');
    var permissions = [];
    checkboxes.forEach(function(cb) {
      if(cb.checked) {
        permissions.push({
          route: cb.value,
          label: cb.dataset.label || routeLabels[cb.value] || cb.value,
          icon: cb.dataset.icon || routeIcons[cb.value] || ''
        });
      }
    });

    if(permissions.length === 0) {
      App.showToast('Error', 'El rol debe tener al menos un permiso.', 'error');
      return;
    }

    App.RolePermissions.set(editingRole, permissions);
    editingRole = null;
    App.showToast('Éxito', 'Permisos actualizados correctamente.', 'success');
    App.refreshPermissions();
  }

  function resetRole() {
    if(!editingRole) return;
    if(!confirm('¿Restablecer permisos de este rol a los valores por defecto?')) return;

    var defaults = App.RolePermissions._getDefaults();
    var perms = defaults[editingRole] || [];
    App.RolePermissions.set(editingRole, perms);
    editingRole = null;
    App.showToast('Restablecido', 'Permisos restablecidos a valores por defecto.', 'info');
    render();
  }

  function init() {
    var user = AuthModule.getCurrentUser();
    if(user && user.role !== AuthModule.ROLES.SUPER_ADMIN) {
      var tbody = document.getElementById('table-roles');
      if(tbody) tbody.innerHTML = '<tr><td colspan="3"><div class="empty-state"><div class="empty-icon">🔐</div><h3>Acceso restringido</h3><p>Solo el Super Administrador puede gestionar roles y permisos.</p></div></td></tr>';
      return;
    }
    render();
  }

  return { init: init, render: render, editRole: editRole, saveRole: saveRole, cancelEdit: cancelEdit, resetRole: resetRole };
})();
