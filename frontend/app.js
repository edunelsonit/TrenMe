const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const fallbackSubjects = [
  "204001 - CHRISTIAN RELIGIOUS STUDIES",
  "204002 - GEOGRAPHY",
  "301001 - ENGLISH LANGUAGE",
  "402001 - GENERAL MATHEMATICS",
  "506002 - BIOLOGY",
  "513001 - PHYSICS",
  "518001 - CHEMISTRY",
  "620002 - ECONOMICS"
];
let available = [...fallbackSubjects];

const selected = [];
let activeSubjectList = "available";
let activeSubject = "";

function showView(viewId) {
  $$(".view").forEach((view) => view.classList.remove("active-view"));
  $(viewId).classList.add("active-view");
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("show"), 2600);
}

function renderSubjects() {
  $("#availableSubjects").innerHTML = available.map((subject) =>
    `<div class="subject-option" data-subject="${subject}">${subject}</div>`
  ).join("");
  $("#selectedSubjects").innerHTML = selected.map((subject) =>
    `<div class="subject-option" data-subject="${subject}">${subject}</div>`
  ).join("");
  $("#subjectCount").textContent = `${selected.length} selected`;
  $("#subjectStatus").textContent = selected.length
    ? `${selected.length} subject${selected.length === 1 ? "" : "s"} selected`
    : "Select at least one subject";
  bindSubjectClicks();
}

function bindSubjectClicks() {
  $$(".subject-option").forEach((item) => {
    item.addEventListener("click", () => {
      $$(".subject-option").forEach((option) => option.classList.remove("selected"));
      item.classList.add("selected");
      activeSubject = item.dataset.subject;
      activeSubjectList = item.closest("#selectedSubjects") ? "selected" : "available";
    });
  });
}

renderSubjects();

async function loadDatabaseState() {
  try {
    const response = await fetch("/api/state");
    if (!response.ok) throw new Error("Database API unavailable");
    const state = await response.json();
    if (state.school) {
      const school = state.school;
      $(".school-banner strong").textContent = `${school.Location || ""} ${school.SchoolAddress || ""}`.trim();
      $(".school-banner span").textContent =
        `${school.SchoolNo} · ${school.Location || "Nigeria"} · ${state.session?.AcademicSession || "Practice session"}`;
      $("#dashboardUser").textContent = school.UserId || "GEMKROOK";
      $("#dashboardSession").textContent =
        `For Candidates from ${state.session?.AcademicSession || "2025 / 2026 Academic Session"}`;
    }
    if (state.subjects?.length) {
      available = state.subjects.map((subject) =>
        `${subject.SubjectCode} - ${subject.SubjectName}`
      );
      renderSubjects();
    }
  } catch (error) {
    showToast("Using offline prototype data");
  }
}

loadDatabaseState();

$$(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    $$(".nav-item").forEach((nav) => nav.classList.remove("active"));
    item.classList.add("active");
    const view = item.dataset.view;
    if (view === "practice") showView("#dashboardView");
    if (view === "subjects") showView("#subjectsView");
    if (["students", "reports"].includes(view)) {
      $("#placeholderTitle").textContent = item.textContent.trim();
      showView("#placeholderView");
    }
  });
});

$$("[data-open]").forEach((button) => {
  button.addEventListener("click", () => {
    const destination = button.dataset.open;
    if (destination === "practice") showView("#practiceView");
    if (destination === "subjects") showView("#subjectsView");
    if (destination === "reports") {
      $("#placeholderTitle").textContent = "Reports";
      showView("#placeholderView");
    }
  });
});

$$("[data-back-practice]").forEach((button) => {
  button.addEventListener("click", () => showView("#practiceView"));
});

$("#assistantToggle").addEventListener("click", () => {
  $("#assistantPanel").style.display = "flex";
});

$("#closeAssistant").addEventListener("click", () => {
  $("#assistantPanel").style.display = "none";
});

function speak(text) {
  if (!("speechSynthesis" in window)) {
    showToast("Voice playback is not available in this browser");
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 0.92;
  window.speechSynthesis.speak(utterance);
}

$("#voiceToggle").addEventListener("click", () => {
  speak("Step two: enter the student's bio data. Check the surname, first name, date of birth and guardian phone number, then continue to subject selection.");
});

function addChatMessage(text, sender) {
  const message = document.createElement("div");
  message.className = `chat-message ${sender}`;
  message.textContent = text;
  $("#chatMessages").appendChild(message);
  $("#chatMessages").scrollTop = $("#chatMessages").scrollHeight;
}

function answerAssistant(question) {
  const normalized = question.toLowerCase();
  let answer = "For this step, enter the student's details exactly as they appear on official documents. The marked fields are required.";
  if (normalized.includes("date") || normalized.includes("birth")) {
    answer = "Use the student's actual date of birth. Confirm it against the official birth or school record before saving.";
  } else if (normalized.includes("phone") || normalized.includes("guardian")) {
    answer = "Enter the guardian or parent's active phone number. Keep it in the international or a locally recognizable Nigerian phone format.";
  } else if (normalized.includes("subject")) {
    answer = "After saving the profile, continue to subject selection. Choose subjects from the available list and add them to the selected list.";
  } else if (normalized.includes("name")) {
    answer = "Use the surname, first name and other name fields without abbreviations unless the official document uses one.";
  }
  addChatMessage(answer, "assistant");
  speak(answer);
}

$("#sendMessage").addEventListener("click", () => {
  const input = $("#assistantInput");
  const question = input.value.trim();
  if (!question) return;
  addChatMessage(question, "user");
  input.value = "";
  window.setTimeout(() => answerAssistant(question), 350);
});

$("#assistantInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") $("#sendMessage").click();
});

