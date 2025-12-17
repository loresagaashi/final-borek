const API_BASE = "http://127.0.0.1:8000/items/";

const form = document.getElementById("item-form");
const formTitle = document.getElementById("form-title");
const itemIdInput = document.getElementById("item-id");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const categoryInput = document.getElementById("category");
const isActiveInput = document.getElementById("is_active");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const messageEl = document.getElementById("message");
const tableBody = document.querySelector("#items-table tbody");
const emptyStateEl = document.getElementById("empty-state");

function showMessage(text, isError = false) {
  messageEl.textContent = text;
  messageEl.className = "message " + (isError ? "message--error" : "message--success");
}

function clearMessage() {
  messageEl.textContent = "";
  messageEl.className = "message";
}

function resetForm() {
  itemIdInput.value = "";
  titleInput.value = "";
  descriptionInput.value = "";
  categoryInput.value = "";
  isActiveInput.checked = true;
  formTitle.textContent = "Create / Edit Item";
}

async function fetchItems() {
  clearMessage();
  try {
    const res = await fetch(API_BASE);
    if (!res.ok) {
      throw new Error("Failed to load items");
    }
    const data = await res.json();
    renderItems(data.items || []);
  } catch (err) {
    showMessage(err.message || "Error loading items", true);
  }
}

function renderItems(items) {
  tableBody.innerHTML = "";
  if (!items.length) {
    emptyStateEl.style.display = "block";
    return;
  }

  emptyStateEl.style.display = "none";

  items.forEach((item) => {
    const tr = document.createElement("tr");

    const createdAt = item.created_at
      ? new Date(item.created_at).toLocaleString()
      : "";

    tr.innerHTML = `
      <td>${item.title}</td>
      <td>${item.description || ""}</td>
      <td>${item.category || ""}</td>
      <td>
        <span class="badge ${
          item.is_active ? "badge-success" : "badge-muted"
        }">${item.is_active ? "Yes" : "No"}</span>
      </td>
      <td>${createdAt}</td>
      <td class="actions-cell">
        <button class="btn-small btn-edit" data-id="${item.id}">Edit</button>
        <button class="btn-small btn-delete" data-id="${item.id}">Delete</button>
      </td>
    `;

    tableBody.appendChild(tr);
  });
}

async function submitForm(event) {
  event.preventDefault();
  clearMessage();

  const id = itemIdInput.value;
  const payload = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    category: categoryInput.value.trim(),
    is_active: isActiveInput.checked,
  };

  if (!payload.title) {
    showMessage("Title is required.", true);
    return;
  }

  const isEdit = !!id;
  const url = isEdit ? API_BASE + id + "/" : API_BASE;
  const method = isEdit ? "PUT" : "POST";

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Request failed");
    }

    showMessage(isEdit ? "Item updated." : "Item created.");
    resetForm();
    fetchItems();
  } catch (err) {
    showMessage(err.message || "Error saving item", true);
  }
}

async function handleTableClick(event) {
  const btn = event.target.closest("button");
  if (!btn) return;

  const id = btn.getAttribute("data-id");
  if (!id) return;

  if (btn.classList.contains("btn-edit")) {
    editItem(id);
  } else if (btn.classList.contains("btn-delete")) {
    deleteItem(id);
  }
}

async function editItem(id) {
  clearMessage();
  try {
    const res = await fetch(API_BASE + id + "/");
    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to load item");
    }

    const item = data.item;
    itemIdInput.value = item.id;
    titleInput.value = item.title || "";
    descriptionInput.value = item.description || "";
    categoryInput.value = item.category || "";
    isActiveInput.checked = !!item.is_active;
    formTitle.textContent = "Edit Item #" + item.id;
  } catch (err) {
    showMessage(err.message || "Error loading item", true);
  }
}

async function deleteItem(id) {
  const confirmed = window.confirm("Are you sure you want to delete this item?");
  if (!confirmed) return;

  clearMessage();
  try {
    const res = await fetch(API_BASE + id + "/", { method: "DELETE" });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Delete failed");
    }
    showMessage("Item deleted.");
    if (itemIdInput.value === String(id)) {
      resetForm();
    }
    fetchItems();
  } catch (err) {
    showMessage(err.message || "Error deleting item", true);
  }
}

form.addEventListener("submit", submitForm);
cancelEditBtn.addEventListener("click", () => {
  resetForm();
  clearMessage();
});
tableBody.addEventListener("click", handleTableClick);

fetchItems();


