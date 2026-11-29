(function () {
  const numButtons = document.querySelectorAll('.num-btn');
  const copyBtn = document.getElementById('copyBtn');
  const copyLabel = document.getElementById('copyLabel');
  const fileBadge = document.getElementById('fileBadge');
  const conceptTitle = document.getElementById('conceptTitle');
  const conceptDesc = document.getElementById('conceptDesc');
  const lineCount = document.getElementById('lineCount');
  const codeBlock = document.getElementById('codeBlock');

  let currentId = '1';
  let resetTimer = null;

  const KEYWORDS = new Set([
    'class', 'public', 'private', 'protected', 'virtual', 'override', 'friend',
    'inline', 'static', 'const', 'using', 'namespace', 'std', 'return', 'if',
    'else', 'for', 'while', 'do', 'switch', 'case', 'default', 'break', 'new',
    'delete', 'try', 'catch', 'throw', 'template', 'typename', 'operator', 'this',
    'exit'
  ]);

  const TYPES = new Set([
    'int', 'float', 'double', 'char', 'bool', 'void', 'string', 'ostream',
    'istream', 'ofstream', 'ifstream', 'vector', 'iterator'
  ]);

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightLine(rawLine) {
    const trimmed = rawLine.trimStart();
    if (trimmed.startsWith('#')) {
      return '<span class="tok-preproc">' + escapeHtml(rawLine) + '</span>';
    }

    let out = '';
    let i = 0;
    const n = rawLine.length;

    while (i < n) {
      // Single-line comment
      if (rawLine[i] === '/' && rawLine[i + 1] === '/') {
        out += '<span class="tok-comment">' + escapeHtml(rawLine.slice(i)) + '</span>';
        break;
      }

      // String or char literal
      if (rawLine[i] === '"' || rawLine[i] === "'") {
        const quote = rawLine[i];
        let j = i + 1;
        while (j < n) {
          if (rawLine[j] === '\\' && j + 1 < n) {
            j += 2;
            continue;
          }
          if (rawLine[j] === quote) {
            j++;
            break;
          }
          j++;
        }
        out += '<span class="tok-string">' + escapeHtml(rawLine.slice(i, j)) + '</span>';
        i = j;
        continue;
      }

      // Word (identifier / keyword / type)
      if (/[A-Za-z_]/.test(rawLine[i])) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(rawLine[j])) j++;
        const word = rawLine.slice(i, j);
        if (KEYWORDS.has(word)) {
          out += '<span class="tok-keyword">' + escapeHtml(word) + '</span>';
        } else if (TYPES.has(word)) {
          out += '<span class="tok-type">' + escapeHtml(word) + '</span>';
        } else {
          out += escapeHtml(word);
        }
        i = j;
        continue;
      }

      // Number
      if (/[0-9]/.test(rawLine[i])) {
        let j = i + 1;
        while (j < n && /[0-9.]/.test(rawLine[j])) j++;
        out += '<span class="tok-number">' + escapeHtml(rawLine.slice(i, j)) + '</span>';
        i = j;
        continue;
      }

      out += escapeHtml(rawLine[i]);
      i++;
    }

    return out;
  }

  function renderPractical(id) {
    const item = window.PRACTICALS && window.PRACTICALS[id];
    if (!item) return;

    currentId = String(id);
    numButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === currentId);
    });

    fileBadge.textContent = item.file;
    conceptTitle.textContent = item.title;
    conceptDesc.textContent = item.desc;

    const lines = item.code.split('\n');
    lineCount.textContent = lines.length + ' lines';

    const html = lines
      .map((line, idx) => {
        const num = idx + 1;
        return (
          '<div class="code-line">' +
          '<span class="line-num">' + num + '</span>' +
          '<span class="line-text">' + highlightLine(line) + '</span>' +
          '</div>'
        );
      })
      .join('');

    codeBlock.innerHTML = html;
    resetCopyState();
  }

  function resetCopyState() {
    if (resetTimer) {
      clearTimeout(resetTimer);
      resetTimer = null;
    }
    copyBtn.classList.remove('copied');
    copyLabel.textContent = 'COPY CODE';
  }

  async function copyCurrentCode() {
    const item = window.PRACTICALS && window.PRACTICALS[currentId];
    if (!item) return;

    const text = item.code;
    let ok = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        ok = true;
      } catch (_) {
        ok = false;
      }
    }

    if (!ok) {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand('copy');
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(ta);
    }

    if (ok) {
      copyBtn.classList.add('copied');
      copyLabel.textContent = 'COPIED ' + item.file.toUpperCase() + '!';
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(resetCopyState, 1800);
    }
  }

  numButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      window.location.hash = id;
      renderPractical(id);
    });
  });

  copyBtn.addEventListener('click', copyCurrentCode);

  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '9') {
      window.location.hash = e.key;
      renderPractical(e.key);
    } else if (e.key === 'c' || e.key === 'C') {
      copyCurrentCode();
    }
  });

  const initialHash = window.location.hash.replace('#', '');
  const initialId = window.PRACTICALS && window.PRACTICALS[initialHash] ? initialHash : '1';
  renderPractical(initialId);
})();
