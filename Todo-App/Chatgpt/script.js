"use strict";

/*
  Production-ready To-Do (Vanilla JS)
  - Add, edit, delete, complete
  - Filter (all/active/completed)
  - Counter + clear completed
  - localStorage persistence with corruption handling
  - Prevent empty + duplicates (case-insensitive, whitespace-normalized)
  - Event delegation (single listener for list + filters)
  - No global pollution: everything inside an IIFE module
*/

(() => {
  // -------------------- Constants --------------------
  const STORAGE_KEY = "todo_pro_v1";
  const FILTERS = new Set(["all", "active", "completed"]);

  // -------------------- DOM --------------------
  const el = {
    form: document.getElementById("taskForm"),
    input: document.getElementById("taskInput"),
    msg: document.getElementById("msg"),
    list: document.getElementById("list"),
    counter: document.getElementById("counter"),
    clearCompleted: document.getElementById("clearCompleted"),
    filters: document.querySelector(".filters"),
  };

  // -------------------- State --------------------
  const state = {
    tasks: [],
    filter: "all",
    editingId: null, // only one edit at a time to avoid conflicts
    busy: false, // prevents rapid-click race conditions
  };

  // Task shape: { id: string, text: string, completed: boolean, updatedAt: number, createdAt: number }

  // -------------------- Storage (isolated) --------------------
  const storage = {
    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);

        // Validate minimal shape (defensive against corrupted storage)
        if (!Array.isArray(parsed)) return [];
        return parsed
          .filter(
            (t) => t && typeof t.id === "string" && typeof t.text === "string",
          )
          .map((t) => ({
            id: t.id,
            text: String(t.text),
            completed: Boolean(t.completed),
            createdAt: Number(t.createdAt) || Date.now(),
            updatedAt: Number(t.updatedAt) || Date.now(),
          }));
      } catch {
        // Corrupted JSON -> reset safely
        return [];
      }
    },
    save(tasks) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    },
  };

  // -------------------- Utils (isolated) --------------------
  const utils = {
    // Normalize for comparing duplicates: trim + collapse spaces + lower
    normalize(text) {
      return text.trim().replace(/\s+/g, " ").toLowerCase();
    },
    cleanText(text) {
      return text.trim().replace(/\s+/g, " ");
    },
    uid() {
      // Prefer UUID if available
      return (
        crypto?.randomUUID?.() ??
        `${Date.now()}_${Math.random().toString(16).slice(2)}`
      );
    },
    escapeHtml(str) {
      return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
    },
    setMsg(message, type = "error") {
      // type currently used for styling future expansion; keep simple
      el.msg.textContent = message || "";
      el.msg.style.color = type === "ok" ? "var(--ok)" : "var(--danger)";
    },
    clearMsg() {
      if (el.msg.textContent) el.msg.textContent = "";
    },
  };

  // -------------------- Data operations (isolated) --------------------
  const data = {
    add(text) {
      const cleaned = utils.cleanText(text);
      const normalized = utils.normalize(text);

      if (!cleaned) {
        utils.setMsg("Please enter a task.");
        return false;
      }

      // Prevent duplicates (case-insensitive + space-normalized)
      const exists = state.tasks.some(
        (t) => utils.normalize(t.text) === normalized,
      );
      if (exists) {
        utils.setMsg("This task already exists.");
        return false;
      }

      state.tasks.unshift({
        id: utils.uid(),
        text: cleaned,
        completed: false,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      storage.save(state.tasks);
      return true;
    },

    toggleComplete(id) {
      const t = state.tasks.find((x) => x.id === id);
      if (!t) return false;
      t.completed = !t.completed;
      t.updatedAt = Date.now();
      storage.save(state.tasks);
      return true;
    },

    remove(id) {
      const before = state.tasks.length;
      state.tasks = state.tasks.filter((x) => x.id !== id);
      if (state.tasks.length === before) return false;
      storage.save(state.tasks);
      return true;
    },

    startEdit(id) {
      // If already editing another, cancel it first
      state.editingId = id;
      return true;
    },

    cancelEdit() {
      state.editingId = null;
    },

    commitEdit(id, newText) {
      const t = state.tasks.find((x) => x.id === id);
      if (!t) return false;

      const cleaned = utils.cleanText(newText);
      if (!cleaned) {
        utils.setMsg("Task cannot be empty.");
        return false;
      }

      const normalized = utils.normalize(cleaned);

      // Prevent duplicates excluding the current task
      const dup = state.tasks.some(
        (x) => x.id !== id && utils.normalize(x.text) === normalized,
      );
      if (dup) {
        utils.setMsg("Another task with the same text already exists.");
        return false;
      }

      t.text = cleaned;
      t.updatedAt = Date.now();
      storage.save(state.tasks);
      state.editingId = null;
      return true;
    },

    clearCompleted() {
      const hadCompleted = state.tasks.some((t) => t.completed);
      if (!hadCompleted) return false;
      state.tasks = state.tasks.filter((t) => !t.completed);
      storage.save(state.tasks);
      return true;
    },

    counts() {
      const total = state.tasks.length;
      const completed = state.tasks.filter((t) => t.completed).length;
      return { total, completed };
    },

    visibleTasks() {
      if (state.filter === "active")
        return state.tasks.filter((t) => !t.completed);
      if (state.filter === "completed")
        return state.tasks.filter((t) => t.completed);
      return state.tasks;
    },
  };

  // -------------------- UI rendering (isolated) --------------------
  const ui = {
    setActiveFilterButton() {
      const buttons = el.filters.querySelectorAll(".filter-btn");
      buttons.forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.filter === state.filter);
      });
    },

    renderCounter() {
      const { total, completed } = data.counts();
      el.counter.textContent = `${total} tasks • ${completed} completed`;
      el.clearCompleted.disabled = completed === 0;
    },

    renderList() {
      const tasks = data.visibleTasks();
      el.list.innerHTML = "";

      if (tasks.length === 0) {
        const li = document.createElement("li");
        li.className = "item";
        li.innerHTML = `
          <div class="left">
            <span class="badge">Empty</span>
            <span class="text" style="color: rgba(255,255,255,.75); cursor: default;">
              No tasks in this view.
            </span>
          </div>
        `;
        el.list.appendChild(li);
        ui.renderCounter();
        return;
      }

      tasks.forEach((task) => {
        const li = document.createElement("li");
        li.className = `item ${task.completed ? "completed" : ""}`;
        li.dataset.id = task.id;

        // If this item is being edited, render edit UI
        if (state.editingId === task.id) {
          li.innerHTML = `
            <div class="left">
              <span class="badge">Edit</span>
              <div class="editing">
                <input class="edit-input" type="text" value="${utils.escapeHtml(task.text)}" aria-label="Edit task" />
                <button class="small ok save-btn" type="button">Save</button>
                <button class="small ghost cancel-btn" type="button">Cancel</button>
              </div>
            </div>
          `;
        } else {
          li.innerHTML = `
            <div class="left">
              <span class="badge">${task.completed ? "Done" : "Todo"}</span>
              <span class="text task-text" title="${utils.escapeHtml(task.text)}">${utils.escapeHtml(task.text)}</span>
            </div>
            <div class="btns">
              <button class="small edit-btn" type="button">Edit</button>
              <button class="small danger del-btn" type="button">Delete</button>
            </div>
          `;
        }

        el.list.appendChild(li);
      });

      ui.renderCounter();

      // UX: auto-focus edit input after rendering edit mode
      if (state.editingId) {
        const editLi = el.list.querySelector(
          `.item[data-id="${CSS.escape(state.editingId)}"]`,
        );
        const editInput = editLi?.querySelector(".edit-input");
        if (editInput) {
          editInput.focus();
          editInput.setSelectionRange(
            editInput.value.length,
            editInput.value.length,
          );
        }
      }
    },
  };

  // -------------------- Controller (glue) --------------------
  function renderAll() {
    ui.setActiveFilterButton();
    ui.renderList();
  }

  function setFilter(filter) {
    if (!FILTERS.has(filter)) return;
    state.filter = filter;
    // If filter changes while editing, keep editing UI consistent
    renderAll();
  }

  // Prevent rapid clicks causing inconsistent state (simple lock)
  function withLock(fn) {
    if (state.busy) return;
    state.busy = true;
    try {
      fn();
    } finally {
      state.busy = false;
    }
  }

  // -------------------- Event listeners (minimal + delegated) --------------------
  el.form.addEventListener("submit", (e) => {
    e.preventDefault();
    withLock(() => {
      const ok = data.add(el.input.value);
      if (ok) {
        utils.clearMsg();
        el.input.value = "";
        el.input.focus();
        renderAll();
      }
    });
  });

  // Clear validation message as soon as user types
  el.input.addEventListener("input", () => utils.clearMsg());

  // Filter buttons (delegation)
  el.filters.addEventListener("click", (e) => {
    const btn = e.target.closest(".filter-btn");
    if (!btn) return;
    setFilter(btn.dataset.filter);
  });

  // Clear completed
  el.clearCompleted.addEventListener("click", () => {
    withLock(() => {
      const ok = data.clearCompleted();
      if (ok) {
        utils.clearMsg();
        renderAll();
      }
    });
  });

  // List interactions (delegation):
  // - click task text => toggle complete
  // - edit => enter edit mode
  // - delete => confirm then delete
  // - save/cancel in edit mode
  el.list.addEventListener("click", (e) => {
    const item = e.target.closest(".item");
    if (!item || !item.dataset.id) return;

    const id = item.dataset.id;

    withLock(() => {
      // Edit mode buttons
      if (e.target.closest(".save-btn")) {
        const input = item.querySelector(".edit-input");
        const ok = data.commitEdit(id, input ? input.value : "");
        if (ok) {
          utils.clearMsg();
          renderAll();
        }
        return;
      }

      if (e.target.closest(".cancel-btn")) {
        data.cancelEdit();
        utils.clearMsg();
        renderAll();
        return;
      }

      // Normal mode buttons
      if (e.target.closest(".edit-btn")) {
        data.startEdit(id);
        utils.clearMsg();
        renderAll();
        return;
      }

      if (e.target.closest(".del-btn")) {
        const t = state.tasks.find((x) => x.id === id);
        const text = t ? t.text : "this task";
        const ok = confirm(`Delete "${text}"?`);
        if (!ok) return;

        data.remove(id);
        // If we deleted the edited task, exit edit mode
        if (state.editingId === id) data.cancelEdit();

        utils.clearMsg();
        renderAll();
        return;
      }

      // Toggle completion only when clicking the task text (avoid accidental toggles)
      if (e.target.classList.contains("task-text")) {
        // If currently editing something else, ignore toggles
        if (state.editingId) return;
        data.toggleComplete(id);
        utils.clearMsg();
        renderAll();
      }
    });
  });

  // Keyboard support for editing: Enter saves, Esc cancels (delegated via keydown)
  el.list.addEventListener("keydown", (e) => {
    const item = e.target.closest(".item");
    if (!item || !item.dataset.id) return;

    if (!e.target.classList.contains("edit-input")) return;

    const id = item.dataset.id;

    if (e.key === "Enter") {
      e.preventDefault();
      withLock(() => {
        const ok = data.commitEdit(id, e.target.value);
        if (ok) {
          utils.clearMsg();
          renderAll();
        }
      });
    }

    if (e.key === "Escape") {
      e.preventDefault();
      withLock(() => {
        data.cancelEdit();
        utils.clearMsg();
        renderAll();
      });
    }
  });

  // -------------------- Init --------------------
  state.tasks = storage.load();
  renderAll();

  // -------------------- QA Notes: 3 edge cases --------------------
  // 1) Corrupted localStorage JSON:
  //    - storage.load() uses try/catch and validates shape, otherwise resets to [] safely.
  // 2) Rapid clicks (toggle/delete/edit quickly):
  //    - withLock() prevents race-like state issues by serializing UI actions.
  // 3) Refresh during edit / switching filters while editing:
  //    - editingId is in-memory only (not stored). After refresh, app exits edit mode cleanly.
  //    - Filter changes re-render safely while keeping current editing UI.
})();
