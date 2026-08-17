const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const emptyState = document.getElementById('empty-state');
const remainingCount = document.getElementById('remaining-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const filterButtons = document.querySelectorAll('.filter-btn');

let todos = [];
let currentFilter = 'all';

async function api(url, options) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  return res.status === 204 ? null : res.json();
}

async function loadTodos() {
  todos = await api('/api/todos');
  render();
}

async function addTodo(title) {
  const todo = await api('/api/todos', {
    method: 'POST',
    body: JSON.stringify({ title }),
  });
  todos.unshift(todo);
  render();
}

async function toggleTodo(id, completed) {
  const updated = await api(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ completed }),
  });
  todos = todos.map((t) => (t.id === id ? updated : t));
  render();
}

async function renameTodo(id, title) {
  const updated = await api(`/api/todos/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ title }),
  });
  todos = todos.map((t) => (t.id === id ? updated : t));
  render();
}

async function deleteTodo(id) {
  await api(`/api/todos/${id}`, { method: 'DELETE' });
  todos = todos.filter((t) => t.id !== id);
  render();
}

function getFilteredTodos() {
  if (currentFilter === 'active') return todos.filter((t) => !t.completed);
  if (currentFilter === 'completed') return todos.filter((t) => t.completed);
  return todos;
}

function render() {
  const filtered = getFilteredTodos();
  list.innerHTML = '';

  for (const todo of filtered) {
    const li = document.createElement('li');
    li.className = 'todo-item' + (todo.completed ? ' completed' : '');
    li.dataset.id = todo.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = todo.completed;
    checkbox.addEventListener('change', () => toggleTodo(todo.id, checkbox.checked));

    const title = document.createElement('span');
    title.className = 'title';
    title.textContent = todo.title;
    title.title = '클릭하여 수정';
    title.addEventListener('click', () => startEditing(li, todo));

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.type = 'button';
    deleteBtn.textContent = '×';
    deleteBtn.setAttribute('aria-label', '삭제');
    deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

    li.append(checkbox, title, deleteBtn);
    list.appendChild(li);
  }

  emptyState.hidden = filtered.length !== 0;

  const remaining = todos.filter((t) => !t.completed).length;
  remainingCount.textContent = `${remaining}개 남음`;

  const hasCompleted = todos.some((t) => t.completed);
  clearCompletedBtn.hidden = !hasCompleted;
}

function startEditing(li, todo) {
  const titleEl = li.querySelector('.title');
  const editInput = document.createElement('input');
  editInput.className = 'title-input';
  editInput.type = 'text';
  editInput.value = todo.title;
  editInput.maxLength = 200;

  titleEl.replaceWith(editInput);
  editInput.focus();
  editInput.setSelectionRange(editInput.value.length, editInput.value.length);

  const commit = () => {
    const value = editInput.value.trim();
    if (value && value !== todo.title) {
      renameTodo(todo.id, value);
    } else {
      render();
    }
  };

  editInput.addEventListener('blur', commit);
  editInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') editInput.blur();
    if (e.key === 'Escape') {
      editInput.value = todo.title;
      editInput.blur();
    }
  });
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  addTodo(title);
  input.value = '';
});

clearCompletedBtn.addEventListener('click', async () => {
  const completed = todos.filter((t) => t.completed);
  await Promise.all(completed.map((t) => deleteTodo(t.id)));
});

filterButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.filter;
    filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    render();
  });
});

loadTodos().catch((err) => {
  console.error(err);
  emptyState.hidden = false;
  emptyState.textContent = '할 일을 불러오지 못했습니다.';
});
