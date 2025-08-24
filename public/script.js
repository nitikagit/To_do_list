class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.editingId = null;
        
        this.initializeElements();
        this.bindEvents();
        this.loadTodos();
    }

    initializeElements() {
        this.todoForm = document.getElementById('todoForm');
        this.todoInput = document.getElementById('todoInput');
        this.todoList = document.getElementById('todoList');
        this.totalTodos = document.getElementById('totalTodos');
        this.completedTodos = document.getElementById('completedTodos');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.filterBtns = document.querySelectorAll('.filter-btn');
    }

    bindEvents() {
        this.todoForm.addEventListener('submit', (e) => this.handleAddTodo(e));
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilterChange(e));
        });
    }

    async loadTodos() {
        try {
            const response = await fetch('/api/todos');
            this.todos = await response.json();
            this.renderTodos();
            this.updateStats();
        } catch (error) {
            console.error('Error loading todos:', error);
        }
    }

    async handleAddTodo(e) {
        e.preventDefault();
        const text = this.todoInput.value.trim();
        
        if (!text) return;

        try {
            const response = await fetch('/api/todos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text })
            });

            if (response.ok) {
                const newTodo = await response.json();
                this.todos.push(newTodo);
                this.todoInput.value = '';
                this.renderTodos();
                this.updateStats();
            }
        } catch (error) {
            console.error('Error adding todo:', error);
        }
    }

    async toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (!todo) return;

        try {
            const response = await fetch(`/api/todos/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ completed: !todo.completed })
            });

            if (response.ok) {
                todo.completed = !todo.completed;
                this.renderTodos();
                this.updateStats();
            }
        } catch (error) {
            console.error('Error updating todo:', error);
        }
    }

    async deleteTodo(id) {
        try {
            const response = await fetch(`/api/todos/${id}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.todos = this.todos.filter(t => t.id !== id);
                this.renderTodos();
                this.updateStats();
            }
        } catch (error) {
            console.error('Error deleting todo:', error);
        }
    }

    startEditing(id) {
        this.editingId = id;
        this.renderTodos();
    }

    async saveEdit(id, newText) {
        if (!newText.trim()) return;

        try {
            const response = await fetch(`/api/todos/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text: newText.trim() })
            });

            if (response.ok) {
                const todo = this.todos.find(t => t.id === id);
                if (todo) {
                    todo.text = newText.trim();
                }
                this.editingId = null;
                this.renderTodos();
            }
        } catch (error) {
            console.error('Error updating todo:', error);
        }
    }

    cancelEdit() {
        this.editingId = null;
        this.renderTodos();
    }

    handleFilterChange(e) {
        this.currentFilter = e.target.dataset.filter;
        
        // Update active filter button
        this.filterBtns.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        this.renderTodos();
    }

    clearCompleted() {
        const completedIds = this.todos
            .filter(todo => todo.completed)
            .map(todo => todo.id);
        
        // Delete all completed todos
        Promise.all(completedIds.map(id => this.deleteTodo(id)))
            .then(() => {
                this.renderTodos();
                this.updateStats();
            });
    }

    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            default:
                return this.todos;
        }
    }

    renderTodos() {
        const filteredTodos = this.getFilteredTodos();
        
        this.todoList.innerHTML = filteredTodos.map(todo => {
            const isEditing = this.editingId === todo.id;
            
            return `
                <li class="todo-item ${todo.completed ? 'completed' : ''}" data-id="${todo.id}">
                    <input 
                        type="checkbox" 
                        class="todo-checkbox" 
                        ${todo.completed ? 'checked' : ''}
                        onchange="todoApp.toggleTodo(${todo.id})"
                    >
                    
                    ${isEditing ? 
                        `<input 
                            type="text" 
                            class="edit-input" 
                            value="${todo.text}"
                            onblur="todoApp.saveEdit(${todo.id}, this.value)"
                            onkeyup="if(event.key === 'Enter') this.blur(); if(event.key === 'Escape') todoApp.cancelEdit()"
                            autofocus
                        >` : 
                        `<span class="todo-text">${todo.text}</span>`
                    }
                    
                    <div class="action-buttons">
                        ${isEditing ? 
                            `<button class="action-btn edit-btn" onclick="todoApp.cancelEdit()">
                                <i class="fas fa-times"></i>
                            </button>` :
                            `<button class="action-btn edit-btn" onclick="todoApp.startEditing(${todo.id})">
                                <i class="fas fa-edit"></i>
                            </button>`
                        }
                        <button class="action-btn delete-btn" onclick="todoApp.deleteTodo(${todo.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </li>
            `;
        }).join('');
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        
        this.totalTodos.textContent = total;
        this.completedTodos.textContent = completed;
        
        // Show/hide clear completed button
        this.clearCompletedBtn.style.display = completed > 0 ? 'block' : 'none';
    }
}

// Initialize the app when DOM is loaded
let todoApp;
document.addEventListener('DOMContentLoaded', () => {
    todoApp = new TodoApp();
});
