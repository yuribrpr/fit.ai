import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Brain, Zap, ChevronLeft, ChevronRight, Check, Target, Dumbbell, Calendar, Clock, Sparkles } from 'lucide-react';
import { OptionCard, PillSelect } from '../components/CustomSelect';

/* ── Data Maps ── */
const STYLE_OPTIONS = [
    { value: 'Musculação', label: 'Musculação', icon: '🏋️', desc: 'Academia' },
    { value: 'Calistenia', label: 'Calistenia', icon: '🤸', desc: 'Peso corporal' },
    { value: 'Crossfit', label: 'Crossfit', icon: '⚡', desc: 'Alta intensidade' },
    { value: 'Funcional / Em Casa', label: 'Em Casa', icon: '🏠', desc: 'Funcional' },
];

const LEVEL_OPTIONS = [
    { value: 'Iniciante', label: 'Iniciante', icon: '🌱', desc: 'Começando agora' },
    { value: 'Intermediário', label: 'Intermediário', icon: '💪', desc: '+6 meses' },
    { value: 'Avançado', label: 'Avançado', icon: '🔥', desc: '+2 anos' },
];

const DAYS_OPTIONS = ['2', '3', '4', '5', '6', '7'].map(d => ({
    value: d,
    label: d === '7' ? '7 — Todos' : `${d} dias`,
}));

const MINUTES_OPTIONS = ['30', '45', '60', '75', '90'].map(m => ({
    value: m,
    label: `${m}min`,
}));

/* ── Progress Bar ── */
const WizardProgress = ({ step, total }) => (
    <div className="flex gap-1.5 mb-6">
        {Array.from({ length: total }, (_, i) => (
            <div
                key={i}
                className={`flex-1 h-1 rounded-full transition-all duration-400 ${i < step ? 'gradient-brand' : i === step ? 'bg-indigo-500/40' : 'bg-white/8'
                    }`}
            />
        ))}
    </div>
);

/* ── Step Card ── */
const StepCard = ({ icon: Icon, label, children }) => (
    <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-300">
        <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/15">
                <Icon size={18} className="text-indigo-400" />
            </div>
            <div>
                <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Configurar</p>
                <h2 className="text-lg font-bold text-white leading-tight">{label}</h2>
            </div>
        </div>
        {children}
    </div>
);

/* ── Steps Definition ── */
const TOTAL_STEPS = 4;

