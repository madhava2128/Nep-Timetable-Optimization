import { useState } from 'react';
import { Calendar, ShieldCheck, User, Lock, LogIn, Eye, EyeOff } from 'lucide-react';

export type UserRole = 'admin' | 'faculty';
export interface CurrentUser { role: UserRole; name: string; }

interface Props {
  onLogin: (user: CurrentUser) => void;
  validFaculties: string[];
}

export default function LoginPage({ onLogin, validFaculties }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setTimeout(() => {
      const u = username.trim();
      if (u === 'admin' && password === 'admin@123') {
        onLogin({ role: 'admin', name: 'Administrator' });
      } else if (validFaculties.includes(u) && password === 'faculty@123') {
        onLogin({ role: 'faculty', name: u });
      } else {
        setError('Invalid username or password. Please try again.');
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[35%] h-[45%] rounded-full bg-blue-900/10 blur-[100px] pointer-events-none" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-4 rounded-2xl shadow-2xl shadow-indigo-500/30 mb-4">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Time-Table System</h1>
          <p className="text-slate-400 text-sm mt-1">NEP 2020 Timetable Optimization System</p>
        </div>

        {/* Card */}
        <div className="bg-[#111827]/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-2xl">
          <h2 className="text-xl font-bold text-white mb-1">Welcome back</h2>
          <p className="text-slate-400 text-sm mb-6">Sign in to access your dashboard</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">Username</label>
              <div className="relative">
                <User className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. admin or Dr. Raju"
                  className="w-full bg-black/30 border border-white/10 text-white text-sm rounded-xl pl-9 pr-4 py-3 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs text-slate-400 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-black/30 border border-white/10 text-white text-sm rounded-xl pl-9 pr-10 py-3 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-slate-600"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 rounded-xl px-3 py-2.5">
                <ShieldCheck className="w-4 h-4 text-red-400 shrink-0" />
                <p className="text-red-300 text-xs">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="relative group w-full overflow-hidden rounded-xl p-px mt-2 disabled:opacity-60"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 opacity-80 group-hover:opacity-100 transition-opacity" />
              <div className="relative bg-[#0B0F19] rounded-xl px-6 py-3 flex items-center justify-center gap-2 group-hover:bg-opacity-80 transition-all">
                {loading
                  ? <span className="text-sm font-bold text-white">Authenticating...</span>
                  : <><LogIn className="w-4 h-4 text-indigo-300" /><span className="text-sm font-bold text-white">Sign In</span></>}
              </div>
            </button>
          </form>

          {/* Hint */}
          <div className="mt-6 p-4 bg-white/[0.03] border border-white/5 rounded-xl space-y-1.5">
            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">Demo Credentials</p>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Admin:</span>
              <span className="text-slate-300 font-mono">admin / admin@123</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Faculty:</span>
              <span className="text-slate-300 font-mono">Dr. Raju / faculty@123</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
