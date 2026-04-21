(function () {
  'use strict';

  const STORAGE_KEY = 'todo-app-data';

  // State
  let todos = loadTodos();
  let currentFilter = 'all';

  // DOM
  const form = document.getElementById('todoForm');
  const input = document.getElementById('todoInput');
  const list = document.getElementById('todoList');
  const countEl = document.getElementById('todoCount');
  const clearBtn = document.getElementById('clearCompleted');
  const filterBtns = document.querySelectorAll('.filter-btn');

  // --- Storage ---
  function loadTodos() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  }

  function saveTodos() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }

  // --- Render ---
  function render() {
    const filtered = todos.filter(function (todo) {
      if (currentFilter === 'active') return !todo.completed;
      if (currentFilter === 'completed') return todo.completed;
      return true;
    });

    list.innerHTML = '';

    filtered.forEach(function (todo) {
      const li = document.createElement('li');
      li.className = 'todo-item' + (todo.completed ? ' completed' : '');
      li.dataset.id = todo.id;

      li.innerHTML =
        '<div class="todo-checkbox" role="checkbox" aria-checked="' + todo.completed + '"></div>' +
        '<span class="todo-text">' + escapeHtml(todo.text) + '</span>' +
        '<button class="todo-delete" aria-label="삭제">&times;</button>';

      list.appendChild(li);
    });

    // Count
    const activeCount = todos.filter(function (t) { return !t.completed; }).length;
    countEl.textContent = activeCount + '개 남음';

    // Show/hide clear button
    const completedCount = todos.filter(function (t) { return t.completed; }).length;
    clearBtn.style.display = completedCount > 0 ? 'block' : 'none';
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // --- Actions ---
  function addTodo(text) {
    const trimmed = text.trim();
    if (!trimmed) return;

    todos.push({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      text: trimmed,
      completed: false,
    });

    saveTodos();
    render();
  }

  function toggleTodo(id) {
    const todo = todos.find(function (t) { return t.id === id; });
    if (todo) {
      todo.completed = !todo.completed;
      saveTodos();
      render();
    }
  }

  function deleteTodo(id) {
    todos = todos.filter(function (t) { return t.id !== id; });
    saveTodos();
    render();
  }

  function editTodo(id) {
    const todo = todos.find(function (t) { return t.id === id; });
    if (!todo || todo.completed) return;

    const li = list.querySelector('[data-id="' + id + '"]');
    if (!li) return;

    const textEl = li.querySelector('.todo-text');
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.className = 'todo-edit-input';
    editInput.value = todo.text;

    textEl.replaceWith(editInput);
    editInput.focus();

    function commit() {
      const newText = editInput.value.trim();
      if (newText && newText !== todo.text) {
        todo.text = newText;
        saveTodos();
      }
      render();
    }

    editInput.addEventListener('blur', commit);
    editInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') commit();
      if (e.key === 'Escape') render();
    });
  }

  function clearCompleted() {
    todos = todos.filter(function (t) { return !t.completed; });
    saveTodos();
    render();
  }

  function setFilter(filter) {
    currentFilter = filter;
    filterBtns.forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });
    render();
  }

  // --- Events ---
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    addTodo(input.value);
    input.value = '';
    input.focus();
  });

  list.addEventListener('click', function (e) {
    const li = e.target.closest('.todo-item');
    if (!li) return;
    const id = li.dataset.id;

    if (e.target.closest('.todo-checkbox')) {
      toggleTodo(id);
    } else if (e.target.closest('.todo-delete')) {
      deleteTodo(id);
    }
  });

  list.addEventListener('dblclick', function (e) {
    const li = e.target.closest('.todo-item');
    if (!li) return;
    editTodo(li.dataset.id);
  });

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      setFilter(btn.dataset.filter);
    });
  });

  clearBtn.addEventListener('click', clearCompleted);

  // Initial render
  render();
})();
