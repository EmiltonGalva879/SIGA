const App = (function() {
  const ROUTES = ['dashboard','students','teachers','subjects','enrollment','grades','schedules','requests','assignments','accounts','reports','config','catalog','announcements','attendance','profile','users','roles','academic_history','audit','backups','submissions','admissions','payments','scholarships','balance','financial_reports'];

  const ROLE_MENUS = {
    superadmin: [
      { route: 'dashboard', label: 'Dashboard', icon: '📊' },
      { route: 'users', label: 'Usuarios', icon: '👥' },
      { route: 'roles', label: 'Roles y permisos', icon: '🔐' },
      { route: 'students', label: 'Estudiantes', icon: '👨‍🎓' },
      { route: 'teachers', label: 'Docentes', icon: '👩‍🏫' },
      { route: 'catalog', label: 'Facultades', icon: '🏛️', tab: 'catalog-faculties' },
      { route: 'catalog', label: 'Carreras', icon: '🎓', tab: 'catalog-careers' },
      { route: 'catalog', label: 'Períodos', icon: '📅', tab: 'catalog-periods' },
      { route: 'subjects', label: 'Asignaturas', icon: '📚' },
      { route: 'enrollment', label: 'Matrículas', icon: '📝' },
      { route: 'schedules', label: 'Horarios', icon: '🕐' },
      { route: 'grades', label: 'Calificaciones', icon: '📈' },
      { route: 'attendance', label: 'Asistencias', icon: '✅' },
      { route: 'assignments', label: 'Tareas', icon: '📝' },
      { route: 'submissions', label: 'Entregas', icon: '📤' },
      { route: 'requests', label: 'Solicitudes', icon: '📋' },
      { route: 'accounts', label: 'Cuentas', icon: '💳' },
      { route: 'reports', label: 'Reportes', icon: '📄' },
      { route: 'announcements', label: 'Avisos', icon: '📢' },
      { route: 'config', label: 'Configuración', icon: '⚙️' },
      { route: 'academic_history', label: 'Historial académico', icon: '📜' },
      { route: 'audit', label: 'Auditoría', icon: '🔍' },
      { route: 'backups', label: 'Copias de seguridad', icon: '💾' }
    ],
    admin: [
      { route: 'dashboard', label: 'Dashboard', icon: '📊' },
      { route: 'students', label: 'Estudiantes', icon: '👨‍🎓' },
      { route: 'teachers', label: 'Docentes', icon: '👩‍🏫' },
      { route: 'catalog', label: 'Facultades', icon: '🏛️', tab: 'catalog-faculties' },
      { route: 'catalog', label: 'Carreras', icon: '🎓', tab: 'catalog-careers' },
      { route: 'catalog', label: 'Períodos', icon: '📅', tab: 'catalog-periods' },
      { route: 'subjects', label: 'Asignaturas', icon: '📚' },
      { route: 'enrollment', label: 'Matrículas', icon: '📝' },
      { route: 'schedules', label: 'Horarios', icon: '🕐' },
      { route: 'grades', label: 'Calificaciones', icon: '📈' },
      { route: 'attendance', label: 'Asistencias', icon: '✅' },
      { route: 'requests', label: 'Solicitudes', icon: '📋' },
      { route: 'reports', label: 'Reportes', icon: '📄' },
      { route: 'announcements', label: 'Avisos', icon: '📢' },
      { route: 'accounts', label: 'Cuentas', icon: '💳' }
    ],
    admin_registro: [
      { route: 'dashboard', label: 'Dashboard', icon: '📊' },
      { route: 'students', label: 'Estudiantes', icon: '👨‍🎓' },
      { route: 'catalog', label: 'Carreras', icon: '🎓', tab: 'catalog-careers' },
      { route: 'catalog', label: 'Facultades', icon: '🏛️', tab: 'catalog-faculties' },
      { route: 'catalog', label: 'Períodos', icon: '📅', tab: 'catalog-periods' },
      { route: 'subjects', label: 'Asignaturas', icon: '📚' },
      { route: 'enrollment', label: 'Matrículas', icon: '📝' },
      { route: 'schedules', label: 'Horarios', icon: '🕐' },
      { route: 'requests', label: 'Solicitudes', icon: '📋' },
      { route: 'academic_history', label: 'Historial académico', icon: '📜' },
      { route: 'grades', label: 'Calificaciones', icon: '📈' },
      { route: 'reports', label: 'Reportes', icon: '📄' }
    ],
    admin_admisiones: [
      { route: 'dashboard', label: 'Dashboard', icon: '📊' },
      { route: 'admissions', label: 'Admisiones', icon: '🎯' },
      { route: 'students', label: 'Estudiantes', icon: '👨‍🎓' },
      { route: 'catalog', label: 'Carreras', icon: '🎓', tab: 'catalog-careers' },
      { route: 'catalog', label: 'Facultades', icon: '🏛️', tab: 'catalog-faculties' },
      { route: 'requests', label: 'Solicitudes', icon: '📋' },
      { route: 'enrollment', label: 'Matrículas', icon: '📝' },
      { route: 'schedules', label: 'Horarios', icon: '🕐' }
    ],
    admin_caja: [
      { route: 'dashboard', label: 'Dashboard', icon: '📊' },
      { route: 'accounts', label: 'Estado de cuenta', icon: '💳' },
      { route: 'payments', label: 'Pagos', icon: '💰' },
      { route: 'scholarships', label: 'Becas', icon: '🎓' },
      { route: 'balance', label: 'Balances', icon: '⚖️' },
      { route: 'financial_reports', label: 'Reportes financieros', icon: '📄' },
      { route: 'students', label: 'Estudiantes', icon: '👨‍🎓' },
      { route: 'enrollment', label: 'Matrículas', icon: '📝' }
    ],
    teacher: [
      { route: 'dashboard', label: 'Dashboard', icon: '📊' },
      { route: 'subjects', label: 'Mis asignaturas', icon: '📚' },
      { route: 'students', label: 'Mis estudiantes', icon: '👨‍🎓' },
      { route: 'assignments', label: 'Tareas', icon: '📝' },
      { route: 'submissions', label: 'Entregas', icon: '📤' },
      { route: 'grades', label: 'Calificaciones', icon: '📈' },
      { route: 'attendance', label: 'Asistencia', icon: '✅' },
      { route: 'profile', label: 'Mi perfil', icon: '👤' }
    ],
    student: [
      { route: 'dashboard', label: 'Inicio', icon: '📊' },
      { route: 'subjects', label: 'Mis materias', icon: '📚' },
      { route: 'schedules', label: 'Horario', icon: '🕐' },
      { route: 'assignments', label: 'Tareas', icon: '📝' },
      { route: 'grades', label: 'Calificaciones', icon: '📈' },
      { route: 'requests', label: 'Solicitudes', icon: '📋' },
      { route: 'accounts', label: 'Estado de cuenta', icon: '💳' },
      { route: 'announcements', label: 'Avisos', icon: '📢' },
      { route: 'profile', label: 'Mi perfil', icon: '👤' }
    ]
  };

  const DB = {
    _key(k) { return 'siga_' + k; },
    get(k) { try { return JSON.parse(localStorage.getItem(this._key(k))) || []; } catch(e) { return []; } },
    set(k, v) { localStorage.setItem(this._key(k), JSON.stringify(v)); },
    getOne(k) { try { return JSON.parse(localStorage.getItem(this._key(k))) || null; } catch(e) { return null; } },
    setOne(k, v) { localStorage.setItem(this._key(k), JSON.stringify(v)); },
    remove(k) { localStorage.removeItem(this._key(k)); }
  };

  const RolePermissions = {
    _key: 'siga_role_permissions',
    _defaults: null,

    _getDefaults() {
      if (this._defaults) return this._defaults;
      const defaults = {};
      Object.keys(ROLE_MENUS).forEach(function(role) {
        defaults[role] = ROLE_MENUS[role].map(function(item) {
          var copy = Object.assign({}, item);
          delete copy.tab;
          return copy;
        });
      });
      this._defaults = defaults;
      return defaults;
    },

    getAll() {
      try {
        var stored = JSON.parse(localStorage.getItem(this._key));
        if (stored && typeof stored === 'object') return stored;
      } catch(e) {}
      return this._getDefaults();
    },

    get(role) {
      var all = this.getAll();
      return all[role] || this._getDefaults()[role] || [];
    },

    set(role, permissions) {
      var all = this.getAll();
      all[role] = permissions;
      localStorage.setItem(this._key, JSON.stringify(all));
    },

    reset() {
      localStorage.removeItem(this._key);
    },

    init() {
      if (!localStorage.getItem(this._key)) {
        localStorage.setItem(this._key, JSON.stringify(this._getDefaults()));
      }
    }
  };

  function generateId() { return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }

  const Validators = {
    email(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); },
    phone(v) { return /^\+?[\d\s\-()]{7,15}$/.test(v); },
    required(v) { return v && String(v).trim().length > 0; }
  };

  function showToast(title, message, type) {
    type = type || 'info';
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast ' + type;
    toast.innerHTML = '<div><div class="toast-title">' + escapeHtml(title) + '</div><div style="font-size:13px;margin-top:2px;">' + escapeHtml(message) + '</div></div><button class="toast-close" onclick="this.parentElement.remove()">&times;</button>';
    container.appendChild(toast);
    setTimeout(function() { toast.style.opacity='0'; toast.style.transform='translateX(100%)'; toast.style.transition='all .3s'; setTimeout(function(){ toast.remove(); }, 300); }, 4500);
  }

  let modalCallback = null;
  function openModal(title, bodyHtml, footerHtml) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = bodyHtml;
    document.getElementById('modal-footer').innerHTML = footerHtml || '';
    document.getElementById('modal-overlay').classList.add('active');
  }
  function closeModal() { document.getElementById('modal-overlay').classList.remove('active'); modalCallback = null; }
  function setModalCallback(cb) { modalCallback = cb; }

  let confirmResolve = null;
  function showConfirm(title, text) {
    return new Promise(function(resolve) {
      confirmResolve = resolve;
      document.getElementById('confirm-title').textContent = title;
      document.getElementById('confirm-text').textContent = text;
      document.getElementById('confirm-overlay').classList.add('active');
    });
  }
  document.getElementById('confirm-cancel').onclick = function() { document.getElementById('confirm-overlay').classList.remove('active'); if(confirmResolve){ var r=confirmResolve; confirmResolve=null; r(false); } };
  document.getElementById('confirm-ok').onclick = function() { document.getElementById('confirm-overlay').classList.remove('active'); if(confirmResolve){ var r=confirmResolve; confirmResolve=null; r(true); } };

  document.getElementById('modal-close').onclick = closeModal;
  document.getElementById('modal-overlay').onclick = function(e){ if(e.target.id==='modal-overlay') closeModal(); };
  document.getElementById('modal-footer').addEventListener('click', function(e) {
    if(e.target.classList.contains('btn-confirm-ok') && modalCallback) { var ok = e.target.dataset.value === 'true'; modalCallback(ok); closeModal(); }
    else if(e.target.dataset.action === 'modal-close') { closeModal(); }
  });

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function getRouteLabel(route) {
    const labels = { dashboard:'Dashboard', students:'Estudiantes', teachers:'Docentes', subjects:'Asignaturas', enrollment:'Matrículas', grades:'Calificaciones', schedules:'Horarios', requests:'Solicitudes', assignments:'Tareas', accounts:'Cuentas', reports:'Reportes', config:'Configuración', catalog:'Catálogo', announcements:'Avisos', attendance:'Asistencias', profile:'Mi Perfil', users:'Usuarios', roles:'Roles y permisos', academic_history:'Historial académico', audit:'Auditoría', backups:'Copias de seguridad', submissions:'Entregas', admissions:'Admisiones', payments:'Pagos', scholarships:'Becas', balance:'Balances', financial_reports:'Reportes financieros' };
    return labels[route] || route;
  }

  function getRoleMenu(role) {
    return RolePermissions.get(role) || [];
  }

  function hasAccess(route, user) {
    if (!user) return false;
    const menu = getRoleMenu(user.role);
    return menu.some(function(item) { return item.route === route; });
  }

  function navigateTo(route) {
    const user = AuthModule.getCurrentUser();
    if (!user) {
      showLoginScreen();
      return;
    }
    if (ROUTES.indexOf(route) === -1) route = 'dashboard';
    if (!hasAccess(route, user)) {
      App.showToast('Acceso denegado', 'No tienes permisos para acceder a esta sección', 'warning');
      route = 'dashboard';
    }
    window.location.hash = '#/' + route;
  }

  function refreshPermissions() {
    buildSidebarMenu();
    const route = getCurrentRoute();
    renderRoute(route);
  }

  function getCurrentRoute() {
    const hash = window.location.hash.replace('#/','');
    return ROUTES.indexOf(hash) !== -1 ? hash : 'dashboard';
  }

  function updateActiveNav(route) {
    document.querySelectorAll('.nav-item').forEach(function(el) {
      el.classList.toggle('active', el.dataset.route === route);
    });
    const titles = { dashboard:'Dashboard', students:'Estudiantes', teachers:'Docentes', subjects:'Asignaturas', enrollment:'Matrículas', grades:'Calificaciones', schedules:'Horarios', requests:'Solicitudes', assignments:'Tareas', accounts:'Cuentas', reports:'Reportes', config:'Configuración', catalog:'Catálogo', announcements:'Avisos', attendance:'Asistencias', profile:'Mi Perfil', users:'Usuarios', roles:'Roles y permisos', academic_history:'Historial académico', audit:'Auditoría', backups:'Copias de seguridad', submissions:'Entregas', admissions:'Admisiones', payments:'Pagos', scholarships:'Becas', balance:'Balances', financial_reports:'Reportes financieros' };
    document.getElementById('page-title').textContent = titles[route] || 'Dashboard';
  }

  function buildSidebarMenu() {
    const user = AuthModule.getCurrentUser();
    if (!user) return;

    const nav = document.getElementById('sidebar-nav');
    if (!nav) return;
    nav.innerHTML = '';

    const menu = getRoleMenu(user.role);
    menu.forEach(function(item) {
      const navItem = document.createElement('div');
      navItem.className = 'nav-item';
      navItem.dataset.route = item.route;
      if (item.tab) navItem.dataset.tab = item.tab;
      navItem.innerHTML = '<span class="icon">' + item.icon + '</span><span>' + item.label + '</span>';
      nav.appendChild(navItem);
    });

    updateSidebarUser();
  }

  function renderRoute(route) {
    const user = AuthModule.getCurrentUser();
    if (!user) {
      showLoginScreen();
      return;
    }

    if (!hasAccess(route, user)) {
      App.showToast('Acceso denegado', 'No tienes permisos para acceder a esta sección', 'warning');
      route = 'dashboard';
    }

    updateActiveNav(route);
    document.querySelectorAll('.section').forEach(function(s) { s.classList.remove('active'); });
    const section = document.getElementById('section-' + route);
    if (section) section.classList.add('active');
    if (Modules[route] && Modules[route].render) Modules[route].render();
    if (route === 'dashboard') renderDashboard();
    if (route === 'profile') renderProfilePage();
    if (route !== 'reports') {
      document.querySelector('.sidebar').classList.remove('open');
    }
  }

  function showLoginScreen() {
    document.getElementById('auth-screen').style.display = 'flex';
    document.getElementById('app').style.display = 'none';
    const content = document.getElementById('auth-content');
    content.innerHTML = AuthModule.getLoginFormHtml();

    const form = document.getElementById('login-form');
    if(form) {
      form.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('lf-user').value.trim();
        const password = document.getElementById('lf-pass').value;
        if(!username || !password) {
          App.showToast('Error','Complete todos los campos','error');
          return;
        }
        try {
          const result = AuthModule.login(username, password);
          if(result.success) {
            App.showToast('Bienvenido','Has iniciado sesión correctamente','success');
            hideAuthScreen();
            updateSidebarUser();
            filterMenuByRole();
            App.navigateTo('dashboard');
          } else {
            App.showToast('Error', result.message,'error');
          }
        } catch(err) {
          App.showToast('Error','Error inesperado en el login: ' + err.message,'error');
        }
      });
    }

    const user = AuthModule.getCurrentUser();
    const canRegister = user && (user.role === AuthModule.ROLES.SUPER_ADMIN || user.role === AuthModule.ROLES.ADMIN || user.role === AuthModule.ROLES.ADMIN_REGISTRO || user.role === AuthModule.ROLES.ADMIN_CAJA || user.role === AuthModule.ROLES.ADMIN_ADMISIONES);
    if(canRegister) {
      const regLink = document.getElementById('link-to-register');
      if(regLink) {
        regLink.addEventListener('click', function(e) {
          e.preventDefault();
          showRegisterScreen();
        });
      }
    }
  }

  function showRegisterScreen() {
    const content = document.getElementById('auth-content');
    const user = AuthModule.getCurrentUser();
    let allowedRoles = ['student','teacher','admin_registro','admin_caja','admin_admisiones','admin','superadmin'];
    if(user) {
      if(user.role === AuthModule.ROLES.SUPER_ADMIN) {
        allowedRoles = ['superadmin','admin','admin_registro','admin_caja','admin_admisiones','teacher','student'];
      } else if(user.role === AuthModule.ROLES.ADMIN) {
        allowedRoles = ['admin_registro','admin_caja','admin_admisiones','teacher','student'];
      } else if(user.role === AuthModule.ROLES.ADMIN_REGISTRO) {
        allowedRoles = ['student','teacher'];
      } else if(user.role === AuthModule.ROLES.ADMIN_CAJA) {
        allowedRoles = ['student'];
      } else if(user.role === AuthModule.ROLES.ADMIN_ADMISIONES) {
        allowedRoles = ['student'];
      }
    }
    content.innerHTML = AuthModule.getRegisterFormHtml(allowedRoles);

    document.getElementById('register-form').addEventListener('submit', function(e) {
      e.preventDefault();
      const name = document.getElementById('rf-name').value.trim();
      const username = document.getElementById('rf-user').value.trim();
      const email = document.getElementById('rf-email').value.trim();
      const pass = document.getElementById('rf-pass').value;
      const role = document.getElementById('rf-role').value;
      const related = document.getElementById('rf-related').value;

      if(!name || !username || !email || !pass || !role) {
        App.showToast('Error','Complete todos los campos requeridos','error');
        return;
      }
      if(pass.length < 6) {
        App.showToast('Error','La contraseña debe tener al menos 6 caracteres','error');
        return;
      }
      if(role === 'student' || role === 'teacher') {
        if(!related) {
          App.showToast('Error','Seleccione la persona asociada','error');
          return;
        }
      }
      
      const relatedId = (role === 'student' || role === 'teacher') ? related || null : null;
      const result = AuthModule.register(username, pass, role, name, email, relatedId);
      if(result.success) {
        App.showToast('Éxito','Usuario registrado. Ahora puede iniciar sesión.','success');
        showLoginScreen();
      } else {
        App.showToast('Error', result.message,'error');
      }
    });

    document.getElementById('link-to-login').addEventListener('click', function(e) {
      e.preventDefault();
      showLoginScreen();
    });
  }

  function hideAuthScreen() {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
  }

  function updateSidebarUser() {
    const user = AuthModule.getCurrentUser();
    if(!user) return;
    const existing = document.getElementById('sidebar-user-info');
    if(existing) existing.remove();

    const userInfo = document.createElement('div');
    userInfo.id = 'sidebar-user-info';
    userInfo.style.cssText = 'padding:12px 20px;border-top:1px solid rgba(255,255,255,0.1);font-size:13px;';
    const roleColors = {
      superadmin: '#ef4444',
      admin: '#3b82f6',
      admin_registro: '#f59e0b',
      admin_caja: '#10b981',
      admin_admisiones: '#8b5cf6',
      teacher: '#06b6d4',
      student: '#22c55e'
    };
    const roleLabels = {
      superadmin: 'Super Admin',
      admin: 'Administrador',
      admin_registro: 'Admin Registro',
      admin_caja: 'Admin Caja',
      admin_admisiones: 'Admin Admisiones',
      teacher: 'Docente',
      student: 'Estudiante'
    };
    const roleColor = roleColors[user.role] || '#94a3b8';
    const roleLabel = roleLabels[user.role] || user.role;
    userInfo.innerHTML = '<div style="font-weight:600;">' + App.escapeHtml(user.name) + '</div>' +
      '<div style="opacity:.7;font-size:11px;text-transform:capitalize;margin-top:2px;">' + roleLabel + '</div>' +
      '<span style="display:inline-block;margin-top:6px;padding:2px 8px;border-radius:12px;font-size:11px;font-weight:600;background:' + roleColor + ';color:#fff;">' + roleLabel + '</span>' +
      '<button id="btn-logout" style="margin-top:8px;background:rgba(255,255,255,0.1);color:#fff;border:none;padding:6px 12px;border-radius:4px;font-size:12px;cursor:pointer;">Cerrar sesión</button>';

    const sidebar = document.querySelector('.sidebar');
    const footer = document.querySelector('.sidebar-footer');
    if (footer && sidebar) {
      sidebar.insertBefore(userInfo, footer);
    } else if (sidebar) {
      sidebar.appendChild(userInfo);
    }

    document.getElementById('btn-logout').addEventListener('click', function() {
      AuthModule.logout();
      App.showToast('Sesión cerrada','Has cerrado sesión correctamente','info');
      showLoginScreen();
    });
  }

  function filterMenuByRole() {
    buildSidebarMenu();
  }

  function calculateStudentIndex(studentId) {
    const history = DB.get('academic_history').filter(function(h){ return h.studentId === studentId; });
    if(history.length === 0) return { index: 0, totalCredits: 0 };
    
    let totalPoints = 0;
    let totalCredits = 0;
    history.forEach(function(h) {
      if(h.avg !== null && h.credits > 0) {
        totalPoints += h.avg * h.credits;
        totalCredits += h.credits;
      }
    });
    
    const index = totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : 0;
    return { index: index, totalCredits: totalCredits };
  }

  function renderStudentDashboard() {
    const user = AuthModule.getCurrentUser();
    if(!user || user.role !== AuthModule.ROLES.STUDENT) return;

    const studentId = user.relatedId;
    const student = DB.get('students').find(function(s){ return s.id === studentId; });
    const enrollments = DB.get('enrollments').filter(function(e){ return e.studentId === studentId && e.status === 'Activa'; });
    const subjects = DB.get('subjects');
    const teachers = DB.get('teachers');
    const schedules = DB.get('schedules');
    const assignments = DB.get('assignments') || [];
    const grades = DB.get('grades');

    const mySubjectsHtml = [];
    let totalCredits = 0;
    let sumAvg = 0;
    let cntAvg = 0;

    if(enrollments.length === 0) {
      mySubjectsHtml.push('<p style="color:var(--text-secondary);padding:20px;text-align:center;">No tienes materias matriculadas en el periodo activo.</p>');
    } else {
      enrollments.forEach(function(enr) {
        enr.subjectIds.forEach(function(sid) {
          const sub = subjects.find(function(s){ return s.id === sid; });
          if(!sub) return;
          totalCredits += sub.credits;
          
          const schedule = schedules.find(function(s){ return s.subjectId === sid; });
          const teacher = schedule ? teachers.find(function(t){ return t.id === schedule.teacherId; }) : null;
          const teacherName = teacher ? App.escapeHtml(teacher.name) : 'N/A';
          const scheduleInfo = schedule ? App.escapeHtml(schedule.day + ' ' + schedule.start + '-' + schedule.end + ' ' + schedule.aula) : 'Sin horario';
          
          const studentGrades = grades.find(function(g){ return g.studentId === studentId; });
          const gradeItem = studentGrades ? studentGrades.items.find(function(it){ return it.subjectId === sid; }) : null;
          const avg = gradeItem ? gradeItem.avg : null;
          if(avg !== null) { sumAvg += avg; cntAvg++; }
          
          const pendingAssignments = assignments.filter(function(a){ return a.subjectId === sid && (a.status === 'pendiente' || a.status === 'entregada'); });
          const gradedAssignments = assignments.filter(function(a){ return a.subjectId === sid && a.status === 'calificada' && a.submission && a.submission.grade !== null; }).slice(-3);
          
          let nextTask = null;
          if(pendingAssignments.length > 0) {
            pendingAssignments.sort(function(a,b){ return new Date(a.dueDate) - new Date(b.dueDate); });
            nextTask = pendingAssignments[0];
          }

          mySubjectsHtml.push(
            '<div style="background:var(--surface);border-radius:var(--radius);padding:16px;margin-bottom:12px;box-shadow:var(--shadow);">' +
              '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">' +
                '<div style="display:flex;align-items:center;">' +
                  (teacher.photo ? '<img src="'+App.escapeHtml(teacher.photo)+'" style="width:40px;height:40px;border-radius:50%;object-fit:cover;margin-right:10px;border:1px solid var(--border);">' : '<div style="width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--primary-dark));color:#fff;display:flex;align-items:center;justify-content:center;font-size:16px;margin-right:10px;border:1px solid var(--border);">' + (teacher.name ? teacher.name.charAt(0).toUpperCase() : '?') + '</div>') +
                  '<div><strong style="font-size:15px;">'+App.escapeHtml(sub.name)+'</strong><br><small>'+App.escapeHtml(sub.code)+' | '+sub.credits+' créditos</small></div>' +
                '</div>' +
                (avg !== null ? '<span class="badge '+(avg>=70?'badge-success':'badge-danger')+'">'+avg.toFixed(1)+'%</span>' : '<span class="badge badge-warning">Sin calificar</span>') +
              '</div>' +
              '<div style="font-size:13px;color:var(--text-secondary);line-height:1.8;">' +
                '<div>👨‍🏫 <strong>Docente:</strong> '+teacherName+'</div>' +
                (teacher.email ? '<div>📧 <strong>Correo:</strong> '+App.escapeHtml(teacher.email)+'</div>' : '') +
                (teacher.phone ? '<div>📞 <strong>Teléfono:</strong> '+App.escapeHtml(teacher.phone)+'</div>' : '') +
                (teacher.office ? '<div>🏢 <strong>Oficina:</strong> '+App.escapeHtml(teacher.office)+'</div>' : '') +
                (teacher.officeHours ? '<div>🕒 <strong>Horario de oficina:</strong> '+App.escapeHtml(teacher.officeHours)+'</div>' : '') +
                (teacher.bio ? '<div style="margin-top:6px;padding:8px;background:#f8f9fa;border-radius:4px;font-size:12px;">'+App.escapeHtml(teacher.bio)+'</div>' : '') +
                (teacher.twitter || teacher.linkedin || teacher.github || teacher.instagram || teacher.facebook ? '<div style="margin-top:4px;">' +
                  (teacher.twitter ? '<a href="'+App.escapeHtml(teacher.twitter)+'" target="_blank" style="margin-right:6px;text-decoration:none;color:#1da1f2;font-size:12px;">🐦</a>' : '') +
                  (teacher.linkedin ? '<a href="'+App.escapeHtml(teacher.linkedin)+'" target="_blank" style="margin-right:6px;text-decoration:none;color:#0077b5;font-size:12px;">💼</a>' : '') +
                  (teacher.github ? '<a href="'+App.escapeHtml(teacher.github)+'" target="_blank" style="margin-right:6px;text-decoration:none;color:#333;font-size:12px;">🐙</a>' : '') +
                  (teacher.instagram ? '<a href="'+App.escapeHtml(teacher.instagram)+'" target="_blank" style="margin-right:6px;text-decoration:none;color:#e1306c;font-size:12px;">📷</a>' : '') +
                  (teacher.facebook ? '<a href="'+App.escapeHtml(teacher.facebook)+'" target="_blank" style="margin-right:6px;text-decoration:none;color:#1877f2;font-size:12px;">📘</a>' : '') +
                '</div>' : '') +
                '<div>📅 <strong>Horario:</strong> '+scheduleInfo+'</div>' +
                (nextTask ? '<div>📝 <strong>Próxima tarea:</strong> '+App.escapeHtml(nextTask.title)+' <small>('+nextTask.dueDate+')</small></div>' : '') +
              '</div>' +
              (gradedAssignments.length > 0 ? '<div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);"><small><strong>Últimas calificaciones:</strong></small>' +
                gradedAssignments.map(function(a){ return '<div style="font-size:12px;color:var(--text-secondary);">- '+App.escapeHtml(a.title)+': <strong>'+a.submission.grade+'</strong>/'+a.maxScore+'</div>'; }).join('') +
              '</div>' : '') +
            '</div>'
          );
        });
      });
    }

    const myHistory = DB.get('academic_history').filter(function(h){ return h.studentId === studentId; });
    let historyHtml = '';
    if(myHistory.length > 0) {
      historyHtml = '<div style="margin-top:24px;"><h3 style="margin-bottom:12px;font-size:16px;">Historial Académico</h3><table class="data-table"><thead><tr><th>Materia</th><th>Docente</th><th>Créditos</th><th>Calificación</th><th>Estado</th><th>Periodo</th></tr></thead><tbody>';
      myHistory.forEach(function(h) {
        historyHtml += '<tr><td><strong>'+App.escapeHtml(h.subjectName)+'</strong><br><small>'+App.escapeHtml(h.subjectCode)+'</small></td>' +
          '<td>'+(h.teacherName ? App.escapeHtml(h.teacherName) : 'N/A')+'</td>' +
          '<td>'+h.credits+'</td>' +
          '<td>'+(h.avg !== null ? h.avg.toFixed(1)+'%' : 'N/A')+'</td>' +
          '<td><span class="badge '+(h.status==='Aprobado'?'badge-success':(h.status==='Reprobado'?'badge-danger':'badge-warning'))+'">'+h.status+'</span></td>' +
          '<td>'+App.escapeHtml(h.periodId)+'</td></tr>';
      });
      historyHtml += '</tbody></table></div>';
    }

    const avgDisplay = cntAvg > 0 ? (sumAvg/cntAvg).toFixed(1) : 'N/A';
    const indexInfo = calculateStudentIndex(studentId);
    const indexDisplay = parseFloat(indexInfo.index) > 0 ? indexInfo.index : 'N/A';

    const studentAllowedRoutes = App.getRoleMenu(user.role).map(function(item) { return item.route; });
    const studentAccessHtml = '<div style="margin-top:24px;"><h3 style="margin-bottom:12px;font-size:16px;">Mis accesos disponibles</h3><div style="display:flex;flex-wrap:wrap;gap:8px;">' +
      studentAllowedRoutes.map(function(r) { return '<span class="badge badge-success" style="font-size:12px;padding:6px 10px;">' + App.getRouteLabel(r) + '</span>'; }).join('') +
    '</div></div>';

    let cardsHtml = '<div class="cards-grid" style="margin-bottom:16px;">' +
      '<div class="stat-card"><div class="stat-icon blue">📚</div><div class="stat-info"><h3>'+totalCredits+'</h3><p>Créditos Inscritos</p></div></div>' +
      '<div class="stat-card"><div class="stat-icon green">📈</div><div class="stat-info"><h3>'+(avgDisplay !== 'N/A' ? avgDisplay+'%' : 'N/A')+'</h3><p>Promedio</p></div></div>' +
      '<div class="stat-card"><div class="stat-icon orange">🎯</div><div class="stat-info"><h3>'+(indexDisplay !== 'N/A' ? indexDisplay : 'N/A')+'</h3><p>Índice</p></div></div>' +
      '<div class="stat-card"><div class="stat-icon purple">📝</div><div class="stat-info"><h3>'+(enrollments.length)+'</h3><p>Materias Activas</p></div></div>' +
    '</div>';

    const subjectsSection = '<div style="margin-top:16px;"><h3 style="margin-bottom:12px;font-size:16px;">Mis Materias Activas</h3>' + mySubjectsHtml.join('') + '</div>';

    const allowedRoutes = App.getRoleMenu(user.role).map(function(item) { return item.route; });
    const accessHtml = '<div style="margin-top:24px;"><h3 style="margin-bottom:12px;font-size:16px;">Mis accesos disponibles</h3><div style="display:flex;flex-wrap:wrap;gap:8px;">' +
      allowedRoutes.map(function(r) { return '<span class="badge badge-success" style="font-size:12px;padding:6px 10px;">' + App.getRouteLabel(r) + '</span>'; }).join('') +
    '</div></div>';

    document.getElementById('dashboard-cards').innerHTML = cardsHtml;
    document.getElementById('dashboard-recent').innerHTML = subjectsSection + studentAccessHtml;
    document.getElementById('dashboard-student-subjects').innerHTML = historyHtml;
  }

  function renderTeacherDashboard() {
    const user = AuthModule.getCurrentUser();
    if(!user || user.role !== AuthModule.ROLES.TEACHER) return;

    const teacherId = user.relatedId;
    const schedules = DB.get('schedules').filter(function(s){ return s.teacherId === teacherId; });
    const subjects = DB.get('subjects');
    const teachers = DB.get('teachers');
    const teacher = teachers.find(function(t){ return t.id === teacherId; });
    const mySubjectIds = [];
    schedules.forEach(function(s){ if(mySubjectIds.indexOf(s.subjectId) === -1) mySubjectIds.push(s.subjectId); });
    
    const enrollments = DB.get('enrollments').filter(function(e){ return e.status === 'Activa' && e.subjectIds.some(function(sid){ return mySubjectIds.indexOf(sid) !== -1; }); });
    const students = DB.get('students');
    const assignments = DB.get('assignments') || [];
    const grades = DB.get('grades');

    const mySubjectsHtml = [];
    let totalStudents = 0;
    const studentIds = [];
    let totalSubmitted = 0;

    let profileHtml = '';
    if(teacher) {
      const photoHtml = teacher.photo ? '<img src="'+App.escapeHtml(teacher.photo)+'" style="width:80px;height:80px;border-radius:50%;object-fit:cover;margin-right:16px;border:2px solid var(--border);">' : '<div style="width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--primary-dark));color:#fff;display:flex;align-items:center;justify-content:center;font-size:28px;margin-right:16px;border:2px solid var(--border);">' + (teacher.name ? teacher.name.charAt(0).toUpperCase() : '?') + '</div>';
      const socials = [];
      if(teacher.twitter) socials.push('<a href="'+App.escapeHtml(teacher.twitter)+'" target="_blank" style="margin-right:8px;text-decoration:none;color:#1da1f2;">🐦 Twitter</a>');
      if(teacher.linkedin) socials.push('<a href="'+App.escapeHtml(teacher.linkedin)+'" target="_blank" style="margin-right:8px;text-decoration:none;color:#0077b5;">💼 LinkedIn</a>');
      if(teacher.github) socials.push('<a href="'+App.escapeHtml(teacher.github)+'" target="_blank" style="margin-right:8px;text-decoration:none;color:#333;">🐙 GitHub</a>');
      if(teacher.instagram) socials.push('<a href="'+App.escapeHtml(teacher.instagram)+'" target="_blank" style="margin-right:8px;text-decoration:none;color:#e1306c;">📷 Instagram</a>');
      if(teacher.facebook) socials.push('<a href="'+App.escapeHtml(teacher.facebook)+'" target="_blank" style="margin-right:8px;text-decoration:none;color:#1877f2;">📘 Facebook</a>');
      
      profileHtml = '<div style="background:var(--surface);border-radius:var(--radius);padding:20px;margin-bottom:20px;box-shadow:var(--shadow);">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start;">' +
          '<div style="display:flex;align-items:flex-start;flex:1;">' +
            photoHtml +
            '<div style="flex:1;">' +
              '<h3 style="margin:0 0 8px;font-size:18px;">👤 Mi Perfil</h3>' +
              '<div style="line-height:1.8;font-size:14px;color:var(--text-secondary);">' +
                '<div><strong>Nombre:</strong> ' + App.escapeHtml(teacher.name) + '</div>' +
                '<div><strong>Especialidad:</strong> ' + App.escapeHtml(teacher.specialty) + '</div>' +
                '<div><strong>Correo:</strong> ' + (teacher.email ? App.escapeHtml(teacher.email) : 'N/A') + '</div>' +
                '<div><strong>Teléfono:</strong> ' + (teacher.phone ? App.escapeHtml(teacher.phone) : 'N/A') + '</div>' +
                (teacher.address ? '<div><strong>Dirección:</strong> ' + App.escapeHtml(teacher.address) + '</div>' : '') +
                (teacher.birthDate ? '<div><strong>Fecha de nacimiento:</strong> ' + App.escapeHtml(teacher.birthDate) + '</div>' : '') +
                (teacher.office ? '<div><strong>Oficina:</strong> ' + App.escapeHtml(teacher.office) + '</div>' : '') +
                (teacher.officeHours ? '<div><strong>Horario de oficina:</strong> ' + App.escapeHtml(teacher.officeHours) + '</div>' : '') +
                (teacher.bio ? '<div style="margin-top:8px;padding:8px;background:#f8f9fa;border-radius:4px;"><strong>Biografía:</strong><br>' + App.escapeHtml(teacher.bio) + '</div>' : '') +
                (socials.length > 0 ? '<div style="margin-top:8px;"><strong>Redes:</strong> ' + socials.join('') + '</div>' : '') +
              '</div>' +
            '</div>' +
          '</div>' +
          '<button class="btn btn-secondary" onclick="TeachersModule.editMyProfile()" style="margin-left:12px;">✏️ Editar Perfil</button>' +
        '</div>' +
      '</div>';
    }
    
    enrollments.forEach(function(enr) {
      enr.subjectIds.forEach(function(sid) {
        const sub = subjects.find(function(s){ return s.id === sid; });
        if(!sub) return;
        const schedule = schedules.find(function(s){ return s.subjectId === sid; });
        const scheduleInfo = schedule ? App.escapeHtml(schedule.day + ' ' + schedule.start + '-' + schedule.end + ' ' + schedule.aula) : 'Sin horario';
        
        const pendingAssignments = assignments.filter(function(a){ return a.subjectId === sid && a.status === 'pendiente'; });
        const submitted = assignments.filter(function(a){ return a.subjectId === sid && a.status === 'entregada'; });
        totalSubmitted += submitted.length;
        
        mySubjectsHtml.push(
          '<div style="background:var(--surface);border-radius:var(--radius);padding:16px;margin-bottom:12px;box-shadow:var(--shadow);">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">' +
              '<div><strong style="font-size:15px;">'+App.escapeHtml(sub.name)+'</strong><br><small>'+App.escapeHtml(sub.code)+' | '+sub.credits+' créditos</small></div>' +
              '<span class="badge badge-info">'+sub.credits+' créditos</span>' +
            '</div>' +
            '<div style="font-size:13px;color:var(--text-secondary);line-height:1.8;">' +
              '<div>📅 <strong>Horario:</strong> '+scheduleInfo+'</div>' +
              '<div>👨‍🎓 <strong>Estudiantes matriculados:</strong> ' + enrollments.filter(function(e){ return e.subjectIds.indexOf(sid) !== -1; }).length + '</div>' +
              (pendingAssignments.length > 0 ? '<div>📝 <strong>Tareas pendientes:</strong> ' + pendingAssignments.length + '</div>' : '') +
              (submitted.length > 0 ? '<div>📤 <strong>Entregas por calificar:</strong> ' + submitted.length + '</div>' : '') +
            '</div>' +
          '</div>'
        );
      });
    });

    enrollments.forEach(function(enr) {
      enr.subjectIds.forEach(function(sid) {
        if(studentIds.indexOf(enr.studentId) === -1) studentIds.push(enr.studentId);
      });
    });
    totalStudents = studentIds.length;

    let cardsHtml = '<div class="cards-grid" style="margin-bottom:16px;">' +
      '<div class="stat-card"><div class="stat-icon blue">📚</div><div class="stat-info"><h3>'+mySubjectIds.length+'</h3><p>Mis Materias</p></div></div>' +
      '<div class="stat-card"><div class="stat-icon green">👨‍🎓</div><div class="stat-info"><h3>'+totalStudents+'</h3><p>Estudiantes</p></div></div>' +
      '<div class="stat-card"><div class="stat-icon orange">📝</div><div class="stat-info"><h3>'+assignments.filter(function(a){ return a.teacherId === teacherId; }).length+'</h3><p>Tareas Publicadas</p></div></div>' +
      '<div class="stat-card"><div class="stat-icon purple">📤</div><div class="stat-info"><h3>'+totalSubmitted+'</h3><p>Por Calificar</p></div></div>' +
    '</div>';

    const subjectsSection = '<div style="margin-top:16px;"><h3 style="margin-bottom:12px;font-size:16px;">Mis Materias</h3>' + mySubjectsHtml.join('') + '</div>';

    const teacherAllowedRoutes = App.getRoleMenu(user.role).map(function(item) { return item.route; });
    const teacherAccessHtml = '<div style="margin-top:24px;"><h3 style="margin-bottom:12px;font-size:16px;">Mis accesos disponibles</h3><div style="display:flex;flex-wrap:wrap;gap:8px;">' +
      teacherAllowedRoutes.map(function(r) { return '<span class="badge badge-success" style="font-size:12px;padding:6px 10px;">' + App.getRouteLabel(r) + '</span>'; }).join('') +
    '</div></div>';

    document.getElementById('dashboard-cards').innerHTML = cardsHtml;
    document.getElementById('dashboard-recent').innerHTML = profileHtml + subjectsSection + teacherAccessHtml;
    document.getElementById('dashboard-student-subjects').innerHTML = '';
  }

  function renderProfilePage() {
    const user = AuthModule.getCurrentUser();
    if(!user) {
      document.getElementById('profile-container').innerHTML = '<div class="empty-state"><div class="empty-icon">👤</div><h3>No hay sesión activa</h3></div>';
      return;
    }

    const roleLabels = {
      superadmin: 'Super Administrador',
      admin: 'Administrador General',
      admin_registro: 'Admin Registro',
      admin_caja: 'Admin Caja',
      admin_admisiones: 'Admin Admisiones',
      teacher: 'Docente',
      student: 'Estudiante'
    };

    let extraHtml = '';
    if(user.role === AuthModule.ROLES.TEACHER && user.relatedId) {
      const teacher = DB.get('teachers').find(function(t){ return t.id === user.relatedId; });
      if(teacher) {
        const photoHtml = teacher.photo ? '<img src="'+App.escapeHtml(teacher.photo)+'" style="width:120px;height:120px;border-radius:50%;object-fit:cover;border:4px solid var(--border);margin-bottom:16px;">' : '<div style="width:120px;height:120px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--primary-dark));color:#fff;display:flex;align-items:center;justify-content:center;font-size:48px;margin-bottom:16px;border:4px solid var(--border);">' + (teacher.name ? teacher.name.charAt(0).toUpperCase() : '?') + '</div>';
        const socials = [];
        if(teacher.twitter) socials.push('<a href="'+App.escapeHtml(teacher.twitter)+'" target="_blank" style="margin-right:10px;text-decoration:none;color:#1da1f2;font-size:14px;">🐦 Twitter</a>');
        if(teacher.linkedin) socials.push('<a href="'+App.escapeHtml(teacher.linkedin)+'" target="_blank" style="margin-right:10px;text-decoration:none;color:#0077b5;font-size:14px;">💼 LinkedIn</a>');
        if(teacher.github) socials.push('<a href="'+App.escapeHtml(teacher.github)+'" target="_blank" style="margin-right:10px;text-decoration:none;color:#333;font-size:14px;">🐙 GitHub</a>');
        if(teacher.instagram) socials.push('<a href="'+App.escapeHtml(teacher.instagram)+'" target="_blank" style="margin-right:10px;text-decoration:none;color:#e1306c;font-size:14px;">📷 Instagram</a>');
        if(teacher.facebook) socials.push('<a href="'+App.escapeHtml(teacher.facebook)+'" target="_blank" style="margin-right:10px;text-decoration:none;color:#1877f2;font-size:14px;">📘 Facebook</a>');

        extraHtml = '<div style="background:var(--surface);border-radius:var(--radius);padding:32px;box-shadow:var(--shadow);text-align:center;margin-bottom:24px;">' +
          photoHtml +
          '<h2 style="margin:0 0 4px;font-size:22px;">'+App.escapeHtml(teacher.name)+'</h2>' +
          '<p style="color:var(--text-secondary);margin:0 0 16px;">'+App.escapeHtml(teacher.specialty)+'</p>' +
          (socials.length > 0 ? '<div style="margin-bottom:16px;">' + socials.join('') + '</div>' : '') +
          '<button class="btn btn-secondary" onclick="Modules.teachers.editMyProfile()">✏️ Editar Perfil</button>' +
        '</div>' +
        '<div style="background:var(--surface);border-radius:var(--radius);padding:24px;box-shadow:var(--shadow);">' +
          '<h3 style="margin-top:0;font-size:18px;">Información Personal</h3>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;line-height:1.8;">' +
            '<div><strong>Correo:</strong><br>' + (teacher.email ? App.escapeHtml(teacher.email) : 'N/A') + '</div>' +
            '<div><strong>Teléfono:</strong><br>' + (teacher.phone ? App.escapeHtml(teacher.phone) : 'N/A') + '</div>' +
            '<div><strong>Dirección:</strong><br>' + (teacher.address ? App.escapeHtml(teacher.address) : 'N/A') + '</div>' +
            '<div><strong>Fecha de nacimiento:</strong><br>' + (teacher.birthDate ? App.escapeHtml(teacher.birthDate) : 'N/A') + '</div>' +
            '<div><strong>Oficina:</strong><br>' + (teacher.office ? App.escapeHtml(teacher.office) : 'N/A') + '</div>' +
            '<div><strong>Horario de oficina:</strong><br>' + (teacher.officeHours ? App.escapeHtml(teacher.officeHours) : 'N/A') + '</div>' +
          '</div>' +
          (teacher.bio ? '<div style="margin-top:16px;padding:12px;background:#f8f9fa;border-radius:8px;"><strong>Biografía:</strong><br>' + App.escapeHtml(teacher.bio) + '</div>' : '') +
        '</div>';
      }
    }

    let html = '<div style="max-width:800px;margin:0 auto;">' +
      extraHtml;

    if(!extraHtml) {
      let studentInfoHtml = '';
      if(user.role === AuthModule.ROLES.STUDENT && user.relatedId) {
        const student = DB.get('students').find(function(s){ return s.id === user.relatedId; });
        if(student) {
          studentInfoHtml = '<div style="background:var(--surface);border-radius:var(--radius);padding:24px;box-shadow:var(--shadow);margin-bottom:24px;">' +
            '<h3 style="margin-top:0;font-size:18px;">Información Personal</h3>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;line-height:1.8;">' +
              '<div><strong>Nombre:</strong><br>' + App.escapeHtml(student.firstName + ' ' + student.lastName) + '</div>' +
              '<div><strong>Matrícula:</strong><br>' + App.escapeHtml(student.enrollment || 'N/A') + '</div>' +
              '<div><strong>Carrera:</strong><br>' + App.escapeHtml(student.career || 'N/A') + '</div>' +
              '<div><strong>Correo:</strong><br>' + (student.email ? App.escapeHtml(student.email) : 'N/A') + '</div>' +
              '<div><strong>Teléfono:</strong><br>' + (student.phone ? App.escapeHtml(student.phone) : 'N/A') + '</div>' +
              '<div><strong>Fecha de nacimiento:</strong><br>' + (student.dob ? App.escapeHtml(student.dob) : 'N/A') + '</div>' +
            '</div>' +
            '<button class="btn btn-secondary" onclick="App.editStudentProfile()" style="margin-top:16px;">✏️ Editar Perfil</button>' +
          '</div>';
        }
      }

      html +=
        '<div style="background:var(--surface);border-radius:var(--radius);padding:32px;box-shadow:var(--shadow);text-align:center;margin-bottom:24px;">' +
          '<div style="width:120px;height:120px;border-radius:50%;background:linear-gradient(135deg,var(--primary),var(--primary-dark));color:#fff;display:flex;align-items:center;justify-content:center;font-size:48px;margin:0 auto 16px;border:4px solid var(--border);">' + (user.name ? user.name.charAt(0).toUpperCase() : '?') + '</div>' +
          '<h2 style="margin:0 0 4px;font-size:22px;">'+App.escapeHtml(user.name)+'</h2>' +
          '<p style="color:var(--text-secondary);margin:0 0 16px;">' + (roleLabels[user.role] || user.role) + '</p>' +
        '</div>' +
        studentInfoHtml +
        '<div style="background:var(--surface);border-radius:var(--radius);padding:24px;box-shadow:var(--shadow);">' +
          '<h3 style="margin-top:0;font-size:18px;">Información de Cuenta</h3>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;line-height:1.8;">' +
            '<div><strong>Usuario:</strong><br>' + App.escapeHtml(user.username) + '</div>' +
            '<div><strong>Correo:</strong><br>' + (user.email ? App.escapeHtml(user.email) : 'N/A') + '</div>' +
            '<div><strong>Rol:</strong><br>' + (roleLabels[user.role] || user.role) + '</div>' +
            '<div><strong>Estado:</strong><br>' + (user.status === 'active' ? 'Activo' : 'Inactivo') + '</div>' +
          '</div>' +
        '</div>';
    }

    html += '</div>';

    document.getElementById('profile-container').innerHTML = html;
  }

  function editStudentProfile() {
    const user = AuthModule.getCurrentUser();
    if(!user || user.role !== AuthModule.ROLES.STUDENT || !user.relatedId) return;

    const student = DB.get('students').find(function(s){ return s.id === user.relatedId; });
    if(!student) return;

    const html = '<form id="student-profile-form">' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Nombre *</label><input type="text" id="spf-firstname" value="' + App.escapeHtml(student.firstName || '') + '"><div class="form-error" id="err-spf-firstname">Requerido</div></div>' +
        '<div class="form-group"><label>Apellido *</label><input type="text" id="spf-lastname" value="' + App.escapeHtml(student.lastName || '') + '"><div class="form-error" id="err-spf-lastname">Requerido</div></div>' +
      '</div>' +
      '<div class="form-row">' +
        '<div class="form-group"><label>Correo *</label><input type="email" id="spf-email" value="' + App.escapeHtml(student.email || '') + '"><div class="form-error" id="err-spf-email">Correo inválido</div></div>' +
        '<div class="form-group"><label>Teléfono</label><input type="text" id="spf-phone" value="' + App.escapeHtml(student.phone || '') + '" placeholder="+58 0412-0000000"></div>' +
      '</div>' +
      '<div class="form-group"><label>Fecha de nacimiento</label><input type="date" id="spf-dob" value="' + App.escapeHtml(student.dob || '') + '"></div>' +
    '</form>';

    App.openModal('Editar Perfil', html, '<button class="btn btn-secondary" data-action="modal-close">Cancelar</button><button class="btn btn-primary btn-confirm-ok" data-value="true">Guardar</button>');
    App.setModalCallback(function(ok) {
      if(!ok) return;
      const firstName = document.getElementById('spf-firstname').value.trim();
      const lastName = document.getElementById('spf-lastname').value.trim();
      const email = document.getElementById('spf-email').value.trim();
      const phone = document.getElementById('spf-phone').value.trim();
      const dob = document.getElementById('spf-dob').value;

      let valid = true;
      function err(id, show) { var el=document.getElementById('err-'+id); if(el) el.classList.toggle('visible', show); var inp=document.getElementById(id); if(inp) inp.classList.toggle('error', show); }
      if(!firstName) { err('spf-firstname',true); valid=false; } else err('spf-firstname',false);
      if(!lastName) { err('spf-lastname',true); valid=false; } else err('spf-lastname',false);
      if(!App.Validators.email(email)) { err('spf-email',true); valid=false; } else err('spf-email',false);
      if(!valid) return;

      const students = DB.get('students');
      const idx = students.findIndex(function(s){ return s.id === user.relatedId; });
      if(idx !== -1) {
        students[idx].firstName = firstName;
        students[idx].lastName = lastName;
        students[idx].email = email;
        students[idx].phone = phone;
        students[idx].dob = dob;
        DB.set('students', students);
      }

      const users = AuthModule.getUsers();
      const uidx = users.findIndex(function(u){ return u.id === user.id; });
      if(uidx !== -1) {
        users[uidx].name = firstName + ' ' + lastName;
        users[uidx].email = email;
        AuthModule.saveUsers(users);
        const session = AuthModule.getSession();
        if(session) {
          session.name = firstName + ' ' + lastName;
          session.email = email;
          AuthModule.saveSession(session);
        }
      }

      App.showToast('Éxito','Perfil actualizado.','success');
      App.closeModal();
      renderProfilePage();
    });
  }

  function renderDashboard() {
    const students = DB.get('students');
    const teachers = DB.get('teachers');
    const subjects = DB.get('subjects');
    const enrollments = DB.get('enrollments').filter(function(e){ return e.status==='Activa'; });
    const grades = DB.get('grades');
    const requests = DB.get('requests').filter(function(r){ return r.status==='Pendiente'; });
    const assignments = DB.get('assignments') || [];
    const user = AuthModule.getCurrentUser();

    let avg = 0;
    if(grades.length > 0) {
      let sum = 0, cnt = 0;
      grades.forEach(function(g) { if(g.items) g.items.forEach(function(it) { if(it.avg){ sum += it.avg; cnt++; } }); });
      avg = cnt > 0 ? (sum/cnt).toFixed(1) : 0;
    }

    if(user && user.role === AuthModule.ROLES.STUDENT) {
      renderStudentDashboard();
    } else if(user && user.role === AuthModule.ROLES.TEACHER) {
      renderTeacherDashboard();
    } else {
      const faculties = DB.get('faculties');
      const careers = DB.get('careers');
      const periods = DB.get('periods');
      const announcements = DB.get('announcements').filter(function(a){ return a.status === 'Activo'; });
      const activePeriod = periods.find(function(p){ return p.status === 'Activo'; });
      
      const cards = [
        { icon:'👨‍🎓', label:'Estudiantes', value: students.length, color:'blue' },
        { icon:'👩‍🏫', label:'Docentes', value: teachers.length, color:'green' },
        { icon:'📚', label:'Asignaturas', value: subjects.length, color:'orange' },
        { icon:'📝', label:'Matrículas Activas', value: enrollments.length, color:'purple' },
        { icon:'📈', label:'Promedio General', value: avg, color:'blue' },
        { icon:'📋', label:'Solicitudes Pendientes', value: requests.length, color:'red' },
        { icon:'🏛️', label:'Facultades', value: faculties.length, color:'green' },
        { icon:'🎓', label:'Carreras', value: careers.length, color:'orange' },
        { icon:'📅', label:'Periodos Activos', value: periods.filter(function(p){ return p.status==='Activo'; }).length, color:'purple' },
        { icon:'📢', label:'Avisos Activos', value: announcements.length, color:'red' }
      ];

      let html = '';
      cards.forEach(function(c) {
        html += '<div class="stat-card"><div class="stat-icon '+c.color+'">'+c.icon+'</div><div class="stat-info"><h3>'+c.value+'</h3><p>'+c.label+'</p></div></div>';
      });
      document.getElementById('dashboard-cards').innerHTML = html;

      const recent = DB.get('enrollments').slice(-5).reverse();
      let recentHtml = '';
      if(recent.length === 0) { recentHtml = '<p style="color:var(--text-secondary);">Sin actividad reciente.</p>'; }
      else {
        recentHtml = '<table class="data-table"><thead><tr><th>Fecha</th><th>Estudiante</th><th>Estado</th></tr></thead><tbody>';
        recent.forEach(function(r) {
          const st = DB.get('students').find(function(s){ return s.id === r.studentId; });
          recentHtml += '<tr><td>'+(r.date||'')+'</td><td>'+(st ? escapeHtml(st.firstName+' '+st.lastName) : 'N/A')+'</td><td><span class="badge '+(r.status==='Activa'?'badge-success':'badge-warning')+'">'+r.status+'</span></td></tr>';
        });
        recentHtml += '</tbody></table>';
      }
      if(activePeriod) {
        const periodHtml = '<div style="margin-top:16px;padding:16px;background:#e8f0fe;border-radius:8px;"><strong>Periodo activo:</strong> '+App.escapeHtml(activePeriod.name)+' ('+App.escapeHtml(activePeriod.start)+' - '+App.escapeHtml(activePeriod.end)+')</div>';
        document.getElementById('dashboard-student-subjects').innerHTML = periodHtml;
      } else {
        document.getElementById('dashboard-student-subjects').innerHTML = '';
      }
      
      const accessHtml = '<div style="margin-top:24px;"><h3 style="margin-bottom:12px;font-size:16px;">Acceso del usuario actual</h3><div style="display:flex;flex-wrap:wrap;gap:8px;">' +
        '<span class="badge badge-danger" style="font-size:12px;padding:6px 10px;">Acceso total</span>' +
      '</div></div>';
      document.getElementById('dashboard-recent').innerHTML = recentHtml + accessHtml;
    }
  }

  function init() {
    SeedModule.seed();
    AuthModule.seedDefaultUsers();
    if(!localStorage.getItem('siga_initialized')) {
      DB.set('initialized', false);
      DB.set('initialized_flag', false);
      localStorage.setItem('siga_initialized', 'true');
    }

    const urlParams = new URLSearchParams(window.location.search);
    if(urlParams.get('logout') === '1') {
      AuthModule.logout();
    }

    if(!AuthModule.checkSession()) {
      localStorage.removeItem('siga_session');
      showLoginScreen();
      return;
    }
    hideAuthScreen();
    buildSidebarMenu();
    const route = getCurrentRoute();
    renderRoute(route);

    const user = AuthModule.getCurrentUser();
    const allowedRoutes = getRoleMenu(user.role).map(function(item) { return item.route; });
    const moduleMap = {
      dashboard: function() { Modules.dashboard.render(); },
      students: function() { StudentsModule.init(); },
      teachers: function() { TeachersModule.init(); },
      subjects: function() { SubjectsModule.init(); },
      enrollment: function() { EnrollmentModule.init(); },
      grades: function() { GradesModule.init(); },
      schedules: function() { SchedulesModule.init(); },
      requests: function() { RequestsModule.init(); },
      assignments: function() { AssignmentsModule.init(); },
      accounts: function() { AccountsModule.init(); },
      reports: function() { ReportsModule.init(); },
      config: function() { ConfigModule.init(); },
      catalog: function() { CatalogModule.init(); },
      announcements: function() { AnnouncementsModule.init(); },
      attendance: function() { AttendanceModule.init(); },
      profile: function() { renderProfilePage(); },
      users: function() { if(typeof UsersModule !== 'undefined' && UsersModule.init) UsersModule.init(); },
      roles: function() { if(typeof RolesModule !== 'undefined' && RolesModule.init) RolesModule.init(); },
      academic_history: function() { if(typeof AcademicHistoryModule !== 'undefined' && AcademicHistoryModule.init) AcademicHistoryModule.init(); },
      audit: function() { if(typeof AuditModule !== 'undefined' && AuditModule.init) AuditModule.init(); },
      backups: function() { if(typeof BackupsModule !== 'undefined' && BackupsModule.init) BackupsModule.init(); },
      submissions: function() { if(typeof SubmissionsModule !== 'undefined' && SubmissionsModule.init) SubmissionsModule.init(); },
      admissions: function() { if(typeof AdmissionsModule !== 'undefined' && AdmissionsModule.init) AdmissionsModule.init(); },
      payments: function() { if(typeof PaymentsModule !== 'undefined' && PaymentsModule.init) PaymentsModule.init(); },
      scholarships: function() { if(typeof ScholarshipsModule !== 'undefined' && ScholarshipsModule.init) ScholarshipsModule.init(); },
      balance: function() { if(typeof BalanceModule !== 'undefined' && BalanceModule.init) BalanceModule.init(); },
      financial_reports: function() { if(typeof FinancialReportsModule !== 'undefined' && FinancialReportsModule.init) FinancialReportsModule.init(); }
    };

    allowedRoutes.forEach(function(r) {
      try { if(moduleMap[r]) moduleMap[r](); } catch(e) { console.error('Module init error ['+r+']:', e); }
    });

    document.getElementById('menu-toggle').addEventListener('click', function() {
      document.querySelector('.sidebar').classList.toggle('open');
    });

    document.getElementById('sidebar-nav').addEventListener('click', function(e) {
      const navItem = e.target.closest('.nav-item');
      if (!navItem) return;
      e.preventDefault();
      const route = navItem.dataset.route;
      const tab = navItem.dataset.tab;
      if (tab && route === 'catalog' && typeof CatalogModule !== 'undefined' && CatalogModule.setTab) {
        CatalogModule.setTab(tab);
      }
      if (route && App.navigateTo) {
        App.navigateTo(route);
      }
    });

    window.addEventListener('hashchange', function() {
      const route = getCurrentRoute();
      renderRoute(route);
    });

    document.getElementById('global-search').addEventListener('input', function(e) {
      const q = e.target.value.toLowerCase().trim();
      if(!q) return;
      const route = getCurrentRoute();
      if(route === 'students') StudentsModule.search(q);
      if(route === 'teachers') TeachersModule.search(q);
      if(route === 'subjects') SubjectsModule.search(q);
    });
  }

return {
     DB: DB,
     RolePermissions: RolePermissions,
     Validators: Validators,
     generateId: generateId,
     showToast: showToast,
     openModal: openModal,
     closeModal: closeModal,
     setModalCallback: setModalCallback,
     showConfirm: showConfirm,
     escapeHtml: escapeHtml,
     navigateTo: navigateTo,
     renderRoute: renderRoute,
     renderDashboard: renderDashboard,
     showLoginScreen: showLoginScreen,
     hideAuthScreen: hideAuthScreen,
     updateSidebarUser: updateSidebarUser,
     buildSidebarMenu: buildSidebarMenu,
     filterMenuByRole: filterMenuByRole,
     hasAccess: hasAccess,
     getRoleMenu: getRoleMenu,
     getRouteLabel: getRouteLabel,
     refreshPermissions: refreshPermissions,
     renderProfilePage: renderProfilePage,
     editStudentProfile: editStudentProfile,
     init: init
   };
})();

window.Modules = window.Modules || {};
