import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Brain, Dumbbell, Apple, ArrowRight, Zap, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

const StatBadge = ({ label, value, unit }) => (
    <div className="glass rounded-xl p-3 flex flex-col gap-0.5 min-w-0">
        <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">{label}</p>
        <p className="text-xl font-bold text-white leading-none">{value || '—'}<span className="text-xs text-slate-500 font-normal ml-1">{unit}</span></p>
    </div>
);

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';

    return (
        <div className="animate-in fade-in duration-500 space-y-6">
            {/* ── Hero Banner ─────────────────────────── */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600/20 via-purple-600/10 to-transparent border border-indigo-500/15 p-6 md:p-8">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
                <div className="relative z-10">
                    <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold px-3 py-1 rounded-full mb-3">
                        <Zap size={11} /> IA Pronta para Gerar
                    </div>
                    <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                        {greeting}, <span className="gradient-brand-text">{user.username}</span>! 💪
                    </h1>
                    <p className="text-slate-400 mt-1.5 text-sm md:text-base font-medium">Pronto para superar seus limites hoje?</p>

                    {/* Stats Row */}
                    {(user.weight || user.height) && (
                        <div className="grid grid-cols-2 gap-3 mt-5 max-w-xs">
                            <StatBadge label="Peso" value={user.weight} unit="kg" />
                            <StatBadge label="Altura" value={user.height} unit="cm" />
                        </div>
                    )}
                </div>
            </div>

            {/* ── Action Cards ─────────────────────────── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

                {/* Gerar Treino — Destaque principal */}
                <Link to="/generator" className="group block sm:col-span-2 lg:col-span-1 cursor-pointer">
                    <div className="h-full gradient-card rounded-2xl p-5 card-hover flex flex-col gap-3 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none"></div>
                        <div className="flex items-center justify-between">
                            <div className="p-2.5 rounded-xl bg-indigo-500/15">
                                <Brain size={22} className="text-indigo-400" />
                            </div>
                            <div className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full">
                                <Zap size={10} /> Powered by AI
                            </div>
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-white mb-1">Novo Treino IA</h2>
                            <p className="text-sm text-slate-400 font-medium leading-relaxed">
                                Rotina personalizada baseada no seu biotipo e objetivos.
                            </p>
                        </div>
                        <div className="mt-auto">
                            <span className="inline-flex items-center gap-2 text-sm font-bold gradient-brand-text group-hover:gap-3 transition-all">
                                Gerar Agora <ArrowRight size={16} />
                            </span>
                        </div>
                    </div>
                </Link>

                {/* Biblioteca de Treinos */}
                <Link to="/my-workouts" className="group block cursor-pointer">
                    <div className="h-full gradient-card-green rounded-2xl p-5 card-hover flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <div className="p-2.5 rounded-xl bg-emerald-500/15">
                                <Dumbbell size={22} className="text-emerald-400" />
                            </div>
                            <TrendingUp size={16} className="text-emerald-400/50" />
                        </div>
                        <div>
                            <h2 className="text-base font-bold text-white mb-1">Treinos Salvos</h2>
                            <p className="text-sm text-slate-400 font-medium leading-relaxed">
                                Sua biblioteca de rotinas geradas pela IA.
                            </p>
                        </div>
                        <div className="mt-auto">
                            <span className="inline-flex items-center gap-2 text-sm font-bold text-emerald-400 group-hover:gap-3 transition-all">
                                Ver Biblioteca <ArrowRight size={16} />
                            </span>
                        </div>
                    </div>
                </Link>

                {/* Nutrição — Em breve */}
                <div className="h-full gradient-card-amber rounded-2xl p-5 flex flex-col gap-3 opacity-50 relative">
                    <div className="absolute top-3 right-3 text-[10px] font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">Em Breve</div>
                    <div className="flex items-center justify-between">
                        <div className="p-2.5 rounded-xl bg-amber-500/15">
                            <Apple size={22} className="text-amber-400" />
                        </div>
                    </div>
                    <div>
                        <h2 className="text-base font-bold text-white mb-1">Nutrição IA</h2>
                        <p className="text-sm text-slate-400 font-medium leading-relaxed">
                            Macros e dieta calculados para seu biotipo.
                        </p>
                    </div>
                </div>
            </div>

            {/* ── Quick CTA ─────────────────────────── */}
            <div className="glass rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <p className="text-sm font-bold text-white">🚀 Sua próxima transformação começa agora</p>
                    <p className="text-xs text-slate-500 mt-0.5">Gere um treino completo em menos de 10 segundos com IA.</p>
                </div>
                <Link to="/generator">
                    <button className="btn-primary whitespace-nowrap flex items-center gap-2 text-sm">
                        <Brain size={15} /> Gerar Treino
                    </button>
                </Link>
            </div>
        </div>
    );
};

export default Dashboard;
