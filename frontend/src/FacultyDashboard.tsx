import { Calendar, MapPin, Users, LogOut, Clock, BookOpen, GraduationCap } from 'lucide-react';
import type { CurrentUser } from './LoginPage';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const TIME_SLOTS = [
  "09:00 - 10:00", "10:00 - 11:00", "11:00 - 12:00",
  "12:00 - 13:00", "13:00 - 14:00", "14:00 - 15:00",
  "15:00 - 16:00", "16:00 - 17:00",
];

interface Props {
  currentUser: CurrentUser;
  onLogout: () => void;
}

export default function FacultyDashboard({ currentUser, onLogout }: Props) {
  // Load persisted timetable from localStorage
  const raw = localStorage.getItem('nep_timetable');
  const program = localStorage.getItem('nep_program') || '';
  const branch  = localStorage.getItem('nep_branch')  || '';
  const savedTimetable: any[] = raw ? JSON.parse(raw) : [];

  // Filter entries for this faculty
  const myEntries = savedTimetable.filter(e => e.faculty_id === currentUser.name);

  // Build a lookup: day → time → entry
  const grid: Record<string, Record<string, any>> = {};
  DAYS.forEach(d => { grid[d] = {}; });
  myEntries.forEach(entry => {
    const parts = entry.time_slot_id.split(' ');
    const day  = parts[0];
    const time = parts[1] + ' ' + parts[2] + ' ' + parts[3];
    if (grid[day]) grid[day][time] = entry;
  });

  const totalClasses = myEntries.length;
  const theoryCount  = myEntries.filter(e => !e.course_name?.toLowerCase().includes('lab')).length;
  const labCount     = myEntries.filter(e =>  e.course_name?.toLowerCase().includes('lab')).length;
  const uniqueCourses = [...new Set(myEntries.map(e => e.course_id))].length;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-300 font-sans">
      {/* Background Glows */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[30%] h-[50%] rounded-full bg-emerald-900/10 blur-[100px]" />
      </div>

      <div className="relative z-10">
        {/* Top Nav */}
        <header className="bg-[#111827]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-indigo-500/20">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white">NEP Matrix</h1>
              <p className="text-xs text-slate-500">Faculty Portal</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold text-white leading-none">{currentUser.name}</p>
                <p className="text-[10px] text-emerald-400 mt-0.5">Faculty</p>
              </div>
            </div>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 px-3 py-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl border border-white/10 hover:border-red-500/30 transition-all text-sm font-medium"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        <main className="p-6 lg:p-10 max-w-[1600px] mx-auto">
          {/* Greeting */}
          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-white mb-1">
              Hello, <span className="text-indigo-400">{currentUser.name}</span> 👋
            </h2>
            <p className="text-slate-400 text-sm flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-emerald-400" />
              Your weekly timetable
              {program && branch && <span className="text-slate-500">— {program.toUpperCase()} / {branch.toUpperCase()}</span>}
            </p>
          </div>

          {savedTimetable.length === 0 ? (
            /* Empty state — no timetable generated yet */
            <div className="text-center py-28 flex flex-col items-center gap-4">
              <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
                <Clock className="w-12 h-12 text-slate-600 mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-slate-400">No Timetable Available Yet</h3>
              <p className="text-slate-500 text-sm max-w-sm">
                The admin hasn't generated a timetable yet. Check back after the admin generates one for your program.
              </p>
            </div>
          ) : myEntries.length === 0 ? (
            <div className="text-center py-28 flex flex-col items-center gap-4">
              <div className="bg-white/5 rounded-3xl p-6 border border-white/10">
                <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
              </div>
              <h3 className="text-xl font-bold text-slate-400">No Classes Assigned</h3>
              <p className="text-slate-500 text-sm max-w-sm">
                You have no assigned classes in the current timetable. Contact the admin if this seems incorrect.
              </p>
            </div>
          ) : (
            <>
              {/* Stats Row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Total Classes / Week', value: totalClasses, color: 'text-indigo-400', bg: 'from-indigo-500/10 to-indigo-500/5', border: 'border-indigo-500/20' },
                  { label: 'Theory Lectures',      value: theoryCount,  color: 'text-blue-400',   bg: 'from-blue-500/10 to-blue-500/5',     border: 'border-blue-500/20'   },
                  { label: 'Lab Practicals',        value: labCount,     color: 'text-emerald-400',bg: 'from-emerald-500/10 to-emerald-500/5',border: 'border-emerald-500/20' },
                  { label: 'Unique Courses',        value: uniqueCourses,color: 'text-purple-400', bg: 'from-purple-500/10 to-purple-500/5',  border: 'border-purple-500/20' },
                ].map(s => (
                  <div key={s.label} className={`bg-gradient-to-br ${s.bg} border ${s.border} rounded-2xl p-5`}>
                    <p className="text-xs text-slate-500 uppercase tracking-widest mb-2">{s.label}</p>
                    <p className={`text-3xl font-black ${s.color}`}>{s.value}</p>
                  </div>
                ))}
              </div>

              {/* Timetable Grid */}
              <div className="bg-[#111827]/60 border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/5 flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-indigo-400" />
                  <h3 className="text-base font-bold text-white">Weekly Schedule</h3>
                </div>
                <div className="p-4 overflow-x-auto">
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: `100px repeat(${DAYS.length}, minmax(130px, 1fr))`,
                    gridTemplateRows: `minmax(36px, auto) repeat(${TIME_SLOTS.length}, minmax(110px, 1fr))`,
                    gap: '8px',
                  }}>
                    {/* Corner */}
                    <div className="flex items-center justify-center rounded-xl bg-white/[0.02] border border-white/5 p-3 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                      TIME \ DAY
                    </div>
                    {/* Day Headers */}
                    {DAYS.map(day => (
                      <div key={day} className="flex items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-3 text-xs font-bold text-indigo-300 uppercase tracking-widest">
                        {day}
                      </div>
                    ))}

                    {/* Rows */}
                    {TIME_SLOTS.map(time => {
                      const isLunch = time === '12:00 - 13:00';
                      return (
                        <>
                          {/* Time label */}
                          <div key={`label-${time}`} className="flex items-center justify-center rounded-xl bg-white/[0.02] border border-white/5 p-2 text-[10px] text-slate-500 font-mono text-center leading-tight">
                            {time}
                          </div>
                          {/* Day cells */}
                          {DAYS.map(day => {
                            if (isLunch) {
                              return (
                                <div key={`${day}-${time}`} className="flex items-center justify-center rounded-xl bg-amber-900/20 border border-amber-500/20 text-[10px] text-amber-400/60 font-semibold py-3">
                                  🍽 Lunch
                                </div>
                              );
                            }
                            const entry = grid[day]?.[time];
                            const isLab = entry?.course_name?.toLowerCase().includes('lab');
                            return entry ? (
                              <div key={`${day}-${time}`} className={`rounded-xl p-3 border relative overflow-hidden ${isLab ? 'bg-gradient-to-br from-emerald-900/40 to-teal-900/30 border-emerald-500/30' : 'bg-gradient-to-br from-indigo-900/40 to-blue-900/30 border-indigo-500/30'}`}>
                                <div className={`absolute top-0 right-0 w-10 h-10 blur-2xl rounded-full ${isLab ? 'bg-emerald-500/20' : 'bg-indigo-500/20'}`} />
                                <p className={`text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-md border inline-block mb-1 ${isLab ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' : 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30'}`}>
                                  {entry.course_id}
                                </p>
                                <p className="text-sm font-extrabold text-white leading-snug drop-shadow-md line-clamp-3">{entry.course_name}</p>
                                <div className="mt-1.5 space-y-0.5">
                                  <p className={`text-[9px] flex items-center gap-1 ${isLab ? 'text-emerald-300/60' : 'text-indigo-300/60'}`}>
                                    <MapPin className="w-2.5 h-2.5 shrink-0" />
                                    <span className="truncate">{entry.room_id}</span>
                                  </p>
                                </div>
                              </div>
                            ) : (
                              <div key={`${day}-${time}`} className="rounded-xl bg-white/[0.015] border border-white/5 border-dashed" />
                            );
                          })}
                        </>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Class List */}
              <div className="mt-6 bg-[#111827]/60 border border-white/10 rounded-2xl overflow-hidden">
                <div className="px-6 py-4 border-b border-white/5 flex items-center gap-3">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-base font-bold text-white">All Assigned Classes</h3>
                </div>
                <div className="divide-y divide-white/5">
                  {myEntries.map((entry, i) => {
                    const isLab = entry.course_name?.toLowerCase().includes('lab');
                    return (
                      <div key={i} className="flex items-center gap-4 px-6 py-3 hover:bg-white/[0.02] transition-colors">
                        <span className={`text-[9px] font-black px-2 py-0.5 rounded-md border w-16 text-center shrink-0 ${isLab ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30' : 'bg-indigo-500/20 text-indigo-300 border-indigo-400/30'}`}>
                          {isLab ? 'LAB' : 'THEORY'}
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white truncate">{entry.course_name}</p>
                          <p className="text-[10px] text-slate-500 font-mono">{entry.course_id}</p>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                          <Clock className="w-3 h-3" />
                          <span>{entry.time_slot_id}</span>
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-400 shrink-0">
                          <MapPin className="w-3 h-3" />
                          <span>{entry.room_id}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
