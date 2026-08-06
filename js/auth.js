const AuthModule = (function() {
  const ROLES = {
    SUPER_ADMIN: 'superadmin',
    ADMIN: 'admin',
    ADMIN_REGISTRO: 'admin_registro',
    ADMIN_CAJA: 'admin_caja',
    ADMIN_ADMISIONES: 'admin_admisiones',
    TEACHER: 'teacher',
    STUDENT: 'student'
  };

  let currentUser = null;

  function getUsers() {
    try { return JSON.parse(localStorage.getItem('siga_users')) || []; }
    catch(e) { return []; }
  }

  function saveUsers(users) {
    localStorage.setItem('siga_users', JSON.stringify(users));
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem('siga_session')) || null; }
    catch(e) { return null; }
  }

  function saveSession(user) {
    localStorage.setItem('siga_session', JSON.stringify(user));
  }

  function clearSession() {
    localStorage.removeItem('siga_session');
  }

  function hashPassword(pwd) {
    let hash = 0;
    for (let i = 0; i < pwd.length; i++) {
      const char = pwd.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return String(hash);
  }

  function register(username, password, role, name, email, relatedId) {
    const users = getUsers();
    if (users.find(u => u.username === username)) {
      return { success: false, message: 'El nombre de usuario ya existe' };
    }
    if (users.find(u => u.email === email && email)) {
      return { success: false, message: 'El correo ya está registrado' };
    }

    const user = {
      id: App.generateId(),
      username: username.trim(),
      password: hashPassword(password),
      role: role,
      name: name.trim(),
      email: email.trim(),
      relatedId: relatedId || null,
      status: 'active',
      createdAt: new Date().toISOString(),
      lastAccess: new Date().toISOString()
    };

    users.push(user);
    saveUsers(users);
    return { success: true, message: 'Usuario registrado correctamente' };
  }

  function login(username, password) {
    const users = getUsers();
    const user = users.find(u => u.username === username.trim());
    if (!user) {
      return { success: false, message: 'Usuario o contraseña incorrectos' };
    }
    if (user.password !== hashPassword(password)) {
      return { success: false, message: 'Usuario o contraseña incorrectos' };
    }
    if (user.status !== 'active') {
      return { success: false, message: 'Usuario inactivo. Contacte al administrador.' };
    }

    user.lastAccess = new Date().toISOString();
    saveUsers(users);

    currentUser = { 
      id: user.id, 
      username: user.username, 
      role: user.role, 
      name: user.name, 
      email: user.email, 
      relatedId: user.relatedId,
      status: user.status,
      lastAccess: user.lastAccess
    };
    saveSession(currentUser);
    return { success: true, user: currentUser };
  }

  function logout() {
    currentUser = null;
    clearSession();
  }

  function checkSession() {
    const session = getSession();
    if (session) {
      const users = getUsers();
      const exists = users.find(function(u) { return u.id === session.id; });
      if (!exists) {
        clearSession();
        return false;
      }
      currentUser = session;
      return true;
    }
    return false;
  }

  function getCurrentUser() {
    return currentUser;
  }

  function isAdmin() {
    return currentUser && (currentUser.role === ROLES.ADMIN || currentUser.role === ROLES.SUPER_ADMIN || currentUser.role === ROLES.ADMIN_REGISTRO || currentUser.role === ROLES.ADMIN_CAJA || currentUser.role === ROLES.ADMIN_ADMISIONES);
  }

  function isSuperAdmin() {
    return currentUser && currentUser.role === ROLES.SUPER_ADMIN;
  }

  function isTeacher() {
    return currentUser && currentUser.role === ROLES.TEACHER;
  }

  function isStudent() {
    return currentUser && currentUser.role === ROLES.STUDENT;
  }

  function isAdminRegistro() {
    return currentUser && currentUser.role === ROLES.ADMIN_REGISTRO;
  }

  function isAdminCaja() {
    return currentUser && currentUser.role === ROLES.ADMIN_CAJA;
  }

  function isAdminAdmisiones() {
    return currentUser && currentUser.role === ROLES.ADMIN_ADMISIONES;
  }

  function seedDefaultUsers() {
    if(localStorage.getItem('siga_users_seeded')) return;

    const students = App.DB.get('students');
    const teachers = App.DB.get('teachers');
    let users = getUsers();

    function ensureUser(username, password, role, name, email, relatedId) {
      let existing = users.find(u => u.username === username);
      if(existing) {
        existing.password = hashPassword(password);
        existing.role = role;
        existing.name = name;
        existing.email = email;
        existing.relatedId = relatedId;
        existing.status = 'active';
      } else {
        existing = {
          id: App.generateId(),
          username: username,
          password: hashPassword(password),
          role: role,
          name: name,
          email: email,
          relatedId: relatedId,
          status: 'active',
          createdAt: new Date().toISOString(),
          lastAccess: new Date().toISOString()
        };
        users.push(existing);
      }
      return existing;
    }

    ensureUser('superadmin', 'super123', ROLES.SUPER_ADMIN, 'Super Administrador', 'superadmin@siga.edu', null);
    ensureUser('admin', 'admin123', ROLES.ADMIN, 'Administrador General', 'admin@siga.edu', null);
    ensureUser('admin_registro', 'reg123', ROLES.ADMIN_REGISTRO, 'Administrador de Registro', 'registro@siga.edu', null);
    ensureUser('admin_caja', 'caja123', ROLES.ADMIN_CAJA, 'Administrador de Caja', 'caja@siga.edu', null);
    ensureUser('admin_admisiones', 'admisiones123', ROLES.ADMIN_ADMISIONES, 'Administrador de Admisiones', 'admisiones@siga.edu', null);

    teachers.forEach((t, i) => {
      ensureUser('docente' + (i+1), 'doc123', ROLES.TEACHER, t.name, t.email, t.id);
    });

    students.forEach((s, i) => {
      ensureUser('estudiante' + (i+1), 'est123', ROLES.STUDENT, s.firstName + ' ' + s.lastName, s.email, s.id);
    });

    var seenUsernames = {};
    users = users.filter(function(u) {
      if(seenUsernames[u.username]) return false;
      seenUsernames[u.username] = true;
      return true;
    });

    var teacherIds = teachers.map(function(t) { return t.id; });
    var studentIds = students.map(function(s) { return s.id; });

    users = users.filter(function(u) {
      if(u.role === ROLES.TEACHER && u.relatedId && teacherIds.indexOf(u.relatedId) === -1) return false;
      if(u.role === ROLES.STUDENT && u.relatedId && studentIds.indexOf(u.relatedId) === -1) return false;
      return true;
    });

    var seenTeacherRelated = {};
    users = users.filter(function(u) {
      if(u.role === ROLES.TEACHER && u.relatedId) {
        if(seenTeacherRelated[u.relatedId]) return false;
        seenTeacherRelated[u.relatedId] = true;
      }
      return true;
    });

    var seenStudentRelated = {};
    users = users.filter(function(u) {
      if(u.role === ROLES.STUDENT && u.relatedId) {
        if(seenStudentRelated[u.relatedId]) return false;
        seenStudentRelated[u.relatedId] = true;
      }
      return true;
    });

    var cleanTeachers = [];
    var seenTeacherNames = {};
    teachers.forEach(function(t) {
      var key = (t.name || '').toLowerCase().trim() + '|' + (t.email || '').toLowerCase().trim();
      if(!seenTeacherNames[key]) {
        seenTeacherNames[key] = true;
        cleanTeachers.push(t);
      }
    });
    if(cleanTeachers.length !== teachers.length) {
      App.DB.set('teachers', cleanTeachers);
    }

    var cleanStudents = [];
    var seenStudentNames = {};
    students.forEach(function(s) {
      var key = (s.firstName || '').toLowerCase().trim() + '|' + (s.lastName || '').toLowerCase().trim() + '|' + (s.email || '').toLowerCase().trim();
      if(!seenStudentNames[key]) {
        seenStudentNames[key] = true;
        cleanStudents.push(s);
      }
    });
    if(cleanStudents.length !== students.length) {
      App.DB.set('students', cleanStudents);
    }

    saveUsers(users);
    localStorage.setItem('siga_users_seeded', 'true');
  }

  function getLoginFormHtml() {
    const user = AuthModule.getCurrentUser();
    const canRegister = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
    const registerLink = canRegister ? '<p style="margin-top:12px;text-align:center;font-size:13px;">¿No tienes cuenta? <a href="#" id="link-to-register" style="color:var(--primary);">Regístrate</a></p>' : '';
    return '<form id="login-form">' +
      '<div class="form-group"><label>Usuario</label><input type="text" id="lf-user" placeholder="usuario"><div class="form-error" id="err-lf-user">Ingrese usuario</div></div>' +
      '<div class="form-group"><label>Contraseña</label><input type="password" id="lf-pass" placeholder="contraseña"><div class="form-error" id="err-lf-pass">Ingrese contraseña</div></div>' +
      '<button type="submit" class="btn btn-primary" style="width:100%;">Ingresar</button>' +
      registerLink +
    '</form>';
  }

  function getRegisterFormHtml(allowedRoles) {
    allowedRoles = allowedRoles || ['student','teacher','admin_registro','admin_caja','admin_admisiones','admin','superadmin'];
    let roleOptions = '<option value="">Seleccionar</option>';
    const roleMap = {
      student: 'Estudiante',
      teacher: 'Docente',
      admin_registro: 'Admin Registro',
      admin_caja: 'Admin Caja',
      admin_admisiones: 'Admin Admisiones',
      admin: 'Administrador',
      superadmin: 'Super Administrador'
    };
    allowedRoles.forEach(function(r) {
      roleOptions += '<option value="'+r+'">'+roleMap[r]+'</option>';
    });

    return '<form id="register-form">' +
      '<div class="form-group"><label>Nombre completo *</label><input type="text" id="rf-name" placeholder="Nombre completo"><div class="form-error" id="err-rf-name">Nombre requerido</div></div>' +
      '<div class="form-group"><label>Usuario *</label><input type="text" id="rf-user" placeholder="usuario"><div class="form-error" id="err-rf-user">Usuario requerido</div></div>' +
      '<div class="form-group"><label>Correo *</label><input type="email" id="rf-email" placeholder="correo@universidad.edu"><div class="form-error" id="err-rf-email">Correo inválido</div></div>' +
      '<div class="form-group"><label>Contraseña *</label><input type="password" id="rf-pass" placeholder="mínimo 6 caracteres"><div class="form-error" id="err-rf-pass">Mínimo 6 caracteres</div></div>' +
      '<div class="form-group"><label>Tipo de cuenta *</label><select id="rf-role">'+roleOptions+'</select><div class="form-error" id="err-rf-role">Seleccione tipo</div></div>' +
      '<div class="form-group" id="rf-related-group" style="display:none;"><label>Seleccionar persona *</label><select id="rf-related"><option value="">Seleccionar</option></select><div class="form-error" id="err-rf-related">Seleccione una opción</div></div>' +
      '<button type="submit" class="btn btn-primary" style="width:100%;">Registrarse</button>' +
      '<p style="margin-top:12px;text-align:center;font-size:13px;">¿Ya tienes cuenta? <a href="#" id="link-to-login" style="color:var(--primary);">Inicia sesión</a></p>' +
    '</form>';
  }

  function init() {
    checkSession();
  }

  return {
    ROLES: ROLES,
    register: register,
    login: login,
    logout: logout,
    checkSession: checkSession,
    getCurrentUser: getCurrentUser,
    isAdmin: isAdmin,
    isSuperAdmin: isSuperAdmin,
    isTeacher: isTeacher,
    isStudent: isStudent,
    isAdminRegistro: isAdminRegistro,
    isAdminCaja: isAdminCaja,
    isAdminAdmisiones: isAdminAdmisiones,
    getUsers: getUsers,
    seedDefaultUsers: seedDefaultUsers,
    getLoginFormHtml: getLoginFormHtml,
    getRegisterFormHtml: getRegisterFormHtml,
    hashPassword: hashPassword,
    init: init
  };
})();
