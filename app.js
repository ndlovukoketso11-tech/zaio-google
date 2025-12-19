const STORAGE_KEY = "keep_clone_v2";
const LABELS_STORAGE_KEY = "keep_clone_labels";
const THEME_STORAGE_KEY = "keep_clone_theme";

const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuBtn");

const composer = document.getElementById("composer");
const titleInput = document.getElementById("titleInput");
const contentInput = document.getElementById("contentInput");
const closeBtn = document.getElementById("closeBtn");

const colorBtn = document.getElementById("colorBtn");
const colorPanel = document.getElementById("colorPanel");

const pinBtn = document.getElementById("pinBtn");

const composerChecklist = document.getElementById("composerChecklist");
const checklistItemsContainer = document.getElementById("checklistItems");
const addListItemBtn = document.getElementById("addListItemBtn");

const searchInput = document.getElementById("searchInput");
const viewToggleBtn = document.getElementById("viewToggleBtn");
const viewIcon = document.getElementById("viewIcon");
const settingsBtn = document.getElementById("settingsBtn");
const settingsMenu = document.getElementById("settingsMenu");
// Feature 1: Sort Notes - DOM elements
const sortSelect = document.getElementById("sortSelect");
const pinnedCount = document.getElementById("pinnedCount");
const othersCount = document.getElementById("othersCount");

const pinnedGrid = document.getElementById("pinnedGrid");
const notesGrid = document.getElementById("notesGrid");
const pinnedTitle = document.getElementById("pinnedTitle");
const othersTitle = document.getElementById("othersTitle");
const emptyState = document.getElementById("emptyState");
const emptyIcon = document.getElementById("emptyIcon");
const emptyText = document.getElementById("emptyText");
const brandText = document.querySelector(".brand-text");

const reminderBtn = document.getElementById("reminderBtn");
const reminderPanel = document.getElementById("reminderPanel");
const reminderDisplay = document.getElementById("reminderDisplay");
const reminderText = document.getElementById("reminderText");
const removeReminderBtn = document.getElementById("removeReminderBtn");
const reminderDate = document.getElementById("reminderDate");
const reminderTime = document.getElementById("reminderTime");
const reminderSaveBtn = document.getElementById("reminderSaveBtn");

const labelsModal = document.getElementById("labelsModal");
const closeLabelsModal = document.getElementById("closeLabelsModal");
const doneLabelsBtn = document.getElementById("doneLabelsBtn");
const newLabelInput = document.getElementById("newLabelInput");
const createLabelBtn = document.getElementById("createLabelBtn");
const labelsList = document.getElementById("labelsList");
const labelsContainer = document.getElementById("labelsContainer");

const reminderModal = document.getElementById("reminderModal");
const reminderModalBack = document.getElementById("reminderModalBack");
const noteReminderDate = document.getElementById("noteReminderDate");
const noteReminderTime = document.getElementById("noteReminderTime");
const noteReminderRepeat = document.getElementById("noteReminderRepeat");
const saveNoteReminderBtn = document.getElementById("saveNoteReminderBtn");
const noteReminderDateDisplay = document.getElementById("noteReminderDateDisplay");
const noteReminderTimeDisplay = document.getElementById("noteReminderTimeDisplay");
const noteReminderRepeatDisplay = document.getElementById("noteReminderRepeatDisplay");
const reminderModalMore = document.getElementById("reminderModalMore");
let currentNoteIdForReminder = null;

const noteEditorModal = document.getElementById("noteEditorModal");
const editorTitle = document.getElementById("editorTitle");
const editorContent = document.getElementById("editorContent");
const editorPinBtn = document.getElementById("editorPinBtn");
const editorReminderDisplay = document.getElementById("editorReminderDisplay");
const editorReminderText = document.getElementById("editorReminderText");
const editorRemoveReminderBtn = document.getElementById("editorRemoveReminderBtn");
const editorMeta = document.getElementById("editorMeta");
const editorReminderInfo = document.getElementById("editorReminderInfo");
const editorEditedInfo = document.getElementById("editorEditedInfo");
const editorColorBtn = document.getElementById("editorColorBtn");
const editorColorPanel = document.getElementById("editorColorPanel");
const editorReminderBtn = document.getElementById("editorReminderBtn");
const editorArchiveBtn = document.getElementById("editorArchiveBtn");
const editorMoreBtn = document.getElementById("editorMoreBtn");
const editorCloseBtn = document.getElementById("editorCloseBtn");
let currentEditingNoteId = null;
let editorSelectedColor = "#ffffff";
let editorIsPinned = false;
let editorCurrentReminder = null;

let notes = loadNotes();
let selectedColor = "#ffffff";
let isPinned = false;
let currentReminder = null;
let activeTab = "notes";
let selectedLabelId = null;
let labels = loadLabels();
let hasTickBoxes = false;
let checklistItems = [];
let editingLabelId = null;
let isListView = false;
// Feature 1: Sort Notes - Current sort option (default: newest first)
let currentSortOption = "date-desc";
let isDarkTheme = false;

const editorChecklist = document.getElementById("editorChecklist");
const editorChecklistItemsContainer = document.getElementById("editorChecklistItems");
const editorAddListItemBtn = document.getElementById("editorAddListItemBtn");
let editorHasTickBoxes = false;
let editorChecklistItems = [];

let composerHistory = [];
let composerHistoryIndex = -1;
let isComposing = false;

render();
renderSidebarLabels();
updateHeaderText();

menuBtn.addEventListener("click", () => {
  sidebar.classList.toggle("collapsed");
});

const sideItems = document.querySelectorAll(".side-item");
sideItems.forEach((item, index) => {
  item.addEventListener("click", () => {
    sideItems.forEach((i) => i.classList.remove("active"));
    item.classList.add("active");
    selectedLabelId = null;
    
    const text = item.querySelector(".side-text").textContent.toLowerCase();
    if (text.includes("reminder")) {
      activeTab = "reminders";
      render();
    } else if (text.includes("edit labels")) {
      openLabelsModal();
    } else if (text.includes("archive")) {
      activeTab = "archive";
      render();
    } else if (text.includes("bin")) {
      activeTab = "bin";
      render();
    } else {
      activeTab = "notes";
      render();
    }
    renderSidebarLabels();
    updateHeaderText();
  });
});

contentInput.addEventListener("focus", () => {
  composer.classList.add("open");
  isComposing = true;
  saveComposerState();
});

titleInput.addEventListener("input", () => {
  if (isComposing) {
    saveComposerState();
  }
});

contentInput.addEventListener("input", () => {
  if (isComposing) {
    saveComposerState();
  }
});

function saveComposerState() {
  const state = {
    title: titleInput.value,
    content: contentInput.value
  };
  
  composerHistory = composerHistory.slice(0, composerHistoryIndex + 1);
  composerHistory.push(state);
  composerHistoryIndex = composerHistory.length - 1;
  
  if (composerHistory.length > 50) {
    composerHistory.shift();
    composerHistoryIndex--;
  }
  
  updateUndoRedoButtons();
}

function updateUndoRedoButtons() {
  if (composerUndoBtn) {
    composerUndoBtn.disabled = composerHistoryIndex <= 0;
    composerUndoBtn.style.opacity = composerHistoryIndex <= 0 ? "0.5" : "1";
  }
  if (composerRedoBtn) {
    composerRedoBtn.disabled = composerHistoryIndex >= composerHistory.length - 1;
    composerRedoBtn.style.opacity = composerHistoryIndex >= composerHistory.length - 1 ? "0.5" : "1";
  }
}

pinBtn.addEventListener("click", () => {
  isPinned = !isPinned;
  pinBtn.querySelector("span").style.color = isPinned ? "#202124" : "#5f6368";
});

colorBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  colorPanel.classList.toggle("open");
});

const colorButtons = colorPanel.querySelectorAll(".c");
colorButtons.forEach(btn => {
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    e.preventDefault();
    const color = btn.dataset.color;
    if (!color) return;
    selectedColor = color;
    if (composer) {
      composer.style.removeProperty("background");
      composer.style.removeProperty("background-color");
      composer.style.setProperty("background", selectedColor, "important");
      composer.style.setProperty("background-color", selectedColor, "important");
    }
    setTimeout(() => {
      colorPanel.classList.remove("open");
    }, 50);
  });
});

reminderBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  reminderPanel.classList.toggle("open");
});

reminderPanel.addEventListener("click", (e) => {
  const option = e.target.closest(".reminder-option");
  if (!option) return;
  
  const preset = option.dataset.preset;
  const now = new Date();
  let reminderDate = new Date();
  
  if (preset === "today") {
    reminderDate.setHours(now.getHours() + 1, 0, 0, 0);
  } else if (preset === "tomorrow") {
    reminderDate.setDate(now.getDate() + 1);
    reminderDate.setHours(9, 0, 0, 0);
  } else if (preset === "nextweek") {
    reminderDate.setDate(now.getDate() + 7);
    reminderDate.setHours(9, 0, 0, 0);
  }
  
  setReminder(reminderDate);
  reminderPanel.classList.remove("open");
});

reminderSaveBtn.addEventListener("click", () => {
  const date = reminderDate.value;
  const time = reminderTime.value;
  if (!date || !time) return;
  
  const reminderDateTime = new Date(`${date}T${time}`);
  setReminder(reminderDateTime);
  reminderPanel.classList.remove("open");
});

removeReminderBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  currentReminder = null;
  reminderDisplay.style.display = "none";
});

function setReminder(date) {
  currentReminder = date.getTime();
  updateReminderDisplay();
}

function updateReminderDisplay() {
  if (!currentReminder) {
    reminderDisplay.style.display = "none";
    return;
  }
  
  const reminderDate = new Date(currentReminder);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const reminderDay = new Date(reminderDate.getFullYear(), reminderDate.getMonth(), reminderDate.getDate());
  
  let displayText = "";
  const diffDays = Math.floor((reminderDay - today) / (1000 * 60 * 60 * 24));
  
  const hours = reminderDate.getHours().toString().padStart(2, '0');
  const minutes = reminderDate.getMinutes().toString().padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;
  
  if (diffDays === 0) {
    displayText = `Today, ${timeStr}`;
  } else if (diffDays === 1) {
    displayText = `Tomorrow, ${timeStr}`;
  } else {
    displayText = `${reminderDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${timeStr}`;
  }
  
  reminderText.textContent = displayText;
  reminderDisplay.style.display = "flex";
}

closeBtn.addEventListener("click", () => {
  saveFromComposer();
});

const composerFormatBtn = document.getElementById("composerFormatBtn");
const composerCollaboratorBtn = document.getElementById("composerCollaboratorBtn");
const composerImageBtn = document.getElementById("composerImageBtn");
const composerArchiveBtn = document.getElementById("composerArchiveBtn");
const composerMoreBtn = document.getElementById("composerMoreBtn");
const composerUndoBtn = document.getElementById("composerUndoBtn");
const composerRedoBtn = document.getElementById("composerRedoBtn");

if (composerFormatBtn) {
  composerFormatBtn.addEventListener("click", () => {
    document.execCommand('bold', false, null);
    titleInput.focus();
    contentInput.focus();
  });
}

if (composerArchiveBtn) {
  composerArchiveBtn.addEventListener("click", () => {
    const title = titleInput.value.trim();
    const content = contentInput.value.trim();
    
    if (!title && !content) {
      resetComposer();
      return;
    }
    
    notes.unshift({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title: title || "",
      content,
      color: selectedColor,
      pinned: isPinned,
      reminder: currentReminder,
      archived: true,
      labels: [],
      createdAt: Date.now()
    });
    
    saveNotes();
    resetComposer();
    render();
  });
}

if (composerMoreBtn) {
  composerMoreBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    openComposerMoreMenu(composerMoreBtn);
  });
}

function openComposerMoreMenu(button) {
  const existingMenu = document.getElementById("composerMoreMenu");
  if (existingMenu) {
    existingMenu.remove();
  }
  
  const menu = document.createElement("div");
  menu.id = "composerMoreMenu";
  menu.className = "more-menu";
  menu.innerHTML = `
    <button class="more-menu-item" data-action="add-label">Add label</button>
    <button class="more-menu-item" data-action="tick-boxes">Show tick boxes</button>
  `;
  
  const rect = button.getBoundingClientRect();
  menu.style.position = "fixed";
  menu.style.left = `${rect.right - 200}px`;
  menu.style.top = `${rect.bottom + 8}px`;
  menu.style.zIndex = "1000";
  
  document.body.appendChild(menu);
  
  menu.querySelectorAll(".more-menu-item").forEach(item => {
    item.addEventListener("click", (e) => {
      e.stopPropagation();
      const action = item.dataset.action;
      handleComposerMoreAction(action);
      menu.remove();
    });
  });
  
  const closeMenu = (e) => {
    if (!menu.contains(e.target) && e.target !== button) {
      menu.remove();
      document.removeEventListener("click", closeMenu);
    }
  };
  
  setTimeout(() => {
    document.addEventListener("click", closeMenu);
  }, 0);
}

function handleComposerMoreAction(action) {
  switch(action) {
    case "add-label":
      if (labels.length === 0) {
        alert("No labels available. Please create labels first from 'Edit labels'.");
        return;
      }
      openComposerLabelMenu();
      break;
    case "tick-boxes":
      toggleComposerTickBoxes();
      break;
  }
}

function toggleComposerTickBoxes() {
  hasTickBoxes = !hasTickBoxes;
  
  if (hasTickBoxes) {
    contentInput.style.display = "none";
    composerChecklist.style.display = "block";
    
    if (checklistItems.length === 0) {
      addChecklistItem();
    } else {
      renderChecklistItems();
    }
  } else {
    composerChecklist.style.display = "none";
    contentInput.style.display = "block";
  }
}

function addChecklistItem(text = "", checked = false) {
  const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  checklistItems.push({ id, text, checked });
  renderChecklistItems();
  
  setTimeout(() => {
    const newInput = document.querySelector(`[data-checklist-id="${id}"]`);
    if (newInput) newInput.focus();
  }, 0);
}

function removeChecklistItem(id) {
  checklistItems = checklistItems.filter(item => item.id !== id);
  renderChecklistItems();
  
  if (checklistItems.length === 0) {
    addChecklistItem();
  }
}

function updateChecklistItem(id, text, checked) {
  const item = checklistItems.find(i => i.id === id);
  if (item) {
    item.text = text;
    item.checked = checked;
  }
}

function renderChecklistItems() {
  if (!checklistItemsContainer) return;
  
  checklistItemsContainer.innerHTML = checklistItems.map(item => `
    <div class="checklist-item">
      <span class="material-symbols-outlined drag-handle">drag_indicator</span>
      <input type="checkbox" class="checklist-checkbox" ${item.checked ? 'checked' : ''} data-item-id="${item.id}">
      <input type="text" class="checklist-input" value="${escapeHtml(item.text)}" placeholder="List item" data-checklist-id="${item.id}">
      <button class="checklist-delete-btn" data-delete-id="${item.id}" title="Delete item">
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>
  `).join("");
  
  checklistItemsContainer.querySelectorAll(".checklist-checkbox").forEach(checkbox => {
    checkbox.addEventListener("change", (e) => {
      const id = e.target.dataset.itemId;
      const item = checklistItems.find(i => i.id === id);
      if (item) {
        updateChecklistItem(id, item.text, e.target.checked);
      }
    });
  });
  
  checklistItemsContainer.querySelectorAll(".checklist-input").forEach(input => {
    input.addEventListener("input", (e) => {
      const id = e.target.dataset.checklistId;
      const item = checklistItems.find(i => i.id === id);
      if (item) {
        updateChecklistItem(id, e.target.value, item.checked);
      }
    });
    
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const id = e.target.dataset.checklistId;
        const index = checklistItems.findIndex(i => i.id === id);
        if (index !== -1) {
          addChecklistItem();
        }
      }
    });
  });
  
  checklistItemsContainer.querySelectorAll(".checklist-delete-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = e.target.closest(".checklist-delete-btn").dataset.deleteId;
      removeChecklistItem(id);
    });
  });
}

if (addListItemBtn) {
  addListItemBtn.addEventListener("click", () => {
    addChecklistItem();
  });
}

