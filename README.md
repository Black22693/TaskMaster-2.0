# TaskMaster 2.0

A command-line task management application built with **Node.js**. TaskMaster 2.0 improves upon the original version with better code organisation, input validation, error handling and reusable utility functions.

## Features

- **Create Tasks:** Add tasks with a title, description, priority and due date.
- **View Tasks:** Display saved tasks.
- **Update Tasks:** Modify existing task details.
- **Delete Tasks:** Remove tasks with confirmation.
- **Search Tasks:** Find tasks by title.
- **Filter Tasks:** Filter tasks by their status.
- **Task Statistics:** View task statistics.
- **Input Validation:** Validate user input, including priority and status.
- **JSON Persistence:** Save and retrieve tasks using a JSON file.

## Technologies Used

- Node.js
- JavaScript
- File System (`fs`) module
- Path (`path`) module
- Readline module
- JSON

## Project Structure

```text
TaskMaster-2.0/
├── index.js
├── package.json
├── data/
│   └── tasks.json
└── utils/
    └── taskStorage.js
```

## Requirements

- Node.js installed on your system.
- No external npm packages required.

## Installation and Usage

**1. Clone the repository**

```bash
git clone https://github.com/Black22693/TaskMaster-2.0.git
```

**2. Navigate into the project**

```bash
cd TaskMaster-2.0
```

**3. Install dependencies**

No external dependencies are required.

**4. Run the application**

```bash
node index.js
```

Make sure `data/tasks.json` exists and contains:

```json
{
  "tasks": []
}
```

## Task Properties

| Property | Description |
|---|---|
| ID | Unique numeric identifier |
| Title | Task title |
| Description | Optional task description |
| Priority | Low, Medium or High |
| Status | Pending, In Progress or Completed |
| Created At | Automatically generated creation date |
| Due Date | User-provided due date |

## What I Learned

Through this project, I practised:

- Organising a Node.js application into separate files.
- Working with CommonJS modules.
- Reading and writing JSON data using the File System module.
- Handling asynchronous operations using callbacks.
- Implementing CRUD operations.
- Building reusable utility functions.
- Improving input validation and error handling.

## Project Evolution

TaskMaster 2.0 builds upon TaskMaster 1.0, focusing on improved organisation, maintainability and reliability.

## Future Improvements

- Additional task management features.
- More advanced filtering and sorting.
- Further improvements to application structure and validation.

---

**Author:** Kushank Kumar    
**Project:** TaskMaster 2.0  
**GitHub:** https://github.com/Black22693
