const taskForm = document.getElementById('taskForm');
const taskList = document.getElementById('taskList');
const openTaskForm = document.getElementById('openTaskForm');
const cancelTask = document.getElementById('cancelTask');
const taskTitle = document.getElementById('taskTitle');
const taskCategory = document.getElementById('taskCategory');
const taskDate = document.getElementById('taskDate');
const filterButtons = document.querySelectorAll('.filter-button');

let tasks = loadTasks();
let currentFilter = 'all';
let timerSeconds = 25 * 60;
let timerInterval = null;
let timerRunning = false;

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem('tasktrackTasks'));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem('tasktrackTasks', JSON.stringify(tasks));
}

function formatDate(dateString) {
  if (!dateString) return 'No due date';
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function renderTasks() {
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === 'active') return !task.completed;
    if (currentFilter === 'completed') return task.completed;
    return true;
  });

  document.getElementById('totalTasks').textContent = tasks.length;
  document.getElementById('pendingTasks').textContent = tasks.filter(task => !task.completed).length;
  document.getElementById('completedTasks').textContent = tasks.filter(task => task.completed).length;
  document.getElementById('navTaskCount').textContent = tasks.filter(task => !task.completed).length;
  document.getElementById('taskHint').textContent = `${tasks.length} ${tasks.length === 1 ? 'task' : 'tasks'} in your space`;

  if (visibleTasks.length === 0) {
    const message = currentFilter === 'completed'
      ? 'No completed tasks yet.'
      : currentFilter === 'active'
        ? 'You have no pending tasks.'
        : 'Your task list is waiting.';
    taskList.innerHTML = `<div class="empty-state"><span>✦</span><strong>${message}</strong><p>Add a task and take it one step at a time.</p></div>`;
    return;
  }

  taskList.innerHTML = '';
  visibleTasks.forEach(task => {
    const item = document.createElement('article');
    item.className = `task-item${task.completed ? ' done' : ''}`;

    const check = document.createElement('button');
    check.className = 'task-check';
    check.type = 'button';
    check.setAttribute('aria-label', task.completed ? 'Mark task as not done' : 'Mark task as done');
    check.textContent = task.completed ? '✓' : '';
    check.addEventListener('click', () => toggleTask(task.id));

    const details = document.createElement('div');
    details.className = 'task-details';
    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;
    const meta = document.createElement('div');
    meta.className = 'task-meta';
    const category = document.createElement('span');
    category.className = 'category-pill';
    category.textContent = task.category;
    const due = document.createElement('span');
    due.textContent = formatDate(task.dueDate);
    meta.append(category, due);
    details.append(title, meta);

    const remove = document.createElement('button');
    remove.className = 'delete-task';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `Delete ${task.title}`);
    remove.addEventListener('click', () => deleteTask(task.id));

    item.append(check, details, remove);
    taskList.append(item);
  });
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

openTaskForm.addEventListener('click', () => {
  taskForm.classList.toggle('hidden');
  if (!taskForm.classList.contains('hidden')) taskTitle.focus();
});

cancelTask.addEventListener('click', () => {
  taskForm.reset();
  taskForm.classList.add('hidden');
});

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  const title = taskTitle.value.trim();
  if (!title) return;
  tasks.unshift({
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()),
    title,
    category: taskCategory.value,
    dueDate: taskDate.value,
    completed: false
  });
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskForm.classList.add('hidden');
});

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.filter;
    filterButtons.forEach(item => item.classList.toggle('active', item === button));
    renderTasks();
  });
});

function updateTimerDisplay() {
  const minutes = Math.floor(timerSeconds / 60).toString().padStart(2, '0');
  const seconds = (timerSeconds % 60).toString().padStart(2, '0');
  document.getElementById('timerDisplay').textContent = `${minutes}:${seconds}`;
}

function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  timerRunning = false;
  document.getElementById('timerStart').textContent = 'Start focus';
}

document.getElementById('timerStart').addEventListener('click', () => {
  const note = document.getElementById('timerNote');
  if (timerRunning) {
    stopTimer();
    note.textContent = 'Timer paused. Take your time.';
    return;
  }
  if (timerSeconds === 0) timerSeconds = 25 * 60;
  timerRunning = true;
  document.getElementById('timerStart').textContent = 'Pause';
  note.textContent = 'You are doing great. Keep going!';
  timerInterval = setInterval(() => {
    timerSeconds -= 1;
    updateTimerDisplay();
    if (timerSeconds <= 0) {
      stopTimer();
      note.textContent = 'Focus session complete. Well done!';
      document.getElementById('timerStart').textContent = 'Start again';
    }
  }, 1000);
});

document.getElementById('timerReset').addEventListener('click', () => {
  stopTimer();
  timerSeconds = 25 * 60;
  updateTimerDisplay();
  document.getElementById('timerNote').textContent = 'A focused 25-minute session';
});

const today = new Date();
document.getElementById('todayLabel').textContent = today.toLocaleDateString(undefined, {
  weekday: 'short', month: 'short', day: 'numeric'
});
document.getElementById('year').textContent = today.getFullYear();

const menuButton = document.getElementById('menuButton');
const sidebar = document.getElementById('sidebar');
menuButton.addEventListener('click', () => {
  const isOpen = sidebar.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    document.querySelectorAll('.nav-link').forEach(item => item.classList.remove('active'));
    link.classList.add('active');
    sidebar.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

renderTasks();
updateTimerDisplay();
