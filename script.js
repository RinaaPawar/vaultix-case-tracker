const taskForm = document.getElementById("taskForm");
const formHeading = document.getElementById("formHeading");
const editTaskIdInput = document.getElementById("editTaskId");
const submitBtn = document.getElementById("submitBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");
const exportCsvBtn = document.getElementById("exportCsvBtn");

const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
const sortBy = document.getElementById("sortBy");

let tasks = JSON.parse(localStorage.getItem("vaultix_tasks")) || [];

function saveTasks() {
  localStorage.setItem("vaultix_tasks", JSON.stringify(tasks));
}

function generateCaseId() {
  const randomNum = Math.floor(100 + Math.random() * 900);
  return `VLX-${randomNum}`;
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const active = total - completed;

  totalCount.textContent = total;
  activeCount.textContent = active;
  completedCount.textContent = completed;
}

function validateForm(data) {
  let isValid = true;
  document.querySelectorAll(".error").forEach((el) => (el.textContent = ""));

  if (!data.clientName || data.clientName.length < 2) {
    document.getElementById("clientNameError").textContent =
      "Client name must be at least 2 characters.";
    isValid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.clientEmail || !emailPattern.test(data.clientEmail)) {
    document.getElementById("clientEmailError").textContent =
      "Please enter a valid email address.";
    isValid = false;
  }

  if (!data.caseType) {
    document.getElementById("caseTypeError").textContent =
      "Please select a matter type.";
    isValid = false;
  }

  if (!data.dueDate) {
    document.getElementById("dueDateError").textContent =
      "Please select a due date.";
    isValid = false;
  }

  if (!data.taskTitle || data.taskTitle.length < 5) {
    document.getElementById("taskTitleError").textContent =
      "Task description must be at least 5 characters.";
    isValid = false;
  }

  return isValid;
}

function resetFormMode() {
  taskForm.reset();
  editTaskIdInput.value = "";
  formHeading.textContent = "Add New Legal Task";
  submitBtn.textContent = "+ Add Legal Task";
  cancelEditBtn.classList.add("hidden");
  document.getElementById("priority").value = "Medium";
  document.querySelectorAll(".error").forEach((el) => (el.textContent = ""));
}

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const editingId = editTaskIdInput.value ? Number(editTaskIdInput.value) : null;

  const formPayload = {
    clientName: document.getElementById("clientName").value.trim(),
    clientEmail: document.getElementById("clientEmail").value.trim(),
    caseType: document.getElementById("caseType").value,
    priority: document.getElementById("priority").value,
    dueDate: document.getElementById("dueDate").value,
    taskTitle: document.getElementById("taskTitle").value.trim(),
  };

  if (!validateForm(formPayload)) return;

  if (editingId) {
    tasks = tasks.map((task) =>
      task.id === editingId ? { ...task, ...formPayload } : task
    );
  } else {
    tasks.unshift({
      id: Date.now(),
      caseCode: generateCaseId(),
      ...formPayload,
      status: "Pending",
    });
  }

  saveTasks();
  resetFormMode();
  renderTasks();
});

function startEditTask(id) {
  const target = tasks.find((t) => t.id === id);
  if (!target) return;

  editTaskIdInput.value = target.id;
  document.getElementById("clientName").value = target.clientName;
  document.getElementById("clientEmail").value = target.clientEmail;
  document.getElementById("caseType").value = target.caseType;
  document.getElementById("priority").value = target.priority || "Medium";
  document.getElementById("dueDate").value = target.dueDate;
  document.getElementById("taskTitle").value = target.taskTitle;

  formHeading.textContent = `Edit Matter (${target.caseCode || "Case"})`;
  submitBtn.textContent = "Update Legal Task";
  cancelEditBtn.classList.remove("hidden");
  taskForm.scrollIntoView({ behavior: "smooth" });
}

cancelEditBtn.addEventListener("click", resetFormMode);

function updateStatus(id, newStatus) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, status: newStatus } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  if (Number(editTaskIdInput.value) === id) {
    resetFormMode();
  }
  saveTasks();
  renderTasks();
}

function getPriorityClass(priority) {
  if (priority === "High") return "priority-high";
  if (priority === "Low") return "priority-low";
  return "priority-medium";
}

function getPriorityRank(priority) {
  if (priority === "High") return 1;
  if (priority === "Medium") return 2;
  return 3;
}

