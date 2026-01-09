const STORAGE_KEY = "todo_tasks_v1"; // Clave para el localStorage

let tasks = []; // Arreglo de tareas
let currentFilter = "all"; 

// Conectores del JS con el HTML
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const list = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const pendingCountEl = document.getElementById("pending-count");
const filterButtons = document.querySelectorAll(".filter-btn");

// Genera un ID unico 
function uid() {
  return crypto?.randomUUID?.() ?? String(Date.now()) + Math.random().toString(16).slice(2);
}
// Guarda y carga las tareas del localStorage
function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function loadTasks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  tasks = raw ? JSON.parse(raw) : [];
}
// Filtros 
function getFilteredTasks() {
  if (currentFilter === "done") return tasks.filter(t => t.done);
  if (currentFilter === "pending") return tasks.filter(t => !t.done);
  return tasks;
}
// Contador
function updateCounter() {
  const pending = tasks.filter(t => !t.done).length;
  pendingCountEl.textContent = String(pending);
}
// En caso de la lista vacia 
function setEmptyStateVisible(isVisible) {
  emptyState.style.display = isVisible ? "block" : "none";
}

// Aqui se genera el UI
function render() {
  const data = getFilteredTasks();
  list.innerHTML = "";

  setEmptyStateVisible(tasks.length === 0);
// Se crea un <li> por cada tarea
  data.forEach(task => {
    const li = document.createElement("li");
    li.className = `task-item ${task.done ? "done" : ""}`;
    li.dataset.id = task.id;
// Estructura de la tarea
    const left = document.createElement("div");
    left.className = "task-left";

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = task.done ? "Completada" : "Pendiente";

    const text = document.createElement("p");
    text.className = "task-text";
    text.textContent = task.text;

    left.appendChild(badge);
    left.appendChild(text);
// Botones de acción
    const actions = document.createElement("div");
    actions.className = "actions";
// Completar y Pendiente
    const toggleBtn = document.createElement("button");
    toggleBtn.className = "action-btn toggle";
    toggleBtn.type = "button";
    toggleBtn.dataset.action = "toggle";
    toggleBtn.textContent = task.done ? "Marcar pendiente" : "Completar";
// Eliminar
    const deleteBtn = document.createElement("button");
    deleteBtn.className = "action-btn delete";
    deleteBtn.type = "button";
    deleteBtn.dataset.action = "delete";
    deleteBtn.textContent = "Eliminar";
//Identifica que boton se presiono
    actions.appendChild(toggleBtn);
    actions.appendChild(deleteBtn);

    li.appendChild(left);
    li.appendChild(actions);

    list.appendChild(li);
  });
//Lo actualiza
  updateCounter();
}

// Agregar
function addTask(text) {
  tasks.unshift({ id: uid(), text, done: false });
  saveTasks();
  render();
}
// Completar / Pendiente
function toggleTask(id) {
  tasks = tasks.map(t => (t.id === id ? { ...t, done: !t.done } : t));
  saveTasks();
  render();
}
// Eliminar
function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  render();
}


// Validacion de tarea
form.addEventListener("submit", (e) => {
  e.preventDefault();

  const value = input.value.trim();
  if (!value) {
    input.focus();
    input.placeholder = "Orale si no has puesto nada que voy a agregar...";
    return;
  }

  addTask(value);
  input.value = "";
  input.focus();
});

// Acciones de la lista
list.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const li = btn.closest(".task-item");
  if (!li) return;

  const id = li.dataset.id;
  const action = btn.dataset.action;

  if (action === "toggle") {
    toggleTask(id);
  } else if (action === "delete") {
    const ok = confirm("¿Seguro que quieres eliminar esta tarea?");
    if (ok) deleteTask(id);
  }
});

// Filtros
filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;

    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    render();
  });
});

// Primero carga las tareas y luego el UI
loadTasks();
render();