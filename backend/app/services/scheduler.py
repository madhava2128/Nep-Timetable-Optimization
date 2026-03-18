from ortools.sat.python import cp_model
from typing import List, Dict, Any

class TimetableGenerator:
    def __init__(self, courses: List[Dict], faculties: List[Dict], rooms: List[Dict], time_slots: List[Dict], weights: Dict[str, int] = None):
        self.courses = courses
        self.faculties = faculties
        self.rooms = rooms
        self.time_slots = time_slots
        self.model = cp_model.CpModel()
        self.assignments = {}
        
    def build_model(self):
        # Create variables
        # assignments[(c, f, r, t)] = 1 if course c is taught by faculty f in room r at time slot t
        for c in self.courses:
            for f in self.faculties:
                for r in self.rooms:
                    for t in self.time_slots:
                        self.assignments[(c['id'], f['id'], r['id'], t['id'])] = self.model.NewBoolVar(
                            f"assign_c{c['id']}_f{f['id']}_r{r['id']}_t{t['id']}"
                        )

        # Hard Constraint 1: Every course must be scheduled for exactly its required number of credits (slots)
        # Assuming `credits` in course corresponds to the number of time slots required. Default 1 if not provided.
        for c in self.courses:
            required_slots = c.get('credits', 1)
            self.model.Add(
                sum(self.assignments[(c['id'], f['id'], r['id'], t['id'])]
                    for f in self.faculties
                    for r in self.rooms
                    for t in self.time_slots) == required_slots
            )

        # Hard Constraint 2: A faculty can only teach one course at a time
        for f in self.faculties:
            for t in self.time_slots:
                self.model.AddAtMostOne(
                    self.assignments[(c['id'], f['id'], r['id'], t['id'])]
                    for c in self.courses
                    for r in self.rooms
                )

        # Hard Constraint 3: A room can only host one course at a time
        for r in self.rooms:
            for t in self.time_slots:
                self.model.AddAtMostOne(
                    self.assignments[(c['id'], f['id'], r['id'], t['id'])]
                    for c in self.courses
                    for f in self.faculties
                )

        # Hard Constraint 4: Specific course must be taught by specific faculty (mock implementation)
        for c in self.courses:
            allowed_faculty = c.get('eligible_faculty', [f['id'] for f in self.faculties])
            
            # If allowed_faculty is empty or contains only invalid faculties, fallback to all faculties
            valid_faculties = [f['id'] for f in self.faculties if f['id'] in allowed_faculty]
            if not valid_faculties:
                valid_faculties = [f['id'] for f in self.faculties]
                
            for f in self.faculties:
                if f['id'] not in valid_faculties:
                    for r in self.rooms:
                        for t in self.time_slots:
                            self.model.Add(self.assignments[(c['id'], f['id'], r['id'], t['id'])] == 0)
        
        # New Hard Constraint: Simulation Overrides (What-if scenarios)
        forbidden_faculties = [f.get('id') for f in self.faculties if f.get('excluded', False)]
        forbidden_rooms = [r.get('id') for r in self.rooms if r.get('excluded', False)]
        
        for c in self.courses:
            for f in self.faculties:
                for r in self.rooms:
                    for t in self.time_slots:
                        if f['id'] in forbidden_faculties or r['id'] in forbidden_rooms:
                            self.model.Add(self.assignments[(c['id'], f['id'], r['id'], t['id'])] == 0)

        # New Hard Constraint: Room Capacity
        max_capacity = max((r.get('capacity', 0) for r in self.rooms), default=9999)
        for c in self.courses:
            enrolled = c.get('enrolled_students', 0)
            if enrolled > 0:
                effective_enrolled = min(enrolled, max_capacity)
                for f in self.faculties:
                    for r in self.rooms:
                        capacity = r.get('capacity', 9999) 
                        for t in self.time_slots:
                            if capacity < effective_enrolled:
                                self.model.Add(self.assignments[(c['id'], f['id'], r['id'], t['id'])] == 0)

        # New Hard Constraint: Lab room matching
        for c in self.courses:
            if c.get('type') == 'Lab':
                for f in self.faculties:
                    for r in self.rooms:
                        # If the room is not a LabRoom, forbid it
                        if r.get('type') != 'LabRoom':
                            for t in self.time_slots:
                                self.model.Add(self.assignments[(c['id'], f['id'], r['id'], t['id'])] == 0)
            elif c.get('type') == 'Theory':
                for f in self.faculties:
                    for r in self.rooms:
                        # Optional: Keep theory out of small labs to save space, but not strictly required
                        # We will strictly forbid Theory in LabRoom for neatness
                        if r.get('type') == 'LabRoom':
                            for t in self.time_slots:
                                self.model.Add(self.assignments[(c['id'], f['id'], r['id'], t['id'])] == 0)

        # New Hard Constraint: Consecutive slots for Labs
        # Group timeslots by day
        days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
        slots_by_day = {d: [t for t in self.time_slots if t['id'].startswith(d)] for d in days}

        # New Hard Constraint: At most ONE distinct lab course session per day
        lab_courses = [c for c in self.courses if c.get('type') == 'Lab']
        for day, daily_slots in slots_by_day.items():
            if not lab_courses or not daily_slots: continue
            
            lab_indicators = []
            for c in lab_courses:
                c_is_on_day = self.model.NewBoolVar(f"lab_{c['id']}_on_{day}")
                lab_indicators.append(c_is_on_day)
                
                c_assignments = [
                    self.assignments[(c['id'], f['id'], r['id'], t['id'])]
                    for f in self.faculties
                    for r in self.rooms
                    for t in daily_slots
                ]
                # Link indicator to assignments: sum > 0 implies indicator = 1, sum = 0 implies indicator = 0
                self.model.Add(sum(c_assignments) == 0).OnlyEnforceIf(c_is_on_day.Not())
                self.model.Add(sum(c_assignments) >= 1).OnlyEnforceIf(c_is_on_day)
            
            # At most 1 distinct lab course on this day
            self.model.Add(sum(lab_indicators) <= 1)

        for c in self.courses:
            if c.get('type') == 'Lab':
                required_slots = c.get('credits', 1)
                if required_slots > 1:
                    for f in self.faculties:
                        for r in self.rooms:
                            for day, daily_slots in slots_by_day.items():
                                if len(daily_slots) >= required_slots:
                                    # Create sliding windows of consecutive slots
                                    valid_windows = []
                                    for i in range(len(daily_slots) - required_slots + 1):
                                        window = daily_slots[i:i + required_slots]
                                        
                                        # A boolean variable that is true if this specific window is chosen
                                        window_active = self.model.NewBoolVar(f"window_{c['id']}_{f['id']}_{r['id']}_{day}_{i}")
                                        
                                        # If window is active, all slots in the window must be assigned
                                        for t in window:
                                            self.model.Add(self.assignments[(c['id'], f['id'], r['id'], t['id'])] == 1).OnlyEnforceIf(window_active)
                                            
                                        # If window is active, all OTHER slots on this day must be 0
                                        for t in daily_slots:
                                            if t not in window:
                                                self.model.Add(self.assignments[(c['id'], f['id'], r['id'], t['id'])] == 0).OnlyEnforceIf(window_active)
                                                
                                        valid_windows.append(window_active)
                                    
                                    # Create a boolean variable representing if the lab is taught on this day by this faculty/room
                                    day_active = self.model.NewBoolVar(f"day_{c['id']}_{f['id']}_{r['id']}_{day}")
                                    
                                    # Enforce day_active is true if any slot on this day is assigned
                                    # (Actually, we enforce that either 1 window is active AND day_active is true, OR day_active is false and all slots are 0)
                                    self.model.Add(sum(self.assignments[(c['id'], f['id'], r['id'], t['id'])] for t in daily_slots) == required_slots).OnlyEnforceIf(day_active)
                                    self.model.Add(sum(self.assignments[(c['id'], f['id'], r['id'], t['id'])] for t in daily_slots) == 0).OnlyEnforceIf(day_active.Not())
                                    
                                    # If day_active is true, exactly one window must be active
                                    self.model.AddExactlyOne(valid_windows).OnlyEnforceIf(day_active)
                                    self.model.Add(sum(valid_windows) == 0).OnlyEnforceIf(day_active.Not())

        # Soft Constraints (Optimization Objectives)
        # Primary goal: Maximize time-slot coverage (reward each unique time-slot that has any class in it)
        # This encourages the solver to spread classes across all days/times rather than bunching them.
        objective_terms = []
        
        # For each time slot, check if ANY course is assigned to it across all rooms/faculty
        # We reward covering it (boolean variable = 1 if ANY class at this slot)
        for t in self.time_slots:
            slot_used = self.model.NewBoolVar(f"slot_used_{t['id']}")
            # slot_used = 1 if any assignment is made for this time slot
            all_assignments_for_slot = [
                self.assignments[(c['id'], f['id'], r['id'], t['id'])]
                for c in self.courses
                for f in self.faculties
                for r in self.rooms
            ]
            # If any assignment at this slot, slot_used = 1
            self.model.AddMaxEquality(slot_used, all_assignments_for_slot)
            # Heavily reward filling a slot
            objective_terms.append(1000 * slot_used)
        
        # Secondary: also reward total assignments (to fill multiple rooms per slot)
        for c in self.courses:
            for f in self.faculties:
                for r in self.rooms:
                    for t in self.time_slots:
                        objective_terms.append(self.assignments[(c['id'], f['id'], r['id'], t['id'])])

        # Maximize the combined objective
        if objective_terms:
            self.model.Maximize(sum(objective_terms))
                
    def solve(self):
        solver = cp_model.CpSolver()
        solver.parameters.max_time_in_seconds = 15.0
        
        status = solver.Solve(self.model)

        if status == cp_model.OPTIMAL or status == cp_model.FEASIBLE:
            timetable = []
            occupied_slots = set()  # track (day, time) slots that have at least one class
            
            for c in self.courses:
                for f in self.faculties:
                    for r in self.rooms:
                        for t in sorted(self.time_slots, key=lambda x: x.get('id', '')):
                            if solver.Value(self.assignments[(c['id'], f['id'], r['id'], t['id'])]) == 1:
                                timetable.append({
                                    "course_id": c['id'],
                                    "course_name": c.get('title', c['id']),
                                    "faculty_id": f['id'],
                                    "room_id": r['id'],
                                    "time_slot_id": t['id'],
                                    "credits": c.get('credits', 1),
                                    "type": c.get('type', 'Theory')
                                })
                                parts = t['id'].split(' ')
                                occupied_slots.add((parts[0], ' '.join(parts[1:])))

            # ── Post-process: fill empty slots with rotating tutorial/study labels ──
            days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
            
            # Build a sorted list of unique times from given time_slots
            all_times_seen = sorted(set(
                ' '.join(t['id'].split(' ')[1:]) for t in self.time_slots
            ))
            
            filler_labels = [
                {"course_id": "TUT", "course_name": "Tutorial Hour",            "faculty_id": "—", "room_id": "—"},
                {"course_id": "LIB", "course_name": "Library / Research Hour",  "faculty_id": "—", "room_id": "—"},
                {"course_id": "STS", "course_name": "Self-Study Session",        "faculty_id": "—", "room_id": "—"},
            ]
            filler_idx = 0
            
            for day in days:
                for time in all_times_seen:
                    slot_key = (day, time)
                    if slot_key not in occupied_slots:
                        label = filler_labels[filler_idx % len(filler_labels)]
                        timetable.append({
                            "course_id": label["course_id"],
                            "course_name": label["course_name"],
                            "faculty_id": label["faculty_id"],
                            "room_id": label["room_id"],
                            "time_slot_id": f"{day} {time}",
                            "credits": 1,
                            "type": "Filler"
                        })
                        filler_idx += 1
            
            score = solver.ObjectiveValue() if self.model.HasObjective() else 100
            
            return {
                "status": "success", 
                "score": score,
                "timetable": timetable,
                "message": f"Successfully generated timetable (Status: {solver.StatusName(status)})"
            }
        else:
            return {"status": "failed", "message": "No feasible timetable found with given constraints."}
