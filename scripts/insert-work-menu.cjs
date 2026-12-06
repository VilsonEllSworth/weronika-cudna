const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const archivePath = path.join(root, "prace", "index.html");
const archiveHtml = fs.readFileSync(archivePath, "utf8");
const categoryPattern = /<a class="archive-category[^\"]*" href="([^\"]+)"><h2 class="archive-category-title[^\"]*">([^<]+)<\/h2><\/a>/g;
const categories = Array.from(archiveHtml.matchAll(categoryPattern), ([, href, label]) => ({ href, label }));

if (!categories.length) {
  throw new Error("Could not read work categories from /prace/.");
}

const stylesheet = fs.readFileSync(path.join(root, "nav-work-menu.css"), "utf8");
const clientScript = `(() => {
  const categories = ${JSON.stringify(categories)};
  const stylesheet = ${JSON.stringify(stylesheet)};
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
    window.setTimeout(() => requestAnimationFrame(() => requestAnimationFrame(installMenu)), 750);
  };

  if (document.readyState === 'complete') {
    scheduleInstall();
  } else {
    window.addEventListener('load', scheduleInstall, { once: true });
  }
})();
`;
fs.writeFileSync(path.join(root, "nav-work-menu.js"), clientScript, "utf8");

const triggerMarkup = '<a href="/prace/">Prace</a>';
const oldMenuMarkup = `<div class="nav-work-menu"><a class="nav-work-trigger" href="/prace/">Prace</a><div class="nav-work-dropdown"><ul aria-label="Kategorie prac">${categories
  .map(({ href, label }) => `<li><a href="${href}">${label}</a></li>`)
  .join("")}</ul></div></div>`;
let updatedPages = 0;

function updateHtmlFiles(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name !== ".git" && entry.name !== "_next") {
        updateHtmlFiles(path.join(directory, entry.name));
      }
      continue;
    }

    if (!entry.name.endsWith(".html")) continue;

    const filePath = path.join(directory, entry.name);
    let html = fs.readFileSync(filePath, "utf8");
    if (!html.includes(triggerMarkup) && !html.includes(oldMenuMarkup)) continue;

    html = html.replace(oldMenuMarkup, triggerMarkup);
    html = html.replace('<link rel="stylesheet" href="/nav-work-menu.css"/>', "");
    html = html.replace('<script src="/nav-work-menu.js" defer></script>', "");
    if (!html.includes('src="/nav-work-menu.js"')) {
      html = html.replace("</body>", '<script src="/nav-work-menu.js"></script></body>');
    }
    fs.writeFileSync(filePath, html, "utf8");
    updatedPages += 1;
  }
}

updateHtmlFiles(root);
console.log(`Prepared menu assets on ${updatedPages} pages using ${categories.length} archive categories.`);

if (!updatedPages) {
  throw new Error("No HTML pages were updated.");
}
