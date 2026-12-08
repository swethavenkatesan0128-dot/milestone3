# Task Management System API

A beginner-friendly REST API built with Node.js, Express.js, MongoDB and Mongoose. It supports task CRUD, validation, search, filtering, sorting, pagination and task statistics.

## 1. Requirements
- Node.js (LTS)
- MongoDB Atlas account (recommended) or local MongoDB
- Postman

## 2. Install and run
```bash
npm install
```
Copy `.env.example` to a new file named `.env`, then add your MongoDB connection string:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
```
Do not share or commit `.env`.

Start in development mode:
```bash
npm run dev
```
Open `http://localhost:5000/`. You should see a JSON server-status message.

## 3. API endpoints

Base URL: `http://localhost:5000`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Server health check |
| POST | `/api/tasks` | Create a task |
| GET | `/api/tasks` | Get all tasks |
| GET | `/api/tasks/:id` | Get one task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks/stats` | Task counts |

### Create task body
```json
{
  "title": "Complete Node.js Assignment",
  "description": "Build a REST API using Express",
  "priority": "High",
  "status": "Pending",
  "dueDate": "2026-12-10"
}
```
Only `title` is required. Status defaults to `Pending`; priority defaults to `Medium`.

### Query examples
- `/api/tasks?status=Pending`
- `/api/tasks?priority=High`
- `/api/tasks?search=assignment`
- `/api/tasks?sort=latest` (also `oldest` or `dueDate`)
- `/api/tasks?page=1&limit=5`
- Combine filters: `/api/tasks?status=Pending&priority=High&search=node&sort=latest`

Allowed status values: `Pending`, `In Progress`, `Completed`.
Allowed priority values: `Low`, `Medium`, `High`.

## 4. Postman testing
1. Create a collection named **Task Management API**.
2. Add requests using the endpoint table above.
3. For POST and PATCH, choose Body > raw > JSON.
4. Create a task, copy its `_id` from the response, and use it in GET/PATCH/DELETE requests.
5. Test invalid input (for example, status `Started`) and a missing task ID. Save screenshots of successful and error responses.
6. Export the collection as `Task-Management-API.postman_collection.json`.

## 5. Project structure
- `config/db.js`: MongoDB connection
- `models/taskModel.js`: Mongoose schema and model
- `controllers/taskController.js`: API business logic
- `routes/taskRoutes.js`: Express routes
- `middleware/errorMiddleware.js`: 404 and error responses
- `server.js`: app setup and server startup

## 6. GitHub
```bash
git init
git add .
git commit -m "Create Express server and project structure"
git add .
git commit -m "Add MongoDB connection and task model"
git add .
git commit -m "Implement task creation and retrieval"
git add .
git commit -m "Add task update and delete endpoints"
git add .
git commit -m "Add validation and error handling"
git add .
git commit -m "Add filtering search sorting and pagination"
git add .
git commit -m "Add task statistics endpoint"
```
Make at least 12 meaningful commits as you build and test each feature; do not create empty or misleading commits. Create a public GitHub repository and push your code. Ensure `.env` is not uploaded.

## 7. Deployment
Deploy to Render or another Node.js hosting platform. Add `MONGODB_URI` and `PORT` as environment variables in the hosting dashboard. Use the deployed root URL as the live API URL. In MongoDB Atlas, allow network access from your hosting provider (for a beginner demo, you may temporarily use `0.0.0.0/0`, then tighten access when possible). Never put credentials in source code.

## 8. AI usage note
AI assistance was used to help draft and explain parts of the starter code and documentation. Review, test and understand every file before submission, and update this note to accurately describe your own use.

## 9. Viva preparation
Be ready to explain:
- Express creates the server and handles HTTP requests.
- Mongoose defines the Task schema and communicates with MongoDB.
- Routes map URLs and HTTP methods to controller functions.
- Controllers perform CRUD and query operations.
- Middleware runs during the request/response cycle.
- `async/await` handles asynchronous database operations.
- `.env` stores configuration securely outside the source code.
