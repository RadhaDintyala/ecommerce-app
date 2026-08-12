# 🛒 E-Commerce CRUD Application

A simple, beginner-friendly **E-Commerce CRUD Application** built to demonstrate how a **React frontend** communicates with a **Python FastAPI backend** using HTTP requests.

## 🚀 Tech Stack

### Frontend

* React
* Vite
* JavaScript
* HTML
* CSS

### Backend

* Python
* FastAPI
* Uvicorn
* Pydantic

## 📁 Project Structure

```text
ecommerce-app/
│
├── backend/
│   ├── main.py
│   └── requirements.txt
│
└── frontend/
    ├── src/
    ├── public/
    ├── package.json
    └── ...
```

## ⚙️ Installation & Setup

### Prerequisites

Make sure you have the following installed:

* **Python 3.9+**
* **Node.js and npm**
* **Git**

Check the installed versions:

```bash
python --version
node --version
npm --version
git --version
```

---

## 1. Clone the Repository

```bash
git clone <https://github.com/RadhaDintyala/ecommerce-app.git>
cd ecommerce-app
```

---

## 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

### Create a Virtual Environment

```bash
python -m venv venv
```

### Activate the Virtual Environment

**Windows:**

```bash
venv\Scripts\activate
```

**macOS/Linux:**

```bash
source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Start the FastAPI Server

```bash
python -m uvicorn main:app --reload --port 8000
```

The backend will run at:

```text
http://localhost:8000
```

### FastAPI Swagger Documentation

You can access the interactive API documentation at:

```text
http://localhost:8000/docs
```

> The `--reload` option automatically restarts the server whenever changes are made to the backend code.

---

## 3. Frontend Setup

Open a **new terminal** while keeping the backend server running.

Navigate to the frontend directory:

```bash
cd frontend
```

Install the required packages:

```bash
npm install
```

Start the React development server:

```bash
npm run dev
```

The frontend will run at:

```text
http://localhost:5173
```

---

## 🔄 CRUD Operations

The application demonstrates the four fundamental CRUD operations:

| HTTP Method | CRUD Operation | Purpose                    |
| ----------- | -------------- | -------------------------- |
| `GET`       | Read           | Fetch products             |
| `POST`      | Create         | Add a new product          |
| `PUT`       | Update         | Update an existing product |
| `DELETE`    | Delete         | Remove a product           |

## 🔗 How It Works

```text
┌─────────────────────────┐
│     React Frontend      │
│     localhost:5173      │
└────────────┬────────────┘
             │
             │ HTTP Requests
             │ GET / POST / PUT / DELETE
             ▼
┌─────────────────────────┐
│     FastAPI Backend     │
│     localhost:8000      │
└────────────┬────────────┘
             │
             ▼
        Product Data
```

The React frontend sends HTTP requests to the FastAPI backend. FastAPI processes the requests and returns the appropriate responses.

## 🧪 API Documentation

Once the backend is running, open:

```text
http://localhost:8000/docs
```

Swagger UI allows you to directly test the API endpoints.

### Example Endpoints

```http
GET /products
POST /products
PUT /products/{product_id}
DELETE /products/{product_id}
```

## ▶️ Running the Project

The backend and frontend need to run in **two separate terminals**.

### Terminal 1 — Backend

```bash
cd ecommerce-app/backend

# Activate virtual environment
venv\Scripts\activate

# Start FastAPI
python -m uvicorn main:app --reload --port 8000
```

### Terminal 2 — Frontend

```bash
cd ecommerce-app/frontend

# Install dependencies if you haven't already
npm install

# Start React
npm run dev
```

Then open the frontend in your browser:

```text
http://localhost:5173
```

## 🎯 Learning Objectives

This project demonstrates:

* REST API fundamentals
* CRUD operations
* HTTP methods
* FastAPI
* Uvicorn
* Pydantic
* React
* Vite
* Frontend-backend communication
* HTTP requests and responses
* Basic client-server architecture

## 🔮 Future Improvements

The application can be extended with:

* Database integration using PostgreSQL or MongoDB
* User authentication
* JWT-based authorization
* Shopping cart functionality
* Product search and filtering
* Product categories
* Admin dashboard
* Payment integration




