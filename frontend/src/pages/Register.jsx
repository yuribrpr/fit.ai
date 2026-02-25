import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Dumbbell, Zap, ArrowRight, Eye, EyeOff, Sparkles } from 'lucide-react';

const Register = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = await response.json();
            if (response.ok) {
                login(data.token, data.user);
                navigate('/dashboard');
            } else {
                setError(data.error || 'Falha no cadastro');
            }
        } catch (err) {
            setError('Ocorreu um erro. Por favor, tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#080c14] bg-mesh flex flex-col items-center justify-center p-4 relative overflow-hidden">
            {/* Background orbs */}
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"></div>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 mb-10 group">
                <div className="gradient-brand p-2 rounded-xl shadow-lg group-hover:scale-105 transition-transform">
                    <Dumbbell size={22} className="text-white" />
                </div>
                <span className="text-2xl font-bold tracking-tight text-white">
                    Fit<span className="gradient-brand-text">AI</span>
                </span>
            </Link>

            {/* Card */}
            <div className="w-full max-w-sm glass-strong rounded-2xl neon-glow overflow-hidden">
                <div className="p-8">
                    {/* Badge */}
                    <div className="flex justify-center mb-5">
                        <div className="inline-flex items-center gap-1.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold px-3 py-1.5 rounded-full">
                            <Sparkles size={12} />
                            Acesso Grátis. Sem cartão.
                        </div>
                    </div>
                    <div className="mb-6 text-center">
                        <h1 className="text-2xl font-bold text-white tracking-tight mb-1.5">Criar sua conta</h1>
                        <p className="text-sm text-slate-400 font-medium">Junte-se ao futuro do treinamento por IA</p>
                    </div>

                    {error && (
                        <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-medium">
                            ⚠ {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest ml-1">Usuário</label>
                            <input
                                type="text"
                                placeholder="escolha um nome de usuário"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                className="dark-input"
                                autoComplete="username"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-semibold text-slate-400 uppercase tracking-widest ml-1">Senha</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="crie uma senha forte"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="dark-input pr-12"
                                    autoComplete="new-password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                                >
                                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading || !username || !password}
                            className="btn-primary w-full flex items-center justify-center gap-2.5 mt-2"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    <Zap size={17} />
                                    Criar Conta
                                    <ArrowRight size={15} className="ml-auto" />
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="border-t border-white/5 px-8 py-5 bg-white/[0.02]">
                    <p className="text-sm text-center text-slate-500">
                        Já tem uma conta?{' '}
                        <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">
                            Entrar
                        </Link>
                    </p>
                </div>
            </div>

            <p className="mt-8 text-xs text-center text-slate-600 font-medium tracking-wide">
                Powered by <span className="text-indigo-500">Google Gemini AI</span>
            </p>
        </div>
    );
};

export default Register;
