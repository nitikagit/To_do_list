const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// In-memory storage for todos (in a real app, you'd use a database)
let todos = [
    { id: 1, text: 'Learn Node.js', completed: false, date: '2024-01-15' },
    { id: 2, text: 'Build a todo app', completed: false, date: '2024-01-20' },
    { id: 3, text: 'Deploy to production', completed: false, date: '2024-01-25' }
];

let nextId = 4;

// Routes
app.get('/api/todos', (req, res) => {
    res.json(todos);
});

app.post('/api/todos', (req, res) => {
    const { text, date } = req.body;
    if (!text || text.trim() === '') {
        return res.status(400).json({ error: 'Todo text is required' });
    }
    
    const newTodo = {
        id: nextId++,
        text: text.trim(),
        completed: false,
        date: date || null
    };
    
    todos.push(newTodo);
    res.status(201).json(newTodo);
});

app.put('/api/todos/:id', (req, res) => {
    const { id } = req.params;
    const { text, completed, date } = req.body;
    
    const todoIndex = todos.findIndex(todo => todo.id === parseInt(id));
    if (todoIndex === -1) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    
    if (text !== undefined) todos[todoIndex].text = text.trim();
    if (completed !== undefined) todos[todoIndex].completed = completed;
    if (date !== undefined) todos[todoIndex].date = date;
    
    res.json(todos[todoIndex]);
});

app.delete('/api/todos/:id', (req, res) => {
    const { id } = req.params;
    const todoIndex = todos.findIndex(todo => todo.id === parseInt(id));
    
    if (todoIndex === -1) {
        return res.status(404).json({ error: 'Todo not found' });
    }
    
    todos.splice(todoIndex, 1);
    res.status(204).send();
});

// Serve the main HTML file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
