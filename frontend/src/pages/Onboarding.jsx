import { useState, useContext, useRef } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Camera, ArrowRight, User, Dumbbell, CheckCircle2, Sparkles } from 'lucide-react';

const steps = [
    { icon: '⚖️', label: 'Peso', desc: 'Seu peso atual em kg' },
    { icon: '📏', label: 'Altura', desc: 'Sua altura em cm' },
    { icon: '📸', label: 'Foto', desc: 'Opcional, mas bacana!' },
];

const Onboarding = () => {
    const { user, token, updateUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [weight, setWeight] = useState('');
    const [height, setHeight] = useState('');
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    if (!user) return <Navigate to="/login" replace />;
    if (user.is_onboarded === 1) return <Navigate to="/dashboard" replace />;

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('weight', weight);
            formData.append('height', height);
            if (avatarFile) formData.append('avatar', avatarFile);

            const response = await fetch('http://localhost:5000/api/users/profile', {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` },
                body: formData
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Erro ao salvar o perfil');

            updateUser({
                weight: parseFloat(weight),
                height: parseFloat(height),
                avatar_url: data.user.avatar_url || user.avatar_url,
                is_onboarded: 1
            });
            navigate('/dashboard');
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const progress = [!!weight, !!height, true].filter(Boolean).length;

    return (
        <div className="min-h-screen bg-[#080c14] bg-mesh flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Orbs */}
            <div className="absolute top-0 left-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -mt-20 -ml-20 pointer-events-none"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -mb-20 -mr-20 pointer-events-none"></div>

            <div className="w-full max-w-md relative z-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                {/* Logo */}
                <div className="flex justify-center mb-8">
                    <div className="flex items-center gap-2.5">
                        <div className="gradient-brand p-2 rounded-xl shadow-lg shadow-indigo-500/20">
                            <Dumbbell size={20} className="text-white" />
                        </div>
                        <span className="text-xl font-bold text-white tracking-tight">
                            Fit<span className="gradient-brand-text">AI</span>
                        </span>
                    </div>
                </div>

                <div className="glass-strong rounded-2xl overflow-hidden neon-glow">
                    {/* Header */}
                    <div className="relative px-6 py-7 bg-gradient-to-br from-indigo-600/20 via-purple-600/10 to-transparent border-b border-white/5">
                        <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold px-3 py-1 rounded-full mb-3">
                            <Sparkles size={11} /> Configuração Inicial
                        </div>
                        <h1 className="text-xl font-bold text-white">Olá, {user.username}! 👋</h1>
                        <p className="text-slate-400 text-sm mt-1.5 font-medium leading-relaxed">
                            Precisamos de alguns dados para a IA criar treinos personalizados para o <span className="text-indigo-400">seu corpo</span>.
                        </p>

                        {/* Progress dots */}
                        <div className="flex gap-2 mt-4">
                            {steps.map((s, i) => (
                                <div
                                    key={i}
                                    className={`flex-1 h-1 rounded-full transition-all duration-500 ${i < progress ? 'gradient-brand' : 'bg-white/10'}`}
                                ></div>
                            ))}
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6 space-y-5">
                        {error && (
                            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium">⚠ {error}</div>
                        )}

                        {/* Avatar */}
                        <div className="flex flex-col items-center gap-2.5">
                            <div
                                className="relative w-24 h-24 rounded-full cursor-pointer group overflow-hidden"
                                style={{ background: 'linear-gradient(135deg, rgba(129,140,248,0.2) 0%, rgba(192,132,252,0.2) 100%)', border: '2px solid rgba(129,140,248,0.2)' }}
                                onClick={() => fileInputRef.current.click()}
                            >
                                {avatarPreview ? (
                                    <img src={avatarPreview} alt="Preview" className="w-full h-full object-cover" />
                                ) : (
                                    <User size={40} className="text-slate-500 absolute inset-0 m-auto" />
                                )}
                                <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 rounded-full">
                                    <Camera size={22} className="text-white" />
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => fileInputRef.current.click()}
                                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                            >
                                {avatarPreview ? 'Trocar foto' : '+ Adicionar foto (opcional)'}
                            </button>
                            <input
                                type="file"
                                accept="image/png, image/jpeg, image/webp"
                                className="hidden"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                            />
                        </div>

                        {/* Dados */}
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block ml-0.5">Peso (kg)</label>
                                <input
                                    type="number"
                                    required
                                    step="any"
                                    placeholder="80.5"
                                    value={weight}
                                    onChange={(e) => setWeight(e.target.value)}
                                    className="dark-input text-center text-xl font-bold"
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5 block ml-0.5">Altura (cm)</label>
                                <input
                                    type="number"
                                    required
                                    placeholder="175"
                                    value={height}
                                    onChange={(e) => setHeight(e.target.value)}
                                    className="dark-input text-center text-xl font-bold"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !weight || !height}
                            className="btn-primary w-full flex items-center justify-center gap-2.5 py-4"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    Começar minha Transformação
                                    <ArrowRight size={18} />
                                </>
                            )}
                        </button>

                        <p className="text-xs text-center text-slate-600 flex items-center justify-center gap-1.5">
                            <CheckCircle2 size={11} className="text-emerald-500" />
                            Dados usados somente para personalizar seus treinos
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default Onboarding;
