(() => {
  const categories = [{"href":"/prace/maraks/","label":"Maraks"},{"href":"/prace/dyplom-magisterski/","label":"Dyplom magisterski"},{"href":"/prace/tkanina/","label":"Tkanina"},{"href":"/prace/bizuteria/","label":"Biżuteria"},{"href":"/prace/ubior/","label":"Ubiór"}];
  const installMenu = () => {
    document.querySelectorAll('.site-nav > a[href="/prace/"]').forEach((trigger) => {
      if (trigger.parentElement?.classList.contains('nav-work-menu')) return;

      trigger.classList.add('nav-work-trigger');
      const wrapper = document.createElement('div');
      wrapper.className = 'nav-work-menu';
      const dropdown = document.createElement('div');
      dropdown.className = 'nav-work-dropdown';
      const list = document.createElement('ul');
      list.setAttribute('aria-label', 'Kategorie prac');

      categories.forEach(({ href, label }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        item.append(link);
        list.append(item);
      });

      dropdown.append(list);
      trigger.before(wrapper);
      wrapper.append(trigger, dropdown);
    });
  };

  const scheduleInstall = () => {
    requestAnimationFrame(() => requestAnimationFrame(installMenu));
  };

  if (document.readyState === 'complete') {
    scheduleInstall();
  } else {
    window.addEventListener('load', scheduleInstall, { once: true });
  }
})();
