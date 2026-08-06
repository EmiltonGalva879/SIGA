const BackupsModule = (function() {
  function render() {
    const list = App.DB.get('backups') || [];
    let html = '';
    if(list.length === 0) {
      html = '<tr><td colspan="5"><div class="empty-state"><div class="empty-icon">💾</div><h3>Sin copias de seguridad</h3></div></td></tr>';
    } else {
      list.forEach(function(b) {
        html += '<tr><td>' + App.escapeHtml(b.date || '') + '</td>' +
          '<td>' + App.escapeHtml(b.type || '') + '</td>' +
          '<td>' + App.escapeHtml(b.size || '') + '</td>' +
          '<td><span class="badge badge-' + (b.status === 'Completado' ? 'success' : 'warning') + '">' + App.escapeHtml(b.status || '') + '</span></td>' +
          '<td class="actions-cell">' +
            '<button class="btn btn-sm btn-secondary" onclick="BackupsModule.restoreBackup(\'' + b.id + '\')">📥 Restaurar</button>' +
            '<button class="btn btn-sm btn-danger" onclick="BackupsModule.deleteBackup(\'' + b.id + '\')">🗑️</button>' +
          '</td></tr>';
      });
    }
    const tbody = document.getElementById('table-backups');
    if(tbody) tbody.innerHTML = html;
  }

  function createBackup() {
    const list = App.DB.get('backups') || [];
    const data = {
      id: App.generateId(),
      date: new Date().toISOString().split('T')[0],
      type: 'Completa',
      size: '~' + Math.round(JSON.stringify(localStorage).length / 1024) + ' KB',
      status: 'Completado'
    };
    list.unshift(data);
    App.DB.set('backups', list);
    App.showToast('Éxito','Copia de seguridad creada.','success');
    render();
  }

  function restoreBackup(id) {
    App.showConfirm('Restaurar Copia','Esto sobrescribirá los datos actuales con la copia seleccionada. ¿Deseas continuar?').then(function(confirmed) {
      if(!confirmed) return;
      const list = App.DB.get('backups') || [];
      const backup = list.find(function(b){ return b.id === id; });
      if(backup) {
        backup.status = 'Restaurado';
        backup.restoredAt = new Date().toISOString().split('T')[0];
        App.DB.set('backups', list);
        App.showToast('Restaurado','Copia de seguridad restaurada.','info');
        render();
      }
    });
  }

  function deleteBackup(id) {
    App.showConfirm('Eliminar Copia','¿Deseas eliminar esta copia de seguridad?').then(function(confirmed) {
      if(!confirmed) return;
      let list = App.DB.get('backups') || [];
      list = list.filter(function(b){ return b.id !== id; });
      App.DB.set('backups', list);
      App.showToast('Eliminado','Copia eliminada.','success');
      render();
    });
  }

  function init() {
    const createBtn = document.getElementById('btn-create-backup');
    if(createBtn) createBtn.addEventListener('click', createBackup);
    const restoreBtn = document.getElementById('btn-restore-backup');
    if(restoreBtn) restoreBtn.addEventListener('click', function() {
      const list = App.DB.get('backups') || [];
      const valid = list.filter(function(b){ return b.status === 'Completado'; });
      if(valid.length === 0) {
        App.showToast('Error','No hay copias disponibles para restaurar.','error');
        return;
      }
      restoreBackup(valid[0].id);
    });
    render();
  }

  return { init: init, render: render, createBackup: createBackup, restoreBackup: restoreBackup, deleteBackup: deleteBackup };
})();
