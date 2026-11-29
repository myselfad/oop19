(function () {
  const listEl = document.getElementById('practicalList');
  const timers = new Map();

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }

    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function handleCopy(id, btn) {
    const item = window.PRACTICALS && window.PRACTICALS[id];
    if (!item) return;

    copyText(item.code).then((ok) => {
      if (!ok) return;
      btn.classList.add('copied');
      btn.textContent = 'Copied!';

      if (timers.has(id)) clearTimeout(timers.get(id));
      timers.set(
        id,
        setTimeout(() => {
          btn.classList.remove('copied');
          btn.textContent = 'Copy';
        }, 1500)
      );
    });
  }

  const buttons = {};
  for (let i = 1; i <= 9; i++) {
    const id = String(i);
    if (!window.PRACTICALS || !window.PRACTICALS[id]) continue;

    const li = document.createElement('li');
    li.className = 'row';

    const topDiv = document.createElement('div');
    topDiv.className = 'row-top';

    const numSpan = document.createElement('span');
    numSpan.className = 'num';
    numSpan.textContent = id + '. ' + window.PRACTICALS[id].title;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'Copy';
    btn.setAttribute('aria-label', 'Copy code ' + id);
    btn.addEventListener('click', () => handleCopy(id, btn));

    topDiv.appendChild(numSpan);
    topDiv.appendChild(btn);

    const preview = document.createElement('pre');
    preview.className = 'code-preview';
    preview.textContent = window.PRACTICALS[id].code.split('\n').slice(0, 8).join('\n');

    buttons[id] = btn;
    li.appendChild(topDiv);
    li.appendChild(preview);
    listEl.appendChild(li);
  }

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '9' && buttons[e.key]) {
      handleCopy(e.key, buttons[e.key]);
    }
  });
})();
