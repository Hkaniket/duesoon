const KEY = "duesoon-tasks";
const $ = id => document.getElementById(id);
let tasks = [];
try { tasks = JSON.parse(localStorage.getItem(KEY)) || []; } catch {}

function daysLeft(date) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((new Date(date + "T00:00") - today) / 86400000);
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch {}
  render();
}

function render() {
  tasks.sort((a, b) => a.done - b.done || a.date.localeCompare(b.date));
  $("list").replaceChildren(...tasks.map(task => {
    const d = daysLeft(task.date);
    const li = document.createElement("li");
    li.className = task.done ? "done" : d < 0 ? "late" : d <= 2 ? "soon" : "";

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.setAttribute("aria-label", "Mark " + task.title + " done");
    box.onchange = () => { task.done = box.checked; save(); };

    const text = document.createElement("span");
    const when = d < 0 ? `${-d} day(s) late` : d === 0 ? "due today" : `${d} day(s) left`;
    text.textContent = `${task.title} (${task.done ? "done" : when})`;

    const del = document.createElement("button");
    del.textContent = "Delete";
    del.onclick = () => { tasks = tasks.filter(t => t !== task); save(); };

    li.append(box, text, del);
    return li;
  }));
  const pending = tasks.filter(t => !t.done).length;
  $("bar").value = tasks.length ? (tasks.length - pending) / tasks.length : 0;
  $("summary").textContent = tasks.length ? `${pending} pending of ${tasks.length}` : "No assignments yet. Add your first one above.";
}

$("form").onsubmit = e => {
  e.preventDefault();
  const title = $("title").value.trim();
  if (!title) return;
  tasks.push({ title, date: $("date").value, done: false });
  e.target.reset();
  save();
};

const hour = new Date().getHours();
$("greet").textContent = (hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening") + ". What's due next?";

function buttons(box, names, pick) {
  names.forEach((name, i) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.setAttribute("aria-pressed", i === 0);
    b.onclick = () => {
      [...box.children].forEach(c => c.setAttribute("aria-pressed", c === b));
      pick(name);
    };
    box.append(b);
  });
}

let filter = "All";
function applyFilter() {
  [...$("list").children].forEach(li => {
    const done = li.classList.contains("done");
    li.hidden = filter === "Pending" ? done : filter === "Done" ? !done : false;
  });
}
buttons($("filters"), ["All", "Pending", "Done"], name => { filter = name; applyFilter(); });
new MutationObserver(applyFilter).observe($("list"), { childList: true });

render();
