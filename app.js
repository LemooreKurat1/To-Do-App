document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const dateDisplay = document.getElementById('date-display');
    const totalCountSpan = document.getElementById('total-count');
    const activeCountSpan = document.getElementById('active-count');
    const completedCountSpan = document.getElementById('completed-count');

    // State
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // Initialize Date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);

    // Initial Render
    renderTasks();
    updateStats();

    // Event Listeners
    addBtn.addEventListener('click', addTask);

    taskInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Functions
    function addTask() {
        const text = taskInput.value.trim();
        if (text === '') return;

        const newTask = {
            id: Date.now(),
            text: text,
            completed: false
        };

        tasks.unshift(newTask);
        saveTasks();
        renderTasks();
        updateStats();

        taskInput.value = '';
        taskInput.focus();
    }

    function toggleTask(id) {
        tasks = tasks.map(task =>
            task.id === id ? { ...task, completed: !task.completed } : task
        );
        saveTasks();
        renderTasks();
        updateStats();
    }

    function deleteTask(id, element) {
        element.style.transform = 'translateX(100px)';
        element.style.opacity = '0';

        setTimeout(() => {
            tasks = tasks.filter(task => task.id !== id);
            saveTasks();
            renderTasks();
            updateStats();
        }, 300);
    }

    function saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    }

    function updateStats() {
        const total = tasks.length;
        const completed = tasks.filter(t => t.completed).length;
        const active = total - completed;

        totalCountSpan.textContent = total;
        activeCountSpan.textContent = active;
        completedCountSpan.textContent = completed;

        if (total === 0) {
            emptyState.classList.add('visible');
            taskList.style.display = 'none';
        } else {
            emptyState.classList.remove('visible');
            taskList.style.display = 'flex';
        }
    }

    function renderTasks() {
        taskList.innerHTML = '';

        tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `task-item ${task.completed ? 'completed' : ''}`;

            li.innerHTML = `
                <div class="checkbox">
                    <i class="fas fa-check"></i>
                </div>
                <span class="task-text">${escapeHtml(task.text)}</span>
                <button class="delete-btn" aria-label="Delete Task">
                    <i class="fas fa-trash-alt"></i>
                </button>
            `;

            // Event listener for the whole item to toggle, but prevent if delete is clicked
            li.addEventListener('click', (e) => {
                if (!e.target.closest('.delete-btn')) {
                    toggleTask(task.id);
                }
            });

            // Delete button listener
            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                deleteTask(task.id, li);
            });

            taskList.appendChild(li);
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
