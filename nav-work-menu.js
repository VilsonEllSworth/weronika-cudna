(() => {
  const categories = [{"href":"/prace/maraks/","labels":{"pl":"Maraks","en":"Maraks"}},{"href":"/prace/dyplom-magisterski/","labels":{"pl":"Dyplom magisterski","en":"Master's diploma"}},{"href":"/prace/tkanina/","labels":{"pl":"Tkanina","en":"Textile"}},{"href":"/prace/bizuteria/","labels":{"pl":"Biżuteria","en":"Jewellery"}},{"href":"/prace/ubior/","labels":{"pl":"Ubiór","en":"Clothing"}}];
  const stylesheet = ".site-nav .nav-work-menu {\n  position: relative;\n  display: flex;\n  align-items: center;\n}\n\n.site-nav .nav-work-menu::after {\n  position: absolute;\n  top: 100%;\n  left: 0;\n  width: 100%;\n  height: 22px;\n  content: \"\";\n}\n\n.site-nav .nav-work-dropdown {\n  position: absolute;\n  top: calc(100% + 14px);\n  left: 0;\n  z-index: 10001;\n  display: none;\n  min-width: 230px;\n  padding: 16px 18px;\n  background: #fff;\n  border-top: 1px solid #e5e5e5;\n  border-bottom: 1px solid #e5e5e5;\n}\n\n.site-nav .nav-work-menu:hover .nav-work-dropdown,\n.site-nav .nav-work-menu:focus-within .nav-work-dropdown {\n  display: block;\n}\n\n.site-nav .nav-work-dropdown ul {\n  display: grid;\n  gap: 12px;\n  margin: 0;\n  padding: 0;\n  list-style: none;\n}\n\n.site-nav .nav-work-dropdown a {\n  display: block;\n  color: inherit;\n  font-size: 13px;\n  font-weight: 500;\n  letter-spacing: 0.1em;\n  line-height: 1.35;\n  text-decoration: none;\n  white-space: nowrap;\n}\n\n.site-nav .nav-work-dropdown a:hover,\n.site-nav .nav-work-dropdown a:focus-visible {\n  opacity: 0.62;\n}\n\n.site-nav .nav-work-dropdown a:focus-visible,\n.site-nav .nav-work-trigger:focus-visible {\n  outline: 1px solid currentColor;\n  outline-offset: 4px;\n}\n";
  const getLanguage = () => {
    const activeButton = document.querySelector('.language-switch button[aria-pressed="true"]')
      || document.querySelector('.language-switch button.is-active');
    return activeButton?.textContent.trim().toLowerCase() === 'en' ? 'en' : 'pl';
  };

  const updateLabels = () => {
    const language = getLanguage();
    document.querySelectorAll('.nav-work-menu').forEach((wrapper) => {
      const list = wrapper.querySelector('.nav-work-dropdown ul');
      if (!list) return;
      list.setAttribute('aria-label', language === 'en' ? 'Work categories' : 'Kategorie prac');
      list.querySelectorAll('a').forEach((link, index) => {
        const category = categories[index];
        if (category) link.textContent = category.labels[language] || category.labels.pl;
      });
    });
  };

  let languageObserver;
  const installMenu = () => {
    if (!document.getElementById('nav-work-menu-style')) {
      const style = document.createElement('style');
      style.id = 'nav-work-menu-style';
      style.textContent = stylesheet;
      document.head.append(style);
    }

    document.querySelectorAll('.site-nav > a[href="/prace/"]').forEach((trigger) => {
      if (trigger.parentElement?.classList.contains('nav-work-menu')) return;

      trigger.classList.add('nav-work-trigger');
      const wrapper = document.createElement('div');
      wrapper.className = 'nav-work-menu';
      const dropdown = document.createElement('div');
      dropdown.className = 'nav-work-dropdown';
      const list = document.createElement('ul');

      categories.forEach(({ href, labels }) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = href;
        link.textContent = labels.pl;
        item.append(link);
        list.append(item);
      });

      dropdown.append(list);
      trigger.before(wrapper);
      wrapper.append(trigger, dropdown);
    });

    updateLabels();
    const languageSwitch = document.querySelector('.language-switch');
    if (languageSwitch && !languageObserver) {
      languageObserver = new MutationObserver(updateLabels);
      languageObserver.observe(languageSwitch, {
        attributes: true,
        childList: true,
        characterData: true,
        subtree: true,
      });
      languageSwitch.addEventListener('click', (event) => {
        if (event.target.closest('button')) window.setTimeout(updateLabels, 0);
      });
    }
  };

  const scheduleInstall = () => {
    window.setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(installMenu)), 750);
  };

  if (document.readyState === 'complete') {
    scheduleInstall();
  } else {
    window.addEventListener('load', scheduleInstall, { once: true });
  }
})();
