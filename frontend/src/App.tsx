import { useState, useMemo } from 'react';
import { Calendar, Database, ShieldCheck, GraduationCap, Users, LayoutDashboard, DatabaseZap, Plus, Trash2, ChevronRight, Activity, Zap, Sparkles, MapPin, FileDown, PanelLeftClose, PanelLeftOpen, LogOut } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import LoginPage, { type CurrentUser } from './LoginPage';
import FacultyDashboard from './FacultyDashboard';

// --- Helper Functions for Calendar Visualization ---
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIME_SLOTS = [
  "09:00 - 10:00",
  "10:00 - 11:00",
  "11:00 - 12:00",
  "12:00 - 13:00", // Lunch
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:00 - 16:00",
  "16:00 - 17:00", // Lab Period 1
];



export default function App() {
  const [activeTab, setActiveTab] = useState<'optimization' | 'data'>('optimization');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [timetable, setTimetable] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Auth
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const handleLogin  = (user: CurrentUser) => setCurrentUser(user);
  const handleLogout = () => { setCurrentUser(null); setTimetable(null); };

  // Edit State
  const [editingEntry, setEditingEntry] = useState<any>(null);
  const [editForm, setEditForm] = useState({ course_id: '', faculty_id: '', room_id: '' });

  // Program Selection
  const PROGRAMS = [
    { id: 'btech', label: 'B.Tech', color: 'from-blue-600 to-indigo-600', badge: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    { id: 'mtech', label: 'M.Tech', color: 'from-purple-600 to-violet-600', badge: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    { id: 'mba',   label: 'MBA',    color: 'from-emerald-600 to-teal-600', badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' },
  ];
  const BRANCHES: Record<string, { id: string; label: string; icon: string }[]> = {
    btech: [
      { id: 'cse',  label: 'Computer Science & Eng.',  icon: '💻' },
      { id: 'ece',  label: 'Electronics & Comm. Eng.', icon: '📡' },
      { id: 'mech', label: 'Mechanical Engineering',   icon: '⚙️'  },
      { id: 'civil',label: 'Civil Engineering',        icon: '🏗️' },
    ],
    mtech: [
      { id: 'cs',   label: 'Computer Science',         icon: '🖥️' },
      { id: 'ai',   label: 'Artificial Intelligence',  icon: '🤖' },
      { id: 'vlsi', label: 'VLSI Design',              icon: '🔌' },
    ],
    mba: [
      { id: 'fin',  label: 'Finance',                  icon: '💰' },
      { id: 'hr',   label: 'Human Resources',          icon: '👥' },
      { id: 'mkt',  label: 'Marketing',                icon: '📈' },
    ],
  };

  const [selectedProgram, setSelectedProgram] = useState<string>('btech');
  const [selectedBranch, setSelectedBranch]   = useState<string>('cse');

  type Course     = { id: string; title: string; credits: number; eligible_faculty: string[]; enrolled_students: number; type: string };
  type Faculty    = { id: string };
  type Room       = { id: string; capacity: number; type: string };
  type BranchData = { courses: Course[]; faculties: Faculty[]; rooms: Room[] };

  const [programData, setProgramData] = useState<Record<string, Record<string, BranchData>>>({
    btech: {
      cse: {
        courses: [
          { id: "CS101", title: "Data Structures",   credits: 6, eligible_faculty: ["Dr. Rakesh"],   enrolled_students: 80,  type: "Theory" },
          { id: "CS201", title: "Operating Systems", credits: 6, eligible_faculty: ["Dr. Raju"],     enrolled_students: 70,  type: "Theory" },
          { id: "CS301", title: "Databases",         credits: 6, eligible_faculty: ["Dr. Shruthi"],  enrolled_students: 80,  type: "Theory" },
          { id: "CS302", title: "DB Lab",            credits: 3, eligible_faculty: ["Dr. Shruthi"],  enrolled_students: 40,  type: "Lab"    },
          { id: "AI101", title: "Machine Learning",  credits: 6, eligible_faculty: ["Dr. Madhava"],  enrolled_students: 60,  type: "Theory" },
          { id: "AI404", title: "Deep Learning Lab", credits: 3, eligible_faculty: ["Dr. Bindhu"],   enrolled_students: 25,  type: "Lab"    },
          { id: "HU101", title: "Technical Comm",    credits: 6, eligible_faculty: ["Prof. Sathwik"],enrolled_students: 120, type: "Theory" },
        ],
        faculties: [{ id: "Dr. Raju" }, { id: "Dr. Rakesh" }, { id: "Dr. Bindhu" }, { id: "Dr. Madhava" }, { id: "Prof. Sathwik" }, { id: "Dr. Shruthi" }],
        rooms: [
          { id: "CS Hall A",  capacity: 100, type: "Classroom" },
          { id: "CS Seminar", capacity: 60,  type: "Classroom" },
          { id: "ML Lab",     capacity: 40,  type: "LabRoom"   },
          { id: "DB Lab",     capacity: 40,  type: "LabRoom"   },
        ],
      },
      ece: {
        courses: [
          { id: "EC101", title: "Circuit Theory",          credits: 6, eligible_faculty: ["Dr. Anand"],  enrolled_students: 70, type: "Theory" },
          { id: "EC201", title: "Signals & Systems",       credits: 6, eligible_faculty: ["Dr. Kumar"],  enrolled_students: 65, type: "Theory" },
          { id: "EC301", title: "Digital Electronics",     credits: 6, eligible_faculty: ["Dr. Anand"],  enrolled_students: 70, type: "Theory" },
          { id: "EC302", title: "Digital Electronics Lab", credits: 3, eligible_faculty: ["Dr. Kumar"],  enrolled_students: 35, type: "Lab"    },
        ],
        faculties: [{ id: "Dr. Anand" }, { id: "Dr. Kumar" }],
        rooms: [{ id: "ECE Hall", capacity: 80, type: "Classroom" }, { id: "Electronics Lab", capacity: 40, type: "LabRoom" }],
      },
      mech: {
        courses: [
          { id: "ME101", title: "Engineering Mechanics", credits: 6, eligible_faculty: ["Dr. Venu"],   enrolled_students: 75, type: "Theory" },
          { id: "ME201", title: "Thermodynamics",        credits: 6, eligible_faculty: ["Dr. Prasad"], enrolled_students: 70, type: "Theory" },
          { id: "ME202", title: "Thermodynamics Lab",    credits: 3, eligible_faculty: ["Dr. Prasad"], enrolled_students: 35, type: "Lab"    },
        ],
        faculties: [{ id: "Dr. Venu" }, { id: "Dr. Prasad" }],
        rooms: [{ id: "Mech Hall", capacity: 80, type: "Classroom" }, { id: "Thermo Lab", capacity: 40, type: "LabRoom" }],
      },
      civil: {
        courses: [
          { id: "CV101", title: "Structural Analysis",  credits: 6, eligible_faculty: ["Dr. Reddy"], enrolled_students: 60, type: "Theory" },
          { id: "CV201", title: "Fluid Mechanics",      credits: 6, eligible_faculty: ["Dr. Rao"],   enrolled_students: 55, type: "Theory" },
          { id: "CV202", title: "Fluid Mechanics Lab",  credits: 3, eligible_faculty: ["Dr. Rao"],   enrolled_students: 30, type: "Lab"    },
        ],
        faculties: [{ id: "Dr. Reddy" }, { id: "Dr. Rao" }],
        rooms: [{ id: "Civil Hall", capacity: 70, type: "Classroom" }, { id: "Fluid Lab", capacity: 30, type: "LabRoom" }],
      },
    },
    mtech: {
      cs: {
        courses: [
          { id: "MT101", title: "Advanced Algorithms", credits: 6, eligible_faculty: ["Dr. Rao"],  enrolled_students: 30, type: "Theory" },
          { id: "MT102", title: "Deep Learning",       credits: 6, eligible_faculty: ["Dr. Nair"], enrolled_students: 30, type: "Theory" },
          { id: "MT104", title: "HPC Lab",             credits: 3, eligible_faculty: ["Dr. Rao"],  enrolled_students: 20, type: "Lab"    },
        ],
        faculties: [{ id: "Dr. Rao" }, { id: "Dr. Nair" }],
        rooms: [{ id: "PG Seminar Hall", capacity: 50, type: "Classroom" }, { id: "Research Lab A", capacity: 30, type: "LabRoom" }],
      },
      ai: {
        courses: [
          { id: "AI501", title: "Reinforcement Learning", credits: 6, eligible_faculty: ["Dr. Bindhu"], enrolled_students: 25, type: "Theory" },
          { id: "AI502", title: "NLP",                   credits: 6, eligible_faculty: ["Dr. Nair"],   enrolled_students: 25, type: "Theory" },
          { id: "AI503", title: "AI Research Lab",       credits: 3, eligible_faculty: ["Dr. Bindhu"], enrolled_students: 20, type: "Lab"    },
        ],
        faculties: [{ id: "Dr. Bindhu" }, { id: "Dr. Nair" }],
        rooms: [{ id: "AI Lab", capacity: 30, type: "LabRoom" }, { id: "PG Class A", capacity: 40, type: "Classroom" }],
      },
      vlsi: {
        courses: [
          { id: "VL501", title: "CMOS Design",  credits: 6, eligible_faculty: ["Dr. Pillai"], enrolled_students: 20, type: "Theory" },
          { id: "VL502", title: "VLSI CAD Lab", credits: 3, eligible_faculty: ["Dr. Pillai"], enrolled_students: 20, type: "Lab"    },
        ],
        faculties: [{ id: "Dr. Pillai" }],
        rooms: [{ id: "VLSI Lab", capacity: 25, type: "LabRoom" }, { id: "PG Class B", capacity: 35, type: "Classroom" }],
      },
    },
    mba: {
      fin: {
        courses: [
          { id: "MB101", title: "Managerial Economics",  credits: 6, eligible_faculty: ["Prof. Asha"],  enrolled_students: 60, type: "Theory" },
          { id: "MB103", title: "Financial Accounting",  credits: 6, eligible_faculty: ["Prof. Meera"], enrolled_students: 55, type: "Theory" },
          { id: "MB104", title: "Business Analytics Lab",credits: 3, eligible_faculty: ["Prof. Asha"],  enrolled_students: 40, type: "Lab"    },
        ],
        faculties: [{ id: "Prof. Asha" }, { id: "Prof. Meera" }],
        rooms: [{ id: "MBA Finance Hall", capacity: 80, type: "Classroom" }, { id: "Analytics Lab", capacity: 40, type: "LabRoom" }],
      },
      hr: {
        courses: [
          { id: "MB201", title: "Organisational Behaviour",credits: 6, eligible_faculty: ["Prof. Kiran"], enrolled_students: 60, type: "Theory" },
          { id: "MB202", title: "HR Analytics",            credits: 6, eligible_faculty: ["Prof. Kiran"], enrolled_students: 50, type: "Theory" },
        ],
        faculties: [{ id: "Prof. Kiran" }],
        rooms: [{ id: "MBA HR Class", capacity: 70, type: "Classroom" }],
      },
      mkt: {
        courses: [
          { id: "MB301", title: "Consumer Behaviour",    credits: 6, eligible_faculty: ["Prof. Asha"], enrolled_students: 55, type: "Theory" },
          { id: "MB302", title: "Digital Marketing Lab", credits: 3, eligible_faculty: ["Prof. Asha"], enrolled_students: 35, type: "Lab"    },
        ],
        faculties: [{ id: "Prof. Asha" }],
        rooms: [{ id: "MBA Mkt. Class", capacity: 65, type: "Classroom" }, { id: "Mkt. Lab", capacity: 35, type: "LabRoom" }],
      },
    },
  });

  // Accessor helpers — keyed by program + branch
  const courses   = programData[selectedProgram]?.[selectedBranch]?.courses   ?? [];
  const faculties = programData[selectedProgram]?.[selectedBranch]?.faculties ?? [];
  const rooms     = programData[selectedProgram]?.[selectedBranch]?.rooms     ?? [];

  const updateBranch = (key: keyof BranchData, value: any) =>
    setProgramData(prev => ({
      ...prev,
      [selectedProgram]: { ...prev[selectedProgram], [selectedBranch]: { ...prev[selectedProgram][selectedBranch], [key]: value } },
    }));

  const setCourses   = (v: Course[]  | ((p: Course[])  => Course[]))  => updateBranch('courses',   typeof v === 'function' ? v(courses)   : v);
  const setFaculties = (v: Faculty[] | ((p: Faculty[]) => Faculty[])) => updateBranch('faculties', typeof v === 'function' ? v(faculties) : v);
  const setRooms     = (v: Room[]    | ((p: Room[])    => Room[]))    => updateBranch('rooms',     typeof v === 'function' ? v(rooms)     : v);


  // Dynamically generate time slot inputs based on constants
  const generateAvailableTimeSlots = () => {
    let slots = [];
    for (let day of DAYS) {
      for (let time of TIME_SLOTS) {
        if (time === "12:00 - 13:00") continue; // Skip lunch for the solver
        slots.push({ id: `${day} ${time}` });
      }
    }
    return slots;
  };

  const generateTimetable = async () => {
    setLoading(true); setError(null);
    try {
      const response = await fetch('http://localhost:8000/schedule/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courses: courses,
          faculties: faculties,
          rooms: rooms,
          time_slots: generateAvailableTimeSlots(),
        }),
      });
      if (!response.ok) throw new Error("Failed to generate timetable");
      const data = await response.json();
      setTimetable(data);
      // Persist for faculty view
      if (data?.timetable) {
        localStorage.setItem('nep_timetable', JSON.stringify(data.timetable));
        localStorage.setItem('nep_program', selectedProgram);
        localStorage.setItem('nep_branch', selectedBranch);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  const [newCourse,  setNewCourse]  = useState({ id: '', title: '', credits: 1, enrolled_students: 0, eligible_faculty: '', type: 'Theory' });
  const [newFaculty, setNewFaculty] = useState('');
  const [newRoom,    setNewRoom]    = useState({ id: '', capacity: 0, type: 'Classroom' });

  // Reset timetable when program changes
  const handleSelectProgram = (pid: string) => {
    setSelectedProgram(pid);
    setSelectedBranch(BRANCHES[pid][0].id);
    setTimetable(null);
    setError(null);
  };
  const handleSelectBranch = (bid: string) => {
    setSelectedBranch(bid);
    setTimetable(null);
    setError(null);
  };

  const handleDownloadPDF = () => {
    if (!timetable || timetable.status !== 'success') return;

    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
    const pageW = doc.internal.pageSize.getWidth();

    // Dark background
    doc.setFillColor(11, 15, 25);
    doc.rect(0, 0, pageW, 210, 'F');

    // Header bar
    doc.setFillColor(67, 56, 202);
    doc.rect(0, 0, pageW, 22, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('NEP 2020 — Timetable Matrix', 14, 14);
    doc.setFontSize(8);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(199, 210, 254);
    doc.text(`Generated: ${new Date().toLocaleString()}`, pageW - 14, 14, { align: 'right' });

    // Build table — rows = time slots, cols = days
    const nonLunchSlots = TIME_SLOTS.filter(t => t !== '12:00 - 13:00');
    const head = [['', ...DAYS]];
    const body = nonLunchSlots.map(time => {
      const row: string[] = [time];
      DAYS.forEach(day => {
        const entries = calendarGrid[day]?.[time] || [];
        if (entries.length === 0) {
          row.push('');
        } else {
          row.push(entries.map((e: any) =>
            `${e.course_id}\n${e.course_name}\n${e.faculty_id}\n${e.room_id}`
          ).join('\n'));
        }
      });
      return row;
    });

    // Insert lunch break row after index 2 (after 11:00-12:00 slot)
    body.splice(3, 0, ['12:00 - 13:00', ...DAYS.map(() => '🍽  LUNCH BREAK')]);

    autoTable(doc, {
      startY: 26,
      head,
      body,
      styles: {
        fontSize: 6.5,
        cellPadding: 2.5,
        overflow: 'linebreak',
        valign: 'top',
        fillColor: [17, 24, 39],
        textColor: [203, 213, 225],
        lineColor: [51, 65, 85],
        lineWidth: 0.25,
        minCellHeight: 14,
      },
      headStyles: {
        fillColor: [49, 46, 129],
        textColor: [224, 231, 255],
        fontStyle: 'bold',
        fontSize: 8,
        halign: 'center',
        cellPadding: 3,
      },
      columnStyles: {
        0: {
          fillColor: [30, 41, 59],
          textColor: [148, 163, 184],
          fontStyle: 'bold',
          halign: 'center',
          cellWidth: 26,
          fontSize: 7,
        },
      },
      didParseCell: (data: any) => {
        if (data.section === 'body') {
          const cellText = data.cell.text.join('');
          // Lunch row
          if (cellText.includes('LUNCH')) {
            data.cell.styles.fillColor = [30, 41, 59];
            data.cell.styles.textColor = [202, 138, 4];
            data.cell.styles.halign = 'center';
            data.cell.styles.fontStyle = 'italic';
          }
          // Lab slots  
          else if (cellText.toLowerCase().includes('lab') && data.column.index > 0) {
            data.cell.styles.fillColor = [6, 78, 59];
            data.cell.styles.textColor = [110, 231, 183];
          }
          // Regular theory slots
          else if (cellText.length > 1 && data.column.index > 0) {
            data.cell.styles.fillColor = [30, 27, 75];
            data.cell.styles.textColor = [199, 210, 254];
          }
        }
      },
      margin: { left: 10, right: 10 },
      tableWidth: 'auto',
    });

    // Footer on each page
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(7);
      doc.setTextColor(71, 85, 105);
      doc.text(
        `NEP 2020 Timetable System  |  Page ${i} of ${pageCount}  |  Constraint Satisfaction Optimized`,
        pageW / 2, 207, { align: 'center' }
      );
    }

    doc.save('nep_timetable.pdf');
  };

  // Organize timetable by Day -> Time for Calendar Grid
  const calendarGrid = useMemo(() => {
    if (!timetable || timetable.status !== 'success') return {};
    const grid: Record<string, Record<string, any[]>> = {};
    DAYS.forEach(d => grid[d] = {});

    timetable.timetable.forEach((entry: any) => {
      const parts = entry.time_slot_id.split(' ');
      const day = parts[0];
      const time = parts[1] + ' ' + parts[2] + ' ' + parts[3]; // e.g. "09:00 - 10:00"

      if (!grid[day]) grid[day] = {};
      if (!grid[day][time]) grid[day][time] = [];
      grid[day][time].push(entry);
    });
    return grid;
  }, [timetable]);

  const handleAddCourse = () => {
    if (!newCourse.id || !newCourse.title) return;
    setCourses([...courses, { ...newCourse, eligible_faculty: newCourse.eligible_faculty.split(',').map(f => f.trim()).filter(Boolean) }]);
    setNewCourse({ id: '', title: '', credits: 1, enrolled_students: 0, eligible_faculty: '', type: 'Theory' });
  };
  const handleAddFaculty = () => {
    if (!newFaculty) return;
    setFaculties([...faculties, { id: newFaculty }]);
    setNewFaculty('');
  };
  const handleAddRoom = () => {
    if (!newRoom.id) return;
    setRooms([...rooms, newRoom]);
    setNewRoom({ id: '', capacity: 0, type: 'Classroom' });
  };

  const handleSaveEdit = () => {
    if (!timetable || !editingEntry) return;

    const selectedCourse = courses.find(c => c.id === editForm.course_id);

    const newTimetableArr = timetable.timetable.map((t: any) => {
      if (t === editingEntry) {
        return {
          ...t,
          course_id: editForm.course_id,
          course_name: selectedCourse?.title || t.course_name,
          faculty_id: editForm.faculty_id,
          room_id: editForm.room_id
        };
      }
      return t;
    });

    setTimetable({
      ...timetable,
      timetable: newTimetableArr
    });
    setEditingEntry(null);
  };

  // Compute all valid faculties across all programs and branches
  const allFaculties = useMemo(() => {
    const names = new Set<string>();
    Object.values(programData).forEach(branches => {
      Object.values(branches).forEach(data => {
        data.faculties.forEach(f => names.add(f.id));
      });
    });
    return Array.from(names);
  }, [programData]);

  // Route to login / faculty view before rendering admin UI
  if (!currentUser) return <LoginPage onLogin={handleLogin} validFaculties={allFaculties} />;
  if (currentUser.role === 'faculty') return <FacultyDashboard currentUser={currentUser} onLogout={handleLogout} />;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-300 font-sans selection:bg-indigo-500/30">

      {/* Background Glow Effects */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
        <div className="absolute top-[40%] right-[-10%] w-[30%] h-[50%] rounded-full bg-blue-900/10 blur-[100px]" />
      </div>

      <div className="relative z-10 flex h-screen overflow-hidden">
        {/* Sidebar Navigation */}
        <aside
          className="flex flex-col bg-[#111827]/80 backdrop-blur-xl border-r border-white/5 transition-all duration-300 overflow-hidden shrink-0"
          style={{ width: sidebarCollapsed ? '64px' : '256px' }}
        >
          {/* Sidebar Header */}
          <div className="h-16 flex items-center justify-between px-3 border-b border-white/5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20 shrink-0">
                <Calendar className="text-white h-5 w-5" />
              </div>
              <span
                className="font-bold text-white text-base tracking-tight whitespace-nowrap overflow-hidden transition-all duration-300"
                style={{ opacity: sidebarCollapsed ? 0 : 1, maxWidth: sidebarCollapsed ? 0 : 160 }}
              >NEP Matrix</span>
            </div>
            <button
              onClick={() => setSidebarCollapsed(c => !c)}
              className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-all shrink-0"
              title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {sidebarCollapsed
                ? <PanelLeftOpen className="w-4 h-4" />
                : <PanelLeftClose className="w-4 h-4" />}
            </button>
          </div>

          <nav className="flex-1 py-4 flex flex-col gap-1 px-2">
            <button
              onClick={() => setActiveTab('optimization')}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group w-full ${activeTab === 'optimization' ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
              title="Optimization Engine"
            >
              <LayoutDashboard className={`w-5 h-5 shrink-0 ${activeTab === 'optimization' ? 'text-indigo-400' : 'group-hover:text-slate-300'}`} />
              <span
                className="font-medium whitespace-nowrap overflow-hidden transition-all duration-300"
                style={{ opacity: sidebarCollapsed ? 0 : 1, maxWidth: sidebarCollapsed ? 0 : 160 }}
              >Generate TimeTable</span>
            </button>
            <button
              onClick={() => setActiveTab('data')}
              className={`flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group w-full ${activeTab === 'data' ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'}`}
              title="Entity Management"
            >
              <DatabaseZap className={`w-5 h-5 shrink-0 ${activeTab === 'data' ? 'text-indigo-400' : 'group-hover:text-slate-300'}`} />
              <span
                className="font-medium whitespace-nowrap overflow-hidden transition-all duration-300"
                style={{ opacity: sidebarCollapsed ? 0 : 1, maxWidth: sidebarCollapsed ? 0 : 160 }}
              >Data Management</span>
            </button>
          </nav>

          {!sidebarCollapsed && (
            <div className="p-3 border-t border-white/5 space-y-2">
              <div className="bg-indigo-900/20 rounded-xl p-3 border border-indigo-500/20 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-20"><Zap className="w-8 h-8" /></div>
                <h4 className="text-indigo-300 font-semibold text-xs mb-1 flex items-center gap-1"><Sparkles className="w-3 h-3" />OR-Tools Active</h4>
                <p className="text-[10px] text-indigo-200/60 leading-relaxed">Constraint Satisfaction solver ready.</p>
              </div>
              {/* User + Logout */}
              {currentUser && (
                <div className="flex items-center justify-between gap-2 bg-white/[0.03] border border-white/5 rounded-xl px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{currentUser.name}</p>
                    <p className="text-[10px] text-slate-500 capitalize">{currentUser.role}</p>
                  </div>
                  <button onClick={handleLogout} title="Logout" className="text-slate-500 hover:text-red-400 transition-colors shrink-0">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 lg:p-10 scroll-smooth">

          <header className="mb-8 animate-in fade-in slide-in-from-top-4 duration-700">
            {/* Program Selector */}
            <div className="mb-6">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-3 flex items-center gap-2">
                <GraduationCap className="w-3.5 h-3.5" /> Select Academic Program
              </p>
              <div className="grid grid-cols-3 gap-4">
                {PROGRAMS.map(p => {
                  const isActive = selectedProgram === p.id;
                  const descriptions: Record<string, string> = {
                    btech: 'Undergraduate Engineering',
                    mtech: 'Postgraduate Technology',
                    mba:   'Postgraduate Management',
                  };
                  return (
                    <button
                      key={p.id}
                      onClick={() => handleSelectProgram(p.id)}
                      className={`relative group overflow-hidden rounded-2xl p-px transition-all duration-300 ${isActive ? 'shadow-2xl shadow-indigo-500/20 scale-[1.02]' : 'hover:scale-[1.01]'}`}
                    >
                      {/* animated border gradient */}
                      <div className={`absolute inset-0 bg-gradient-to-br ${p.color} transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'}`} />
                      <div className={`relative rounded-2xl px-5 py-4 text-left transition-all duration-300 ${isActive ? 'bg-[#0e1420]' : 'bg-[#111827] group-hover:bg-[#0e1420]'}`}>
                        {/* Top row */}
                        <div className="flex items-center justify-between mb-2">
                          <span className={`text-xl font-black tracking-tight ${isActive ? 'text-white' : 'text-slate-300'}`}>{p.label}</span>
                          {isActive
                            ? <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border ${p.badge}`}>ACTIVE</span>
                            : <span className="text-[9px] text-slate-600 font-semibold uppercase tracking-widest">Select</span>
                          }
                        </div>
                        <p className={`text-xs font-medium ${isActive ? 'text-slate-400' : 'text-slate-600'}`}>{descriptions[p.id]}</p>
                        {/* Bottom indicator bar */}
                        <div className={`mt-3 h-0.5 rounded-full bg-gradient-to-r ${p.color} transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-30'}`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Branch Selector */}
            <div className="mb-6">
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-3 flex items-center gap-2">
                <ChevronRight className="w-3.5 h-3.5" /> Select Branch
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {BRANCHES[selectedProgram]?.map(b => {
                  const isActive = selectedBranch === b.id;
                  const prog = PROGRAMS.find(p => p.id === selectedProgram)!;
                  return (
                    <button
                      key={b.id}
                      onClick={() => handleSelectBranch(b.id)}
                      className={`relative group overflow-hidden rounded-2xl p-px transition-all duration-300 ${isActive ? 'shadow-xl shadow-indigo-500/20 scale-[1.03]' : 'hover:scale-[1.01]'}`}
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${prog.color} transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'}`} />
                      <div className={`relative rounded-2xl px-4 py-4 text-left transition-all duration-300 ${isActive ? 'bg-[#0e1420]' : 'bg-[#111827] group-hover:bg-[#0e1420]'}`}>
                        <div className="text-2xl mb-2">{b.icon}</div>
                        <p className={`text-sm font-bold leading-snug ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'}`}>{b.label}</p>
                        <div className={`mt-2 h-0.5 rounded-full bg-gradient-to-r ${prog.color} transition-opacity duration-300 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-40'}`} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <h1 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight mb-2">
              {(() => {
                const branch = BRANCHES[selectedProgram]?.find(b => b.id === selectedBranch);
                const prog   = PROGRAMS.find(p => p.id === selectedProgram);
                return activeTab === 'optimization'
                  ? <>{prog?.label} — {branch?.label} <span className="text-indigo-400">Timetable</span></>
                  : <>{prog?.label} — {branch?.label} <span className="text-indigo-400">Data</span></>;
              })()}
            </h1>
            <p className="text-slate-400 text-sm lg:text-base flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> System operating under NEP 2020 Multi-disciplinary guidelines.
            </p>

          </header>

          {/* --- DATA MANAGEMENT TAB --- */}
          {activeTab === 'data' && (
            <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

                {/* Courses Editor */}
                <div className="bg-[#111827]/60 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/5 shadow-2xl">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3">
                      <div className="bg-blue-500/20 p-2 rounded-lg text-blue-400"><GraduationCap className="w-5 h-5" /></div>
                      Curriculum Courses
                    </h3>
                    <span className="bg-white/5 px-3 py-1 rounded-full text-xs font-medium text-slate-400">{courses.length} Active</span>
                  </div>

                  <div className="space-y-3 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {courses.map(c => (
                      <div key={c.id} className="group relative flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-transparent hover:border-white/10">
                        <div>
                          <div className="flex items-center gap-3 mb-1">
                            <span className="bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 px-2 py-0.5 rounded text-xs font-bold tracking-wider">{c.id}</span>
                            <span className="font-semibold text-slate-200">{c.title}</span>
                          </div>
                          <p className="text-xs text-slate-400">
                            <span className="text-emerald-400">{c.credits} Credits ({c.type})</span> <span className="mx-2 opacity-50">•</span>
                            <Users className="w-3 h-3 inline mr-1 opacity-70" />{c.enrolled_students} <span className="mx-2 opacity-50">•</span>
                            Faculty: <span className="text-slate-300">{c.eligible_faculty.join(', ')}</span>
                          </p>
                        </div>
                        <button onClick={() => setCourses(courses.filter(x => x.id !== c.id))} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-300 p-2 bg-red-400/10 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>

                  <div className="bg-black/20 p-5 rounded-xl border border-white/5 border-dashed relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-blue-500 to-indigo-500"></div>
                    <h4 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2 pt-1 pl-2">Create New Course Module</h4>
                    <div className="grid grid-cols-2 gap-4 pl-2">
                      <input type="text" placeholder="Code (e.g. CS201)" value={newCourse.id} onChange={e => setNewCourse({ ...newCourse, id: e.target.value })} className="input-field-dark gap-2" />
                      <select value={newCourse.type} onChange={e => setNewCourse({ ...newCourse, type: e.target.value as 'Theory' | 'Lab' })} className="input-field-dark !p-2 !h-11">
                        <option className="bg-slate-900" value="Theory">Theory Class</option>
                        <option className="bg-slate-900" value="Lab">Practical Lab</option>
                      </select>
                      <input type="text" placeholder="Course Title" value={newCourse.title} onChange={e => setNewCourse({ ...newCourse, title: e.target.value })} className="input-field-dark col-span-2" />
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-xs text-slate-500">Credits / Slots:</span>
                        <input type="number" value={newCourse.credits || ''} onChange={e => setNewCourse({ ...newCourse, credits: parseInt(e.target.value) || 0 })} className="input-field-dark pl-24 !h-11" />
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-3 text-xs text-slate-500">Enrolled:</span>
                        <input type="number" value={newCourse.enrolled_students || ''} onChange={e => setNewCourse({ ...newCourse, enrolled_students: parseInt(e.target.value) || 0 })} className="input-field-dark pl-20 !h-11" />
                      </div>
                      <input type="text" placeholder="Eligible Faculty (comma separated map)" value={newCourse.eligible_faculty} onChange={e => setNewCourse({ ...newCourse, eligible_faculty: e.target.value })} className="input-field-dark col-span-2" />
                    </div>
                    <button onClick={handleAddCourse} className="mt-4 w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white py-2.5 rounded-lg text-sm font-semibold transition-all flex items-center justify-center gap-2">
                      <Plus className="w-4 h-4" /> Inject Course Payload
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Faculty Editor */}
                  <div className="bg-[#111827]/60 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/5 shadow-2xl">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3 mb-6">
                      <div className="bg-purple-500/20 p-2 rounded-lg text-purple-400"><Users className="w-5 h-5" /></div>
                      Faculty Roster
                    </h3>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {faculties.map(f => (
                        <div key={f.id} className="group flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 text-slate-300 px-3 py-1.5 rounded-lg text-sm transition-all">
                          <span>{f.id}</span>
                          <button onClick={() => setFaculties(faculties.filter(x => x.id !== f.id))} className="text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3 bg-black/20 p-2 rounded-xl border border-white/5">
                      <input type="text" placeholder="Add Faculty Name" value={newFaculty} onChange={e => setNewFaculty(e.target.value)} className="input-field-dark flex-1 !border-transparent !bg-transparent focus:!ring-0" />
                      <button onClick={handleAddFaculty} className="bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 px-4 rounded-lg transition-all"><Plus className="w-5 h-5" /></button>
                    </div>
                  </div>

                  {/* Rooms Editor */}
                  <div className="bg-[#111827]/60 backdrop-blur-md rounded-2xl p-6 md:p-8 border border-white/5 shadow-2xl">
                    <h3 className="text-xl font-bold text-white flex items-center gap-3 mb-6">
                      <div className="bg-emerald-500/20 p-2 rounded-lg text-emerald-400"><Database className="w-5 h-5" /></div>
                      Infrastructure & Rooms
                    </h3>

                    <div className="space-y-2 mb-6 max-h-[200px] overflow-y-auto custom-scrollbar">
                      {rooms.map(r => (
                        <div key={r.id} className="group flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 rounded-xl transition-all border border-transparent hover:border-white/10">
                          <div className="flex items-center gap-3">
                            <MapPin className="w-4 h-4 text-emerald-500/50" />
                            <span className="font-semibold text-sm text-slate-200">{r.id}</span>
                          </div>
                          <div className="flex items-center gap-4">
                            <span className="text-xs bg-slate-800 text-slate-400 px-2 py-1 rounded border border-white/5">{r.type}</span>
                            <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded border border-emerald-500/20">Cap: {r.capacity}</span>
                            <button onClick={() => setRooms(rooms.filter(x => x.id !== r.id))} className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-400 transition-opacity"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3 bg-black/20 p-2 rounded-xl border border-white/5 border-dashed">
                      <input type="text" placeholder="Room Designation" value={newRoom.id} onChange={e => setNewRoom({ ...newRoom, id: e.target.value })} className="input-field-dark flex-1" />
                      <select value={newRoom.type} onChange={e => setNewRoom({ ...newRoom, type: e.target.value as 'Classroom' | 'LabRoom' })} className="input-field-dark w-32 !p-2">
                        <option className="bg-slate-900" value="Classroom">Classroom</option>
                        <option className="bg-slate-900" value="LabRoom">Lab Room</option>
                      </select>
                      <div className="relative w-28">
                        <span className="absolute left-3 top-3 text-xs text-slate-500">Cap:</span>
                        <input type="number" value={newRoom.capacity || ''} onChange={e => setNewRoom({ ...newRoom, capacity: parseInt(e.target.value) || 0 })} className="input-field-dark pl-9 !p-2" />
                      </div>
                      <button onClick={handleAddRoom} className="bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 px-4 rounded-lg transition-all"><Plus className="w-5 h-5" /></button>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* --- OPTIMIZATION ENGINE TAB --- */}
          {activeTab === 'optimization' && (
            <div className="flex flex-col gap-6 lg:gap-8 animate-in fade-in zoom-in-95 duration-500">

              {/* Top Controls Area */}
              <div className="w-full flex shrink-0">

                <button
                  onClick={generateTimetable}
                  disabled={loading}
                  className="relative group w-full md:w-[320px] h-full min-h-[120px] overflow-hidden rounded-2xl p-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-70 group-hover:opacity-100 transition-opacity animate-gradient-xy"></div>
                  <div className="relative w-full h-full bg-[#0B0F19] rounded-2xl px-6 py-4 flex flex-col items-center justify-center gap-3 transition-all group-hover:bg-opacity-80">
                    {loading ? <Activity className="w-6 h-6 text-indigo-300 animate-pulse" /> : <Sparkles className="w-6 h-6 text-indigo-300" />}
                    <span className="font-bold text-white tracking-wide text-center">{loading ? 'Synthesizing...' : 'GENERATE TIME-TABLE'}</span>
                    {!loading && <ChevronRight className="w-4 h-4 text-white/50 group-hover:translate-x-1 transition-transform" />}
                  </div>
                </button>
              </div>

              {/* Results Area (Calendar View) */}
              <div className="w-full">
                {error && (
                  <div className="bg-red-500/10 text-red-200 p-6 rounded-2xl border border-red-500/30 shadow-xl shadow-red-500/5 flex items-start gap-4 mb-6">
                    <div className="bg-red-500/20 p-3 rounded-xl border border-red-500/30 mt-1"><ShieldCheck className="w-6 h-6 text-red-400" /></div>
                    <div>
                      <h4 className="font-bold text-lg text-red-400">Constraint Violation Exception</h4>
                      <p className="text-sm opacity-80 mt-1 font-mono">{error}</p>
                    </div>
                  </div>
                )}

                {!timetable && !error && !loading && (
                  <div className="bg-[#111827]/40 backdrop-blur-md rounded-3xl border border-white/5 border-dashed h-[600px] flex flex-col items-center justify-center text-center relative overflow-hidden group">
                    <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-1000"></div>
                    <div className="bg-indigo-500/10 p-8 rounded-full mb-6 relative animate-pulse-slow">
                      <div className="absolute inset-0 border border-indigo-500/30 rounded-full animate-ping-slow"></div>
                      <Database className="w-16 h-16 text-indigo-400/50" />
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">Awaiting Instructions</h3>
                    <p className="text-slate-400 max-w-sm">Configure parameters and inject data points to initialize the mathematical constraint solver.</p>
                  </div>
                )}

                {timetable?.status === 'failed' && (
                  <div className="bg-amber-500/10 backdrop-blur-md rounded-3xl p-10 border border-amber-500/20 text-center flex flex-col items-center h-[600px] justify-center shadow-2xl shadow-amber-500/5">
                    <div className="bg-amber-500/20 p-5 rounded-full mb-6 border border-amber-500/30">
                      <Activity className="w-10 h-10 text-amber-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-amber-400 mb-3">No Feasible Matrix Found</h3>
                    <p className="text-amber-200/80 mb-6 max-w-lg leading-relaxed">{timetable.message}</p>
                    <div className="bg-black/40 border border-amber-500/20 rounded-xl p-4 text-sm text-amber-300 text-left w-full max-w-md">
                      <strong className="block mb-2 text-amber-500">Constraint Debugger:</strong>
                      <ul className="list-disc pl-5 space-y-1 opacity-80">
                        <li>Are class enrollments exceeding all room capacities?</li>
                        <li>Is a required faculty missing from the roster?</li>
                        <li>Are there enough time slots to satisfy total required credits?</li>
                      </ul>
                    </div>
                  </div>
                )}

                {timetable?.status === 'success' && (
                  <div className="bg-[#111827]/60 backdrop-blur-xl rounded-3xl border border-white/10 shadow-2xl overflow-hidden animate-in fade-in slide-in-from-bottom-8 duration-700 flex flex-col h-full min-h-[600px]">

                    {/* Results Header */}
                    <div className="px-6 py-5 border-b border-white/5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-transparent to-white/[0.02]">
                      <div className="flex items-center gap-4">
                        <div className="bg-emerald-500/20 p-2.5 rounded-xl border border-emerald-500/30 shadow-lg shadow-emerald-500/10">
                          <ShieldCheck className="w-7 h-7 text-emerald-400" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-white tracking-tight">Genrated Time-Table</h2>
                          <p className="text-xs text-emerald-400/80 font-mono mt-1 flex items-center gap-1"><Zap className="w-3 h-3" /> Constraint satisfaction verified</p>
                        </div>
                      </div>

                      <button
                        onClick={handleDownloadPDF}
                        className="bg-indigo-900/40 border border-indigo-500/30 hover:bg-indigo-900/60 hover:border-indigo-500/50 px-5 py-2.5 rounded-xl text-center shadow-inner cursor-pointer transition-all flex flex-col items-center justify-center gap-1"
                      >
                        <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">Export Result</p>
                        <div className="flex items-center gap-2">
                          <FileDown className="w-4 h-4 text-indigo-400" />
                          <span className="text-sm font-semibold text-white leading-none">Download PDF</span>
                        </div>
                      </button>
                    </div>

                    {/* Calendar Grid Visualization */}
                    <div className="flex-1 overflow-x-auto custom-scrollbar p-4 lg:p-6">
                      <div className="min-w-[900px]">

                        {/* Legend */}
                        <div className="flex items-center gap-6 mb-5 px-2 flex-wrap">
                          <span className="text-xs text-slate-500 uppercase tracking-widest font-semibold">Legend:</span>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-indigo-500/70 border border-indigo-400/50"></div>
                            <span className="text-xs text-slate-400">Theory Class</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-emerald-500/70 border border-emerald-400/50"></div>
                            <span className="text-xs text-slate-400">Lab Practical</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded bg-slate-700/60 border border-slate-600/50 border-dashed"></div>
                            <span className="text-xs text-slate-400">Tutorial / Study</span>
                          </div>
                        </div>

                        {/* Container for the single Grid table */}
                        <div style={{ display: 'grid', gridTemplateColumns: '70px repeat(8, minmax(120px, 1fr))', gap: '8px', gridTemplateRows: 'minmax(36px, auto) repeat(6, minmax(110px, 1fr))' }} className="mb-2 pb-4">

                          {/* Corner Cell */}
                          <div className="flex items-center justify-center font-bold text-[10px] text-slate-500 uppercase tracking-widest bg-white/[0.02] border border-white/5 rounded-xl shadow-inner">
                            DAY \ TIME
                          </div>

                          {/* Top Header: Time Slots */}
                          {TIME_SLOTS.map((time) => {
                            const isLunch = time === "12:00 - 13:00";
                            return (
                              <div key={time} className={`rounded-xl flex items-center justify-center text-center shadow-md p-2 ${isLunch ? 'bg-yellow-900/40 border border-yellow-500/20' : 'bg-slate-800/80 border border-white/5'}`}>
                                <span className={`font-black text-[11px] tracking-wider whitespace-nowrap ${isLunch ? 'text-yellow-500' : 'text-slate-300'}`}>{time}</span>
                              </div>
                            );
                          })}

                          {/* Body Cells */}
                          {DAYS.flatMap((day, dayIndex) => {
                            const dayColors = ['from-blue-600 to-indigo-700', 'from-purple-600 to-blue-700', 'from-teal-600 to-emerald-700', 'from-orange-500 to-amber-600', 'from-pink-600 to-rose-700', 'from-slate-500 to-slate-600'];
                            const rowElements: any[] = [];

                            // 1. Day Label
                            rowElements.push(
                              <div key={`${day}-label`} className={`flex items-center justify-center rounded-xl bg-gradient-to-br ${dayColors[dayIndex]} shadow-md p-2`}>
                                <span className="font-black text-sm text-white tracking-wider uppercase">{day}</span>
                              </div>
                            );

                            // 2. Time Slots
                            TIME_SLOTS.forEach(time => {
                              const isLunch = time === "12:00 - 13:00";

                              if (isLunch) {
                                if (dayIndex === 0) {
                                  rowElements.push(
                                    <div key={`lunch-${day}`} style={{ gridRow: 'span 6' }} className="bg-slate-900/60 rounded-xl border border-dashed border-yellow-500/20 flex flex-col items-center justify-center p-3 h-full overflow-hidden">
                                      <span className="text-yellow-600/60 text-3xl mb-4">🍽</span>
                                      <span className="text-sm font-semibold text-yellow-600/50 uppercase tracking-[0.4em]" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>Lunch Break</span>
                                    </div>
                                  );
                                }
                                return;
                              }

                              const entries = calendarGrid[day]?.[time] || [];
                              const firstEntry = entries[0];
                              const isFiller = firstEntry?.type === 'Filler';
                              const isLab = !isFiller && firstEntry?.course_id && courses.find(c => c.id === firstEntry.course_id)?.type === 'Lab';

                              if (entries.length === 0) {
                                rowElements.push(
                                  <div key={`${day}-${time}`} className="rounded-xl border border-dashed border-white/5 bg-white/[0.015] flex items-center justify-center">
                                    <span className="text-slate-700 text-xs">—</span>
                                  </div>
                                );
                                return;
                              }

                              if (isFiller) {
                                rowElements.push(
                                  <div key={`${day}-${time}`} className="rounded-xl p-3 flex flex-col items-center justify-center bg-slate-800/30 border border-slate-700/30 border-dashed">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center leading-snug">{firstEntry.course_name}</span>
                                    <span className="text-[9px] text-slate-600 mt-1">{firstEntry.course_id}</span>
                                  </div>
                                );
                                return;
                              }

                              rowElements.push(
                                <div key={`${day}-${time}`} className={`rounded-xl p-3 relative overflow-hidden border shadow-lg transition-all hover:scale-[1.02] ${isLab
                                  ? 'bg-gradient-to-br from-emerald-900/40 to-teal-900/30 border-emerald-500/30 shadow-emerald-900/20'
                                  : 'bg-gradient-to-br from-indigo-900/40 to-blue-900/30 border-indigo-500/30 shadow-indigo-900/20'
                                  }`}>
                                  {/* Inner glow */}
                                  <div className={`absolute top-0 right-0 w-12 h-12 blur-2xl rounded-full ${isLab ? 'bg-emerald-500/20' : 'bg-indigo-500/20'}`}></div>

                                  {entries.map((entry: any, idx: number) => (
                                    <div
                                      key={idx}
                                      onClick={() => { setEditingEntry(entry); setEditForm({ course_id: entry.course_id, faculty_id: entry.faculty_id, room_id: entry.room_id }); }}
                                      className="relative z-10 h-full flex flex-col gap-1.5 cursor-pointer hover:bg-white/5 p-1 -m-1 rounded-lg transition-colors"
                                    >
                                      {/* Course Badge */}
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-md uppercase tracking-wider border ${isLab ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' : 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30'}`}>
                                          {entry.course_id}
                                        </span>
                                        {isLab && (
                                          <span className="text-[9px] font-semibold text-emerald-400/80 bg-emerald-400/10 px-1 py-0.5 rounded border border-emerald-500/20">LAB</span>
                                        )}
                                      </div>
                                      {/* Course Name */}
                                      <p className="text-sm font-extrabold text-white leading-tight drop-shadow-md line-clamp-3">{entry.course_name}</p>
                                      {/* Faculty & Room */}
                                      <div className="mt-auto space-y-0.5">
                                        <p className={`text-[9px] flex items-center gap-1 ${isLab ? 'text-emerald-300/60' : 'text-indigo-300/60'}`}>
                                          <Users className="w-2.5 h-2.5 shrink-0" />
                                          <span className="truncate">{entry.faculty_id}</span>
                                        </p>
                                        <p className={`text-[9px] flex items-center gap-1 ${isLab ? 'text-emerald-300/60' : 'text-indigo-300/60'}`}>
                                          <MapPin className="w-2.5 h-2.5 shrink-0" />
                                          <span className="truncate">{entry.room_id}</span>
                                        </p>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              );
                            });

                            return rowElements;
                          })}
                        </div>
                      </div>
                    </div>

                  </div>
                )}
              </div>
            </div>
          )}

        </main>
      </div>

      {/* Timetable Edit Modal */}
      {editingEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#111827] border border-white/10 p-6 rounded-2xl w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <h3 className="text-xl font-bold text-white mb-1"><span className="text-indigo-400">Edit Class Override:</span></h3>
            <p className="text-slate-400 text-sm mb-6 font-mono">{editingEntry.time_slot_id}</p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs text-slate-500 mb-1 uppercase tracking-wider">Course Module</label>
                <select
                  className="w-full bg-black/40 border border-white/10 text-white text-sm rounded-xl p-3 outline-none focus:border-indigo-500"
                  value={editForm.course_id}
                  onChange={e => setEditForm({ ...editForm, course_id: e.target.value })}
                >
                  {courses.map(c => <option key={c.id} value={c.id}>{c.id} - {c.title}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1 uppercase tracking-wider">Faculty Instructor</label>
                <select
                  className="w-full bg-black/40 border border-white/10 text-white text-sm rounded-xl p-3 outline-none focus:border-indigo-500"
                  value={editForm.faculty_id}
                  onChange={e => setEditForm({ ...editForm, faculty_id: e.target.value })}
                >
                  {faculties.map(f => <option key={f.id} value={f.id}>{f.id}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-500 mb-1 uppercase tracking-wider">Physical Room (Lab/Class)</label>
                <select
                  className="w-full bg-black/40 border border-white/10 text-white text-sm rounded-xl p-3 outline-none focus:border-indigo-500"
                  value={editForm.room_id}
                  onChange={e => setEditForm({ ...editForm, room_id: e.target.value })}
                >
                  {rooms.map(r => <option key={r.id} value={r.id}>{r.id} ({r.type})</option>)}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-white/10">
              <button
                onClick={() => setEditingEntry(null)}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-300 hover:bg-white/5 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-500 text-white hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20"
              >
                Enforce Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
