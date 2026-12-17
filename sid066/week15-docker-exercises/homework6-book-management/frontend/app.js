/* BookHub frontend: loads books from the REST API and manages them through a dialog. */
(function () {
  "use strict";

  const state = {
    books: [],
    search: "",
    status: "",
    editingId: null,
  };

  const ui = {
    booksBody: document.getElementById("books-body"),
    tableWrap: document.getElementById("table-wrap"),
    loading: document.getElementById("loading-state"),
    empty: document.getElementById("empty-state"),
    emptyMessage: document.getElementById("empty-message"),
    statTotal: document.getElementById("stat-total"),
    statAvailable: document.getElementById("stat-available"),
    statBorrowed: document.getElementById("stat-borrowed"),
    statCategories: document.getElementById("stat-categories"),
    search: document.getElementById("search-input"),
    statusFilter: document.getElementById("status-filter"),
    refreshBtn: document.getElementById("refresh-btn"),
    addBookBtn: document.getElementById("add-book-btn"),
    emptyAddBtn: document.getElementById("empty-add-btn"),
    dialog: document.getElementById("book-dialog"),
    dialogTitle: document.getElementById("dialog-title"),
    dialogEyebrow: document.getElementById("dialog-eyebrow"),
    dialogClose: document.getElementById("dialog-close"),
    dialogCancel: document.getElementById("dialog-cancel"),
    form: document.getElementById("book-form"),
    formErrors: document.getElementById("form-errors"),
    bookId: document.getElementById("book-id"),
    title: document.getElementById("title"),
    author: document.getElementById("author"),
    isbn: document.getElementById("isbn"),
    category: document.getElementById("category"),
    publishedYear: document.getElementById("published_year"),
    status: document.getElementById("status"),
    borrowerField: document.getElementById("borrower-field"),
    borrowedBy: document.getElementById("borrowed_by"),
    saveBtn: document.getElementById("save-book-btn"),
    toast: document.getElementById("toast"),
  };

  let toastTimer = null;
  let searchTimer = null;

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };
      return entities[character];
    });
  }

  function showToast(message, type = "success") {
    ui.toast.textContent = message;
    ui.toast.classList.toggle("error", type === "error");
    ui.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => ui.toast.classList.remove("show"), 3000);
  }

  async function api(path, options = {}) {
    const config = { ...options, headers: { ...(options.headers || {}) } };
    if (options.body) config.headers["Content-Type"] = "application/json";

    const response = await fetch(path, config);
    let data = null;
    try {
      data = await response.json();
    } catch (error) {
      data = null;
    }

    if (!response.ok) {
      const error = new Error((data && data.error) || `Request failed (${response.status}).`);
      error.details = data && data.details;
      throw error;
    }

    return data;
  }

  function renderBooks() {
    const hasBooks = state.books.length > 0;

    if (!hasBooks) {
      ui.booksBody.innerHTML = "";
      ui.tableWrap.hidden = true;
      ui.empty.hidden = false;
      ui.emptyMessage.textContent =
        state.search || state.status
          ? "No books match the current search or status filter."
          : "Your library is empty. Add your first book to get started.";
      return;
    }

    ui.empty.hidden = true;
    ui.tableWrap.hidden = false;
    ui.booksBody.innerHTML = state.books
      .map((book) => {
        const statusClass = book.status === "available" ? "available" : "borrowed";
        const statusLabel = book.status === "available" ? "Available" : "Borrowed";
        const borrower = book.borrowed_by
          ? `<span class="borrower">${escapeHtml(book.borrowed_by)}</span>`
          : '<span class="muted">&mdash;</span>';

        return `
          <tr>
            <td>
              <div class="book-title">${escapeHtml(book.title)}</div>
              <div class="book-author">${escapeHtml(book.author)}</div>
            </td>
            <td><span class="isbn">${escapeHtml(book.isbn)}</span></td>
            <td><span class="category-chip">${escapeHtml(book.category)}</span></td>
            <td>${escapeHtml(book.published_year)}</td>
            <td><span class="status-badge ${statusClass}">${statusLabel}</span></td>
            <td>${borrower}</td>
            <td>
              <div class="row-actions">
                <button type="button" class="btn btn-small btn-edit" data-action="edit" data-id="${book.id}">Edit</button>
                <button type="button" class="btn btn-small btn-delete" data-action="delete" data-id="${book.id}">Delete</button>
              </div>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  async function loadBooks() {
    ui.loading.hidden = false;

    const parameters = new URLSearchParams();
    if (state.search) parameters.set("q", state.search);
    if (state.status) parameters.set("status", state.status);

    try {
      const data = await api(`/api/books?${parameters.toString()}`);
      state.books = data.books || [];
      renderBooks();
    } catch (error) {
      state.books = [];
      ui.booksBody.innerHTML = "";
      ui.tableWrap.hidden = true;
      ui.empty.hidden = false;
      ui.emptyMessage.textContent = `Could not load books: ${error.message}`;
      showToast(`Could not load books: ${error.message}`, "error");
    } finally {
      ui.loading.hidden = true;
    }
  }

  async function loadStats() {
    try {
      const stats = await api("/api/stats");
      ui.statTotal.textContent = stats.total;
      ui.statAvailable.textContent = stats.available;
      ui.statBorrowed.textContent = stats.borrowed;
      ui.statCategories.textContent = stats.categories;
    } catch (error) {
      showToast(`Could not load statistics: ${error.message}`, "error");
    }
  }

  async function refreshAll() {
    await Promise.all([loadBooks(), loadStats()]);
  }

  function clearFieldErrors() {
    ui.form.querySelectorAll(".invalid").forEach((field) => field.classList.remove("invalid"));
    ui.form.querySelectorAll("[aria-invalid='true']").forEach((field) => field.removeAttribute("aria-invalid"));
  }

  function clearFormErrors() {
    ui.formErrors.hidden = true;
    ui.formErrors.innerHTML = "";
    clearFieldErrors();
  }

  function showFormErrors(error) {
    const messages =
      error.details && typeof error.details === "object"
        ? Object.values(error.details)
        : [error.message || "Could not save the book."];

    ui.formErrors.innerHTML = `<ul>${messages
      .map((message) => `<li>${escapeHtml(message)}</li>`)
      .join("")}</ul>`;
    ui.formErrors.hidden = false;

    if (error.details && typeof error.details === "object") {
      Object.keys(error.details).forEach((fieldName) => {
        const field = ui.form.elements[fieldName];
        if (field && typeof field.setAttribute === "function") {
          field.classList.add("invalid");
          field.setAttribute("aria-invalid", "true");
        }
      });
    }
  }

  function updateBorrowerVisibility() {
    const isBorrowed = ui.status.value === "borrowed";
    ui.borrowerField.hidden = !isBorrowed;
    ui.borrowedBy.required = isBorrowed;
    if (!isBorrowed) ui.borrowedBy.value = "";
  }

  function openDialog(book = null) {
    ui.form.reset();
    clearFormErrors();

    ui.editingId = book ? book.id : null;
    ui.bookId.value = book ? String(book.id) : "";
    ui.dialogTitle.textContent = book ? "Edit Book" : "Add Book";
    ui.dialogEyebrow.textContent = book ? "Update record" : "New record";

    ui.title.value = book ? book.title : "";
    ui.author.value = book ? book.author : "";
    ui.isbn.value = book ? book.isbn : "";
    ui.category.value = book ? book.category : "";
    ui.publishedYear.value = book ? book.published_year : "";
    ui.status.value = book ? book.status : "available";
    ui.borrowedBy.value = book && book.borrowed_by ? book.borrowed_by : "";
    updateBorrowerVisibility();

    const currentYear = new Date().getFullYear();
    ui.publishedYear.max = String(currentYear + 1);

    if (!ui.dialog.open) ui.dialog.showModal();
    ui.title.focus();
  }

  function closeDialog() {
    if (ui.dialog.open) ui.dialog.close();
    clearFormErrors();
    ui.editingId = null;
  }

  async function deleteBook(book) {
    const confirmed = window.confirm(
      `Delete "${book.title}" by ${book.author}? This cannot be undone.`
    );
    if (!confirmed) return;

    try {
      await api(`/api/books/${book.id}`, { method: "DELETE" });
      showToast("Book deleted.");
      await refreshAll();
    } catch (error) {
      showToast(`Could not delete the book: ${error.message}`, "error");
    }
  }

  // Event listeners
  ui.addBookBtn.addEventListener("click", () => openDialog());
  ui.emptyAddBtn.addEventListener("click", () => openDialog());
  ui.dialogClose.addEventListener("click", closeDialog);
  ui.dialogCancel.addEventListener("click", closeDialog);
  ui.dialog.addEventListener("click", (event) => {
    if (event.target === ui.dialog) closeDialog();
  });
  ui.status.addEventListener("change", updateBorrowerVisibility);

  ui.refreshBtn.addEventListener("click", async () => {
    await refreshAll();
    showToast("Library refreshed.");
  });

  ui.search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = ui.search.value.trim();
      loadBooks();
    }, 300);
  });

  ui.statusFilter.addEventListener("change", () => {
    state.status = ui.statusFilter.value;
    loadBooks();
  });

  ui.booksBody.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const id = Number(button.dataset.id);
    const book = state.books.find((item) => item.id === id);
    if (!book) return;

    if (button.dataset.action === "edit") openDialog(book);
    if (button.dataset.action === "delete") deleteBook(book);
  });

  ui.form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFormErrors();

    const payload = {
      title: ui.title.value.trim(),
      author: ui.author.value.trim(),
      isbn: ui.isbn.value.trim(),
      category: ui.category.value.trim(),
      published_year: ui.publishedYear.value,
      status: ui.status.value,
      borrowed_by: ui.status.value === "borrowed" ? ui.borrowedBy.value.trim() : "",
    };

    const isEditing = Boolean(ui.editingId);
    ui.saveBtn.disabled = true;
    const originalLabel = ui.saveBtn.textContent;
    ui.saveBtn.textContent = "Saving...";

    try {
      if (isEditing) {
        await api(`/api/books/${ui.editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        showToast("Book updated.");
      } else {
        await api("/api/books", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showToast("Book added.");
      }

      closeDialog();
      await refreshAll();
    } catch (error) {
      showFormErrors(error);
    } finally {
      ui.saveBtn.disabled = false;
      ui.saveBtn.textContent = originalLabel;
    }
  });

  // Initial load
  refreshAll();
})();
