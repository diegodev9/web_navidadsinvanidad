(function () {
  'use strict';

  var SHEET_ID = '1_mMjBDllzzbQeXQ6PiGye9XFKdCfLH6-LWhLJWiEE6U';
  var SHEET_GID = '1578759325';
  var CSV_URL =
    'https://docs.google.com/spreadsheets/d/' +
    SHEET_ID +
    '/export?format=csv&gid=' +
    SHEET_GID;
  var SHEET_URL =
    'https://docs.google.com/spreadsheets/d/' + SHEET_ID + '/edit?gid=' + SHEET_GID;

  var root = document.getElementById('donations-root');
  var status = document.getElementById('donations-status');
  var source = document.getElementById('donations-source');

  if (!root) {
    return;
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) {
      el.textContent = value;
    }
  }

  function parseCsv(text) {
    var rows = [];
    var row = [];
    var field = '';
    var quoted = false;

    for (var i = 0; i < text.length; i += 1) {
      var char = text[i];

      if (quoted) {
        if (char === '"') {
          if (text[i + 1] === '"') {
            field += '"';
            i += 1;
          } else {
            quoted = false;
          }
        } else {
          field += char;
        }
        continue;
      }

      if (char === '"') {
        quoted = true;
      } else if (char === ',') {
        row.push(field);
        field = '';
      } else if (char === '\n') {
        row.push(field);
        rows.push(row);
        row = [];
        field = '';
      } else if (char !== '\r') {
        field += char;
      }
    }

    if (field !== '' || row.length > 0) {
      row.push(field);
      rows.push(row);
    }

    return rows;
  }

  function isDone(value) {
    return /^(true|si|sí|x|1|completado)$/i.test(value);
  }

  function parseSections(rows) {
    var sections = [];
    var current = null;

    rows.forEach(function (raw) {
      var cells = raw.map(function (cell) {
        return cell.trim();
      });

      if (!cells.some(Boolean)) {
        return;
      }

      var first = cells[0];
      var isHeader = /^donaci[oó]n$/i.test(first);

      if (isHeader) {
        return;
      }

      var onlyTitle = cells.slice(1).every(function (cell) {
        return cell === '';
      });

      if (onlyTitle) {
        current = { title: first, items: [] };
        sections.push(current);
        return;
      }

      if (!current) {
        current = { title: 'Donaciones', items: [] };
        sections.push(current);
      }

      current.items.push({
        name: first,
        needed: cells[1] || '',
        confirmed: cells[2] || '',
        completed: isDone(cells[3] || '')
      });
    });

    return sections.filter(function (section) {
      return section.items.length > 0;
    });
  }

  function render(sections) {
    var total = 0;
    var done = 0;

    root.textContent = '';

    sections.forEach(function (section) {
      var sectionDone = section.items.filter(function (item) {
        return item.completed;
      }).length;

      total += section.items.length;
      done += sectionDone;

      var block = document.createElement('section');
      block.className = 'donation-group';

      var heading = document.createElement('div');
      heading.className = 'donation-group__head';

      var title = document.createElement('h2');
      title.textContent = section.title;

      var count = document.createElement('p');
      count.className = 'donation-group__count';
      count.textContent =
        sectionDone +
        ' de ' +
        section.items.length +
        ' ' +
        (sectionDone === 1 ? 'completada' : 'completadas');

      heading.appendChild(title);
      heading.appendChild(count);

      var wrap = document.createElement('div');
      wrap.className = 'table-wrap';

      var table = document.createElement('table');
      table.className = 'donations-table';

      var caption = document.createElement('caption');
      caption.className = 'visually-hidden';
      caption.textContent = 'Donaciones de ' + section.title;

      var thead = document.createElement('thead');
      thead.innerHTML =
        '<tr><th scope="col">Donación</th><th scope="col">Cantidad necesaria</th>' +
        '<th scope="col">Cantidad confirmada</th><th scope="col">Completado</th></tr>';

      var tbody = document.createElement('tbody');

      section.items.forEach(function (item) {
        var tr = document.createElement('tr');
        tr.className = item.completed ? 'is-done' : '';

        var name = document.createElement('th');
        name.scope = 'row';
        name.textContent = item.name;

        var needed = document.createElement('td');
        needed.dataset.label = 'Necesaria';
        needed.textContent = item.needed || '—';

        var confirmed = document.createElement('td');
        confirmed.dataset.label = 'Confirmada';
        confirmed.textContent = item.confirmed || '—';
        if (!item.confirmed) {
          confirmed.className = 'is-empty';
        }

        var state = document.createElement('td');
        state.dataset.label = 'Estado';
        var badge = document.createElement('span');
        badge.className = 'status ' + (item.completed ? 'status--done' : 'status--pending');
        badge.innerHTML = item.completed
          ? '<i class="fa-solid fa-check" aria-hidden="true"></i> Completado'
          : 'Pendiente';
        state.appendChild(badge);

        tr.appendChild(name);
        tr.appendChild(needed);
        tr.appendChild(confirmed);
        tr.appendChild(state);
        tbody.appendChild(tr);
      });

      table.appendChild(caption);
      table.appendChild(thead);
      table.appendChild(tbody);
      wrap.appendChild(table);
      block.appendChild(heading);
      block.appendChild(wrap);
      root.appendChild(block);
    });

    var percent = total > 0 ? Math.round((done / total) * 100) : 0;

    setText('stat-done', done);
    setText('stat-total', total);
    setText('stat-pending', total - done);
    setText('stat-percent', percent + '%');

    var bar = document.getElementById('donations-bar');
    if (bar) {
      bar.style.width = percent + '%';
    }

    var progress = document.getElementById('donations-progress');
    if (progress) {
      progress.setAttribute('aria-valuenow', String(percent));
      progress.setAttribute(
        'aria-valuetext',
        done + ' de ' + total + ' donaciones completadas (' + percent + '%)'
      );
    }

    if (status) {
      status.textContent = '';
      status.hidden = true;
    }

    if (source) {
      source.hidden = false;
    }
  }

  function showError() {
    if (status) {
      status.hidden = false;
      status.className = 'donations-status donations-status--error';
      status.innerHTML =
        'No pudimos cargar la planilla. ' +
        '<a href="' +
        SHEET_URL +
        '" target="_blank" rel="noopener">Verla directamente en Google Sheets</a>.';
    }
  }

  fetch(CSV_URL, { cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) {
        throw new Error('HTTP ' + response.status);
      }
      return response.text();
    })
    .then(function (text) {
      var sections = parseSections(parseCsv(text));

      if (sections.length === 0) {
        throw new Error('Sin datos');
      }

      render(sections);

      if (source) {
        var updated = document.getElementById('donations-updated');
        if (updated) {
          updated.textContent = new Intl.DateTimeFormat('es-AR', {
            dateStyle: 'medium',
            timeStyle: 'short'
          }).format(new Date());
        }
      }
    })
    .catch(showError);
}());
