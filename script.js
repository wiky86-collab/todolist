document.addEventListener('DOMContentLoaded', () => {
    // Select DOM elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const itemsLeft = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const dateDisplay = document.getElementById('date-display');
    const emptyState = document.getElementById('empty-state');

    // Display current date
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = new Date().toLocaleDateString('ko-KR', options);

    // State management
    let todos = JSON.parse(localStorage.getItem('todos')) || [];

    // Functions
    const saveToLocalStorage = () => {
        localStorage.setItem('todos', JSON.stringify(todos));
        renderTodos();
    };

    const renderTodos = () => {
        // Clear current list
        todoList.innerHTML = '';
        
        // Check for empty state
        if (todos.length === 0) {
            emptyState.classList.remove('hidden');
        } else {
            emptyState.classList.add('hidden');
        }

        todos.forEach(todo => {
            const li = document.createElement('li');
            li.classList.add('todo-item');
            if (todo.completed) {
                li.classList.add('completed');
            }
            li.setAttribute('data-id', todo.id);

            li.innerHTML = `
                <button class="todo-check-btn">
                    <i class="fas fa-check"></i>
                </button>
                <div class="todo-content">${escapeHtml(todo.text)}</div>
                <button class="delete-btn">
                    <i class="fas fa-trash"></i>
                </button>
            `;

            todoList.appendChild(li);
        });

        updateItemsLeft();
    };

    // Helper to prevent XSS
    const escapeHtml = (unsafe) => {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    };

    const updateItemsLeft = () => {
        const remaining = todos.filter(todo => !todo.completed).length;
        itemsLeft.textContent = remaining;
    };

    const addTodo = (text) => {
        const newTodo = {
            id: Date.now(),
            text: text,
            completed: false
        };
        todos.push(newTodo);
        saveToLocalStorage();
    };

    const deleteTodo = (id) => {
        const todoElement = document.querySelector(`[data-id="${id}"]`);
        if(todoElement) {
            todoElement.classList.add('fadeOut');
            todoElement.addEventListener('animationend', () => {
                 todos = todos.filter(todo => todo.id !== id);
                 saveToLocalStorage();
            });
        }
    };

    const toggleTodo = (id) => {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveToLocalStorage();
    };

    const clearCompleted = () => {
        const completedItems = document.querySelectorAll('.todo-item.completed');
        
        if (completedItems.length === 0) return;

        // Animate removal
        completedItems.forEach(item => item.classList.add('fadeOut'));

        // Wait for animation to finish then update state
        setTimeout(() => {
            todos = todos.filter(todo => !todo.completed);
            saveToLocalStorage();
        }, 400);
    };

    // Event Listeners
    todoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = todoInput.value.trim();
        if (text) {
            addTodo(text);
            todoInput.value = '';
        }
    });

    todoList.addEventListener('click', (e) => {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        const id = parseInt(item.getAttribute('data-id'));

        // Toggle completion
        if (e.target.closest('.todo-check-btn') || e.target.closest('.todo-content')) {
            toggleTodo(id);
        }

        // Delete item
        if (e.target.closest('.delete-btn')) {
            deleteTodo(id);
        }
    });

    clearCompletedBtn.addEventListener('click', clearCompleted);

    // Initial render
    renderTodos();
});