function openComposerLabelMenu() {
  const existingMenu = document.getElementById("composerLabelMenu");
  if (existingMenu) {
    existingMenu.remove();
  }
  
  const menu = document.createElement("div");
  menu.id = "composerLabelMenu";
  menu.className = "more-menu label-select-menu";
  menu.innerHTML = labels.map(label => `
    <button class="more-menu-item" data-label-id="${label.id}">
      <span class="material-symbols-outlined" style="font-size:18px; margin-right:8px;"></span>
      ${escapeHtml(label.name)}
    </button>
  `).join("");
  
  const moreBtn = document.getElementById("composerMoreBtn");
  if (moreBtn) {
    const rect = moreBtn.getBoundingClientRect();
    menu.style.position = "fixed";
    menu.style.left = `${rect.right - 200}px`;
    menu.style.top = `${rect.bottom + 8}px`;
    menu.style.zIndex = "1001";
    
    document.body.appendChild(menu);
    
    menu.querySelectorAll(".more-menu-item").forEach(item => {
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        const labelId = item.dataset.labelId;
        toggleComposerLabel(labelId);
        menu.remove();
      });
    });
    
    const closeMenu = (e) => {
      if (!menu.contains(e.target) && e.target !== moreBtn) {
        menu.remove();
        document.removeEventListener("click", closeMenu);
      }
    };
    
    setTimeout(() => {
      document.addEventListener("click", closeMenu);
    }, 0);
  }
}

let composerLabels = [];

function toggleComposerLabel(labelId) {
  if (composerLabels.includes(labelId)) {
    composerLabels = composerLabels.filter(l => l !== labelId);
  } else {
    composerLabels.push(labelId);
  }
}

if (composerUndoBtn) {
  composerUndoBtn.addEventListener("click", () => {
    if (composerHistoryIndex > 0) {
      composerHistoryIndex--;
      const state = composerHistory[composerHistoryIndex];
      titleInput.value = state.title;
      contentInput.value = state.content;
      updateUndoRedoButtons();
    }
  });
}

if (composerRedoBtn) {
  composerRedoBtn.addEventListener("click", () => {
    if (composerHistoryIndex < composerHistory.length - 1) {
      composerHistoryIndex++;
      const state = composerHistory[composerHistoryIndex];
      titleInput.value = state.title;
      contentInput.value = state.content;
      updateUndoRedoButtons();
    }
  });
}

document.addEventListener("click", (e) => {
  if (!colorPanel.contains(e.target) && e.target !== colorBtn) {
    colorPanel.classList.remove("open");
  }

  if (!reminderPanel.contains(e.target) && e.target !== reminderBtn) {
    reminderPanel.classList.remove("open");
  }

  if (composer.classList.contains("open") && !composer.contains(e.target)) {
    saveFromComposer();
  }
});

searchInput.addEventListener("input", render);

function saveFromComposer() {
  const title = titleInput.value.trim();
  const content = contentInput.value.trim();

  const hasContent = content || (hasTickBoxes && checklistItems.some(item => item.text.trim()));

  if (!title && !hasContent) {
    resetComposer();
    return;
  }

  const finalLabels = [...composerLabels];
  if (selectedLabelId && !finalLabels.includes(selectedLabelId)) {
    finalLabels.push(selectedLabelId);
  }

  notes.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title: title || "",
    content: hasTickBoxes ? "" : content,
    color: selectedColor,
    pinned: isPinned,
    reminder: currentReminder,
    archived: false,
    labels: finalLabels,
    hasTickBoxes: hasTickBoxes,
    checklistItems: hasTickBoxes ? [...checklistItems] : [],
    createdAt: Date.now()
  });

  saveNotes();
  resetComposer();
  render();
}

function resetComposer() {
  composer.classList.remove("open");
  titleInput.value = "";
  contentInput.value = "";
  selectedColor = "#ffffff";
  if (composer) {
    composer.style.setProperty("background", "#ffffff", "important");
  }
  isPinned = false;
  pinBtn.querySelector("span").style.color = "#5f6368";
  colorPanel.classList.remove("open");
  currentReminder = null;
  reminderDisplay.style.display = "none";
  reminderDate.value = "";
  reminderTime.value = "";
  composerLabels = [];
  composerHistory = [];
  composerHistoryIndex = -1;
  isComposing = false;
  hasTickBoxes = false;
  checklistItems = [];
  if (contentInput) contentInput.style.display = "block";
  if (composerChecklist) composerChecklist.style.display = "none";
  updateUndoRedoButtons();
}

function deleteNote(id) {
  notes = notes.map(n => {
    if (n.id === id) {
      return {
        ...n,
        deleted: true,
        deletedAt: Date.now()
      };
    }
    return n;
  });
  saveNotes();
  render();
}

function duplicateNote(id) {
  const note = notes.find(n => n.id === id);
  if (!note) return;
  
  const duplicatedNote = {
    ...note,
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    createdAt: Date.now()
  };
  
  notes.unshift(duplicatedNote);
  saveNotes();
  render();
}

function openMoreMenu(noteId, button) {
  const existingMenu = document.getElementById("moreMenu");
  if (existingMenu) {
    existingMenu.remove();
  }
  
  const note = notes.find(n => n.id === noteId);
  if (!note) return;
  
  const menu = document.createElement("div");
  menu.id = "moreMenu";
  menu.className = "more-menu";
  menu.innerHTML = `
    <button class="more-menu-item" data-action="delete" data-note-id="${noteId}">Delete note</button>
    <button class="more-menu-item" data-action="add-label" data-note-id="${noteId}">Add label</button>
    <button class="more-menu-item" data-action="copy" data-note-id="${noteId}">Make a copy</button>
    <button class="more-menu-item" data-action="tick-boxes" data-note-id="${noteId}">Show tick boxes</button>
  `;
  
  const rect = button.getBoundingClientRect();
  menu.style.position = "fixed";
  menu.style.left = `${rect.right - 200}px`;
  menu.style.top = `${rect.bottom + 8}px`;
  menu.style.zIndex = "1000";
  
  document.body.appendChild(menu);
  
  menu.querySelectorAll(".more-menu-item").forEach(item => {
    item.addEventListener("click", (e) => {
      e.stopPropagation();
      const action = item.dataset.action;
      const id = item.dataset.noteId;
      
      handleMoreMenuAction(action, id);
      menu.remove();
    });
  });
  
  const closeMenu = (e) => {
    if (!menu.contains(e.target) && e.target !== button) {
      menu.remove();
      document.removeEventListener("click", closeMenu);
    }
  };
  
  setTimeout(() => {
    document.addEventListener("click", closeMenu);
  }, 0);
}

function handleMoreMenuAction(action, noteId) {
  switch(action) {
    case "delete":
      deleteNote(noteId);
      break;
    case "add-label":
      openAddLabelMenu(noteId);
      break;
    case "copy":
      duplicateNote(noteId);
      break;
    case "tick-boxes":
      toggleTickBoxes(noteId);
      break;
  }
}

function openAddLabelMenu(noteId) {
  if (labels.length === 0) {
    alert("No labels available. Please create labels first from 'Edit labels'.");
    return;
  }
  
  const note = notes.find(n => n.id === noteId);
  if (!note) return;
  
  const existingMenu = document.getElementById("labelSelectMenu");
  if (existingMenu) {
    existingMenu.remove();
  }
  
  const menu = document.createElement("div");
  menu.id = "labelSelectMenu";
  menu.className = "more-menu label-select-menu";
  menu.innerHTML = labels.map(label => {
    const isSelected = note.labels && note.labels.includes(label.id);
    return `
      <button class="more-menu-item ${isSelected ? 'selected' : ''}" 
              data-label-id="${label.id}" 
              data-note-id="${noteId}">
        <span class="material-symbols-outlined" style="font-size:18px; margin-right:8px;">
          ${isSelected ? 'check' : ''}
        </span>
        ${escapeHtml(label.name)}
      </button>
    `;
  }).join("");
  
  const moreBtn = document.querySelector(`[data-more="${noteId}"]`);
  if (moreBtn) {
    const rect = moreBtn.getBoundingClientRect();
    menu.style.position = "fixed";
    menu.style.left = `${rect.right - 200}px`;
    menu.style.top = `${rect.bottom + 8}px`;
    menu.style.zIndex = "1001";
    
    document.body.appendChild(menu);
    
    menu.querySelectorAll(".more-menu-item").forEach(item => {
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        const labelId = item.dataset.labelId;
        toggleNoteLabel(noteId, labelId);
        menu.remove();
      });
    });
    
    const closeMenu = (e) => {
      if (!menu.contains(e.target) && e.target !== moreBtn) {
        menu.remove();
        document.removeEventListener("click", closeMenu);
      }
    };
    
    setTimeout(() => {
      document.addEventListener("click", closeMenu);
    }, 0);
  }
}

