const API_URL = '/api/students';

const form = document.getElementById('student-form');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');
const refreshBtn = document.getElementById('refresh-btn');
const formMessage = document.getElementById('form-message');

const fields = {
  name: document.getElementById('name'),
  rollNo: document.getElementById('rollNo'),
  course: document.getElementById('course'),
  marks: document.getElementById('marks'),
};

const tableBody = document.getElementById('students-body');
const emptyMessage = document.getElementById('empty-message');
const logEl = document.getElementById('log');
const clearLogBtn = document.getElementById('clear-log-btn');

let students = [];
let editingId = null;

const STATUS_TEXT = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  400: 'Bad Request',
  404: 'Not Found',
  409: 'Conflict',
  500: 'Internal Server Error',
};

async function send(method, url, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  const startedAt = performance.now();
  let response;
  try {
    response = await fetch(url, options);
  } catch (error) {
    addLogEntry({
      method,
      url,
      requestBody: body,
      status: 0,
      responseBody: { message: 'Could not reach the server' },
      duration: 0,
    });
    return { ok: false, status: 0, data: null };
  }

  const duration = Math.round(performance.now() - startedAt);
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch (error) {
      data = text;
    }
  }

  addLogEntry({ method, url, requestBody: body, status: response.status, responseBody: data, duration });
  return { ok: response.ok, status: response.status, data };
}

function addLogEntry({ method, url, requestBody, status, responseBody, duration }) {
  const empty = document.getElementById('log-empty');
  if (empty) empty.remove();

  const entry = document.createElement('div');
  entry.className = 'log-entry';

  const line = document.createElement('p');
  const statusText = status ? status + ' ' + (STATUS_TEXT[status] || '') : 'Network error';
  line.textContent = method + ' ' + url + ' -> ' + statusText + (duration ? ' (' + duration + ' ms)' : '');
  entry.appendChild(line);

  if (requestBody !== undefined) {
    entry.appendChild(logBlock('Request body:', requestBody));
  }
  entry.appendChild(logBlock('Response:', status === 204 ? 'No content' : responseBody));

  logEl.prepend(entry);
}

function logBlock(label, value) {
  const block = document.createElement('div');

  const title = document.createElement('strong');
  title.textContent = label;
  block.appendChild(title);

  const pre = document.createElement('pre');
  pre.textContent = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  block.appendChild(pre);

  return block;
}

function clearLog() {
  logEl.innerHTML = '<p id="log-empty">No requests yet.</p>';
}

function renderStudents() {
  tableBody.innerHTML = '';
  emptyMessage.hidden = students.length > 0;

  for (const student of students) {
    const row = document.createElement('tr');

    const idCell = document.createElement('td');
    idCell.textContent = student.id;

    row.appendChild(textCell(student.name));
    row.appendChild(textCell(student.rollNo));
    row.appendChild(textCell(student.course));
    row.appendChild(textCell(student.marks));
    row.appendChild(idCell);

    const actions = document.createElement('td');
    actions.append(
      button('View', () => viewStudent(student)),
      ' ',
      button('Edit', () => startEdit(student)),
      ' ',
      button('Delete', () => deleteStudent(student)),
    );
    row.appendChild(actions);

    tableBody.appendChild(row);
  }
}

function textCell(value) {
  const cell = document.createElement('td');
  cell.textContent = value;
  return cell;
}

function button(label, onClick) {
  const el = document.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', onClick);
  return el;
}

async function loadStudents() {
  const result = await send('GET', API_URL);
  if (!result.ok) {
    showMessage(describeError(result));
    return;
  }
  students = result.data;
  renderStudents();
}

async function viewStudent(student) {
  const result = await send('GET', API_URL + '/' + student.id);
  if (!result.ok) showMessage(describeError(result));
}

function startEdit(student) {
  editingId = student.id;
  fields.name.value = student.name;
  fields.rollNo.value = student.rollNo;
  fields.course.value = student.course;
  fields.marks.value = student.marks;

  formTitle.textContent = 'Edit Student';
  submitBtn.textContent = 'Update Student (PUT)';
  cancelBtn.hidden = false;
  showMessage('Editing ' + student.name + ' (id ' + student.id + ')');
}

function cancelEdit() {
  editingId = null;
  form.reset();
  formTitle.textContent = 'Add Student';
  submitBtn.textContent = 'Add Student (POST)';
  cancelBtn.hidden = true;
  showMessage('');
}

async function deleteStudent(student) {
  if (!window.confirm('Delete ' + student.name + ' (' + student.rollNo + ')?')) return;

  const result = await send('DELETE', API_URL + '/' + student.id);
  if (!result.ok) {
    showMessage(describeError(result));
    return;
  }

  if (editingId === student.id) cancelEdit();
  showMessage('Deleted ' + student.name);
  await loadStudents();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const body = {
    name: fields.name.value,
    rollNo: fields.rollNo.value,
    course: fields.course.value,
    marks: fields.marks.value,
  };

  const isEdit = editingId !== null;
  const result = isEdit
    ? await send('PUT', API_URL + '/' + editingId, body)
    : await send('POST', API_URL, body);

  if (!result.ok) {
    showMessage(describeError(result));
    return;
  }

  cancelEdit();
  showMessage((isEdit ? 'Updated ' : 'Added ') + result.data.name);
  await loadStudents();
});

cancelBtn.addEventListener('click', cancelEdit);

refreshBtn.addEventListener('click', async () => {
  showMessage('');
  await loadStudents();
});

clearLogBtn.addEventListener('click', clearLog);

function showMessage(text) {
  formMessage.textContent = text;
}

function describeError(result) {
  if (result.status === 0) return 'Could not reach the server. Is it running?';
  const message = result.data && result.data.message ? result.data.message : 'Request failed';
  const errorFields = result.data && result.data.errors ? Object.keys(result.data.errors) : [];
  return result.status + ': ' + message + (errorFields.length ? ' (' + errorFields.join(', ') + ')' : '');
}

loadStudents();
