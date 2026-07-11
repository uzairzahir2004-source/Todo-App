// 1. STATE MANAGEMENT (App memory)
let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const filterButtons = document.querySelectorAll('.filter-btn');

// 2. CREATE FUNCTION (Adding a task)
todoForm.addEventListener('submit', (e) => {
    e.preventDefault(); 
    
    const taskText = todoInput.value.trim();
    if (!taskText) return;

    const newTodo = {
        id: Date.now(), 
        text: taskText,
        completed: false
    };

    todos.push(newTodo);
    saveAndRender();
    todoInput.value = ''; 
});

// 3. PERSIST DATA (Save automatically)
function saveToLocalStorage() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

// 4. RENDER FUNCTION (Draw items on screen)
function renderTodos() {
    todoList.innerHTML = ''; 

    const filteredTodos = todos.filter(todo => {
        if (currentFilter === 'active') return !todo.completed;
        if (currentFilter === 'completed') return todo.completed;
        return true; 
    });

    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        if (todo.completed) li.classList.add('completed');
        li.setAttribute('data-id', todo.id);

        li.innerHTML = `
            <span class="task-text">${escapeHTML(todo.text)}</span>
            <div class="actions">
                <button class="complete-btn">${todo.completed ? 'Undo' : 'Done'}</button>
                <button class="edit-btn">Edit</button>
                <button class="delete-btn">Delete</button>
            </div>
        `;
        todoList.appendChild(li);
    });
}

// 5. EVENT DELEGATION (Button handling)
todoList.addEventListener('click', (e) => {
    const target = e.target;
    const li = target.closest('li');
    if (!li) return;
    const id = parseInt(li.getAttribute('data-id'));

    if (target.classList.contains('complete-btn')) {
        todos = todos.map(todo => {
            if (todo.id === id) todo.completed = !todo.completed;
            return todo;
        });
        saveAndRender();
    }

    if (target.classList.contains('delete-btn')) {
        todos = todos.filter(todo => todo.id !== id);
        saveAndRender();
    }

    if (target.classList.contains('edit-btn')) {
        const todo = todos.find(t => t.id === id);
        if (!todo) return;
        const newText = prompt("Edit your task:", todo.text);
        if (newText !== null && newText.trim() !== "") {
            todo.text = newText.trim();
            saveAndRender();
        }
    }
});

// 6. FILTERING LOGIC
filterButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        filterButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        currentFilter = e.target.getAttribute('data-filter');
        renderTodos();
    });
});

function saveAndRender() {
    saveToLocalStorage();
    renderTodos();
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}

renderTodos();