function toggleNoteLabel(noteId, labelId) {
  notes = notes.map(n => {
    if (n.id === noteId) {
      const noteLabels = n.labels || [];
      const hasLabel = noteLabels.includes(labelId);
      return {
        ...n,
        labels: hasLabel 
          ? noteLabels.filter(l => l !== labelId)
          : [...noteLabels, labelId]
      };
    }
    return n;
  });
  saveNotes();
  render();
}

function toggleTickBoxes(noteId) {
  notes = notes.map(n => {
    if (n.id === noteId) {
      return {
        ...n,
        hasTickBoxes: !n.hasTickBoxes
      };
    }
    return n;
  });
  saveNotes();
  render();
}

function togglePin(id) {
  notes = notes.map(n => n.id === id ? { ...n, pinned: !n.pinned } : n);
  saveNotes();
  render();
}

function changeNoteColor(id, color) {
  notes = notes.map(n => n.id === id ? { ...n, color } : n);
  saveNotes();
  render();
}

function archiveNote(id) {
  notes = notes.map(n => n.id === id ? { ...n, archived: true } : n);
  saveNotes();
  render();
  updateHeaderText();
}

function addReminderToNote(id, reminderTimestamp) {
  notes = notes.map(n => n.id === id ? { ...n, reminder: reminderTimestamp } : n);
  saveNotes();
  render();
  if (currentEditingNoteId === id) {
    editorCurrentReminder = reminderTimestamp;
    updateEditorReminderDisplay();
  }
}

function openNoteEditor(noteId) {
  const note = notes.find(n => n.id === noteId);
  if (!note) return;
  
  currentEditingNoteId = noteId;
  editorTitle.value = note.title || "";
  editorSelectedColor = note.color || "#ffffff";
  editorIsPinned = note.pinned || false;
  editorCurrentReminder = note.reminder || null;
  editorHasTickBoxes = note.hasTickBoxes || false;
  editorChecklistItems = note.checklistItems ? [...note.checklistItems] : [];
  
  const modalContent = noteEditorModal.querySelector(".note-editor-modal");
  if (modalContent) {
    if (isDarkTheme && (editorSelectedColor === "#ffffff" || editorSelectedColor === "white" || editorSelectedColor === "rgb(255, 255, 255)")) {
      modalContent.style.background = "var(--bg)";
    } else if (isDarkTheme) {
      modalContent.style.background = editorSelectedColor;
      modalContent.style.filter = "brightness(0.7)";
    } else {
      modalContent.style.background = editorSelectedColor;
      modalContent.style.filter = "none";
    }
  }
  editorPinBtn.querySelector("span").style.color = editorIsPinned ? "#202124" : "#5f6368";
  
  if (editorHasTickBoxes) {
    editorContent.style.display = "none";
    editorChecklist.style.display = "block";
    if (editorChecklistItems.length === 0) {
      addEditorChecklistItem();
    } else {
      renderEditorChecklistItems();
    }
  } else {
    editorContent.value = note.content || "";
    editorContent.style.display = "block";
    editorChecklist.style.display = "none";
  }
  
  updateEditorReminderDisplay();
  updateEditorMeta(note);
  
  noteEditorModal.style.display = "flex";
  editorTitle.focus();
}

function closeNoteEditor() {
  saveNoteFromEditor();
  noteEditorModal.style.display = "none";
  currentEditingNoteId = null;
  editorTitle.value = "";
  editorContent.value = "";
  editorSelectedColor = "#ffffff";
  editorIsPinned = false;
  editorCurrentReminder = null;
  editorHasTickBoxes = false;
  editorChecklistItems = [];
  editorReminderDisplay.style.display = "none";
  editorMeta.style.display = "none";
  if (editorContent) editorContent.style.display = "block";
  if (editorChecklist) editorChecklist.style.display = "none";
  const modalContent = noteEditorModal.querySelector(".note-editor-modal");
  if (modalContent) {
    modalContent.style.background = isDarkTheme ? "var(--bg)" : "#ffffff";
    modalContent.style.filter = "none";
  }
}

function saveNoteFromEditor() {
  if (!currentEditingNoteId) return;
  
  const title = editorTitle.value.trim();
  const content = editorContent.value.trim();
  
  const filteredChecklistItems = editorHasTickBoxes 
    ? editorChecklistItems.filter(item => item.text.trim())
    : [];
  
  notes = notes.map(n => {
    if (n.id === currentEditingNoteId) {
      return {
        ...n,
        title: title || "",
        content: editorHasTickBoxes ? "" : content,
        color: editorSelectedColor,
        pinned: editorIsPinned,
        reminder: editorCurrentReminder,
        hasTickBoxes: editorHasTickBoxes,
        checklistItems: filteredChecklistItems,
        editedAt: Date.now()
      };
    }
    return n;
  });
  
  saveNotes();
  render();
}

function updateEditorReminderDisplay() {
  if (!editorCurrentReminder) {
    editorReminderDisplay.style.display = "none";
    return;
  }
  
  const reminderDate = new Date(editorCurrentReminder);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const reminderDay = new Date(reminderDate.getFullYear(), reminderDate.getMonth(), reminderDate.getDate());
  
  const diffDays = Math.floor((reminderDay - today) / (1000 * 60 * 60 * 24));
  const hours = reminderDate.getHours().toString().padStart(2, '0');
  const minutes = reminderDate.getMinutes().toString().padStart(2, '0');
  const timeStr = `${hours}:${minutes}`;
  
  let displayText = "";
  if (diffDays === 0) {
    displayText = `Today, ${timeStr}`;
  } else if (diffDays === 1) {
    displayText = `Tomorrow, ${timeStr}`;
  } else {
    displayText = `${reminderDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${timeStr}`;
  }
  
  editorReminderText.textContent = displayText;
  editorReminderDisplay.style.display = "flex";
}

function updateEditorMeta(note) {
  if (!note.reminder && !note.editedAt) {
    editorMeta.style.display = "none";
    return;
  }
  
  editorMeta.style.display = "flex";
  editorMeta.style.justifyContent = "space-between";
  editorMeta.style.alignItems = "center";
  editorMeta.style.padding = "8px 16px";
  editorMeta.style.fontSize = "12px";
  editorMeta.style.color = "var(--muted)";
  
  if (note.reminder) {
    const reminderDate = new Date(note.reminder);
    const formatted = reminderDate.toLocaleDateString("en-US", { 
      day: "numeric", 
      month: "short", 
      year: "numeric" 
    }) + ", " + reminderDate.toLocaleTimeString("en-US", { 
      hour: "2-digit", 
      minute: "2-digit",
      hour12: false
    });
    editorReminderInfo.innerHTML = `<span class="material-symbols-outlined" style="font-size:16px; vertical-align:middle;">check_circle</span> ${formatted}`;
  } else {
    editorReminderInfo.innerHTML = "";
  }
  
  if (note.editedAt) {
    const editedDate = new Date(note.editedAt);
    const formatted = editedDate.toLocaleDateString("en-US", { 
      day: "numeric", 
      month: "short", 
      year: "numeric" 
    });
    editorEditedInfo.textContent = `Edited at ${formatted}`;
  } else {
    editorEditedInfo.textContent = "";
  }
}

if (editorCloseBtn) {
  editorCloseBtn.addEventListener("click", closeNoteEditor);
}

if (editorPinBtn) {
  editorPinBtn.addEventListener("click", () => {
    editorIsPinned = !editorIsPinned;
    editorPinBtn.querySelector("span").style.color = editorIsPinned ? "#202124" : "#5f6368";
  });
}

if (editorColorBtn) {
  editorColorBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    editorColorPanel.classList.toggle("open");
  });
}

