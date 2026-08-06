const ConfigModule = (function() {
  function loadConfig() {
    const cfg = App.DB.getOne('config') || {};
    document.getElementById('config-name').value = cfg.name || '';
    document.getElementById('config-logo').value = cfg.logo || '🎓';
    document.getElementById('config-subtitle').value = cfg.subtitle || '';
    document.getElementById('config-address').value = cfg.address || '';
    document.getElementById('config-phone').value = cfg.phone || '';
    document.getElementById('config-email').value = cfg.email || '';
    applyConfig();
  }

  function applyConfig() {
    const cfg = {
      name: document.getElementById('config-name').value.trim() || 'SIGA',
      logo: document.getElementById('config-logo').value.trim() || '🎓',
      subtitle: document.getElementById('config-subtitle').value.trim() || 'Sistema Académico',
      address: document.getElementById('config-address').value.trim(),
      phone: document.getElementById('config-phone').value.trim(),
      email: document.getElementById('config-email').value.trim()
    };
    App.DB.setOne('config', cfg);
    document.getElementById('sidebar-title').textContent = cfg.name;
    document.getElementById('sidebar-subtitle').textContent = cfg.subtitle;
    document.getElementById('sidebar-logo').textContent = cfg.logo;
    document.getElementById('sidebar-footer').textContent = cfg.name + ' v1.0';
  }

  function save() {
    applyConfig();
    App.showToast('Éxito','Configuración guardada.','success');
  }

  function render() {
    loadConfig();
  }

  function init() {
    const user = AuthModule.getCurrentUser();
    if(!user || (user.role !== AuthModule.ROLES.SUPER_ADMIN && user.role !== AuthModule.ROLES.ADMIN)) {
      document.getElementById('section-config').style.display = 'none';
      const navItem = document.querySelector('.nav-item[data-route="config"]');
      if(navItem) navItem.style.display = 'none';
      return;
    }
    document.getElementById('btn-save-config').addEventListener('click', save);
  }

  return { init: init, render: render };
})();