const WorkoutGenerator = () => {
    const { token, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [step, setStep] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [formData, setFormData] = useState({
        days: '4',
        minutes: '60',
        level: 'Iniciante',
        goals: '',
        restrictions: '',
        style: 'Musculação',
        // From user profile
        weight: user?.weight || '',
        height: user?.height || '',
    });

    const set = (key) => (val) => setFormData(p => ({ ...p, [key]: val }));

    /* ─ Validation per step ─ */
    const canProceed = () => {
        if (step === 0) return !!formData.style;
        if (step === 1) return !!formData.level;
        if (step === 2) return !!formData.days && !!formData.minutes;
        if (step === 3) return true;
        return true;
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('http://localhost:5000/api/workouts/generate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Erro ao gerar treino');
            }
            navigate('/my-workouts');
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    const isLastStep = step === TOTAL_STEPS - 1;

    return (
        <div className="animate-in fade-in duration-500 pb-28 md:pb-6">
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
                <div className="gradient-brand p-2.5 rounded-xl shadow-lg shadow-indigo-500/20">
                    <Brain size={18} className="text-white" />
                </div>
                <div>
                    <h1 className="text-xl font-bold text-white">Gerar Treino IA</h1>
                    <p className="text-xs text-slate-500 mt-0.5">Passo {step + 1} de {TOTAL_STEPS}</p>
                </div>
            </div>

            <div className="glass rounded-2xl border border-white/[0.06] p-5 md:p-6 max-w-xl md:mx-auto">
                {/* Progress */}
                <WizardProgress step={step} total={TOTAL_STEPS} />

                {/* Error */}
                {error && (
                    <div className="mb-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium">
                        ⚠ {error}
                    </div>
                )}

                {/* ─── Step 0 — Estilo ─── */}
                {step === 0 && (
                    <StepCard icon={Dumbbell} label="Estilo de Treino">
                        <p className="text-sm text-slate-500 font-medium">Como prefere treinar?</p>
                        <OptionCard
                            options={STYLE_OPTIONS}
                            value={formData.style}
                            onChange={set('style')}
                        />
                    </StepCard>
                )}

                {/* ─── Step 1 — Nível ─── */}
                {step === 1 && (
                    <StepCard icon={Target} label="Nível de Experiência">
                        <p className="text-sm text-slate-500 font-medium">Qual o seu nível atual?</p>
                        <OptionCard
                            options={LEVEL_OPTIONS}
                            value={formData.level}
                            onChange={set('level')}
                        />
                    </StepCard>
                )}

                {/* ─── Step 2 — Agenda ─── */}
                {step === 2 && (
                    <StepCard icon={Calendar} label="Sua Agenda">
                        <div className="space-y-5">
                            <div>
                                <p className="text-sm font-bold text-slate-300 mb-3">Quantos dias por semana?</p>
                                <PillSelect
                                    options={DAYS_OPTIONS}
                                    value={formData.days}
                                    onChange={set('days')}
                                />
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-300 mb-3">Quanto tempo por sessão?</p>
                                <PillSelect
                                    options={MINUTES_OPTIONS}
                                    value={formData.minutes}
                                    onChange={set('minutes')}
                                />
                            </div>
                        </div>
                    </StepCard>
                )}

                {/* ─── Step 3 — Objetivos ─── */}
                {step === 3 && (
                    <StepCard icon={Sparkles} label="Objetivos e Detalhes">
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">Objetivo Principal</label>
                                <textarea
                                    rows={3}
                                    placeholder="Ex: Ganhar massa magra, definir abdômen, melhorar condicionamento..."
                                    value={formData.goals}
                                    onChange={(e) => setFormData(p => ({ ...p, goals: e.target.value }))}
                                    className="dark-input resize-none"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block">
                                    Restrições  <span className="text-slate-700 normal-case tracking-normal">(lesões, limitações)</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="Ex: Dor no joelho, hérnia... (opcional)"
                                    value={formData.restrictions}
                                    onChange={(e) => setFormData(p => ({ ...p, restrictions: e.target.value }))}
                                    className="dark-input"
                                />
                            </div>

                            {/* Profile data preview */}
                            {(user?.weight || user?.height) && (
                                <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                                    <Check size={14} className="text-emerald-400 shrink-0" />
                                    <p className="text-[12px] text-emerald-400 font-semibold">
                                        Medidas do perfil incluídas: {user.weight && `${user.weight}kg`} {user.height && `· ${user.height}cm`}
                                    </p>
                                </div>
                            )}
                        </div>
                    </StepCard>
                )}

                {/* ─── Nav Buttons ─── */}
                <div className="flex gap-3 mt-7">
                    {step > 0 && (
                        <button
                            type="button"
                            onClick={() => setStep(s => s - 1)}
                            className="flex items-center gap-1.5 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:bg-white/8 font-semibold text-sm transition-all"
                        >
                            <ChevronLeft size={16} /> Voltar
                        </button>
                    )}

                    {isLastStep ? (
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={loading}
                            className="btn-primary flex-1 flex items-center justify-center gap-2.5 py-3"
                        >
                            {loading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Gerando com IA...
                                </>
                            ) : (
                                <>
                                    <Zap size={16} /> Gerar Treino Agora
                                </>
                            )}
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() => canProceed() && setStep(s => s + 1)}
                            disabled={!canProceed()}
                            className="btn-primary flex-1 flex items-center justify-center gap-2 py-3"
                        >
                            Próximo <ChevronRight size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* Step dots (mobile bottom indicator) */}
            <div className="flex justify-center gap-2 mt-5">
                {Array.from({ length: TOTAL_STEPS }, (_, i) => (
                    <div
                        key={i}
                        className={`rounded-full transition-all duration-300 ${i === step ? 'w-5 h-1.5 bg-indigo-400' : 'w-1.5 h-1.5 bg-white/15'
                            }`}
                    />
                ))}
            </div>
        </div>
    );
};

export default WorkoutGenerator;
