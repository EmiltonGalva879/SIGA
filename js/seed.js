const SeedModule = (function() {
  function seed() {
    if(localStorage.getItem('siga_seeded')) return;

    const config = {
      name: 'SIGA',
      logo: '🎓',
      subtitle: 'Sistema Académico',
      address: 'Av. Principal #123, Caracas',
      phone: '+58 212-555-0000',
      email: 'contacto@siga.edu'
    };
    App.DB.setOne('config', config);

    const faculties = [
      { id: App.generateId(), name: 'Facultad de Ingeniería', description: 'Ingenierías y ciencias básicas' },
      { id: App.generateId(), name: 'Facultad de Ciencias de la Salud', description: 'Medicina y áreas de la salud' },
      { id: App.generateId(), name: 'Facultad de Ciencias Jurídicas', description: 'Derecho y ciencias sociales' },
      { id: App.generateId(), name: 'Facultad de Arquitectura', description: 'Arquitectura y diseño' }
    ];

    const careers = [
      { id: App.generateId(), name: 'Ingeniería en Sistemas', facultyId: faculties[0].id, duration: '10 cuatrimestres' },
      { id: App.generateId(), name: 'Ingeniería Civil', facultyId: faculties[0].id, duration: '10 cuatrimestres' },
      { id: App.generateId(), name: 'Medicina', facultyId: faculties[1].id, duration: '12 cuatrimestres' },
      { id: App.generateId(), name: 'Derecho', facultyId: faculties[2].id, duration: '10 cuatrimestres' },
      { id: App.generateId(), name: 'Administración', facultyId: faculties[2].id, duration: '8 cuatrimestres' },
      { id: App.generateId(), name: 'Psicología', facultyId: faculties[2].id, duration: '10 cuatrimestres' },
      { id: App.generateId(), name: 'Arquitectura', facultyId: faculties[3].id, duration: '10 cuatrimestres' }
    ];

    const periods = [
      { id: App.generateId(), name: '2024-1', start: '2024-01-15', end: '2024-05-30', status: 'Cerrado' },
      { id: App.generateId(), name: '2024-2', start: '2024-06-15', end: '2024-10-30', status: 'Activo' },
      { id: App.generateId(), name: '2025-1', start: '2025-01-15', end: '2025-05-30', status: 'Planificado' }
    ];

    const teachers = [
      { id: App.generateId(), name: 'Dr. Alberto Méndez', specialty: 'Matemáticas', email: 'alberto.mendez@universidad.edu', phone: '+58 0412-1112222', status: 'active' },
      { id: App.generateId(), name: 'Dra. Beatriz Suárez', specialty: 'Física', email: 'beatriz.suarez@universidad.edu', phone: '+58 0412-3334444', status: 'active' },
      { id: App.generateId(), name: 'Ing. Carlos Herrera', specialty: 'Programación', email: 'carlos.herrera@universidad.edu', phone: '+58 0412-5556666', status: 'active' },
      { id: App.generateId(), name: 'Dra. Diana López', specialty: 'Biología', email: 'diana.lopez@universidad.edu', phone: '+58 0412-7778888', status: 'active' },
      { id: App.generateId(), name: 'Dr. Eduardo Rojas', specialty: 'Derecho', email: 'eduardo.rojas@universidad.edu', phone: '+58 0412-9990000', status: 'active' }
    ];

    const students = [];
    const firstNames = ['Ana','Luis','María','Carlos','Sofía','Juan','Valentina','Diego','Camila','Andrés','Lucía','Javier','Isabel','Fernando','Gabriela','Ricardo','Elena','Manuel','Patricia','Roberto'];
    const lastNames = ['García','Rodríguez','Martínez','López','González','Hernández','Pérez','Sánchez','Ramírez','Torres','Flores','Rivera','Gómez','Díaz','Reyes'];
    for(let i = 0; i < 20; i++) {
      const fn = firstNames[i % firstNames.length];
      const ln = lastNames[i % lastNames.length];
      const career = careers[i % careers.length];
      const email = (fn+'.'+ln+'@universidad.edu').toLowerCase();
      const phone = '+58 0414-'+String(1000000 + i * 12345).slice(-7);
      students.push({
        id: App.generateId(),
        firstName: fn,
        lastName: ln,
        enrollment: 'MAT-' + String(100000 + i),
        career: career.name,
        email: email,
        phone: phone,
        dob: '19' + String(90 + (i%10)).slice(-2) + '-0' + String(1 + (i%9)) + '-15',
        status: 'active',
        createdAt: new Date().toISOString()
      });
    }

    const subjects = [
      { id: App.generateId(), code: 'MAT-101', credits: 4, name: 'Cálculo I', facultyId: faculties[0].id, careerId: careers[0].id, teacherId: teachers[0].id, status: 'active' },
      { id: App.generateId(), code: 'FIS-101', credits: 4, name: 'Física General', facultyId: faculties[0].id, careerId: careers[1].id, teacherId: teachers[1].id, status: 'active' },
      { id: App.generateId(), code: 'PRO-201', credits: 3, name: 'Programación I', facultyId: faculties[0].id, careerId: careers[0].id, teacherId: teachers[2].id, status: 'active' },
      { id: App.generateId(), code: 'BIO-101', credits: 3, name: 'Biología General', facultyId: faculties[1].id, careerId: careers[2].id, teacherId: teachers[3].id, status: 'active' },
      { id: App.generateId(), code: 'DER-101', credits: 4, name: 'Derecho Civil', facultyId: faculties[2].id, careerId: careers[3].id, teacherId: teachers[4].id, status: 'active' },
      { id: App.generateId(), code: 'EST-201', credits: 3, name: 'Estadística', facultyId: faculties[2].id, careerId: careers[4].id, teacherId: teachers[0].id, status: 'active' },
      { id: App.generateId(), code: 'PSI-101', credits: 3, name: 'Psicología General', facultyId: faculties[2].id, careerId: careers[5].id, teacherId: teachers[3].id, status: 'active' },
      { id: App.generateId(), code: 'ARQ-101', credits: 4, name: 'Diseño Arquitectónico', facultyId: faculties[3].id, careerId: careers[6].id, teacherId: teachers[1].id, status: 'active' },
      { id: App.generateId(), code: 'MAT-201', credits: 4, name: 'Álgebra Lineal', facultyId: faculties[0].id, careerId: careers[0].id, teacherId: teachers[0].id, status: 'active' },
      { id: App.generateId(), code: 'QUI-101', credits: 3, name: 'Química General', facultyId: faculties[0].id, careerId: careers[1].id, teacherId: teachers[1].id, status: 'active' }
    ];

    const enrollments = [];
    const history = [];
    students.forEach(function(st, idx) {
      const career = careers[idx % careers.length];
      const period = periods[idx < 7 ? 0 : 1];
      const subjIds = [];
      const startIdx = idx % 3;
      for(let j = 0; j < 4; j++) {
        const sIdx = (startIdx + j) % subjects.length;
        if(subjIds.indexOf(subjects[sIdx].id) === -1) subjIds.push(subjects[sIdx].id);
      }
      let totalCreds = 0;
      subjIds.forEach(function(sid) { const s = subjects.find(function(x){ return x.id === sid; }); if(s) totalCreds += s.credits; });
      enrollments.push({
        id: App.generateId(),
        studentId: st.id,
        careerId: career.id,
        periodId: period.id,
        subjectIds: subjIds,
        totalCredits: totalCreds,
        date: new Date(Date.now() - Math.floor(Math.random()*30)*86400000).toISOString().split('T')[0],
        status: period.status === 'Cerrado' ? 'Historial' : (Math.random() > 0.15 ? 'Activa' : 'Cancelada')
      });

      if(period.status === 'Cerrado') {
        subjIds.forEach(function(sid) {
          const subject = subjects.find(function(s){ return s.id === sid; });
          const schedule = App.DB.get('schedules').find(function(s){ return s.subjectId === sid; });
          const teacher = schedule ? teachers.find(function(t){ return t.id === schedule.teacherId; }) : null;
          const avg = Math.round(50 + Math.random() * 50);
          const status = avg >= 70 ? 'Aprobado' : 'Reprobado';
          history.push({
            id: App.generateId(),
            studentId: st.id,
            subjectId: sid,
            subjectCode: subject ? subject.code : '',
            subjectName: subject ? subject.name : '',
            credits: subject ? subject.credits : 0,
            teacherId: teacher ? teacher.id : null,
            teacherName: teacher ? teacher.name : '',
            periodId: period.id,
            periodName: period.name,
            avg: avg,
            status: status,
            date: new Date().toISOString().split('T')[0]
          });
        });
      }
    });

    const schedules = [];
    subjects.forEach(function(sub) {
      const days = ['Lunes','Martes','Miércoles','Jueves','Viernes'];
      const day = days[Math.floor(Math.random() * days.length)];
      const startHour = 7 + Math.floor(Math.random() * 10);
      const endHour = startHour + 2;
      schedules.push({
        id: App.generateId(),
        day: day,
        start: startHour + ':00',
        end: endHour + ':00',
        subjectId: sub.id,
        teacherId: sub.teacherId,
        aula: 'Aula ' + String(100 + Math.floor(Math.random() * 50)),
        date: new Date().toISOString().split('T')[0]
      });
    });

    const assignments = [];
    subjects.slice(0, 5).forEach(function(sub) {
      assignments.push({
        id: App.generateId(),
        title: 'Tarea de ' + sub.name,
        description: 'Completar ejercicio del capítulo ' + (Math.floor(Math.random() * 10) + 1),
        subjectId: sub.id,
        teacherId: sub.teacherId,
        dueDate: '2024-07-' + String(15 + Math.floor(Math.random() * 15)),
        maxScore: 100,
        status: 'pendiente',
        createdAt: new Date().toISOString().split('T')[0]
      });
    });

    const announcements = [
      { id: App.generateId(), title: 'Inicio de clases 2024-2', message: 'Las clases inician el 15 de junio de 2024.', subjectId: null, teacherId: null, start: '2024-06-01', end: '2024-06-20', status: 'Activo', createdAt: new Date().toISOString().split('T')[0] },
      { id: App.generateId(), title: 'Suspensión de actividades', message: 'Se suspenden actividades el 24 de junio.', subjectId: null, teacherId: null, start: '2024-06-20', end: '2024-06-25', status: 'Activo', createdAt: new Date().toISOString().split('T')[0] }
    ];

    const attendance = [];
    enrollments.forEach(function(enr) {
      if(enr.status !== 'Activa') return;
      enr.subjectIds.forEach(function(sid) {
        for(let d = 1; d <= 5; d++) {
          if(Math.random() > 0.3) {
            attendance.push({
              id: App.generateId(),
              studentId: enr.studentId,
              subjectId: sid,
              date: '2024-06-' + String(10 + d),
              status: Math.random() > 0.2 ? 'Presente' : 'Ausente'
            });
          }
        }
      });
    });

    const transactions = [];
    students.slice(0, 3).forEach(function(st, idx) {
      let balance = 0;
      const movimientos = [
        { type: 'MATRÍCULA', code: 'REC-38009-'+st.id.slice(-3), description: 'Cargo de Matrícula', debit: 4000, credit: 0 },
        { type: 'CRÉDITOS', code: 'TRA-132402-'+st.id.slice(-3), description: 'Crts (2) MAT: VIDA Y ENSEÑANZA DE JESUS', debit: 1450, credit: 0 },
        { type: 'CRÉDITOS', code: 'TRA-132403-'+st.id.slice(-3), description: 'Crts (2) MAT: FAMILIA Y SOCIEDAD', debit: 1450, credit: 0 },
        { type: 'CRÉDITOS', code: 'TRA-132404-'+st.id.slice(-3), description: 'Crts (1) MAT: ORIENTACION UNIVERSITARIA', debit: 725, credit: 0 },
        { type: 'INTERNADO', code: 'TRA-133848-'+st.id.slice(-3), description: 'REF: 115276 / ener.-may. 2024', debit: 8000, credit: 0 },
        { type: 'COBRO CAFETERIA', code: 'TRA-133849-'+st.id.slice(-3), description: 'REF: 115276 / Ener.-may. 2024', debit: 66000, credit: 0 },
        { type: 'COMPLETIVO MATRICULA', code: 'TRA-133850-'+st.id.slice(-3), description: 'REF: 115276 / Ener.-may. 2024', debit: 2500, credit: 0 },
        { type: 'BECAS POR SERVICIOS', code: 'TRA-141205-'+st.id.slice(-3), description: 'REF: 115364 / AÑO BECARIO 2023-24', debit: 0, credit: 190325 }
      ];
      movimientos.forEach(function(m, i) {
        const date = new Date(2024, 0, 12 + i);
        balance += m.credit - m.debit;
        transactions.push({
          id: App.generateId(),
          studentId: st.id,
          type: m.type,
          date: date.toISOString().split('T')[0],
          code: m.code,
          description: m.description,
          debit: m.debit,
          credit: m.credit
        });
      });
    });

    const requests = [];
    students.slice(0, 5).forEach(function(st) {
      requests.push({
        id: App.generateId(),
        studentId: st.id,
        type: 'Certificación',
        description: 'Solicito certificación de notas para trámite de beca.',
        status: 'Pendiente',
        date: new Date().toISOString().split('T')[0]
      });
    });

    const grades = [];
    enrollments.forEach(function(enr) {
      if(enr.status !== 'Activa') return;
      const items = [];
      enr.subjectIds.forEach(function(sid) {
        const p1 = Math.round(50 + Math.random() * 50);
        const p2 = Math.round(50 + Math.random() * 50);
        const p3 = Math.round(50 + Math.random() * 50);
        const exam = Math.round(50 + Math.random() * 50);
        const avg = parseFloat(((p1*0.20)+(p2*0.20)+(p3*0.20)+(exam*0.40)).toFixed(2));
        items.push({ subjectId: sid, p1: p1, p2: p2, p3: p3, exam: exam, avg: avg });
      });
      grades.push({
        id: App.generateId(),
        studentId: enr.studentId,
        items: items,
        date: new Date().toISOString().split('T')[0]
      });
    });

    App.DB.set('faculties', faculties);
    App.DB.set('careers', careers);
    App.DB.set('periods', periods);
    App.DB.set('teachers', teachers);
    App.DB.set('students', students);
    App.DB.set('subjects', subjects);
    App.DB.set('enrollments', enrollments);
    App.DB.set('schedules', schedules);
    App.DB.set('assignments', assignments);
    App.DB.set('announcements', announcements);
    App.DB.set('attendance', attendance);
    App.DB.set('transactions', transactions);
    App.DB.set('requests', requests);
    App.DB.set('grades', grades);
    App.DB.set('academic_history', history);

    const defaultUsers = [
      { username: 'superadmin', password: 'super123', role: 'superadmin', name: 'Super Administrador', email: 'superadmin@siga.edu', relatedId: null },
      { username: 'admin', password: 'admin123', role: 'admin', name: 'Administrador General', email: 'admin@siga.edu', relatedId: null },
      { username: 'admin_registro', password: 'reg123', role: 'admin_registro', name: 'Admin Registro', email: 'registro@siga.edu', relatedId: null },
      { username: 'admin_caja', password: 'caja123', role: 'admin_caja', name: 'Admin Caja', email: 'caja@siga.edu', relatedId: null },
      { username: 'admin_admisiones', password: 'admisiones123', role: 'admin_admisiones', name: 'Admin Admisiones', email: 'admisiones@siga.edu', relatedId: null }
    ];

    teachers.forEach(function(t, i) {
      defaultUsers.push({
        username: 'docente' + (i+1),
        password: 'doc123',
        role: 'teacher',
        name: t.name,
        email: t.email,
        relatedId: t.id
      });
    });

    students.forEach(function(s, i) {
      defaultUsers.push({
        username: 'estudiante' + (i+1),
        password: 'est123',
        role: 'student',
        name: s.firstName + ' ' + s.lastName,
        email: s.email,
        relatedId: s.id
      });
    });

    let users = [];
    defaultUsers.forEach(function(u) {
      users.push({
        id: App.generateId(),
        username: u.username,
        password: AuthModule.hashPassword(u.password),
        role: u.role,
        name: u.name,
        email: u.email,
        relatedId: u.relatedId,
        status: 'active',
        createdAt: new Date().toISOString(),
        lastAccess: new Date().toISOString()
      });
    });

    localStorage.setItem('siga_users', JSON.stringify(users));
    localStorage.setItem('siga_seeded', 'true');
  }

  return { seed: seed };
})();

