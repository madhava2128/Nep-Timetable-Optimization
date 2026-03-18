# NEP 2020 Timetable Optimization System

An advanced constraint-satisfaction based timetable generation system built in accordance with the National Education Policy (NEP) 2020 guidelines. This tool automates the scheduling of university courses, labs, and faculty across available infrastructure while adhering to strict operational constraints.

![Project Preview Banner](https://via.placeholder.com/1000x400.png?text=NEP+Timetable+Optimization)

---

## 🚀 Features

- **Automated Matrix Generation:** Uses Google OR-Tools (Constraint Programming) to solve complex scheduling conflicts instantly.
- **NEP 2020 Compliance:** Handles distinct requirements for Theory vs. Practical Lab hours, multi-disciplinary course structures, and credit allocations.
- **Dynamic Entity Management:** Add, edit, and remove curriculum courses, faculty rosters, and physical rooms/labs through an intuitive UI.
- **Interactive Calendar View:** Visualizes the generated matrix day-by-day (Mon-Sat) with clear color-coded indicators for Labs, Theory, and Lunch breaks.
- **PDF Export:** Downloads the generated optimized timetable matrix as a professionally formatted PDF document.
- **Advanced Scenario Simulation:** Test "What-If" constraints, such as simulating specific faculty leaves of absence or capacity limits.
- **Smart Edge-Case Handling:** Gracefully handles over-enrollment and missing faculty data without crashing.

---

## 🛠️ Technology Stack

**Frontend (Client Interface):**
- React 18 + Vite
- TypeScript
- Tailwind CSS (for modern, glassmorphism UI)
- Lucide React (Icons)
- jsPDF & autoTable (for PDF exports)

**Backend (Optimization Solver):**
- Python 3.8+
- FastAPI (High-performance API routing)
- Google OR-Tools (CP-SAT solver for constraint satisfaction)
- Pydantic (Data validation)

---

## 📋 Running the Project Locally

### Prerequisites
- Node.js (LTS)
- Python 3.8 or higher

### 1. Start the Backend Solver
The FastApi backend runs the mathematical matrix solver.
```bash
# Navigate to the backend directory
cd backend

# Create and activate a python virtual environment
python -m venv venv
# On Mac/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install fastapi uvicorn ortools pydantic

# Run the server
uvicorn main:app --reload --port 8000
```
*The API will run at `http://localhost:8000`*

### 2. Start the Frontend Application
In a **new terminal window**, spin up the React development server.
```bash
# Navigate to the frontend directory
cd frontend

# Install Node modules
npm install

# Start the Vite development server
npm run dev
```
*The UI will be accessible at `http://localhost:5173/`*

---

## 🧠 Core Constraints Modelled

The mathematical solver currently enforces:
1. Every course must fulfill its exact required credit (time slot) quota.
2. Faculty members cannot be double-booked at the same time.
3. Physical rooms cannot host more than one class at a time.
4. Lab Practicals are strictly mapped to designated "LabRooms" and scheduled consecutively.
5. Theory classes cannot exceed the maximum seating capacity of the assigned room.
6. Lunch break (12:00 - 13:00) is universally respected and avoided by the solver.

---

## 📝 License

This project is open-source. Feel free to fork and modify it to fit your institution's specific scheduling constraints.
