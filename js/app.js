const dropZone = document.getElementById('dropZone');
const fileInput = document.getElementById('fileInput');
const formatSelect = document.getElementById('formatSelect');
const pluginSettingsEl = document.getElementById('pluginSettings');
const trimStartInput = document.getElementById('trimStart');
const trimEndInput = document.getElementById('trimEnd');
const suffixToggle = document.getElementById('suffixToggle');
const streamToggle = document.getElementById('streamToggle');
const streamLabel = document.getElementById('streamLabel');
const themeToggle = document.getElementById('themeToggle');
const batchSummary = document.getElementById('batchSummary');
const convertBtn = document.getElementById('convertBtn');
const cancelBtn = document.getElementById('cancelBtn');
const clearBtn = document.getElementById('clearBtn');
const queueList = document.getElementById('queueList');

let fileQueue = [];
let activeConversion = null;
let isCancelled = false;
let fallbackId = 0;

// Theme state is intentionally not persisted: this keeps the app stateless and fully offline.
function applyTheme(dark)
{
  document.body.classList.toggle('dark', dark);
  themeToggle.textContent = dark ? 'Light Mode' : 'Dark Mode';
}

applyTheme(window.matchMedia('(prefers-color-scheme: dark)').matches);

themeToggle.addEventListener('click', () =>
{
  applyTheme(!document.body.classList.contains('dark'));
});

// Disable disk-streaming checkbox on browsers without File System Access API
if (typeof window.showSaveFilePicker !== 'function')
{
  streamToggle.disabled = true;
  streamLabel.classList.add('disabled');
  streamLabel.title = 'Supported in Chrome, Edge, and Brave';
}

function formatBytes(bytes)
{
  if (bytes < 1024 * 1024)
  {
    return (bytes / 1024).toFixed(1) + ' KB';
  }
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

// Parses "90", "1:30", or "01:02:30" into seconds (returns null if blank)
function parseTime(str)
{
  const clean = str.trim();
  if (!clean)
  {
    return null;
  }

  if (!/^\d+(?::\d+){0,2}$/.test(clean))
  {
    return NaN;
  }

  const parts = clean.split(':').map(Number);
  if (parts.some((part) => !Number.isFinite(part)))
  {
    return NaN;
  }

  if (parts.length > 1)
  {
    if (parts[parts.length - 1] > 59)
    {
      return NaN;
    }
  }
  if (parts.length === 3 && parts[1] > 59)
  {
    return NaN;
  }

  return parts.reduce((acc, val) => acc * 60 + val, 0);
}

function createQueueId()
{
  // randomUUID is unavailable in some file:// browser contexts, so use a stable fallback locally.
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function')
  {
    return crypto.randomUUID();
  }
  fallbackId += 1;
  return `file-${Date.now()}-${fallbackId}`;
}

// 1. Build grouped format dropdown
const groups = { video: document.createElement('optgroup'), audio: document.createElement('optgroup') };
groups.video.label = 'Video Formats';
groups.audio.label = 'Audio Formats';

FormatRegistry.getAll().forEach((plugin) =>
{
  const opt = document.createElement('option');
  opt.value = plugin.id;
  opt.textContent = plugin.label;
  (groups[plugin.category] || formatSelect).appendChild(opt);
});
if (groups.video.children.length)
{
  formatSelect.appendChild(groups.video);
}
if (groups.audio.children.length)
{
  formatSelect.appendChild(groups.audio);
}

// 2. Render dynamic settings for active plugin
function renderPluginSettings()
{
  pluginSettingsEl.innerHTML = '';
  const plugin = FormatRegistry.get(formatSelect.value);
  if (!plugin || !plugin.settings)
  {
    return;
  }

  for (const field of plugin.settings)
  {
    const label = document.createElement('label');
    label.className = 'setting-field';
    label.textContent = field.label;

    const select = document.createElement('select');
    select.dataset.settingId = field.id;
    for (const optData of field.options)
    {
      const opt = document.createElement('option');
      opt.value = optData.value;
      opt.textContent = optData.label;
      select.appendChild(opt);
    }
    label.appendChild(select);
    pluginSettingsEl.appendChild(label);
  }
}

function getCurrentSettings()
{
  const values = {};
  pluginSettingsEl.querySelectorAll('select').forEach((sel) =>
  {
    values[sel.dataset.settingId] = sel.value;
  });
  return values;
}

function updateSummary()
{
  if (fileQueue.length === 0)
  {
    batchSummary.hidden = true;
    return;
  }
  const doneItems = fileQueue.filter((item) => item.done);
  const totalOutBytes = doneItems.reduce((sum, item) => sum + (item.outputSize || 0), 0);
  const sizeText = totalOutBytes > 0 ? `Total output: ${formatBytes(totalOutBytes)}` : '';

  batchSummary.hidden = false;
  batchSummary.replaceChildren();

  const completed = document.createElement('span');
  completed.textContent = `${doneItems.length} / ${fileQueue.length} files completed`;

  const outputSize = document.createElement('span');
  outputSize.textContent = sizeText;

  batchSummary.append(completed, outputSize);
}

function resetQueueStatus()
{
  for (const item of fileQueue)
  {
    item.done = false;
    item.outputSize = 0;
    item.el.querySelector('.status').textContent = 'Waiting';
    item.el.querySelector('progress').value = 0;
  }
  updateSummary();
  updateButtons();
}

formatSelect.addEventListener('change', () =>
{
  renderPluginSettings();
  resetQueueStatus();
});
pluginSettingsEl.addEventListener('change', resetQueueStatus);
trimStartInput.addEventListener('input', resetQueueStatus);
trimEndInput.addEventListener('input', resetQueueStatus);

renderPluginSettings();

// 3. Queue management
function addFiles(files)
{
  for (const file of files)
  {
    const id = createQueueId();
    const li = document.createElement('li');
    li.className = 'queue-item';

    const itemHeader = document.createElement('div');
    itemHeader.className = 'item-header';

    const itemName = document.createElement('span');
    itemName.className = 'item-name';
    itemName.textContent = `${file.name} (${formatBytes(file.size)})`;

    const itemMeta = document.createElement('div');
    itemMeta.className = 'item-meta';

    const status = document.createElement('span');
    status.className = 'status';
    status.textContent = 'Waiting';

    const removeButton = document.createElement('button');
    removeButton.className = 'remove-btn';
    removeButton.title = 'Remove';
    removeButton.textContent = '×';
    removeButton.addEventListener('click', () =>
    {
      fileQueue = fileQueue.filter((item) => item.id !== id);
      li.remove();
      updateSummary();
      updateButtons();
    });

    itemMeta.append(status, removeButton);
    itemHeader.append(itemName, itemMeta);

    const progress = document.createElement('progress');
    progress.value = 0;
    progress.max = 100;

    li.append(itemHeader, progress);
    queueList.appendChild(li);
    fileQueue.push({ id, file, el: li, done: false, outputSize: 0 });
  }
  updateSummary();
  updateButtons();
}

function updateButtons(isBusy = false)
{
  const hasFiles = fileQueue.length > 0;
  convertBtn.disabled = !hasFiles || isBusy;
  clearBtn.disabled = !hasFiles || isBusy;
  cancelBtn.disabled = !isBusy;
  formatSelect.disabled = isBusy;
  queueList.querySelectorAll('.remove-btn').forEach((btn) =>
  {
    btn.disabled = isBusy;
  });
}

function triggerDownload(blob, filename)
{
  // Revoke the temporary download URL after the browser has started the download.
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() =>
  {
    URL.revokeObjectURL(url);
  }, 1000);
}

