const todoInput = document.getElementById('todo-input');
const addBtn = document.getElementById('add-btn');
const todoList = document.getElementById('todo-list');
const filterBtns = document.querySelectorAll('.filter-btn');
const dateDisplay = document.getElementById('date-display');

// Display Current Date
const options = { weekday: 'long', month: 'short', day: 'numeric' };
const today = new Date();
dateDisplay.innerText = today.toLocaleDateString('en-US', options);

let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';

function init() {
    renderTodos();
    
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.getAttribute('data-filter');
            renderTodos();
        });
    });
}

function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}

function addTodo() {
    const text = todoInput.value.trim();
    if (text === '') return;
    
    const newTodo = {
        id: Date.now().toString(),
        text: text,
        completed: false
    };
    
    todos.push(newTodo);
    saveTodos();
    todoInput.value = '';
    
    if (currentFilter !== 'completed') {
        renderTodos();
    }
}

// Make toggleTodo available globally
window.toggleTodo = function(id) {
    todos = todos.map(todo => {
        if (todo.id === id) {
            return { ...todo, completed: !todo.completed };
        }
        return todo;
    });
    saveTodos();
    renderTodos();
};

// Make deleteTodo available globally
window.deleteTodo = function(id) {
    const itemElement = document.querySelector(`[data-id="${id}"]`);
    itemElement.style.animation = 'slideOut 0.3s ease forwards';
    
    setTimeout(() => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }, 300);
};

function renderTodos() {
    todoList.innerHTML = '';
    
    let filteredTodos = todos;
    if (currentFilter === 'pending') {
        filteredTodos = todos.filter(todo => !todo.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(todo => todo.completed);
    }
    
    if (filteredTodos.length === 0) {
        todoList.innerHTML = '<p style="text-align: center; color: #888; margin-top: 20px;">No tasks found.</p>';
        return;
    }
    
    filteredTodos.forEach(todo => {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.setAttribute('data-id', todo.id);
        
        li.innerHTML = `
            <div class="todo-content" onclick="toggleTodo('${todo.id}')">
                <div class="checkbox">
                    <i class="fas fa-check"></i>
                </div>
                <span class="task-text">${todo.text}</span>
            </div>
            <div class="item-actions">
                <button class="delete-btn" onclick="deleteTodo('${todo.id}')"><i class="fas fa-trash"></i></button>
            </div>
        `;
        
        todoList.appendChild(li);
    });
}

// Add slideOut animation dynamically
const style = document.createElement('style');
style.innerHTML = `
    @keyframes slideOut {
        from { opacity: 1; transform: translateX(0); }
        to { opacity: 0; transform: translateX(50px); }
    }
`;
document.head.appendChild(style);

init();
