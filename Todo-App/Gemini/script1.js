(() => {
  "use strict";

  // --- APPLICATION STATE ---
  let state = {
    tasks: JSON.parse(localStorage.getItem("proTask_data")) || [],
    filter: "all",
  };

  // --- DOM ELEMENTS ---
  const elements = {
    form: document.getElementById("todo-form"),
    input: document.getElementById("todo-input"),
    list: document.getElementById("todo-list"),
    valMsg: document.getElementById("validation-msg"),
    itemsLeft: document.getElementById("items-left"),
    filterBtns: document.querySelectorAll(".filter-btn"),
    clearBtn: document.getElementById("clear-completed"),
    dateDisplay: document.getElementById("date-display"),
  };

  // --- CORE LOGIC ---

  const saveState = () => {
    try {
      localStorage.setItem("proTask_data", JSON.stringify(state.tasks));
    } catch (e) {
      console.error("Storage failed: Probably disk full or private mode.", e);
    }
    render();
  };

  const render = () => {
    const filteredTasks = state.tasks.filter((task) => {
      if (state.filter === "active") return !task.completed;
      if (state.filter === "completed") return task.completed;
      return true;
    });

    elements.list.innerHTML = filteredTasks
      .map(
        (task, index) => `
            <li class="todo-item ${task.completed ? "completed" : ""}" data-id="${task.id}">
                <input type="checkbox" ${task.completed ? "checked" : ""} class="toggle-task">
                <span>${task.text}</span>
                <div class="btn-group">
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </div>
            </li>
        `,
      )
      .join("");

    const activeCount = state.tasks.filter((t) => !t.completed).length;
    elements.itemsLeft.innerText = `${activeCount} item${activeCount !== 1 ? "s" : ""} left`;
  };

  const addTask = (text) => {
    const trimmed = text.trim();

    // Validation Logic
    if (!trimmed) return showValidation("Task cannot be empty.");
    if (
      state.tasks.some((t) => t.text.toLowerCase() === trimmed.toLowerCase())
    ) {
      return showValidation("This task already exists.");
    }

    const newTask = {
      id: Date.now(), // Unique ID
      text: trimmed,
      completed: false,
    };

    state.tasks.push(newTask);
    elements.input.value = "";
    saveState();
  };

  const showValidation = (msg) => {
    elements.valMsg.innerText = msg;
    setTimeout(() => (elements.valMsg.innerText = ""), 3000);
  };

  // --- EVENT HANDLERS ---

  elements.form.addEventListener("submit", (e) => {
    e.preventDefault();
    addTask(elements.input.value);
  });

  // Event Delegation for List Actions
  elements.list.addEventListener("click", (e) => {
    const id = Number(e.target.closest("li").dataset.id);
    const taskIndex = state.tasks.findIndex((t) => t.id === id);

    if (e.target.classList.contains("delete-btn")) {
      if (confirm("Delete this task?")) {
        state.tasks.splice(taskIndex, 1);
        saveState();
      }
    } else if (e.target.classList.contains("edit-btn")) {
      const newText = prompt("Edit task:", state.tasks[taskIndex].text);
      if (newText && newText.trim() !== "") {
        state.tasks[taskIndex].text = newText.trim();
        saveState();
      }
    } else if (
      e.target.classList.contains("toggle-task") ||
      e.target.tagName === "SPAN"
    ) {
      state.tasks[taskIndex].completed = !state.tasks[taskIndex].completed;
      saveState();
    }
  });

  // Filter Logic
  elements.filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      elements.filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.filter = btn.dataset.filter;
      render();
    });
  });

  elements.clearBtn.addEventListener("click", () => {
    state.tasks = state.tasks.filter((t) => !t.completed);
    saveState();
  });

  // Initialization
  const init = () => {
    const options = {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    };
    elements.dateDisplay.innerText = new Date().toLocaleDateString(
      undefined,
      options,
    );
    render();
  };

  init();
})();
