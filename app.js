'use strict';

// ── State ──────────────────────────────────────────────────────────────────
let todos = JSON.parse(localStorage.getItem('todos') || '[]');
let filter = 'all';
let nextId = todos.length ? Math.max(...todos.map(t => t.id)) + 1 : 1;

// ── DOM refs ───────────────────────────────────────────────────────────────
const input    = document.getElementById('new-todo');
const addBtn   = document.getElementById('add-btn');
const list     = document.getElementById('todo-list');
const footer   = document.getElementById('footer');
const countEl  = document.getElementById('count');
const clearBtn = document.getElementById('clear-completed');
const dateEl   = document.getElementById('date');
const filters  = document.querySelectorAll('.filter-btn');

// ── Init ───────────────────────────────────────────────────────────────────
dateEl.textContent = new Date().toLocaleDateString('ja-JP', {
  year: 'numeric', month: 'long', day: 'numeric', weekday: 'short'
});

render();

// ── Event listeners ────────────────────────────────────────────────────────
addBtn.addEventListener('click', addTodo);
input.addEventListener('keydown', e => { if (e.key === 'Enter') addTodo(); });

filters.forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    filters.forEach(b => b.classList.toggle('active', b === btn));
    render();
  });
});

clearBtn.addEventListener('click', () => {
  todos = todos.filter(t => !t.completed);
  save();
  render();
});

// ── Core actions ───────────────────────────────────────────────────────────
function addTodo() {
  const text = input.value.trim();
  if (!text) return;
  todos.unshift({ id: nextId++, text, completed: false, createdAt: Date.now() });
  input.value = '';
  save();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) todo.completed = !todo.completed;
  save();
  render();
}

function deleteTodo(id) {
  const el = list.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.style.opacity = '0';
    el.style.transform = 'translateX(12px)';
    el.style.transition = 'opacity 0.18s, transform 0.18s';
    setTimeout(() => {
      todos = todos.filter(t => t.id !== id);
      save();
      render();
    }, 180);
  }
}

function editTodo(id, text) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.text = text.trim() || todo.text;
    save();
  }
}

// ── Render ─────────────────────────────────────────────────────────────────
function render() {
  const visible = todos.filter(t => {
    if (filter === 'active')    return !t.completed;
    if (filter === 'completed') return  t.completed;
    return true;
  });

  list.innerHTML = '';

  if (!visible.length) {
    const msg = filter === 'completed' ? '完了したタスクはありません'
              : filter === 'active'    ? '未完了のタスクはありません'
              :                          'タスクを追加しましょう';
    list.innerHTML = `<li class="empty-state">${msg}</li>`;
  } else {
    visible.forEach(todo => list.appendChild(createItem(todo)));
  }

  const activeCount = todos.filter(t => !t.completed).length;
  const hasCompleted = todos.some(t => t.completed);

  if (todos.length === 0) {
    footer.classList.add('hidden');
  } else {
    footer.classList.remove('hidden');
    countEl.textContent = `${activeCount} 件残っています`;
    clearBtn.style.visibility = hasCompleted ? 'visible' : 'hidden';
  }
}

function createItem(todo) {
  const li = document.createElement('li');
  li.className = `todo-item${todo.completed ? ' completed' : ''}`;
  li.dataset.id = todo.id;

  // Checkbox
  const checkBtn = document.createElement('button');
  checkBtn.className = 'check-btn';
  checkBtn.setAttribute('aria-label', todo.completed ? '未完了に戻す' : '完了にする');
  checkBtn.innerHTML = `<svg viewBox="0 0 12 10" fill="none" stroke="currentColor">
    <polyline points="1.5,5 4.5,8.5 10.5,1.5"/>
  </svg>`;
  checkBtn.addEventListener('click', () => toggleTodo(todo.id));

  // Text (contenteditable)
  const span = document.createElement('span');
  span.className = 'todo-text';
  span.textContent = todo.text;
  span.contentEditable = 'true';
  span.setAttribute('role', 'textbox');
  span.setAttribute('aria-label', 'タスク名');
  span.addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); span.blur(); }
  });
  span.addEventListener('blur', () => {
    const newText = span.textContent.trim();
    if (!newText) {
      span.textContent = todo.text; // revert if empty
      return;
    }
    editTodo(todo.id, newText);
  });

  // Delete
  const delBtn = document.createElement('button');
  delBtn.className = 'delete-btn';
  delBtn.setAttribute('aria-label', '削除');
  delBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>`;
  delBtn.addEventListener('click', () => deleteTodo(todo.id));

  li.append(checkBtn, span, delBtn);
  return li;
}

// ── Persistence ────────────────────────────────────────────────────────────
function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}
