const costModal = document.getElementById("cost-modal");
const taskModal = document.getElementById("task-modal");
const costForm = document.getElementById("cost-form");
const taskForm = document.getElementById("task-form");
const costList = document.getElementById("cost-list");
const taskList = document.getElementById("task-list");
const totalPlan = document.getElementById("total-plan");
const totalPaid = document.getElementById("total-paid");
const totalDue = document.getElementById("total-due");

const STORAGE_KEYS = {
  costs: "winter-trip-costs",
  tasks: "winter-trip-tasks",
};

const createId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const state = {
  costs: [],
  tasks: [],
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(value);

const saveState = () => {
  localStorage.setItem(STORAGE_KEYS.costs, JSON.stringify(state.costs));
  localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(state.tasks));
};

const loadState = () => {
  const storedCosts = localStorage.getItem(STORAGE_KEYS.costs);
  const storedTasks = localStorage.getItem(STORAGE_KEYS.tasks);
  state.costs = storedCosts ? JSON.parse(storedCosts) : sampleCosts();
  state.tasks = storedTasks ? JSON.parse(storedTasks) : sampleTasks();
};

const sampleCosts = () => [
  {
    id: createId(),
    name: "Hotel nas Montanhas",
    category: "Hospedagem",
    amount: 1200,
    paid: false,
  },
  {
    id: createId(),
    name: "Passagens aéreas",
    category: "Transporte",
    amount: 2200,
    paid: true,
  },
];

const sampleTasks = () => [
  {
    id: createId(),
    title: "Separar roupas de neve",
    owner: "Família",
    due: "",
    done: false,
  },
  {
    id: createId(),
    title: "Reservar aluguel de carro",
    owner: "Pai",
    due: "",
    done: true,
  },
];

const openModal = (modal) => {
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
};

const closeModal = (modal) => {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
};

const renderCosts = () => {
  costList.innerHTML = "";
  if (state.costs.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.textContent = "Nenhum custo adicionado ainda.";
    costList.appendChild(empty);
    return;
  }

  state.costs.forEach((cost) => {
    const row = document.createElement("div");
    row.className = "table-row";

    const statusClass = cost.paid ? "status-paid" : "status-due";
    const statusText = cost.paid ? "Pago" : "Em aberto";

    row.innerHTML = `
      <span>${cost.name}</span>
      <span>${cost.category}</span>
      <span>${formatCurrency(cost.amount)}</span>
      <span class="status-pill ${statusClass}">${statusText}</span>
      <button class="icon-button" aria-label="Remover custo" data-id="${cost.id}">✕</button>
    `;

    row.querySelector(".status-pill").addEventListener("click", () => {
      cost.paid = !cost.paid;
      saveState();
      render();
    });

    row.querySelector("button").addEventListener("click", () => {
      state.costs = state.costs.filter((item) => item.id !== cost.id);
      saveState();
      render();
    });

    costList.appendChild(row);
  });
};

const renderTasks = () => {
  taskList.innerHTML = "";
  if (state.tasks.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Nenhuma tarefa cadastrada ainda.";
    taskList.appendChild(empty);
    return;
  }

  state.tasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item ${task.done ? "completed" : ""}`;

    item.innerHTML = `
      <input type="checkbox" ${task.done ? "checked" : ""} aria-label="Concluir tarefa" />
      <div>
        <strong>${task.title}</strong>
        <div class="task-meta">
          ${task.owner ? `Responsável: ${task.owner}` : ""}
          ${task.due ? ` • Até ${task.due}` : ""}
        </div>
      </div>
      <button class="icon-button" aria-label="Remover tarefa">✕</button>
    `;

    item.querySelector("input").addEventListener("change", () => {
      task.done = !task.done;
      saveState();
      render();
    });

    item.querySelector("button").addEventListener("click", () => {
      state.tasks = state.tasks.filter((itemTask) => itemTask.id !== task.id);
      saveState();
      render();
    });

    taskList.appendChild(item);
  });
};

const renderSummary = () => {
  const total = state.costs.reduce((acc, cost) => acc + cost.amount, 0);
  const paid = state.costs.reduce((acc, cost) => acc + (cost.paid ? cost.amount : 0), 0);
  const due = total - paid;

  totalPlan.textContent = formatCurrency(total);
  totalPaid.textContent = formatCurrency(paid);
  totalDue.textContent = formatCurrency(due);
};

const render = () => {
  renderSummary();
  renderCosts();
  renderTasks();
};

costForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(costForm);
  const newCost = {
    id: createId(),
    name: data.get("name").trim(),
    category: data.get("category").trim(),
    amount: Number.parseFloat(data.get("amount")),
    paid: data.get("paid") === "on",
  };

  state.costs.unshift(newCost);
  saveState();
  render();
  costForm.reset();
  closeModal(costModal);
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(taskForm);
  const newTask = {
    id: createId(),
    title: data.get("title").trim(),
    owner: data.get("owner").trim(),
    due: data.get("due"),
    done: false,
  };

  state.tasks.unshift(newTask);
  saveState();
  render();
  taskForm.reset();
  closeModal(taskModal);
});

document.getElementById("open-cost").addEventListener("click", () => openModal(costModal));
document.getElementById("open-task").addEventListener("click", () => openModal(taskModal));

document.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", (event) => {
    const target = event.currentTarget.getAttribute("data-close");
    const modal = document.getElementById(target);
    closeModal(modal);
  });
});

[costModal, taskModal].forEach((modal) => {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal(modal);
    }
  });
});

loadState();
render();
