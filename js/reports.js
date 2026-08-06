const ReportsModule = (function() {
  let currentTab = 'report-students';

  function renderReport() {
    const container = document.getElementById('report-content');
    let html = '';
    if(currentTab === 'report-students') {
      const list = App.DB.get('students');
      html = '<h3>Reporte de Estudiantes</h3><p style="color:var(--text-secondary);margin-bottom:12px;">Total: '+list.length+' estudiantes</p><table class="data-table"><thead><tr><th>ID</th><th>Matrícula</th><th>Nombre</th><th>Apellido</th><th>Carrera</th><th>Correo</th><th>Teléfono</th></tr></thead><tbody>';
      list.forEach(function(s){ html += '<tr><td>'+s.id.slice(-6)+'</td><td>'+App.escapeHtml(s.enrollment)+'</td><td>'+App.escapeHtml(s.firstName)+'</td><td>'+App.escapeHtml(s.lastName)+'</td><td>'+App.escapeHtml(s.career)+'</td><td>'+App.escapeHtml(s.email)+'</td><td>'+App.escapeHtml(s.phone)+'</td></tr>'; });
      html += '</tbody></table>';
    } else if(currentTab === 'report-teachers') {
      const list = App.DB.get('teachers');
      html = '<h3>Reporte de Docentes</h3><p style="color:var(--text-secondary);margin-bottom:12px;">Total: '+list.length+' docentes</p><table class="data-table"><thead><tr><th>ID</th><th>Nombre</th><th>Especialidad</th><th>Correo</th><th>Teléfono</th></tr></thead><tbody>';
      list.forEach(function(t){ html += '<tr><td>'+t.id.slice(-6)+'</td><td>'+App.escapeHtml(t.name)+'</td><td>'+App.escapeHtml(t.specialty)+'</td><td>'+App.escapeHtml(t.email)+'</td><td>'+App.escapeHtml(t.phone)+'</td></tr>'; });
      html += '</tbody></table>';
    } else if(currentTab === 'report-enrollments') {
      const list = App.DB.get('enrollments');
      html = '<h3>Reporte de Matrículas</h3><p style="color:var(--text-secondary);margin-bottom:12px;">Total: '+list.length+' matrículas</p><table class="data-table"><thead><tr><th>ID</th><th>Estudiante</th><th>Asignaturas</th><th>Créditos</th><th>Fecha</th><th>Estado</th></tr></thead><tbody>';
      const subjects = App.DB.get('subjects');
      list.forEach(function(e) {
        const st = App.DB.get('students').find(function(s){ return s.id === e.studentId; });
        const subjStr = e.subjectIds.map(function(sid) { const s = subjects.find(function(x){ return x.id === sid; }); return s ? App.escapeHtml(s.code) : ''; }).join(', ');
        html += '<tr><td>'+e.id.slice(-6)+'</td><td>'+(st?App.escapeHtml(st.firstName+' '+st.lastName):'N/A')+'</td><td>'+subjStr+'</td><td>'+e.totalCredits+'</td><td>'+(e.date||'')+'</td><td>'+e.status+'</td></tr>';
      });
      html += '</tbody></table>';
    } else if(currentTab === 'report-grades') {
      const grades = App.DB.get('grades');
      const students = App.DB.get('students');
      const subjects = App.DB.get('subjects');
      html = '<h3>Reporte de Calificaciones</h3><p style="color:var(--text-secondary);margin-bottom:12px;">Total registros: '+grades.length+'</p><table class="data-table"><thead><tr><th>Estudiante</th><th>Asignatura</th><th>P1</th><th>P2</th><th>P3</th><th>Ex. Final</th><th>Promedio</th><th>Estado</th></tr></thead><tbody>';
      grades.forEach(function(g) {
        const st = students.find(function(s){ return s.id === g.studentId; });
        g.items.forEach(function(it) {
          const sub = subjects.find(function(s){ return s.id === it.subjectId; });
          html += '<tr><td>'+(st?App.escapeHtml(st.firstName+' '+st.lastName):'N/A')+'</td><td>'+(sub?App.escapeHtml(sub.name):'N/A')+'</td><td>'+it.p1+'</td><td>'+it.p2+'</td><td>'+it.p3+'</td><td>'+it.exam+'</td><td>'+it.avg.toFixed(1)+'</td><td>'+(it.avg>=70?'Aprobado':'Reprobado')+'</td></tr>';
        });
      });
      html += '</tbody></table>';
    }
    container.innerHTML = html;
  }

  function exportCSV() {
    let csv = '';
    if(currentTab === 'report-students') {
      csv = 'ID,Matrícula,Nombre,Apellido,Carrera,Correo,Teléfono\n';
      App.DB.get('students').forEach(function(s) { csv += [s.id,s.enrollment,s.firstName,s.lastName,s.career,s.email,s.phone].map(function(v){ return '"'+(v||'').replace(/"/g,'""')+'"'; }).join(',')+'\n'; });
    } else if(currentTab === 'report-teachers') {
      csv = 'ID,Nombre,Especialidad,Correo,Teléfono\n';
      App.DB.get('teachers').forEach(function(t) { csv += [t.id,t.name,t.specialty,t.email,t.phone].map(function(v){ return '"'+(v||'').replace(/"/g,'""')+'"'; }).join(',')+'\n'; });
    } else if(currentTab === 'report-enrollments') {
      csv = 'ID,Estudiante,Asignaturas,Créditos,Fecha,Estado\n';
      App.DB.get('enrollments').forEach(function(e) {
        const st = App.DB.get('students').find(function(s){ return s.id === e.studentId; });
        const subjStr = App.DB.get('subjects').filter(function(s){ return e.subjectIds.indexOf(s.id)!==-1; }).map(function(s){ return s.code; }).join(';');
        csv += ['"'+(e.id||'')+'"','"'+(st?(st.firstName+' '+st.lastName):'')+'"','"'+subjStr+'"',e.totalCredits,'"'+(e.date||'')+'"','"'+(e.status||'')+'"'].join(',')+'\n';
      });
    } else if(currentTab === 'report-grades') {
      csv = 'Estudiante,Asignatura,P1,P2,P3,Ex.Final,Promedio,Estado\n';
      App.DB.get('grades').forEach(function(g) {
        const st = App.DB.get('students').find(function(s){ return s.id === g.studentId; });
        g.items.forEach(function(it) {
          const sub = App.DB.get('subjects').find(function(s){ return s.id === it.subjectId; });
          csv += ['"'+(st?(st.firstName+' '+st.lastName):'')+'"','"'+(sub?sub.name:'')+'"',it.p1,it.p2,it.p3,it.exam,it.avg.toFixed(1),it.avg>=70?'Aprobado':'Reprobado'].join(',')+'\n';
        });
      });
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'siga_report_'+currentTab+'_'+new Date().toISOString().slice(0,10)+'.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    App.showToast('Éxito','Archivo CSV descargado.','success');
  }

  function printPDF() {
    const section = document.getElementById('section-reports');
    section.classList.add('printable');
    setTimeout(function() { window.print(); }, 100);
    setTimeout(function() { section.classList.remove('printable'); }, 1000);
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    if(user && user.role !== AuthModule.ROLES.ADMIN && user.role !== AuthModule.ROLES.SUPER_ADMIN && user.role !== AuthModule.ROLES.ADMIN_CAJA) {
      document.getElementById('section-reports').style.display = 'none';
      const navItem = document.querySelector('.nav-item[data-route="reports"]');
      if(navItem) navItem.style.display = 'none';
      return;
    }
    document.querySelectorAll('#section-reports .tab').forEach(function(tab) {
      tab.addEventListener('click', function() {
        document.querySelectorAll('#section-reports .tab').forEach(function(t){ t.classList.remove('active'); });
        tab.classList.add('active');
        currentTab = tab.dataset.tab;
        renderReport();
      });
    });
    document.getElementById('btn-export-csv').addEventListener('click', exportCSV);
    document.getElementById('btn-export-pdf').addEventListener('click', printPDF);
    renderReport();
  }

  return { init: init, render: renderReport };
})();