if (editorColorPanel) {
  editorColorPanel.addEventListener("click", (e) => {
    const btn = e.target.closest(".c");
    if (!btn) return;
    editorSelectedColor = btn.dataset.color;
    const modalContent = noteEditorModal.querySelector(".note-editor-modal");
    if (modalContent) {
      if (isDarkTheme && (editorSelectedColor === "#ffffff" || editorSelectedColor === "white" || editorSelectedColor === "rgb(255, 255, 255)")) {
        modalContent.style.background = "var(--bg)";
        modalContent.style.filter = "none";
      } else if (isDarkTheme) {
        modalContent.style.background = editorSelectedColor;
        modalContent.style.filter = "brightness(0.7)";
      } else {
        modalContent.style.background = editorSelectedColor;
        modalContent.style.filter = "none";
      }
    }
  });
}

if (editorReminderBtn) {
  editorReminderBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (currentEditingNoteId) {
      openNoteReminderModal(currentEditingNoteId, editorReminderBtn);
    }
  });
}

if (editorRemoveReminderBtn) {
  editorRemoveReminderBtn.addEventListener("click", () => {
    editorCurrentReminder = null;
    updateEditorReminderDisplay();
  });
}

if (editorArchiveBtn) {
  editorArchiveBtn.addEventListener("click", () => {
    if (currentEditingNoteId) {
      archiveNote(currentEditingNoteId);
      closeNoteEditor();
    }
  });
}

if (editorMoreBtn) {
  editorMoreBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (currentEditingNoteId) {
      openMoreMenu(currentEditingNoteId, editorMoreBtn);
    }
  });
}

if (noteEditorModal) {
  noteEditorModal.addEventListener("click", (e) => {
    if (e.target === noteEditorModal) {
      closeNoteEditor();
    }
  });
}

document.addEventListener("click", (e) => {
  if (editorColorPanel && !editorColorPanel.contains(e.target) && e.target !== editorColorBtn) {
    editorColorPanel.classList.remove("open");
  }
});

function renderEditorChecklistItems() {
  if (!editorChecklistItemsContainer) return;
  
  editorChecklistItemsContainer.innerHTML = editorChecklistItems.map(item => `
    <div class="checklist-item">
      <span class="material-symbols-outlined drag-handle">drag_indicator</span>
      <input type="checkbox" class="checklist-checkbox" ${item.checked ? 'checked' : ''} data-item-id="${item.id}">
      <input type="text" class="checklist-input" value="${escapeHtml(item.text)}" placeholder="List item" data-checklist-id="${item.id}">
      <button class="checklist-delete-btn" data-delete-id="${item.id}" title="Delete item">
        <span class="material-symbols-outlined">close</span>
      </button>
    </div>
  `).join("");
  
  editorChecklistItemsContainer.querySelectorAll(".checklist-checkbox").forEach(checkbox => {
    checkbox.addEventListener("change", (e) => {
      const id = e.target.dataset.itemId;
      const item = editorChecklistItems.find(i => i.id === id);
      if (item) {
        updateEditorChecklistItem(id, item.text, e.target.checked);
      }
    });
  });
  
  editorChecklistItemsContainer.querySelectorAll(".checklist-input").forEach(input => {
    input.addEventListener("input", (e) => {
      const id = e.target.dataset.checklistId;
      const item = editorChecklistItems.find(i => i.id === id);
      if (item) {
        updateEditorChecklistItem(id, e.target.value, item.checked);
      }
    });
    
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const id = e.target.dataset.checklistId;
        const index = editorChecklistItems.findIndex(i => i.id === id);
        if (index !== -1) {
          addEditorChecklistItem();
        }
      }
    });
  });
  
  editorChecklistItemsContainer.querySelectorAll(".checklist-delete-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = e.target.closest(".checklist-delete-btn").dataset.deleteId;
      removeEditorChecklistItem(id);
    });
  });
}

function addEditorChecklistItem(text = "", checked = false) {
  const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  editorChecklistItems.push({ id, text, checked });
  renderEditorChecklistItems();
  
  setTimeout(() => {
    const newInput = document.querySelector(`[data-checklist-id="${id}"]`);
    if (newInput) newInput.focus();
  }, 0);
}

function removeEditorChecklistItem(id) {
  editorChecklistItems = editorChecklistItems.filter(item => item.id !== id);
  renderEditorChecklistItems();
  
  if (editorChecklistItems.length === 0) {
    addEditorChecklistItem();
  }
}

function updateEditorChecklistItem(id, text, checked) {
  const item = editorChecklistItems.find(i => i.id === id);
  if (item) {
    item.text = text;
    item.checked = checked;
  }
}

if (editorAddListItemBtn) {
  editorAddListItemBtn.addEventListener("click", () => {
    addEditorChecklistItem();
  });
}

function openNoteReminderModal(noteId, button) {
  const existingMenu = document.getElementById("reminderDropdown");
  if (existingMenu) {
    existingMenu.remove();
  }
  
  currentNoteIdForReminder = noteId;
  const note = notes.find(n => n.id === noteId);
  
  let dateValue, timeValue;
  if (note && note.reminder) {
    const reminderDate = new Date(note.reminder);
    dateValue = reminderDate.toISOString().split('T')[0];
    const hours = reminderDate.getHours().toString().padStart(2, '0');
    const minutes = reminderDate.getMinutes().toString().padStart(2, '0');
    timeValue = `${hours}:${minutes}`;
  } else {
    const now = new Date();
    dateValue = now.toISOString().split('T')[0];
    const hours = (now.getHours() + 1).toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    timeValue = `${hours}:${minutes}`;
  }
  
  const menu = document.createElement("div");
  menu.id = "reminderDropdown";
  menu.className = "reminder-dropdown";
  
  const formattedDate = new Date(`${dateValue}T${timeValue}`).toLocaleDateString("en-US", { 
    day: "numeric", 
    month: "short", 
    year: "numeric" 
  });
  
  menu.innerHTML = `
    <div class="reminder-dropdown-header">
      <button class="reminder-back-btn" id="reminderDropdownBack">
        <span class="material-symbols-outlined">arrow_back</span>
      </button>
      <span class="reminder-dropdown-title">Select date and time</span>

    </div>
    <div class="reminder-dropdown-body">
      <div class="reminder-input-group">
        <label>Date</label>
        <div class="reminder-input-wrapper">
          <input type="date" id="reminderDropdownDate" value="${dateValue}" />
          <span class="reminder-date-display">${formattedDate}</span>
          <span class="material-symbols-outlined">arrow_drop_down</span>
        </div>
      </div>
      <div class="reminder-input-group">
        <label>Time</label>
        <div class="reminder-input-wrapper">
          <input type="time" id="reminderDropdownTime" value="${timeValue}" />
          <span class="reminder-time-display">${timeValue}</span>
          <span class="material-symbols-outlined">arrow_drop_down</span>
        </div>
      </div>
      <div class="reminder-input-group">
        <label>Repeat</label>
        <div class="reminder-input-wrapper">
          <select id="reminderDropdownRepeat">
            <option value="none">Doesn't repeat</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
          </select>
          <span class="reminder-repeat-display">Doesn't repeat</span>
          <span class="material-symbols-outlined">arrow_drop_down</span>
        </div>
      </div>
    </div>
    <div class="reminder-dropdown-footer">
      <button class="reminder-save-btn" id="reminderDropdownSave">Save</button>
    </div>
  `;
  
  const rect = button.getBoundingClientRect();
  menu.style.position = "fixed";
  menu.style.left = `${rect.right - 300}px`;
  menu.style.top = `${rect.bottom + 8}px`;
  menu.style.zIndex = "1000";
  
  document.body.appendChild(menu);
  
  const dateInput = menu.querySelector("#reminderDropdownDate");
  const timeInput = menu.querySelector("#reminderDropdownTime");
  const repeatSelect = menu.querySelector("#reminderDropdownRepeat");
  const dateDisplay = menu.querySelector(".reminder-date-display");
  const timeDisplay = menu.querySelector(".reminder-time-display");
  const repeatDisplay = menu.querySelector(".reminder-repeat-display");
  
  const updateDisplay = () => {
    if (dateInput.value && timeInput.value) {
      const date = new Date(`${dateInput.value}T${timeInput.value}`);
      const formattedDate = date.toLocaleDateString("en-US", { 
        day: "numeric", 
        month: "short", 
        year: "numeric" 
      });
      dateDisplay.textContent = formattedDate;
      timeDisplay.textContent = timeInput.value;
    }
    
    if (repeatSelect && repeatDisplay) {
      const selectedOption = repeatSelect.options[repeatSelect.selectedIndex];
      repeatDisplay.textContent = selectedOption.textContent;
    }
  };
  
  dateInput.addEventListener("change", updateDisplay);
  timeInput.addEventListener("change", updateDisplay);
  repeatSelect.addEventListener("change", updateDisplay);
  
  updateDisplay();
  
  menu.querySelector("#reminderDropdownBack").addEventListener("click", () => {
    menu.remove();
  });
  
  menu.querySelector("#reminderDropdownSave").addEventListener("click", () => {
    const date = dateInput.value;
    const time = timeInput.value;
    if (!date || !time) return;
    
    const reminderDateTime = new Date(`${date}T${time}`);
    addReminderToNote(noteId, reminderDateTime.getTime());
    menu.remove();
  });
  
  const closeMenu = (e) => {
    if (!menu.contains(e.target) && e.target !== button) {
      menu.remove();
      document.removeEventListener("click", closeMenu);
    }
  };
  
  setTimeout(() => {
    document.addEventListener("click", closeMenu);
  }, 0);
}