$("#micButton").addEventListener("click", () => {
  if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
    showToast("Voice input is not available in this browser");
    return;
  }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new Recognition();
  recognition.lang = "en-NG";
  recognition.onresult = (event) => {
    $("#assistantInput").value = event.results[0][0].transcript;
  };
  recognition.start();
});

function validateForm() {
  let invalidCount = 0;
  $$(".form-grid [required]").forEach((field) => {
    const invalid = !field.value.trim();
    field.classList.toggle("invalid", invalid);
    const error = field.parentElement.querySelector(".error");
    if (error) error.textContent = invalid ? "This field is required" : "";
    if (invalid) invalidCount++;
  });
  $("#formStatus").innerHTML = `<b>${invalidCount}</b> field${invalidCount === 1 ? "" : "s"} need attention`;
  return invalidCount === 0;
}

$("#studentForm").addEventListener("input", (event) => {
  if (event.target.classList.contains("invalid") && event.target.value.trim()) {
    event.target.classList.remove("invalid");
    const error = event.target.parentElement.querySelector(".error");
    if (error) error.textContent = "";
  }
});

$("#studentForm").onsubmit = (event) => {
  event.preventDefault();
  if (!validateForm()) {
    showToast("Complete the required student details");
    return;
  }
  localStorage.setItem("trenme-student-draft", JSON.stringify(Object.fromEntries(new FormData(event.target))));
  showView("#subjectsView");
  $(".nav-item.active")?.classList.remove("active");
  $$(".progress-step").forEach((step) => step.classList.remove("current"));
  $(".progress-step[data-step='3']").classList.add("current");
  speak("Step three: select the student's subjects. Choose subjects from the available list and add them to the selected list.");
};

$("#saveDraft").addEventListener("click", () => {
  const draft = Object.fromEntries(new FormData($("#studentForm")));
  localStorage.setItem("trenme-student-draft", JSON.stringify(draft));
  showToast("Draft saved on this device");
});

$("#changeSchool").addEventListener("click", () => showToast("School change is disabled in this practice session"));

$("#addSubject").addEventListener("click", () => {
  if (!activeSubject || activeSubjectList !== "available") {
    showToast("Select a subject from the available list");
    return;
  }
  const index = available.indexOf(activeSubject);
  if (index >= 0) available.splice(index, 1);
  selected.push(activeSubject);
  activeSubject = "";
  renderSubjects();
});

$("#removeSubject").addEventListener("click", () => {
  if (!activeSubject || activeSubjectList !== "selected") {
    showToast("Select a subject from the selected list");
    return;
  }
  const index = selected.indexOf(activeSubject);
  if (index >= 0) selected.splice(index, 1);
  available.push(activeSubject);
  activeSubject = "";
  renderSubjects();
});

$("#continueConfirm").addEventListener("click", () => {
  if (!selected.length) {
    showToast("Add at least one subject before continuing");
    return;
  }
  const draft = JSON.parse(localStorage.getItem("trenme-student-draft") || "{}");
  $("#summaryName").textContent = `${draft.surname || "John"} ${draft.firstName || "Doe"} ${draft.otherName || "Jane"}`;
  $("#summarySubjects").textContent = `${selected.length}`;
  $("#summaryReference").textContent = `254351113${String(Math.floor(Math.random() * 900) + 100)}`;
  showView("#confirmationView");
  $$(".progress-step").forEach((step, index) => {
    step.classList.remove("current");
    if (index < 3) step.classList.add("complete");
  });
  speak("Task complete. The practice student record has been saved locally. No live WAEC system was contacted.");
});

$("#restartTask").addEventListener("click", () => {
  $("#studentForm").reset();
  showView("#practiceView");
  showToast("Practice task restarted");
});

$("#registerAnother").addEventListener("click", () => {
  selected.splice(0);
  available.splice(0, available.length,
    "204001 - CHRISTIAN RELIGIOUS STUDIES",
    "204002 - GEOGRAPHY",
    "301001 - ENGLISH LANGUAGE",
    "402001 - GENERAL MATHEMATICS",
    "506002 - BIOLOGY",
    "513001 - PHYSICS",
    "518001 - CHEMISTRY",
    "620002 - ECONOMICS"
  );
  renderSubjects();
  showView("#practiceView");
});

$("#viewReport").addEventListener("click", () => {
  $("#placeholderTitle").textContent = "Reports";
  showView("#placeholderView");
});
