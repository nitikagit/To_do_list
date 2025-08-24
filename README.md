# Todo List Application

A simple, modern todo list application built with HTML, CSS, and Node.js backend.

## Features

- ✨ Add, edit, and delete todos
- ✅ Mark todos as complete/incomplete
- 🔍 Filter todos (All, Active, Completed)
- 📊 Real-time statistics
- 🗑️ Clear completed todos
- 📱 Responsive design
- 🎨 Modern UI with smooth animations

## Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Styling**: Custom CSS with gradients and animations
- **Icons**: Font Awesome

## Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

## Installation

1. Clone or download this repository
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

## Running the Application

### Development Mode (with auto-reload)
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

The application will be available at `http://localhost:3000`

## API Endpoints

- `GET /api/todos` - Get all todos
- `POST /api/todos` - Create a new todo
- `PUT /api/todos/:id` - Update a todo
- `DELETE /api/todos/:id` - Delete a todo

## Project Structure

```
todo-list-app/
├── public/
│   ├── index.html      # Main HTML file
│   ├── styles.css      # CSS styling
│   └── script.js       # Frontend JavaScript
├── server.js           # Node.js backend server
├── package.json        # Dependencies and scripts
└── README.md          # This file
```

## Usage

1. **Adding Todos**: Type in the input field and press Enter or click "Add"
2. **Completing Todos**: Click the checkbox to mark as complete
3. **Editing Todos**: Click the edit button (pencil icon) to modify text
4. **Deleting Todos**: Click the delete button (trash icon) to remove
5. **Filtering**: Use the filter buttons to view All, Active, or Completed todos
6. **Clearing**: Click "Clear Completed" to remove all completed todos

## Customization

- Modify colors in `public/styles.css`
- Add new features in `public/script.js`
- Extend backend functionality in `server.js`

## Future Enhancements

- Database integration (MongoDB, PostgreSQL)
- User authentication
- Todo categories/tags
- Due dates and reminders
- Dark/light theme toggle
- Data persistence
- Export/import functionality

## License

MIT License - feel free to use this project for learning or commercial purposes.

## Contributing

Feel free to submit issues, feature requests, or pull requests to improve this application.
