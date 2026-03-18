# Windows Setup Guide: NEP 2020 Timetable System

These instructions detail how to set up and run the Timetable Generation System on a Windows machine. The application is split into two parts: a Python backend and a React (Vite) frontend.

## Prerequisites
Before you start, make sure you have the following installed on your system:
1. **Python 3.8+**: Download from python.org. Check the box "Add Python to PATH" during installation.
2. **Node.js (LTS version)**: Download from nodejs.org. This includes `npm`.
3. **Git** (Optional but recommended): For cloning repositories.

---

## Step 1: Clone the Repository
Open a terminal (Command Prompt or PowerShell) and clone the project, or simply extract the project folder to a convenient location.

```bash
cd path\to\extracted\folder
```

---

## Step 2: Setup the Backend (Python)
The backend powers the constraint solver that matrixes the timetable.

1. Open a terminal and navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Create a virtual environment (recommended to isolate dependencies):
   ```bash
   python -m venv venv
   ```

3. Activate the virtual environment:
   ```bash
   venv\Scripts\activate
   ```
   *(Your terminal prompt should now have `(venv)` at the beginning.)*

4. Install the required Python packages:
   ```bash
   pip install fastapi uvicorn ortools pydantic
   ```
   *(Note: This project relies on Google OR-Tools for constraint satisfaction.)*

5. Run the backend server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   The backend should now be running at `http://127.0.0.1:8000`. Leave this terminal open.

---

## Step 3: Setup the Frontend (React / Vite)
The frontend provides the user interface for entering data and viewing the timetable.

1. Open a **new** terminal window/tab and navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install the necessary Node modules:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The frontend should now start and provide a local link, usually `http://localhost:5173`. 

---

## Step 4: Using the Application
1. Open your web browser and go to `http://localhost:5173/`.
2. Go to the **Entity Management** tab on the left to add your custom courses, faculty, and rooms.
3. Once data is configured, go to the **Optimization Engine** tab and click **Initialize Matrix** to generate your timetable.

### Troubleshooting on Windows
- **Execution Policies**: If you get a restriction error when running `venv\Scripts\activate` in PowerShell, run PowerShell as Administrator and execute: `Set-ExecutionPolicy Unrestricted -Scope CurrentUser`, then try activating again.
- **Port Conflicts**: If port 8000 or 5173 is already in use, you can change them by adding a different port flag (e.g., `--port 8001` for uvicorn, or `--port 5174` for vite).