function updateReminderDisplay() {
  if (!noteReminderDate.value || !noteReminderTime.value) return;
  
  const date = new Date(`${noteReminderDate.value}T${noteReminderTime.value}`);
  const formattedDate = date.toLocaleDateString("en-US", { 
    day: "numeric", 
    month: "short", 
    year: "numeric" 
  });
  
  const [hours, minutes] = noteReminderTime.value.split(':');
  const formattedTime = `${hours}:${minutes}`;
  
  if (noteReminderDateDisplay) {
    noteReminderDateDisplay.textContent = formattedDate;
  }
  if (noteReminderTimeDisplay) {
    noteReminderTimeDisplay.textContent = formattedTime;
  }
  if (noteReminderRepeatDisplay && noteReminderRepeat) {
    const selectedOption = noteReminderRepeat.options[noteReminderRepeat.selectedIndex];
    noteReminderRepeatDisplay.textContent = selectedOption.textContent;
  }
}

function closeNoteReminderModal() {
  reminderModal.style.display = "none";
  currentNoteIdForReminder = null;
}

if (reminderModalBack) {
  reminderModalBack.addEventListener("click", closeNoteReminderModal);
}

if (saveNoteReminderBtn) {
  saveNoteReminderBtn.addEventListener("click", () => {
    if (!currentNoteIdForReminder) return;
    
    const date = noteReminderDate.value;
    const time = noteReminderTime.value;
    if (!date || !time) return;
    
    const reminderDateTime = new Date(`${date}T${time}`);
    addReminderToNote(currentNoteIdForReminder, reminderDateTime.getTime());
    closeNoteReminderModal();
  });
}

if (noteReminderDate) {
  noteReminderDate.addEventListener("change", updateReminderDisplay);
}

if (noteReminderTime) {
  noteReminderTime.addEventListener("change", updateReminderDisplay);
}

if (noteReminderRepeat) {
  noteReminderRepeat.addEventListener("change", updateReminderDisplay);
  if (noteReminderRepeatDisplay) {
    const selectedOption = noteReminderRepeat.options[noteReminderRepeat.selectedIndex];
    noteReminderRepeatDisplay.textContent = selectedOption.textContent;
  }
}

if (reminderModal) {
  reminderModal.addEventListener("click", (e) => {
    if (e.target === reminderModal) {
      closeNoteReminderModal();
    }
  });
}

if (viewToggleBtn) {
  viewToggleBtn.addEventListener("click", () => {
    isListView = !isListView;
    if (viewIcon) {
      viewIcon.textContent = isListView ? "view_module" : "view_agenda";
    }
    render();
  });
}

if (settingsBtn && settingsMenu) {
  settingsBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isOpen = settingsMenu.classList.contains("show");
    
    document.querySelectorAll(".settings-menu.show").forEach(menu => {
      if (menu !== settingsMenu) {
        menu.classList.remove("show");
      }
    });
    
    if (isOpen) {
      settingsMenu.classList.remove("show");
    } else {
      const rect = settingsBtn.getBoundingClientRect();
      settingsMenu.style.position = "fixed";
      settingsMenu.style.right = `${window.innerWidth - rect.right}px`;
      settingsMenu.style.top = `${rect.bottom + 8}px`;
      settingsMenu.classList.add("show");
    }
  });
  
  document.addEventListener("click", (e) => {
    if (!settingsMenu.contains(e.target) && e.target !== settingsBtn) {
      settingsMenu.classList.remove("show");
    }
  });
  
  const darkThemeBtn = settingsMenu.querySelector(".settings-menu-item:nth-child(2)");
  if (darkThemeBtn) {
    darkThemeBtn.addEventListener("click", () => {
      toggleDarkTheme();
      settingsMenu.classList.remove("show");
    });
  }
}

function loadTheme() {
  const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
  if (savedTheme === "dark") {
    isDarkTheme = true;
    document.body.classList.add("dark-theme");
    updateDarkThemeButton();
  }
}

function toggleDarkTheme() {
  isDarkTheme = !isDarkTheme;
  if (isDarkTheme) {
    document.body.classList.add("dark-theme");
    localStorage.setItem(THEME_STORAGE_KEY, "dark");
  } else {
    document.body.classList.remove("dark-theme");
    localStorage.setItem(THEME_STORAGE_KEY, "light");
  }
  updateDarkThemeButton();
  
  if (currentEditingNoteId) {
    const modalContent = noteEditorModal.querySelector(".note-editor-modal");
    if (modalContent) {
      if (isDarkTheme && (editorSelectedColor === "#ffffff" || editorSelectedColor === "white" || editorSelectedColor === "rgb(255, 255, 255)")) {
        modalContent.style.background = "var(--bg)";
        modalContent.style.filter = "none";
      } else if (isDarkTheme) {
        modalContent.style.background = editorSelectedColor;
        modalContent.style.filter = "brightness(0.7)";
      } else {
        modalContent.style.background = editorSelectedColor;
        modalContent.style.filter = "none";
      }
    }
  }
}

function updateDarkThemeButton() {
  const darkThemeBtn = settingsMenu?.querySelector(".settings-menu-item:nth-child(2)");
  if (darkThemeBtn) {
    darkThemeBtn.textContent = isDarkTheme ? "Disable dark theme" : "Enable dark theme";
  }
}

loadTheme();

// Feature 1: Sort Notes - Event listener for sort dropdown
if (sortSelect) {
  sortSelect.addEventListener("change", (e) => {
    currentSortOption = e.target.value;
    render(); // Re-render notes with new sort order
  });
}

function openNoteColorPicker(noteId, button) {
  const existingPicker = document.getElementById("noteColorPicker");
  if (existingPicker) {
    existingPicker.remove();
  }
  
  const note = notes.find(n => n.id === noteId);
  if (!note) return;
  
  const colors = [
    "#ffffff", "#faafa8", "#f39f76", "#fff8b8", "#e2f6d3",
    "#b4ddd3", "#d4e4ed", "#aeccdc", "#d3bfdb"
  ];
  
  const colorPicker = document.createElement("div");
  colorPicker.id = "noteColorPicker";
  colorPicker.className = "note-color-picker";
  colorPicker.innerHTML = colors.map(color => `
    <button class="color-option ${note.color === color ? 'active' : ''}" 
            data-color="${color}" 
            style="background:${color}; border:${color === '#ffffff' ? '1px solid #e0e0e0' : 'none'}"></button>
  `).join("");
  
  const rect = button.getBoundingClientRect();
  colorPicker.style.position = "fixed";
  colorPicker.style.left = `${rect.left}px`;
  colorPicker.style.top = `${rect.bottom + 8}px`;
  colorPicker.style.zIndex = "1000";
  
  document.body.appendChild(colorPicker);
  
  colorPicker.querySelectorAll(".color-option").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const selectedColor = btn.dataset.color;
      changeNoteColor(noteId, selectedColor);
      colorPicker.remove();
    });
  });
  
  const closePicker = (e) => {
    if (!colorPicker.contains(e.target) && e.target !== button) {
      colorPicker.remove();
      document.removeEventListener("click", closePicker);
    }
  };
  
  setTimeout(() => {
    document.addEventListener("click", closePicker);
  }, 0);
}

