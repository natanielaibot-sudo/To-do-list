// To-Do List: add, edit, complete, delete, filter, and save in the browser.

const STORAGE_KEY = "todo-app-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const listEl = document.getElementById("task-list");
const emptyEl = document.getElementById("empty");
const countEl = document.getElementById("count");
const clearBtn = document.getElementById("clear-completed");
const filterBtns = document.querySelectorAll(".filter");

let tasks = loadTasks();   // [{ id, text, done }]
let filter = "all";        // all | active | completed

// ---------- Storage ----------
function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return []; // storage blocked or data corrupted
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Saving failed (e.g. private mode). The app still works for this session.
  }
}

// ---------- Actions ----------
function addTask(text) {
  tasks.push({ id: Date.now(), text, done: false });
}

function toggleTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (task) task.done = !task.done;
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
}

function updateTask(id, text) {
  const task = tasks.find((t) => t.id === id);
  if (task && text) task.text = text;
}

// ---------- Rendering ----------
function visibleTasks() {
  if (filter === "active") return tasks.filter((t) => !t.done);
  if (filter === "completed") return tasks.filter((t) => t.done);
  return tasks;
}

function render() {
  listEl.innerHTML = "";

  for (const task of visibleTasks()) {
    const li = document.createElement("li");
    li.className = "item" + (task.done ? " done" : "");
    li.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Mark complete");

    const label = document.createElement("span");
    label.className = "label";
    label.textContent = task.text; // textContent keeps user input safe from HTML injection

    const editBtn = document.createElement("button");
    editBtn.className = "icon-btn edit";
    editBtn.textContent = "Edit";

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn delete";
    delBtn.textContent = "Delete";

    li.append(checkbox, label, editBtn, delBtn);
    listEl.appendChild(li);
  }

  const left = tasks.filter((t) => !t.done).length;
  countEl.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
  emptyEl.hidden = visibleTasks().length > 0;
  clearBtn.hidden = !tasks.some((t) => t.done);
}

function startEditing(li) {
  const id = Number(li.dataset.id);
  const task = tasks.find((t) => t.id === id);
  const label = li.querySelector(".label");

  const editor = document.createElement("input");
  editor.type = "text";
  editor.className = "edit-input";
  editor.value = task.text;
  editor.maxLength = 100;
  label.replaceWith(editor);
  editor.focus();

  let finished = false; // stops finish() running twice (Enter, then blur)
  const finish = (save) => {
    if (finished) return;
    finished = true;
    if (save) updateTask(id, editor.value.trim());
    saveTasks();
    render();
  };

  editor.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finish(true);
    if (e.key === "Escape") finish(false);
  });
  editor.addEventListener("blur", () => finish(true));
}

// ---------- Events ----------
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTask(text);
  input.value = "";
  saveTasks();
  render();
});

// One listener for the whole list (event delegation)
listEl.addEventListener("click", (e) => {
  const li = e.target.closest(".item");
  if (!li) return;
  const id = Number(li.dataset.id);

  if (e.target.matches("input[type='checkbox']")) toggleTask(id);
  else if (e.target.matches(".delete")) deleteTask(id);
  else if (e.target.matches(".edit")) { startEditing(li); return; }
  else return;

  saveTasks();
  render();
});

filterBtns.forEach((btn) =>
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.toggle("active", b === btn));
    render();
  })
);

clearBtn.addEventListener("click", () => {
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  render();
});

render();