function getCategoryVisual(caseType) {
  switch (caseType) {
    case "Contract Review":
      return { icon: "📄", cls: "cat-contract" };
    case "Compliance & Filing":
      return { icon: "🛡️", cls: "cat-compliance" };
    case "Dispute / Litigation":
      return { icon: "⚖️", cls: "cat-dispute" };
    case "IP & Trademark":
      return { icon: "™️", cls: "cat-ip" };
    default:
      return { icon: "📁", cls: "cat-contract" };
  }
}

function isOverdue(task) {
  if (!task.dueDate || task.status === "Completed") return false;
  const today = new Date().toISOString().split("T")[0];
  return task.dueDate < today;
}

function getSortedTasks(list) {
  const mode = sortBy.value;
  const copy = [...list];

  if (mode === "dueDate") {
    return copy.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }
  if (mode === "priority") {
    return copy.sort(
      (a, b) =>
        getPriorityRank(a.priority || "Medium") -
        getPriorityRank(b.priority || "Medium")
    );
  }
  return copy.sort((a, b) => b.id - a.id);
}

function exportToCSV() {
  if (tasks.length === 0) {
    alert("Export karne ke liye kam se kam ek task add karein.");
    return;
  }

  const headers = [
    "Case ID",
    "Task Description",
    "Client Name",
    "Client Email",
    "Matter Type",
    "Priority",
    "Due Date",
    "Status",
  ];

  const escapeCsv = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;

  const rows = tasks.map((t) =>
    [
      t.caseCode || "",
      t.taskTitle,
      t.clientName,
      t.clientEmail,
      t.caseType,
      t.priority || "Medium",
      t.dueDate,
      t.status,
    ]
      .map(escapeCsv)
      .join(",")
  );

  const csvContent = [headers.join(","), ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = "vaultix-legal-tasks.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function renderTasks() {
  updateStats();

  const searchQuery = searchInput.value.toLowerCase();
  const selectedStatus = statusFilter.value;
  const selectedPriority = priorityFilter.value;

  const filteredTasks = tasks.filter((task) => {
    const priority = task.priority || "Medium";
    const code = (task.caseCode || "").toLowerCase();
    const matchesSearch =
      code.includes(searchQuery) ||
      task.clientName.toLowerCase().includes(searchQuery) ||
      task.taskTitle.toLowerCase().includes(searchQuery) ||
      task.caseType.toLowerCase().includes(searchQuery);
    const matchesStatus =
      selectedStatus === "All" || task.status === selectedStatus;
    const matchesPriority =
      selectedPriority === "All" || priority === selectedPriority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sortedTasks = getSortedTasks(filteredTasks);
  taskCount.textContent = sortedTasks.length;

  if (sortedTasks.length === 0) {
    taskList.innerHTML = `<p class="empty-state">No matching legal tasks found. Add a matter above to get started.</p>`;
    return;
  }

  taskList.innerHTML = sortedTasks
    .map((task) => {
      const priority = task.priority || "Medium";
      const visual = getCategoryVisual(task.caseType);
      const overdue = isOverdue(task);
      const code = task.caseCode || "VLX-000";

      return `
      <div class="task-item">
        <div class="task-left">
          <div class="category-thumb ${visual.cls}" aria-hidden="true">${visual.icon}</div>
          <div class="task-info">
            <span class="case-code">${escapeHTML(code)}</span>
            <h3>${escapeHTML(task.taskTitle)}</h3>
            <p class="task-meta">
              <span class="badge">${escapeHTML(task.caseType)}</span>
              <span class="priority-badge ${getPriorityClass(priority)}">${escapeHTML(priority)}</span>
              ${overdue ? `<span class="overdue-tag">Overdue</span>` : ""}
              <span><strong>Client:</strong> ${escapeHTML(task.clientName)} (${escapeHTML(task.clientEmail)})</span>
              <span><strong>Due:</strong> ${escapeHTML(task.dueDate)}</span>
            </p>
          </div>
        </div>
        <div class="task-actions">
          <select onchange="updateStatus(${task.id}, this.value)">
            <option value="Pending" ${task.status === "Pending" ? "selected" : ""}>Pending</option>
            <option value="In Progress" ${task.status === "In Progress" ? "selected" : ""}>In Progress</option>
            <option value="Completed" ${task.status === "Completed" ? "selected" : ""}>Completed</option>
          </select>
          <button type="button" class="btn-edit" onclick="startEditTask(${task.id})">Edit</button>
          <button type="button" class="btn-delete" onclick="deleteTask(${task.id})">Delete</button>
        </div>
      </div>
    `;
    })
    .join("");
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

searchInput.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);
priorityFilter.addEventListener("change", renderTasks);
sortBy.addEventListener("change", renderTasks);
exportCsvBtn.addEventListener("click", exportToCSV);

renderTasks();