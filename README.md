# Student Management REST API

A simple CRUD REST API for managing students, built with **Node.js**, **Express** and the official **MongoDB Node.js driver** (no Mongoose).

## Student fields

| Field   | Type   | Notes                        |
|---------|--------|------------------------------|
| id      | Number | auto-generated: 1, 2, 3, ... |
| name    | String |                              |
| rollNo  | String | unique index                 |
| course  | String |                              |
| marks   | Number |                              |

`id` comes from a counter stored in the `counters` collection, so it increases 1, 2, 3, ... and is never reused after a delete.

There is no field validation: whatever values are sent are stored as-is. The only rule enforced is the unique `rollNo` index in MongoDB (a duplicate returns `409`).

## Project structure

```
practical2/
├── db.js                # MongoDB connection, unique rollNo index + id counter
├── routes/
│   └── students.js      # CRUD routes (native driver)
├── public/
│   ├── index.html       # Frontend page
│   ├── style.css
│   └── app.js           # Calls the API with fetch and logs every request
├── server.js            # App setup + startup
├── .env.example
└── package.json
```

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Make sure MongoDB is running:

   ```bash
   brew services start mongodb-community
   # or
   mongod --dbpath ~/data/db
   ```

3. (Optional) Create a `.env` file:

   ```bash
   cp .env.example .env
   ```

4. Start the server:

   ```bash
   npm start
   ```

   The API runs at `http://localhost:3000/api/students`.

5. If you see `Failed to start server: ... ECONNREFUSED`, MongoDB is not running. If the page does not refresh after code changes, stop the old `node server.js` (Ctrl+C) and start it again — Node does not hot-reload with `npm start`.

## Frontend

Open `http://localhost:3000` in a browser. The page lets you:

- add a student with the form (`POST`)
- view all students in a table on load (`GET`)
- click **View** on a row (`GET /:id`), **Edit** to load a row into the form and save with `PUT`, or **Delete** (`DELETE`)
- see every request and response (method, URL, status code, request body, response body, time) in the **Request / Response Log**

The form has no browser-side validation; whatever the server answers is shown in the message line and in the log (for example a `409` when the roll number already exists).

`GET /api` returns the list of endpoints as JSON.

## Endpoints

| Method | URL                 | Description         | Success |
|--------|---------------------|---------------------|---------|
| POST   | `/api/students`     | Add a student       | 201     |
| GET    | `/api/students`     | List all students   | 200     |
| GET    | `/api/students/:id` | Get one student     | 200     |
| PUT    | `/api/students/:id` | Update a student    | 200     |
| DELETE | `/api/students/:id` | Delete a student    | 204     |

## Examples

### Add a student

```bash
curl -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"name":"Aarav Sharma","rollNo":"CS101","course":"B.Tech CSE","marks":87}'
```

`201 Created`

```json
{
  "id": 1,
  "name": "Aarav Sharma",
  "rollNo": "CS101",
  "course": "B.Tech CSE",
  "marks": 87
}
```

### List all students

```bash
curl http://localhost:3000/api/students
```

### Get one student

```bash
curl http://localhost:3000/api/students/1
```

### Update a student

`PUT` replaces the student, so send all fields:

```bash
curl -X PUT http://localhost:3000/api/students/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Aarav Sharma","rollNo":"CS101","course":"B.Tech CSE","marks":92}'
```

### Delete a student

```bash
curl -X DELETE http://localhost:3000/api/students/1
```

## Status codes

| Code | When it is returned |
|------|---------------------|
| 200  | Request succeeded |
| 201  | Student created |
| 204  | Student deleted |
| 400  | Malformed JSON |
| 404  | Student or route not found |
| 409  | Roll number already exists |
| 500  | Unexpected server error |

Error responses are a simple message:

```json
{
  "message": "Student with this roll number already exists"
}
```