Modules.dashboard = { render: function() { App.renderDashboard(); } };
Modules.students = StudentsModule;
Modules.teachers = TeachersModule;
Modules.subjects = SubjectsModule;
Modules.enrollment = EnrollmentModule;
Modules.grades = GradesModule;
Modules.schedules = SchedulesModule;
Modules.requests = RequestsModule;
Modules.assignments = AssignmentsModule;
Modules.accounts = AccountsModule;
Modules.reports = ReportsModule;
Modules.config = ConfigModule;
Modules.catalog = CatalogModule;
Modules.announcements = AnnouncementsModule;
Modules.attendance = AttendanceModule;
Modules.profile = { render: function() { App.renderProfilePage(); } };
Modules.users = typeof UsersModule !== 'undefined' ? UsersModule : { render: function() {} };
Modules.roles = typeof RolesModule !== 'undefined' ? RolesModule : { render: function() {} };
Modules.academic_history = typeof AcademicHistoryModule !== 'undefined' ? AcademicHistoryModule : { render: function() {} };
Modules.audit = typeof AuditModule !== 'undefined' ? AuditModule : { render: function() {} };
Modules.backups = typeof BackupsModule !== 'undefined' ? BackupsModule : { render: function() {} };
Modules.submissions = typeof SubmissionsModule !== 'undefined' ? SubmissionsModule : { render: function() {} };
Modules.admissions = typeof AdmissionsModule !== 'undefined' ? AdmissionsModule : { render: function() {} };
Modules.payments = typeof PaymentsModule !== 'undefined' ? PaymentsModule : { render: function() {} };
Modules.scholarships = typeof ScholarshipsModule !== 'undefined' ? ScholarshipsModule : { render: function() {} };
Modules.balance = typeof BalanceModule !== 'undefined' ? BalanceModule : { render: function() {} };
Modules.financial_reports = typeof FinancialReportsModule !== 'undefined' ? FinancialReportsModule : { render: function() {} };

App.RolePermissions.init();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', function() { App.init(); });
} else {
  App.init();
}
