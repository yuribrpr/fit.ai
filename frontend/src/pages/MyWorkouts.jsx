import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import {
    Dumbbell, Clock, Trash2, ChevronDown, ChevronRight,
    Play, ImageIcon, Youtube, Flame, Zap, LayoutTemplate,
    X, ArrowLeft, Info
} from 'lucide-react';

/* ─── Exercise Row ─── */
const ExerciseRow = ({ ex, exIdx, onVideo, onEquip }) => {
    const [open, setOpen] = useState(false);
    return (
        <div className="border-t border-white/[0.04] first:border-t-0">
            <button
                className="w-full flex items-center justify-between px-4 py-3 text-left active:bg-white/5 transition-colors"
                onClick={() => setOpen(o => !o)}
            >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <span className={`shrink-0 transition-colors ${open ? 'text-indigo-400' : 'text-slate-700'}`}>
                        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </span>
                    <span className="text-sm text-slate-300 font-medium leading-snug break-words">{exIdx + 1}. {ex.name}</span>
                </div>
                <span className="text-[11px] font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-0.5 rounded-full shrink-0 ml-2">
                    {ex.sets}×{ex.reps}
                </span>
            </button>

            {/* Details panel */}
            <div className={`overflow-hidden transition-[max-height,opacity] duration-200 ease-in-out ${open ? 'max-h-56 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="px-4 pb-4 space-y-3">
                    {/* Chips */}
                    <div className="flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400 bg-white/5 px-2.5 py-1 rounded-full">
                            <Clock size={10} className="text-cyan-400" /> {ex.rest_seconds}s descanso
                        </span>
                        {ex.notes && (
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/15 px-2.5 py-1 rounded-full">
                                <Info size={10} /> {ex.notes}
                            </span>
                        )}
                    </div>
                    {/* Action buttons */}
                    <div className="flex gap-2">
                        <button
                            onClick={() => onVideo(ex.name)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold text-red-400 bg-red-500/10 border border-red-500/15 active:scale-95 transition-all"
                        >
                            <Play size={12} /> Como Fazer
                        </button>
                        <button
                            onClick={() => onEquip(ex.name)}
                            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl text-[12px] font-bold text-blue-400 bg-blue-500/10 border border-blue-500/15 active:scale-95 transition-all"
                        >
                            <ImageIcon size={12} /> Equipamento
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ─── Day Card ─── */
const DayCard = ({ day, dayIdx, workoutId, onVideo, onEquip }) => {
    const [open, setOpen] = useState(dayIdx === 0); // first day open by default
    return (
        <div className="rounded-2xl overflow-hidden border border-white/[0.06] bg-white/[0.02]">
            {/* Day header */}
            <button
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-colors ${open ? 'bg-indigo-500/8' : 'hover:bg-white/[0.02]'}`}
                onClick={() => setOpen(o => !o)}
            >
                <span className="w-7 h-7 rounded-xl bg-indigo-500/15 text-indigo-400 text-[11px] font-black flex items-center justify-center shrink-0">
                    {day.day_number}
                </span>
                <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-white leading-tight truncate">{day.focus}</p>
                    <p className="text-[11px] text-slate-600 font-medium mt-0.5">{day.exercises?.length || 0} exercícios</p>
                </div>
                <span className={`shrink-0 transition-transform duration-200 ${open ? 'rotate-180 text-indigo-400' : 'text-slate-700'}`}>
                    <ChevronDown size={16} />
                </span>
            </button>

            {/* Exercises */}
            <div className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${open ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="border-t border-white/[0.04]">
                    {day.exercises?.map((ex, eIdx) => (
                        <ExerciseRow
                            key={eIdx}
                            ex={ex}
                            exIdx={eIdx}
                            onVideo={onVideo}
                            onEquip={onEquip}
                        />
                    ))}
                </div>
            </div>
        </div>
    );
};

/* ─── Workout Card ─── */
const WorkoutCard = ({ workout, onDelete, onVideo, onEquip }) => {
    const [open, setOpen] = useState(false);
    const meta = JSON.parse(workout.prompt_data);
    let planData = null;
    try { planData = JSON.parse(workout.plan_content); } catch { }

    const days = planData?.workout_plan?.days || [];
    const totalEx = days.reduce((s, d) => s + (d.exercises?.length || 0), 0);

    const formatDate = (d) => new Date(d).toLocaleDateString('pt-BR', {
        day: '2-digit', month: 'short', year: 'numeric'
    });

    return (
        <div className={`glass rounded-2xl overflow-hidden border transition-all duration-200 ${open ? 'border-indigo-500/20' : 'border-white/[0.06]'}`}>
            {/* Card header */}
            <div
                className="flex items-start gap-3 px-4 py-4 cursor-pointer active:bg-white/[0.02] transition-colors"
                onClick={() => setOpen(o => !o)}
            >
                {/* Badge */}
                <div className="mt-0.5 w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center shrink-0">
                    <Dumbbell size={16} className="text-indigo-400" />
                </div>

                <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-white leading-tight line-clamp-2 pr-2">
                        {planData?.workout_plan?.title || meta.goals || 'Treino Personalizado'}
                    </p>
                    <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-1.5">
                        <span className="text-[11px] text-slate-600 font-medium">{formatDate(workout.created_at)}</span>
                        <span className="text-[11px] text-indigo-500/80 font-semibold">
                            {days.length}d · {totalEx} ex.
                        </span>
                        <span className="text-[11px] text-slate-600">{meta.minutes}min/dia</span>
                    </div>
                    {planData?.workout_plan?.summary && (
                        <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1 line-clamp-1">
                            <Flame size={9} className="text-orange-400 shrink-0" /> {planData.workout_plan.summary}
                        </p>
                    )}
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0 ml-1">
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(workout.id); }}
                        className="text-slate-700 hover:text-red-400 p-1 rounded-lg hover:bg-red-500/10 transition-colors"
                    >
                        <Trash2 size={14} />
                    </button>
                    <span className={`transition-transform duration-200 ${open ? 'rotate-180 text-indigo-400' : 'text-slate-700'}`}>
                        <ChevronDown size={16} />
                    </span>
                </div>
            </div>

            {/* Expandable style tag */}
            {!open && (
                <div className="px-4 pb-3 flex gap-2">
                    <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/15 px-2.5 py-1 rounded-full uppercase tracking-wider">
                        {meta.style}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-600 bg-white/5 px-2.5 py-1 rounded-full">
                        {meta.level || meta.days + ' dias/sem'}
                    </span>
                </div>
            )}

            {/* Days accordion */}
            <div className={`overflow-hidden transition-[max-height,opacity] duration-300 ease-in-out ${open ? 'max-h-[9999px] opacity-100' : 'max-h-0 opacity-0'}`}>
                {days.length > 0 ? (
                    <div className="px-3 pb-3 pt-1 space-y-2.5 border-t border-white/5">
                        {days.map((day, dIdx) => (
                            <DayCard
                                key={dIdx}
                                day={day}
                                dayIdx={dIdx}
                                workoutId={workout.id}
                                onVideo={onVideo}
                                onEquip={onEquip}
                            />
                        ))}

                        {/* Execution Guide */}
                        {planData?.workout_plan?.execution_guide && (
                            <div className="rounded-2xl bg-indigo-500/5 border border-indigo-500/15 p-4 space-y-3 mt-1">
                                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <Zap size={10} /> Guia de Execução
                                </p>
                                {[
                                    { key: 'warmup', icon: '🔥', label: 'Aquecimento' },
                                    { key: 'cadence', icon: '⏱', label: 'Cadência' },
                                    { key: 'cooldown', icon: '❄️', label: 'Resfriamento' },
                                    { key: 'weekly_tip', icon: '💡', label: 'Dica Semanal' },
                                ].map(({ key, icon, label }) => planData.workout_plan.execution_guide[key] && (
                                    <div key={key} className="flex gap-2.5">
                                        <span className="shrink-0 text-sm mt-0.5">{icon}</span>
                                        <div>
                                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">{label}</p>
                                            <p className="text-[12px] text-slate-300 font-medium leading-relaxed mt-0.5">{planData.workout_plan.execution_guide[key]}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="px-4 pb-4 text-sm text-slate-500 whitespace-pre-line border-t border-white/5 pt-3">
                        {workout.plan_content}
                    </div>
                )}
            </div>
        </div>
    );
};

/* ─── Video Modal ─── */
const VideoModal = ({ data, onClose, onSelectVideo, onBack }) => (
    <div className="fixed inset-0 z-50 flex flex-col" onClick={onClose}>
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />

        <div
            className="relative z-10 flex flex-col bg-[#0d1117] border border-white/10 rounded-t-3xl mt-auto h-[90vh] md:m-auto md:rounded-2xl md:max-w-2xl md:w-full md:h-[80vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
        >
            {/* Handle (mobile only) */}
            <div className="flex justify-center pt-3 pb-1 md:hidden">
                <div className="w-10 h-1 bg-white/15 rounded-full"></div>
            </div>

            {/* Header */}
            <div className="flex items-center gap-3 px-5 py-3 border-b border-white/5 shrink-0">
                {data.selectedVideo ? (
                    <button onClick={onBack} className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-white/10 transition-colors">
                        <ArrowLeft size={18} />
                    </button>
                ) : (
                    <Youtube size={18} className="text-red-400 shrink-0" />
                )}
                <p className="text-sm font-bold text-white flex-1 truncate">{data.title}</p>
                <button onClick={onClose} className="text-slate-500 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 font-bold text-lg transition-colors">×</button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-hidden relative">
                {data.selectedVideo ? (
                    <iframe
                        className="w-full h-full"
                        src={`https://www.youtube.com/embed/${data.selectedVideo.id}?autoplay=1`}
                        title="YouTube"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : data.loading ? (
                    <div className="flex flex-col gap-3 items-center justify-center h-full">
                        <div className="w-8 h-8 border-2 border-white/10 border-t-red-400 rounded-full animate-spin"></div>
                        <p className="text-sm text-slate-500">Buscando vídeos...</p>
                    </div>
                ) : (
                    <div className="overflow-y-auto h-full p-4 space-y-3">
                        <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">Toque para assistir</p>
                        {data.videos.map((v) => (
                            <button
                                key={v.id}
                                onClick={() => onSelectVideo(v)}
                                className="w-full flex gap-3 glass rounded-xl p-3 border border-white/[0.06] hover:border-indigo-500/20 active:scale-[0.98] transition-all text-left group"
                            >
                                <div className="relative shrink-0 w-28 h-[62px] rounded-lg overflow-hidden bg-black">
                                    <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover" />
                                    <span className="absolute bottom-1 right-1 bg-black/80 text-white text-[9px] px-1.5 py-0.5 rounded font-bold">{v.duration}</span>
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/30 transition-opacity">
                                        <Play size={22} className="text-white drop-shadow" />
                                    </div>
                                </div>
                                <div className="min-w-0 flex flex-col justify-center">
                                    <p className="text-sm font-semibold text-slate-200 line-clamp-2 leading-snug">{v.title}</p>
                                    <div className="flex items-center gap-1 mt-1.5">
                                        <Youtube size={11} className="text-red-400" />
                                        <span className="text-[10px] text-slate-600">YouTube</span>
                                    </div>
                                </div>
                            </button>
                        ))}
                    </div>
                )}
            </div>
        </div>
    </div>
);

/* ─── Equipment Modal ─── */
const EquipModal = ({ data, onClose }) => (
    <div className="fixed inset-0 z-50 flex flex-col" onClick={onClose}>
        <div className="absolute inset-0 bg-black/80 backdrop-blur-md" />
        <div
            className="relative z-10 flex flex-col bg-[#0d1117] border border-white/10 rounded-t-3xl mt-auto h-[85vh] md:m-auto md:rounded-2xl md:max-w-2xl md:w-full md:h-[75vh] overflow-hidden"
            onClick={e => e.stopPropagation()}
        >
            <div className="flex justify-center pt-3 pb-1 md:hidden">
                <div className="w-10 h-1 bg-white/15 rounded-full"></div>
            </div>
            <div className="flex items-center gap-3 px-5 py-3 border-b border-white/5 shrink-0">
                <ImageIcon size={18} className="text-blue-400 shrink-0" />
                <p className="text-sm font-bold text-white flex-1 truncate">{data.title}</p>
                <button onClick={onClose} className="text-slate-500 hover:text-white w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/10 font-bold text-lg">×</button>
            </div>
            <div className="flex-1 relative">
                <iframe
                    className="absolute inset-0 w-full h-full"
                    src={`https://www.google.com/search?tbm=isch&igu=1&q=${encodeURIComponent(data.query)}`}
                    title="Imagens"
                    frameBorder="0"
                />
            </div>
        </div>
    </div>
);

/* ─── Main Component ─── */
const MyWorkouts = () => {
    const { token, logout } = useContext(AuthContext);
    const [workouts, setWorkouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [videoModal, setVideoModal] = useState(null);
    const [equipModal, setEquipModal] = useState(null);

    useEffect(() => {
        (async () => {
            try {
                const res = await fetch('http://localhost:5000/api/workouts', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.status === 401) { logout(); return; }
                if (!res.ok) throw new Error('Falha ao carregar');
                setWorkouts(await res.json());
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        })();
    }, [token]);

    const handleDelete = async (id) => {
        if (!window.confirm('Remover este treino?')) return;
        try {
            const res = await fetch(`http://localhost:5000/api/workouts/${id}`, {
                method: 'DELETE', headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error();
            setWorkouts(p => p.filter(w => w.id !== id));
        } catch { alert('Erro ao remover treino'); }
    };

    const openVideoModal = async (name) => {
        const query = `Como executar ${name} academia`;
        setVideoModal({ title: name, videos: [], loading: true, selectedVideo: null });
        try {
            const res = await fetch(`http://localhost:5000/api/workouts/videos?q=${encodeURIComponent(query)}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setVideoModal(p => ({ ...p, videos: data, loading: false }));
            }
        } catch {
            setVideoModal(p => ({ ...p, loading: false }));
        }
    };

    const openEquipModal = (name) => {
        const query = `${name} academia maquina equipamento exercícios`;
        setEquipModal({ title: name, query });
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-white/10 border-t-indigo-400 rounded-full animate-spin"></div>
                <span className="text-sm text-slate-500">Carregando...</span>
            </div>
        </div>
    );

    return (
        <div className="animate-in fade-in duration-500 pb-24 md:pb-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                    <div className="gradient-brand p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
                        <Dumbbell size={18} className="text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold text-white">Meus Treinos</h1>
                        <p className="text-xs text-slate-600 mt-0.5">{workouts.length} treino{workouts.length !== 1 ? 's' : ''} salvos</p>
                    </div>
                </div>
                <a href="/generator">
                    <button className="btn-primary flex items-center gap-1.5 text-xs py-2.5 px-4">
                        <Zap size={13} /> Novo
                    </button>
                </a>
            </div>

            {error && (
                <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-4">⚠ {error}</div>
            )}

            {workouts.length === 0 && !error ? (
                <div className="glass rounded-2xl border border-white/5 py-14 px-6 text-center">
                    <div className="w-14 h-14 rounded-2xl gradient-card border border-indigo-500/15 flex items-center justify-center mx-auto mb-4">
                        <LayoutTemplate size={26} className="text-indigo-400" />
                    </div>
                    <h3 className="text-base font-bold text-white mb-1.5">Nenhum treino criado</h3>
                    <p className="text-sm text-slate-500 mb-5">Gere sua primeira rotina com IA gratuitamente.</p>
                    <a href="/generator">
                        <button className="btn-primary flex items-center gap-2 mx-auto">
                            <Zap size={15} /> Criar Treino com IA
                        </button>
                    </a>
                </div>
            ) : (
                <div className="space-y-3">
                    {workouts.map((workout) => (
                        <WorkoutCard
                            key={workout.id}
                            workout={workout}
                            onDelete={handleDelete}
                            onVideo={openVideoModal}
                            onEquip={openEquipModal}
                        />
                    ))}
                </div>
            )}

            {/* Modals */}
            {videoModal && (
                <VideoModal
                    data={videoModal}
                    onClose={() => setVideoModal(null)}
                    onSelectVideo={(v) => setVideoModal(p => ({ ...p, selectedVideo: v }))}
                    onBack={() => setVideoModal(p => ({ ...p, selectedVideo: null }))}
                />
            )}
            {equipModal && (
                <EquipModal
                    data={equipModal}
                    onClose={() => setEquipModal(null)}
                />
            )}
        </div>
    );
};

export default MyWorkouts;
