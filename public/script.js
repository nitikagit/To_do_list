class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.editingId = null;
        this.currentDate = new Date();
        
        this.initializeElements();
        this.bindEvents();
        this.loadTodos();
        this.renderCalendar();
    }

    initializeElements() {
        this.todoForm = document.getElementById('todoForm');
        this.todoInput = document.getElementById('todoInput');
        this.todoDate = document.getElementById('todoDate');
        this.todoList = document.getElementById('todoList');
        this.totalTodos = document.getElementById('totalTodos');
        this.completedTodos = document.getElementById('completedTodos');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.calendarDays = document.getElementById('calendarDays');
        this.currentMonthElement = document.getElementById('currentMonth');
        this.prevMonthBtn = document.getElementById('prevMonth');
        this.nextMonthBtn = document.getElementById('nextMonth');
        
        // Set default date to today
        const today = new Date().toISOString().split('T')[0];
        this.todoDate.value = today;
    }

    bindEvents() {
        this.todoForm.addEventListener('submit', (e) => this.handleAddTodo(e));
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.handleFilterChange(e));
        });
        this.prevMonthBtn.addEventListener('click', () => this.previousMonth());
        this.nextMonthBtn.addEventListener('click', () => this.nextMonth());
    }

    async loadTodos() {
        try {
            const response = await fetch('/api/todos');
            this.todos = await response.json();
            this.renderTodos();
            this.updateStats();
            this.renderCalendar();
        } catch (error) {
            console.error('Error loading todos:', error);
        }
    }

    async handleAddTodo(e) {
        e.preventDefault();
        const text = this.todoInput.value.trim();
        const date = this.todoDate.value;
        
        if (!text) return;

        try {
            const response = await fetch('/api/todos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text, date })
            });

            if (response.ok) {
                const newTodo = await response.json();
                this.todos.push(newTodo);
                this.todoInput.value = '';
                this.todoDate.value = new Date().toISOString().split('T')[0];
                this.renderTodos();
                this.updateStats();
                this.renderCalendar();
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
                this.renderCalendar();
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
                this.renderCalendar();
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
                this.renderCalendar();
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
                this.renderCalendar();
            });
    }

    // Calendar Methods
    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.renderCalendar();
    }

    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.renderCalendar();
    }

    renderCalendar() {
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        
        // Update month display
        const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                           'July', 'August', 'September', 'October', 'November', 'December'];
        this.currentMonthElement.textContent = `${monthNames[month]} ${year}`;
        
        // Get first day of month and number of days
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());
        
        let calendarHTML = '';
        const today = new Date();
        
        for (let i = 0; i < 42; i++) {
            const currentDate = new Date(startDate);
            currentDate.setDate(startDate.getDate() + i);
            
            const isCurrentMonth = currentDate.getMonth() === month;
            const isToday = currentDate.toDateString() === today.toDateString();
            const hasTodos = this.hasTodosOnDate(currentDate);
            
            let dayClass = 'calendar-day';
            if (!isCurrentMonth) dayClass += ' other-month';
            if (isToday) dayClass += ' today';
            if (hasTodos) dayClass += ' has-todos';
            
            calendarHTML += `<div class="${dayClass}" data-date="${currentDate.toISOString().split('T')[0]}">${currentDate.getDate()}</div>`;
        }
        
        this.calendarDays.innerHTML = calendarHTML;
        
        // Add click event to calendar days
        this.calendarDays.querySelectorAll('.calendar-day').forEach(day => {
            day.addEventListener('click', (e) => {
                const date = e.target.dataset.date;
                if (date) {
                    this.todoDate.value = date;
                    this.todoInput.focus();
                }
            });
        });
    }

    hasTodosOnDate(date) {
        const dateString = date.toISOString().split('T')[0];
        return this.todos.some(todo => todo.date === dateString && !todo.completed);
    }

    getFilteredTodos() {
        const today = new Date().toISOString().split('T')[0];
        
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            case 'today':
                return this.todos.filter(todo => todo.date === today);
            case 'overdue':
                return this.todos.filter(todo => 
                    !todo.completed && 
                    todo.date && 
                    todo.date < today
                );
            default:
                return this.todos;
        }
    }

    renderTodos() {
        const filteredTodos = this.getFilteredTodos();
        
        this.todoList.innerHTML = filteredTodos.map(todo => {
            const isEditing = this.editingId === todo.id;
            const today = new Date().toISOString().split('T')[0];
            const isOverdue = todo.date && todo.date < today && !todo.completed;
            const isToday = todo.date === today;
            
            let itemClass = 'todo-item';
            if (todo.completed) itemClass += ' completed';
            if (isOverdue) itemClass += ' overdue';
            if (isToday) itemClass += ' today';
            
            const dateDisplay = todo.date ? this.formatDate(todo.date) : '';
            
            return `
                <li class="${itemClass}" data-id="${todo.id}">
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
                    
                    ${todo.date ? `<span class="todo-date">${dateDisplay}</span>` : ''}
                    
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

    formatDate(dateString) {
        const date = new Date(dateString);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        if (date.toDateString() === today.toDateString()) {
            return 'Today';
        } else if (date.toDateString() === tomorrow.toDateString()) {
            return 'Tomorrow';
        } else {
            return date.toLocaleDateString('en-US', { 
                month: 'short', 
                day: 'numeric',
                year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
            });
        }
    }

    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        const overdue = this.todos.filter(todo => 
            !todo.completed && 
            todo.date && 
            todo.date < new Date().toISOString().split('T')[0]
        ).length;
        
        this.totalTodos.textContent = total;
        this.completedTodos.textContent = completed;
        
        // Show/hide clear completed button
        this.clearCompletedBtn.style.display = completed > 0 ? 'block' : 'none';
        
        // Update stats to show overdue count
        if (overdue > 0) {
            this.totalTodos.innerHTML = `${total} <span style="color: #ff6b6b;">(${overdue} overdue)</span>`;
        }
    }
}

// Initialize the app when DOM is loaded
let todoApp;
document.addEventListener('DOMContentLoaded', () => {
    todoApp = new TodoApp();
});