function render() {
  const q = searchInput.value.trim().toLowerCase();

  if (activeTab === "archive" || activeTab === "bin") {
    if (composer) composer.style.display = "none";
  } else {
    if (composer) composer.style.display = "block";
  }

  let filtered = notes.filter(n => {
    if (activeTab !== "bin" && n.deleted) return false;
    
    if (activeTab === "reminders") {
      if (!n.reminder || n.archived || n.deleted) return false;
      const reminderTimestamp = typeof n.reminder === 'number' ? n.reminder : new Date(n.reminder).getTime();
      const now = Date.now();
      if (!reminderTimestamp || reminderTimestamp <= now) return false;
    } else if (activeTab === "archive") {
      if (!n.archived || n.deleted) return false;
    } else if (activeTab === "bin") {
      if (!n.deleted) return false;
    } else if (selectedLabelId) {
      if (!n.labels || !n.labels.includes(selectedLabelId) || n.archived || n.deleted) return false;
    } else {
      if (n.archived || n.deleted) return false;
    }
    
    if (q) {
    return (n.title || "").toLowerCase().includes(q) ||
           (n.content || "").toLowerCase().includes(q);
    }
    
    return true;
  });

  if (activeTab === "archive") {
    if (filtered.length === 0) {
      emptyState.style.display = "flex";
      emptyIcon.textContent = "archive";
      emptyText.textContent = "No archived notes";
      pinnedTitle.hidden = true;
      othersTitle.hidden = true;
      pinnedGrid.innerHTML = "";
      notesGrid.innerHTML = "";
      return;
    } else {
      emptyState.style.display = "none";
    }
  } else if (activeTab === "bin") {
    if (filtered.length === 0) {
      emptyState.style.display = "flex";
      emptyIcon.textContent = "delete";
      emptyText.textContent = "No notes in bin";
      pinnedTitle.hidden = true;
      othersTitle.hidden = true;
      pinnedGrid.innerHTML = "";
      notesGrid.innerHTML = "";
      return;
    } else {
      emptyState.style.display = "none";
    }
  } else if (selectedLabelId) {
    if (filtered.length === 0) {
      emptyState.style.display = "flex";
      emptyIcon.textContent = "label";
      emptyText.textContent = "No notes with this label yet";
      pinnedTitle.hidden = true;
      othersTitle.hidden = true;
      pinnedGrid.innerHTML = "";
      notesGrid.innerHTML = "";
      return;
    } else {
      emptyState.style.display = "none";
    }
  } else if (activeTab === "reminders") {
    if (filtered.length === 0) {
      emptyState.style.display = "flex";
      emptyIcon.textContent = "notifications";
      emptyText.textContent = "Notes with upcoming reminders appear here";
      pinnedTitle.hidden = true;
      othersTitle.hidden = true;
      pinnedGrid.innerHTML = "";
      notesGrid.innerHTML = "";
      return;
    } else {
      emptyState.style.display = "none";
    }
  } else {
    emptyState.style.display = "none";
  }

  const shouldCategorize = activeTab === "notes" && !selectedLabelId;
  
  const notesArea = document.querySelector(".notes-area");
  if (isListView) {
    pinnedGrid.classList.add("notes-list");
    notesGrid.classList.add("notes-list");
    pinnedGrid.classList.remove("notes-grid");
    notesGrid.classList.remove("notes-grid");
    if (notesArea) notesArea.classList.add("list-view");
  } else {
    pinnedGrid.classList.add("notes-grid");
    notesGrid.classList.add("notes-grid");
    pinnedGrid.classList.remove("notes-list");
    notesGrid.classList.remove("notes-list");
    if (notesArea) notesArea.classList.remove("list-view");
  }
  
  // Feature 1: Sort Notes - Apply sorting to filtered notes
  const sortedNotes = sortNotes(filtered);
  
  if (shouldCategorize) {
  const pinned = sortedNotes.filter(n => n.pinned);
  const others = sortedNotes.filter(n => !n.pinned);

  pinnedTitle.hidden = pinned.length === 0;
  othersTitle.hidden = others.length === 0;
  
  // Feature 2: Note Count Display - Update count badges
  if (pinnedCount) pinnedCount.textContent = `(${pinned.length})`;
  if (othersCount) othersCount.textContent = `(${others.length})`;

  pinnedGrid.innerHTML = pinned.map(noteCard).join("");
  notesGrid.innerHTML = others.map(noteCard).join("");
  } else {
    pinnedTitle.hidden = true;
    othersTitle.hidden = true;
    pinnedGrid.innerHTML = "";
    notesGrid.innerHTML = sortedNotes.map(noteCard).join("");
    // Feature 2: Note Count Display - Clear counts when not categorizing
    if (pinnedCount) pinnedCount.textContent = "";
    if (othersCount) othersCount.textContent = "";
  }

  [...document.querySelectorAll(".note")].forEach(noteEl => {
    const noteId = noteEl.dataset.noteId;
    if (noteId) {
      noteEl.style.cursor = "pointer";
      noteEl.addEventListener("click", (e) => {
        if (!e.target.closest(".note-actions") && !e.target.closest(".note-reminder") && !e.target.closest(".note-label") && !e.target.closest(".note-pin-btn")) {
          openNoteEditor(noteId);
        }
      });
    }
  });

  [...document.querySelectorAll("[data-color]")].forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const noteId = btn.dataset.color;
      openNoteColorPicker(noteId, btn);
    });
  });
  [...document.querySelectorAll("[data-reminder]")].forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const noteId = btn.dataset.reminder;
      openNoteReminderModal(noteId, btn);
    });
  });
  [...document.querySelectorAll("[data-archive]")].forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const noteId = btn.dataset.archive;
      archiveNote(noteId);
    });
  });
  [...document.querySelectorAll("[data-more]")].forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const noteId = btn.dataset.more;
      openMoreMenu(noteId, btn);
    });
  });
  [...document.querySelectorAll("[data-pin]")].forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const noteId = btn.dataset.pin;
      togglePin(noteId);
    });
  });
}

function noteCard(n) {
  const title = escapeHtml(n.title || "");
  const content = escapeHtml(n.content || "");
  const pinColor = n.pinned ? "#202124" : "#5f6368";
  
  let reminderHtml = "";
  if (n.reminder) {
    const reminderDate = new Date(n.reminder);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const reminderDay = new Date(reminderDate.getFullYear(), reminderDate.getMonth(), reminderDate.getDate());
    
    const diffDays = Math.floor((reminderDay - today) / (1000 * 60 * 60 * 24));
    let reminderText = "";
    
    const hours = reminderDate.getHours().toString().padStart(2, '0');
    const minutes = reminderDate.getMinutes().toString().padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    
    if (diffDays === 0) {
      reminderText = `Today, ${timeStr}`;
    } else if (diffDays === 1) {
      reminderText = `Tomorrow, ${timeStr}`;
    } else {
      reminderText = `${reminderDate.toLocaleDateString("en-US", { month: "short", day: "numeric" })}, ${timeStr}`;
    }
    
    reminderHtml = `
      <div class="note-reminder">
        <span class="material-symbols-outlined">check_circle</span>
        <span>${escapeHtml(reminderText)}</span>
      </div>
    `;
  }
  
  let labelsHtml = "";
  if (n.labels && n.labels.length > 0) {
    const noteLabels = labels.filter(l => n.labels.includes(l.id));
    if (noteLabels.length > 0) {
      labelsHtml = `
        <div class="note-labels">
          ${noteLabels.map(label => `
            <span class="note-label">${escapeHtml(label.name)}</span>
          `).join("")}
        </div>
      `;
    }
  }
  
  let contentHtml = "";
  if (n.hasTickBoxes && n.checklistItems && n.checklistItems.length > 0) {
    contentHtml = `
      <div class="note-checklist">
        ${n.checklistItems.map(item => `
          <div class="note-checklist-item">
            <input type="checkbox" ${item.checked ? 'checked' : ''} disabled>
            <span class="${item.checked ? 'checked' : ''}">${escapeHtml(item.text)}</span>
          </div>
        `).join("")}
      </div>
    `;
  } else if (content) {
    contentHtml = `<p>${content}</p>`;
  }

  return `
    <div class="note" style="background:${n.color}" data-note-id="${n.id}">
      <button class="note-pin-btn" data-pin="${n.id}" title="${n.pinned ? 'Unpin' : 'Pin'}">
        <span class="material-symbols-outlined" style="color:${pinColor};">push_pin</span>
      </button>
      ${title ? `<h4>${title}</h4>` : ""}
      ${contentHtml}
      ${reminderHtml}
      ${labelsHtml}

      <div class="note-actions">
        <button class="small-btn" data-color="${n.id}" title="Background options">
          <span class="material-symbols-outlined">palette</span>
        </button>
        <button class="small-btn" data-reminder="${n.id}" title="Remind me">
          <span class="material-symbols-outlined">notifications</span>
        </button>
        <button class="small-btn" data-collaborator="${n.id}" title="Collaborator">
          <span class="material-symbols-outlined">person_add</span>
        </button>
        <button class="small-btn" data-image="${n.id}" title="Add image">
          <span class="material-symbols-outlined">image</span>
        </button>
        <button class="small-btn" data-archive="${n.id}" title="Archive">
          <span class="material-symbols-outlined">archive</span>
        </button>
        <button class="small-btn" data-more="${n.id}" title="More">
          <span class="material-symbols-outlined">more_vert</span>
        </button>
      </div>
    </div>
  `;
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}
function loadNotes() {
  try {
    const loaded = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    return loaded.map(note => ({
      ...note,
      archived: note.archived !== undefined ? note.archived : false,
      deleted: note.deleted !== undefined ? note.deleted : false,
      labels: note.labels || []
    }));
  } catch {
    return [];
  }
}