// 4. Events
fileInput.addEventListener('change', (e) =>
{
  addFiles(e.target.files);
  fileInput.value = '';
});
dropZone.addEventListener('dragover', (e) =>
{
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () =>
{
  dropZone.classList.remove('dragover');
});
dropZone.addEventListener('drop', (e) =>
{
  e.preventDefault();
  dropZone.classList.remove('dragover');
  addFiles(e.dataTransfer.files);
});

clearBtn.addEventListener('click', () =>
{
  fileQueue = [];
  queueList.innerHTML = '';
  updateSummary();
  updateButtons();
});

cancelBtn.addEventListener('click', async () =>
{
  isCancelled = true;
  if (activeConversion)
  {
    await activeConversion.cancel();
  }
});

convertBtn.addEventListener('click', async () =>
{
  const trimStart = parseTime(trimStartInput.value);
  const trimEnd = parseTime(trimEndInput.value);
  if (Number.isNaN(trimStart) || Number.isNaN(trimEnd))
  {
    alert('Invalid trim time. Use seconds (e.g. 15) or MM:SS (e.g. 1:30).');
    return;
  }
  if (trimStart !== null && trimEnd !== null && trimEnd <= trimStart)
  {
    alert('End time must be later than start time.');
    return;
  }

  if (fileQueue.every((item) => item.done))
  {
    resetQueueStatus();
  }

  isCancelled = false;
  updateButtons(true);
  const pluginId = formatSelect.value;
  const plugin = FormatRegistry.get(pluginId);
  const settings = getCurrentSettings();

  for (const item of fileQueue)
  {
    if (item.done || isCancelled)
    {
      continue;
    }

    const statusEl = item.el.querySelector('.status');
    const progressEl = item.el.querySelector('progress');
    let writableStream = null;
    let streamedSaveCompleted = false;

    try
    {
      if (streamToggle.checked && !streamToggle.disabled)
      {
        const suffix = suffixToggle.checked ? '_converted' : '';
        const suggestedName = item.file.name.replace(/\.[^/.]+$/, '') + suffix + '.' + plugin.extension;
        try
        {
          const handle = await window.showSaveFilePicker({ suggestedName });
          writableStream = await handle.createWritable();
        }
        catch (err)
        {
          if (err && err.name === 'AbortError')
          {
            continue;
          }
          throw err;
        }
      }

      statusEl.textContent = 'Converting...';
      const result = await convertWithPlugin(item.file, pluginId, {
        settings,
        trimStart,
        trimEnd,
        writableStream,
        useSuffix: suffixToggle.checked,
        onStart: (conv) =>
        {
          activeConversion = conv;
        },
        onProgress: (pct) =>
        {
          progressEl.value = pct;
          statusEl.textContent = `${pct}%`;
        }
      });

      if (result.streamed)
      {
        // Closing commits the selected file; aborting below removes partial output after failures.
        await writableStream.close();
        streamedSaveCompleted = true;
        statusEl.textContent = 'Saved to disk';
      }
      else
      {
        item.outputSize = result.blob.size;
        statusEl.textContent = `Done (${formatBytes(result.blob.size)})`;
        triggerDownload(result.blob, result.outputName);
      }
      item.done = true;
      progressEl.value = 100;
      updateSummary();
    }
    catch (err)
    {
      if (writableStream && !streamedSaveCompleted)
      {
        try
        {
          await writableStream.abort();
        }
        catch (_)
        {
        }
      }
      statusEl.textContent = isCancelled ? 'Cancelled' : `Error: ${err.message}`;
      if (!isCancelled)
      {
        console.error(err);
      }
    }
    finally
    {
      activeConversion = null;
    }
  }

  updateButtons(false);
});