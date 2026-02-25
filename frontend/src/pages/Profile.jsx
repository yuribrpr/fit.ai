import { useState, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Camera, Save, User, Shield } from 'lucide-react';

const Profile = () => {
    const { user, token, updateUser } = useContext(AuthContext);
    const fileInputRef = useRef(null);

    const [weight, setWeight] = useState(user.weight || '');
    const [height, setHeight] = useState(user.height || '');
    const [avatarFile, setAvatarFile] = useState(null);
    const [avatarPreview, setAvatarPreview] = useState(user.avatar_url ? `http://localhost:5000${user.avatar_url}` : null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState({ text: '', type: '' });

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAvatarFile(file);
            setAvatarPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage({ text: '', type: '' });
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
            if (!response.ok) throw new Error(data.error || 'Erro ao persistir');

            updateUser({
                weight: parseFloat(weight),
                height: parseFloat(height),
                avatar_url: data.user.avatar_url || user.avatar_url
            });
            setMessage({ text: 'Perfil atualizado com sucesso!', type: 'success' });
            setAvatarFile(null);
            setTimeout(() => setMessage({ text: '', type: '' }), 4000);
        } catch (err) {
            setMessage({ text: err.message, type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    // Calculate BMI
    const bmi = weight && height ? (weight / ((height / 100) ** 2)).toFixed(1) : null;
    const bmiLabel = bmi
        ? bmi < 18.5 ? 'Abaixo do peso' : bmi < 25 ? 'Peso normal' : bmi < 30 ? 'Sobrepeso' : 'Obesidade'
        : null;
    const bmiColor = bmi
        ? bmi < 18.5 ? 'text-blue-400' : bmi < 25 ? 'text-emerald-400' : bmi < 30 ? 'text-amber-400' : 'text-red-400'
        : '';

    return (
        <div className="animate-in fade-in duration-500 pb-24 md:pb-0 space-y-5">
            {/* Header */}
            <div className="flex items-center gap-3">
                <div className="gradient-card rounded-xl p-2.5 border border-indigo-500/15">
                    <User size={20} className="text-indigo-400" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-white tracking-tight">Meu Perfil</h1>
                    <p className="text-sm text-slate-500 mt-0.5">Medidas e foto de perfil</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 max-w-xl">
                {/* Avatar + Username Card */}
                <div className="glass rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5">
                    <div className="relative group shrink-0">
                        <div
                            className="w-24 h-24 rounded-2xl overflow-hidden cursor-pointer border-2 border-white/10 hover:border-indigo-500/40 transition-colors"
                            style={{ background: !avatarPreview ? 'linear-gradient(135deg, #818cf8 0%, #c084fc 100%)' : undefined }}
                            onClick={() => fileInputRef.current.click()}
                        >
                            {avatarPreview ? (
                                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <span className="w-full h-full flex items-center justify-center text-3xl font-bold text-white">
                                    {user.username.charAt(0).toUpperCase()}
                                </span>
                            )}
                            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/60 rounded-2xl">
                                <Camera size={24} className="text-white" />
                            </div>
                        </div>
                        <input
                            type="file"
                            accept="image/png, image/jpeg, image/webp"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                        />
                    </div>
                    <div className="text-center sm:text-left">
                        <h2 className="text-xl font-bold text-white">{user.username}</h2>
                        <p className="text-sm text-slate-500 mt-0.5 font-medium">Membro FitAI</p>
                        <button
                            type="button"
                            onClick={() => fileInputRef.current.click()}
                            className="mt-2 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                        >
                            {avatarPreview ? 'Trocar foto' : '+ Adicionar foto'}
                        </button>
                    </div>
                </div>

                {/* Medidas */}
                <div className="glass rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 mb-1">
                        <Shield size={14} className="text-indigo-400" />
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Biotipo</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block ml-0.5">Peso (kg)</label>
                            <input
                                type="number"
                                required
                                step="any"
                                value={weight}
                                onChange={(e) => setWeight(e.target.value)}
                                className="dark-input text-lg font-bold"
                            />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block ml-0.5">Altura (cm)</label>
                            <input
                                type="number"
                                required
                                value={height}
                                onChange={(e) => setHeight(e.target.value)}
                                className="dark-input text-lg font-bold"
                            />
                        </div>
                    </div>

                    {/* BMI Preview */}
                    {bmi && (
                        <div className="flex items-center justify-between pt-2 border-t border-white/5">
                            <p className="text-xs text-slate-500 font-medium">IMC calculado</p>
                            <div className="flex items-center gap-2">
                                <span className={`text-sm font-bold ${bmiColor}`}>{bmi}</span>
                                <span className={`text-xs font-medium ${bmiColor} opacity-70`}>({bmiLabel})</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Feedback */}
                {message.text && (
                    <div className={`p-3.5 rounded-xl text-sm font-medium border ${message.type === 'error'
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                        }`}>
                        {message.type === 'error' ? '⚠ ' : '✓ '}{message.text}
                    </div>
                )}

                {/* Submit */}
                <button
                    type="submit"
                    disabled={loading || !weight || !height}
                    className="btn-primary w-full flex items-center justify-center gap-2.5 py-4"
                >
                    {loading ? (
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                        <>
                            <Save size={17} /> Salvar Alterações
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default Profile;
