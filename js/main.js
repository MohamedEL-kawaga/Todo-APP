//~ select Elements
let toggleThemeBtn = document.querySelector("#themeToggle");
let iconTheme = toggleThemeBtn.querySelector("#themeIcon");
let toDoInput = document.querySelector("#todoInput");
let addTaskBtn = document.querySelector("#addBtn");
let updateBtn = document.querySelector("#updateBtn");
let searchInput = document.querySelector("#searchInput");
const errorMessage = document.querySelector("#errorMessage");
let containerList = document.querySelector("#todoList");
let selectedPriority = document.querySelector("#prioritySelector");
let priorities = selectedPriority.querySelectorAll(".priority-btn")
let inputContainer = document.querySelector(".input-section")

//~ states
let stateTheme = localStorage.getItem("isDark") === "true";
let toDoList = JSON.parse(localStorage.getItem("toDolist")) || [];
let satatePriority = "medium";
let currentIndex = null;
//!validate 
const todoRegex = /^(?=.{3,50}$)[A-Za-z\u0600-\u06FF][A-Za-z0-9\u0600-\u06FF _-]*$/;
//& for reload browser
render();
//! logic
function render() {
    checkDark();
    displayTodo();
    resetUI();
};

//^dark mood functions
function toggleTheme() {
    stateTheme = !stateTheme;
    document.body.classList.toggle("dark");
    localStorage.setItem("isDark", JSON.stringify(stateTheme));
    setItems();
};
function setItems() {
    if (stateTheme) {
        iconTheme.innerHTML = "☀️"
    }
    else {
        iconTheme.innerHTML = "🌑"
    }
};
function checkDark() {
    if (stateTheme) {
        document.body.classList.add("dark");
    }
    setItems()
};

//^ add function
function saveLocalStorage() {
    localStorage.setItem("toDolist", JSON.stringify(toDoList))
};
function getTask() {
    if (checkvalidate()) {
        let taskObj = {
            text: toDoInput.value.trim(),
            priority: satatePriority
        }
        toDoList.push(taskObj);
        saveLocalStorage();
        resetUI();
        displayTodo();
    }
    else {
        Swal.fire({
            icon: "error",
            title: "Data error",
            text: `check task name ! 
            Todo must be 3–50 characters long, start with an Arabic or English letter, and may contain letters, numbers, spaces, hyphens (-), and underscores (_).
            `,
        });
    }
};
// ^ function for validation
function isTaskValid() {
    return todoRegex.test(toDoInput.value.trim());
};
function checkvalidate() {
    if (!isTaskValid()) {
        errorMessage.classList.remove("d-none");
        return false;
    }
    else {
        errorMessage.classList.add("d-none");
        return true;
    }
};
// ^function to display todotasks
function displayTodo() {
    let filteredTodos = [];
    toDoList.forEach((e, i) => {
        if (e.text
            .toLowerCase()
            .includes(searchInput.value.trim().toLowerCase())) {
            filteredTodos.push(`
            <li class="todo-item priority-${e.priority}">
            <div class="todo-content">
            <div class="todo-text">${e.text}</div>
            <span class="priority-badge ${e.priority}">${e.priority}</span>
            </div>
            <div class="todo-actions">
            <button class="btn btn-edit"  data-id="${i}"  data-role="edit">Edit</button>
            <button class="btn btn-delete" data-id="${i}"  data-role="delete">Delete</button>
            </div>
            </li>
            `)
        }
    })
    containerList.innerHTML = filteredTodos.join("");
};

// ^ delete function 
function deleteTask(index) {
    toDoList.splice(index, 1);
    saveLocalStorage();
    displayTodo();
    resetUI();
};

//^ function to update
function updateTask(index) {
    toDoList[index].text = toDoInput.value.trim();
    toDoList[index].priority = satatePriority;
    saveLocalStorage();
    displayTodo();
};
function getInfoToUpdate(index) {
    toDoInput.value = toDoList[index].text;
    satatePriority = toDoList[index].priority;
    priorities.forEach((e) => {
        e.classList.remove("active");
        (e.dataset.priority === satatePriority) ? e.classList.add("active") : "";
    })
    currentIndex = index;
};
function updateUItoEdit() {
    updateBtn.classList.remove("d-none");
    addTaskBtn.classList.add("d-none");
};
function resetUI() {
    updateBtn.classList.add("d-none");
    addTaskBtn.classList.remove("d-none");
    currentIndex = null;
    errorMessage.classList.add("d-none")
    resetPrioritiesUI();
    clearInput();
};
// ^ clear input
function clearInput() {
    toDoInput.value = "";
    satatePriority = "medium";
};
// ^ reset priorities
function resetPrioritiesUI() {
    priorities.forEach((e, i) => {
        e.classList.remove("active");
        (e.dataset.priority === "medium") ? e.classList.add("active") : "";
    })

};

//* add Event
toggleThemeBtn.addEventListener("click", toggleTheme);
addTaskBtn.addEventListener("click", () => {
    getTask();
    resetPrioritiesUI();
});
toDoInput.addEventListener("input", checkvalidate);

priorities.forEach((e, i) => {

    e.addEventListener("click", () => {
        satatePriority = e.dataset.priority;

        priorities.forEach(e => {
            e.classList.remove("active")
        })

        e.classList.add("active")
    })

});

containerList.addEventListener("click", (e) => {
    if (e.target.dataset.role === "delete") {
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
            confirmButtonText: "Yes, delete it!"
        }).then((result) => {
            if (result.isConfirmed) {
                deleteTask(e.target.dataset.id)
                Swal.fire({
                    title: "Deleted!",
                    text: "Your task has been deleted.",
                    icon: "success"
                });
            }
        });
    }
    else if (e.target.dataset.role === "edit") {
        getInfoToUpdate(e.target.dataset.id)
        updateUItoEdit();
    }
});

updateBtn.addEventListener("click", () => {
    updateTask(currentIndex);
    resetUI();
});

inputContainer.addEventListener("keyup", (e) => {
    if (e.key === "Enter" && currentIndex === null) {
        getTask();
        resetUI();
    }
    else if (e.key === "Enter" && currentIndex !== null) {
        updateTask(currentIndex);
        resetUI();
    }
});

searchInput.addEventListener("input", displayTodo);