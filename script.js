let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
let rewards = JSON.parse(localStorage.getItem("rewards") || `["Movie","Ice cream","Gaming"]`);
let punishments = JSON.parse(localStorage.getItem("punishments") || `["Running 2 km","Cycling 5 km"]`);
let streakData = JSON.parse(localStorage.getItem("streakData") || "{}");

const quotes = [
  "Small steps every day!",
  "Consistency beats intensity.",
  "Focus on progress, not perfection.",
  "Believe in yourself!",
  "You can do this!"
];
document.getElementById("quote").innerText =
  quotes[Math.floor(Math.random() * quotes.length)];

function saveData() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  localStorage.setItem("rewards", JSON.stringify(rewards));
  localStorage.setItem("punishments", JSON.stringify(punishments));
  localStorage.setItem("streakData", JSON.stringify(streakData));
}

function addTask() {
  const text = document.getElementById("taskInput").value.trim();
  const category = document.getElementById("category").value;
  const deadline = document.getElementById("deadline").value;
  if (!text || !deadline) {
    alert("Please enter task and deadline.");
    return;
  }
  tasks.push({ text, category, deadline, done: false });
  document.getElementById("taskInput").value = "";
  saveData();
  renderTasks();
}

function toggleTask(index) {
  tasks[index].done = !tasks[index].done;
  saveData();
  renderTasks();
}

function deleteTask(index) {
  tasks.splice(index, 1);
  saveData();
  renderTasks();
}

function groupByDate(taskList) {
  const grouped = {};
  taskList.forEach((t, i) => {
    if (!grouped[t.deadline]) grouped[t.deadline] = [];
    grouped[t.deadline].push({ ...t, index: i });
  });
  return grouped;
}

function getLocalDate() {
  const d = new Date();
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}

function renderTodayTasks() {
  const today = getLocalDate();
  document.getElementById("todayHeading").innerText = `Today's Plan (${today})`;

  const todayEl = document.getElementById("todayTasks");
  const todayList = tasks.filter(t => t.deadline === today);

  todayEl.innerHTML = "";
  if (todayList.length === 0) {
    todayEl.innerHTML = "<li>No tasks for today!</li>";
    return;
  }

  todayList.forEach(t => {
    const li = document.createElement("li");
    li.textContent = `${t.text} (${t.category})`;
    if (t.done) li.style.textDecoration = "line-through";
    todayEl.appendChild(li);
  });
}

function renderTasks() {
  const container = document.getElementById("tasksContainer");
  const searchDate = document.getElementById("searchDate").value;
  const filtered = searchDate
    ? tasks.filter(t => t.deadline === searchDate)
    : tasks;

  const grouped = groupByDate(filtered);
  container.innerHTML = "";

  Object.keys(grouped)
    .sort()
    .forEach(date => {
      const h2 = document.createElement("h2");
      h2.innerText = date;
      container.appendChild(h2);

      const ul = document.createElement("ul");
      grouped[date].forEach(task => {
        const li = document.createElement("li");
        if (task.done) li.classList.add("done");

        const topLine = document.createElement("div");
        topLine.className = "top-line";

        const span = document.createElement("span");
        span.textContent = task.text;
        span.className = "task-text";
        span.onclick = () => toggleTask(task.index);

        const del = document.createElement("span");
        del.textContent = "×";
        del.className = "delete";
        del.onclick = () => deleteTask(task.index);

        topLine.appendChild(span);
        topLine.appendChild(del);

        const meta = document.createElement("div");
        meta.className = "meta";
        meta.textContent = `${task.category}`;

        li.appendChild(topLine);
        li.appendChild(meta);
        ul.appendChild(li);
      });

      container.appendChild(ul);
    });

  renderTodayTasks();
}

function toggleDarkMode() {
  document.body.classList.toggle("dark");
}

function openPanel() {
  document.getElementById("panel").style.display = "flex";
  const rewardList = document.getElementById("rewardList");
  const punishmentList = document.getElementById("punishmentList");
  rewardList.innerHTML = "";
  punishmentList.innerHTML = "";

  rewards.forEach((r, i) => {
    const li = document.createElement("li");
    li.textContent = r;
    li.onclick = () => {
      rewards.splice(i, 1);
      saveData();
      openPanel();
    };
    rewardList.appendChild(li);
  });

  punishments.forEach((p, i) => {
    const li = document.createElement("li");
    li.textContent = p;
    li.onclick = () => {
      punishments.splice(i, 1);
      saveData();
      openPanel();
    };
    punishmentList.appendChild(li);
  });
}

function closePanel() {
  document.getElementById("panel").style.display = "none";
}

function addCustomItem(type) {
  if (type === "reward") {
    const val = document.getElementById("newReward").value.trim();
    if (val) rewards.push(val);
    document.getElementById("newReward").value = "";
  } else {
    const val = document.getElementById("newPunishment").value.trim();
    if (val) punishments.push(val);
    document.getElementById("newPunishment").value = "";
  }
  saveData();
  openPanel();
}

function openModal() {
  document.getElementById("modal").style.display = "flex";
  renderChart();
}

function closeModal() {
  document.getElementById("modal").style.display = "none";
}

function renderChart() {
  const ctx = document.getElementById("streakChart");
  const labels = Object.keys(streakData);
  const data = Object.values(streakData);
  new Chart(ctx, {
    type: "bar",
    data: { labels, datasets: [{ label: "Completed %", data, backgroundColor: "#4CAF50" }] },
    options: { scales: { y: { beginAtZero: true, max: 100 } } }
  });
}

renderTasks();