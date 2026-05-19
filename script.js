let tasks =
JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "all";

/* DATE */

document.getElementById("currentDate")
.innerText =
new Date().toLocaleDateString('ar-EG', {

  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric'

});

/* SAVE */

function saveTasks(){

  localStorage.setItem(
    "tasks",
    JSON.stringify(tasks)
  );

}

/* TOAST */

function showMessage(message,type){

  const msg =
  document.createElement("div");

  msg.className =
  `toast ${type}`;

  msg.innerText = message;

  document.body.appendChild(msg);

  setTimeout(()=>{

    msg.classList.add("show");

  },100);

  setTimeout(()=>{

    msg.classList.remove("show");

    setTimeout(()=>{

      msg.remove();

    },300);

  },2500);

}

/* ADD TASK */

function addTask(){

  const title =
  document.getElementById("title").value;

  const subject =
  document.getElementById("subject").value;

  const deadline =
  document.getElementById("deadline").value;

  const priority =
  document.getElementById("priority").value;

  if(!title || !subject || !deadline){

    showMessage(
      "⚠️ برجاء إدخال كل البيانات",
      "error"
    );

    return;

  }

  const today = new Date();

  today.setHours(0,0,0,0);

  const selectedDate =
  new Date(deadline);

  if(selectedDate < today){

    showMessage(
      "❌ لا يمكن اختيار تاريخ قديم",
      "error"
    );

    return;

  }

  const task = {

    id: Date.now(),

    title,
    subject,
    deadline,
    priority,

    done: false

  };

  tasks.push(task);

  saveTasks();

  displayTasks();

  clearInputs();

  showMessage(
    "✅ تم إضافة التاسك",
    "success"
  );

}

/* CLEAR */

function clearInputs(){

  document.getElementById("title").value = "";

  document.getElementById("subject").value = "";

  document.getElementById("deadline").value = "";

}

/* DELETE */

function deleteTask(id){

  tasks =
  tasks.filter(task =>
  task.id !== id);

  saveTasks();

  displayTasks();

}

/* DONE */

function toggleDone(id){

  tasks = tasks.map(task =>

    task.id === id

    ?

    {
      ...task,
      done: !task.done
    }

    :

    task

  );

  saveTasks();

  displayTasks();

}

/* EDIT */

function editTask(id){

  const task =
  tasks.find(t => t.id === id);

  const newTitle =
  prompt(
    "عدل اسم التاسك",
    task.title
  );

  if(newTitle){

    task.title = newTitle;

    saveTasks();

    displayTasks();

  }

}

/* DAYS LEFT */

function getDaysLeft(deadlineDate){

  const today = new Date();

  today.setHours(0,0,0,0);

  const due =
  new Date(deadlineDate);

  const diff = due - today;

  return Math.ceil(
    diff / (1000 * 60 * 60 * 24)
  );

}

/* FILTER */

function setFilter(filter){

  currentFilter = filter;

  displayTasks();

}

/* STATS */

function updateStats(){

  const total = tasks.length;

  const completed =
  tasks.filter(t => t.done).length;

  const pending =
  total - completed;

  document.getElementById(
    "totalTasks"
  ).innerText = total;

  document.getElementById(
    "completedTasks"
  ).innerText = completed;

  document.getElementById(
    "pendingTasks"
  ).innerText = pending;

  const progress =

  total === 0

  ?

  0

  :

  Math.round(
    (completed / total) * 100
  );

  document.getElementById(
    "progressFill"
  ).style.width = progress + "%";

  document.getElementById(
    "progressPercent"
  ).innerText = progress + "%";

}

/* DISPLAY */

function displayTasks(){

  const container =
  document.getElementById("tasks");

  container.innerHTML = "";

  const search =
  document.getElementById("searchInput")
  .value.toLowerCase();

  let filteredTasks = [...tasks];

  /* SEARCH */

  filteredTasks =
  filteredTasks.filter(task =>

    task.title.toLowerCase()
    .includes(search)

    ||

    task.subject.toLowerCase()
    .includes(search)

  );

  /* FILTER */

  if(currentFilter === "completed"){

    filteredTasks =
    filteredTasks.filter(t => t.done);

  }

  if(currentFilter === "pending"){

    filteredTasks =
    filteredTasks.filter(t => !t.done);

  }

  if(currentFilter === "late"){

    filteredTasks =
    filteredTasks.filter(
      t => getDaysLeft(t.deadline) < 0
    );

  }

  /* SORT */

  filteredTasks.sort((a,b)=>

    new Date(a.deadline)
    -
    new Date(b.deadline)

  );

  /* LOOP */

  filteredTasks.forEach(task => {

    const daysLeft =
    getDaysLeft(task.deadline);

    let urgency = "green";

    if(daysLeft <= 2){

      urgency = "red";

    }

    else if(daysLeft <= 7){

      urgency = "orange";

    }

    const card =
    document.createElement("div");

    card.className =
    `card ${urgency}
    ${task.done ? 'completed' : ''}`;

    card.innerHTML = `

      <h3>${task.title}</h3>

      <p>📚 ${task.subject}</p>

      <p>📅 ${task.deadline}</p>

      <span class="priority">
        ${task.priority}
      </span>

      <span class="days-badge">

      ${
        daysLeft < 0

        ?

        `⚠️ متأخر ${Math.abs(daysLeft)} يوم`

        :

        daysLeft === 0

        ?

        `🔔 التسليم اليوم`

        :

        `⏳ متبقي ${daysLeft} يوم`
      }

      </span>

      <div class="card-btns">

        <button
        class="done-btn"
        onclick="toggleDone(${task.id})">

        ${
          task.done
          ?

          "تراجع"

          :

          "تم"
        }

        </button>

        <button
        class="edit-btn"
        onclick="editTask(${task.id})">

        تعديل

        </button>

        <button
        class="del-btn"
        onclick="deleteTask(${task.id})">

        حذف

        </button>

      </div>

    `;

    container.appendChild(card);

  });

  updateStats();

}

/* DARK MODE */

const themeBtn =
document.getElementById("themeToggle");

themeBtn.addEventListener("click",()=>{

  document.body.classList.toggle("light");

  if(document.body.classList.contains("light")){

    themeBtn.innerHTML =
    `<i class="fa-solid fa-sun"></i>`;

  }

  else{

    themeBtn.innerHTML =
    `<i class="fa-solid fa-moon"></i>`;

  }

});

/* LOAD */

window.onload = ()=>{

  displayTasks();

  const today =
  new Date()
  .toISOString()
  .split("T")[0];

  document.getElementById(
    "deadline"
  ).min = today;

};