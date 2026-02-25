import { useContext, useState } from 'react';
import { Navigate, Outlet, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Dumbbell, Activity, Brain, User, X, Menu, Zap, ChevronRight } from 'lucide-react';

// Utility to generate consistent avatar color from username
const getAvatarGradient = (name = '') => {
    const colors = [
        ['#818cf8', '#c084fc'],
        ['#38bdf8', '#818cf8'],
        ['#34d399', '#38bdf8'],
        ['#f59e0b', '#f97316'],
        ['#f43f5e', '#c084fc'],
    ];
    const idx = name.charCodeAt(0) % colors.length;
    return `linear-gradient(135deg, ${colors[idx][0]} 0%, ${colors[idx][1]} 100%)`;
};

const UserAvatar = ({ user, size = 'md' }) => {
    const sz = size === 'sm' ? 'w-8 h-8 text-sm' : 'w-10 h-10 text-base';
    return (
        <div
            className={`${sz} rounded-full flex items-center justify-center font-bold text-white shrink-0 overflow-hidden`}
            style={{ background: user?.avatar_url ? undefined : getAvatarGradient(user?.username) }}
        >
            {user?.avatar_url ? (
                <img src={`http://localhost:5000${user.avatar_url}`} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
                (user?.username || '?').charAt(0).toUpperCase()
            )}
        </div>
    );
};

const AppLayout = () => {
    const { user, logout } = useContext(AuthContext);
    const location = useLocation();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    if (!user) return <Navigate to="/login" replace />;
    if (user.is_onboarded === 0 && location.pathname !== '/onboarding') return <Navigate to="/onboarding" replace />;

    const navigation = [
        { name: 'Dashboard', href: '/dashboard', icon: Activity, desc: 'Visão geral' },
        { name: 'Meus Treinos', href: '/my-workouts', icon: Dumbbell, desc: 'Biblioteca' },
        { name: 'Gerador IA', href: '/generator', icon: Brain, desc: 'Gerar rotina' },
        { name: 'Meu Perfil', href: '/profile', icon: User, desc: 'Configurações' },
    ];

    const isActive = (path) => location.pathname === path;

    return (
        <div className="h-screen bg-[#080c14] flex overflow-hidden font-['Inter',sans-serif]">

            {/* ── Desktop Sidebar ─────────────────────────── */}
            <aside className="hidden md:flex flex-col w-60 lg:w-64 bg-[#0d1117] border-r border-white/5 h-full shrink-0 overflow-y-auto">
                {/* Logo */}
                <div className="px-5 py-5 border-b border-white/5">
                    <Link to="/dashboard" className="flex items-center gap-2.5 group">
                        <div className="gradient-brand p-2 rounded-xl group-hover:scale-105 transition-transform shadow-lg">
                            <Dumbbell size={18} className="text-white" />
                        </div>
                        <span className="text-lg font-bold tracking-tight text-white">
                            Fit<span className="gradient-brand-text">AI</span>
                        </span>
                    </Link>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
                    <div className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 pb-2">Menu</div>
                    {navigation.map((item) => (
                        <Link
                            key={item.name}
                            to={item.href}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${isActive(item.href)
                                ? 'sidebar-active'
                                : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                                }`}
                        >
                            <item.icon size={17} className={isActive(item.href) ? 'text-indigo-400' : 'text-slate-600 group-hover:text-slate-400'} />
                            <span>{item.name}</span>
                            {isActive(item.href) && <ChevronRight size={14} className="ml-auto text-indigo-400 opacity-60" />}
                        </Link>
                    ))}
                </nav>

                {/* User footer */}
                <div className="p-3 border-t border-white/5">
                    <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/5 transition-colors group cursor-default">
                        <UserAvatar user={user} size="sm" />
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-200 truncate">{user.username}</p>
                            <p className="text-[11px] text-slate-600 font-medium">
                                {user.weight && user.height ? `${user.weight}kg · ${user.height}cm` : 'Plano Gratuito'}
                            </p>
                        </div>
                        <button
                            onClick={logout}
                            className="text-slate-600 hover:text-red-400 transition-colors p-1 rounded-lg hover:bg-red-500/10"
                            title="Sair"
                        >
                            <LogOut size={15} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* ── Mobile Top Bar ─────────────────────────── */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-[#0d1117]/90 backdrop-blur-xl border-b border-white/5">
                <Link to="/dashboard" className="flex items-center gap-2 group">
                    <div className="gradient-brand p-1.5 rounded-lg">
                        <Dumbbell size={16} className="text-white" />
                    </div>
                    <span className="text-base font-bold text-white tracking-tight">
                        Fit<span className="gradient-brand-text">AI</span>
                    </span>
                </Link>
                <div className="flex items-center gap-2">
                    <UserAvatar user={user} size="sm" />
                    <button
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="text-slate-400 p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                    >
                        {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </div>

            {/* ── Mobile Drawer ─────────────────────────── */}
            {mobileMenuOpen && (
                <div
                    className="md:hidden fixed inset-0 z-40 bg-black/80 backdrop-blur-sm"
                    onClick={() => setMobileMenuOpen(false)}
                >
                    <div
                        className="fixed top-[57px] left-0 right-0 bottom-0 bg-[#0d1117] border-t border-white/5 p-4 flex flex-col"
                        onClick={e => e.stopPropagation()}
                    >
                        <nav className="flex-1 space-y-1">
                            {navigation.map((item) => (
                                <Link
                                    key={item.name}
                                    to={item.href}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className={`flex items-center gap-4 px-4 py-3.5 rounded-2xl text-base font-medium transition-all ${isActive(item.href)
                                        ? 'sidebar-active'
                                        : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                                        }`}
                                >
                                    <div className={`p-2 rounded-xl ${isActive(item.href) ? 'bg-indigo-500/20' : 'bg-white/5'}`}>
                                        <item.icon size={20} className={isActive(item.href) ? 'text-indigo-400' : 'text-slate-500'} />
                                    </div>
                                    <div>
                                        <p>{item.name}</p>
                                        <p className="text-xs text-slate-600 font-normal">{item.desc}</p>
                                    </div>
                                </Link>
                            ))}
                        </nav>
                        <div className="border-t border-white/5 pt-4 mt-4">
                            <div className="flex items-center gap-3 px-4 mb-4">
                                <UserAvatar user={user} />
                                <div>
                                    <p className="font-semibold text-slate-200 text-sm">{user.username}</p>
                                    <p className="text-xs text-slate-600">{user.weight && user.height ? `${user.weight}kg · ${user.height}cm` : 'Configurar perfil'}</p>
                                </div>
                            </div>
                            <button
                                onClick={logout}
                                className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-2xl font-medium text-sm transition-colors"
                            >
                                <LogOut size={18} /> Sair da conta
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Main Content ─────────────────────────── */}
            <main className="flex-1 min-w-0 overflow-y-auto h-screen">
                <div className="mt-[57px] md:mt-0 px-4 py-6 md:px-8 md:py-8 max-w-5xl mx-auto pb-24 md:pb-8">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AppLayout;