function escapeHtml(str){
  return str
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#039;");
}

function loadLabels() {
  try {
    return JSON.parse(localStorage.getItem(LABELS_STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveLabels() {
  localStorage.setItem(LABELS_STORAGE_KEY, JSON.stringify(labels));
}

function openLabelsModal() {
  labelsModal.style.display = "flex";
  renderLabels();
  newLabelInput.value = "";
  newLabelInput.focus();
}

function closeLabelsModalFunc() {
  labelsModal.style.display = "none";
  editingLabelId = null;
  newLabelInput.value = "";
}

closeLabelsModal.addEventListener("click", closeLabelsModalFunc);
doneLabelsBtn.addEventListener("click", closeLabelsModalFunc);

labelsModal.addEventListener("click", (e) => {
  if (e.target === labelsModal) {
    closeLabelsModalFunc();
  }
});

newLabelInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    createLabel();
  }
});

createLabelBtn.addEventListener("click", createLabel);

function createLabel() {
  const labelName = newLabelInput.value.trim();
  if (!labelName) return;
  
  if (labels.some(l => l.name.toLowerCase() === labelName.toLowerCase())) {
    return;
  }
  
  const newLabel = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    name: labelName
  };
  
  labels.push(newLabel);
  saveLabels();
  renderLabels();
  renderSidebarLabels();
  newLabelInput.value = "";
}

function renderLabels() {
  if (labels.length === 0) {
    labelsList.innerHTML = "";
    return;
  }
  
  labelsList.innerHTML = labels.map(label => {
    const isEditing = editingLabelId === label.id;
    return `
      <div class="label-item ${isEditing ? 'editing' : ''}" data-label-id="${label.id}">
        <span class="material-symbols-outlined label-icon">label</span>
        <span class="label-name">${escapeHtml(label.name)}</span>
        <input type="text" class="label-edit-input" value="${escapeHtml(label.name)}" />
        <button class="label-edit-btn" data-edit="${label.id}" title="Edit label">
          <span class="material-symbols-outlined">edit</span>
        </button>
        <button class="label-delete-btn" data-delete="${label.id}" title="Delete label">
          <span class="material-symbols-outlined">delete</span>
        </button>
      </div>
    `;
  }).join("");
  
  document.querySelectorAll("[data-edit]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const labelId = btn.dataset.edit;
      editingLabelId = labelId;
      renderLabels();
      const editInput = document.querySelector(`[data-label-id="${labelId}"] .label-edit-input`);
      if (editInput) {
        editInput.focus();
        editInput.select();
      }
    });
  });
  
  document.querySelectorAll("[data-delete]").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const labelId = btn.dataset.delete;
      labels = labels.filter(l => l.id !== labelId);
      if (selectedLabelId === labelId) {
        selectedLabelId = null;
      }
      saveLabels();
      renderLabels();
      renderSidebarLabels();
      if (selectedLabelId === labelId) {
        activeTab = "notes";
        render();
      }
    });
  });
  
  document.querySelectorAll(".label-edit-input").forEach(input => {
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        const labelId = input.closest(".label-item").dataset.labelId;
        const newName = input.value.trim();
        if (newName && !labels.some(l => l.id !== labelId && l.name.toLowerCase() === newName.toLowerCase())) {
          labels = labels.map(l => l.id === labelId ? { ...l, name: newName } : l);
          saveLabels();
          editingLabelId = null;
          renderLabels();
          renderSidebarLabels();
        }
      }
      if (e.key === "Escape") {
        editingLabelId = null;
        renderLabels();
      }
    });
    
    input.addEventListener("blur", () => {
      const labelId = input.closest(".label-item").dataset.labelId;
      const newName = input.value.trim();
      if (newName && !labels.some(l => l.id !== labelId && l.name.toLowerCase() === newName.toLowerCase())) {
        labels = labels.map(l => l.id === labelId ? { ...l, name: newName } : l);
        saveLabels();
      }
      editingLabelId = null;
      renderLabels();
      renderSidebarLabels();
    });
  });
}

function renderSidebarLabels() {
  if (!labelsContainer) return;
  
  if (labels.length === 0) {
    labelsContainer.innerHTML = "";
    return;
  }
  
  labelsContainer.innerHTML = labels.map(label => {
    const isActive = selectedLabelId === label.id;
    return `
      <button class="side-item ${isActive ? 'active' : ''}" data-label-id="${label.id}">
        <span class="material-symbols-outlined">label</span>
        <span class="side-text">${escapeHtml(label.name)}</span>
      </button>
    `;
  }).join("");
  
  labelsContainer.querySelectorAll("[data-label-id]").forEach(btn => {
    btn.addEventListener("click", () => {
      const allSideItems = document.querySelectorAll(".side-item");
      allSideItems.forEach(i => i.classList.remove("active"));
      btn.classList.add("active");
      
      selectedLabelId = btn.dataset.labelId;
      activeTab = "notes";
      render();
      updateHeaderText();
    });
  });
}

// Feature 1: Sort Notes - Function to sort notes based on selected option
function sortNotes(notesArray) {
  const sorted = [...notesArray];
  
  switch (currentSortOption) {
    case "date-desc":
      // Sort by creation date, newest first
      sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      break;
    case "date-asc":
      // Sort by creation date, oldest first
      sorted.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      break;
    case "title-asc":
      // Sort by title alphabetically A-Z
      sorted.sort((a, b) => {
        const titleA = (a.title || "").toLowerCase();
        const titleB = (b.title || "").toLowerCase();
        return titleA.localeCompare(titleB);
      });
      break;
    case "title-desc":
      // Sort by title alphabetically Z-A
      sorted.sort((a, b) => {
        const titleA = (a.title || "").toLowerCase();
        const titleB = (b.title || "").toLowerCase();
        return titleB.localeCompare(titleA);
      });
      break;
    default:
      // Default: newest first
      sorted.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  }
  
  return sorted;
}

function updateHeaderText() {
  if (!brandText) return;
  
  if (selectedLabelId) {
    const selectedLabel = labels.find(l => l.id === selectedLabelId);
    if (selectedLabel) {
      brandText.textContent = selectedLabel.name;
      return;
    }
  }
  
  if (activeTab === "reminders") {
    brandText.textContent = "Reminders";
  } else if (activeTab === "archive") {
    brandText.textContent = "Archive";
  } else if (activeTab === "bin") {
    brandText.textContent = "Bin";
  } else {
    brandText.textContent = "Keep";
  }
}
