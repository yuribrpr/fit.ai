import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

/**
 * OptionCard – para selects com cards visuais grandes (ex: Estilo de Treino)
 * Props: options=[{value, label, icon, desc}], value, onChange
 */
export const OptionCard = ({ options, value, onChange }) => (
    <div className="grid grid-cols-2 gap-2">
        {options.map((opt) => {
            const isActive = value === opt.value;
            return (
                <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange(opt.value)}
                    className={`flex flex-col items-start gap-1.5 p-3.5 rounded-xl border text-left transition-all ${isActive
                            ? 'bg-indigo-500/15 border-indigo-500/40 text-white'
                            : 'bg-white/[0.03] border-white/8 text-slate-400 hover:border-white/15 hover:bg-white/[0.05]'
                        }`}
                >
                    {opt.icon && (
                        <div className={`text-xl leading-none ${isActive ? 'filter-none' : 'opacity-60'}`}>
                            {opt.icon}
                        </div>
                    )}
                    <div>
                        <p className={`text-sm font-bold leading-tight ${isActive ? 'text-indigo-300' : 'text-slate-300'}`}>
                            {opt.label}
                        </p>
                        {opt.desc && (
                            <p className="text-[11px] text-slate-600 mt-0.5 font-medium leading-tight">{opt.desc}</p>
                        )}
                    </div>
                    {isActive && (
                        <div className="absolute top-2 right-2">
                            <Check size={12} className="text-indigo-400" />
                        </div>
                    )}
                </button>
            );
        })}
    </div>
);

/**
 * PillSelect – pill buttons horizontais para opções numéricas ou de nível
 * Props: options=[{value, label}], value, onChange
 */
export const PillSelect = ({ options, value, onChange }) => (
    <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
            const isActive = value === opt.value || value === String(opt.value);
            return (
                <button
                    key={opt.value}
                    type="button"
                    onClick={() => onChange(String(opt.value))}
                    className={`px-4 py-2 rounded-full text-sm font-semibold border transition-all ${isActive
                            ? 'bg-indigo-500/20 border-indigo-500/50 text-indigo-300'
                            : 'bg-white/[0.04] border-white/10 text-slate-500 hover:border-white/20 hover:text-slate-300'
                        }`}
                >
                    {opt.label}
                </button>
            );
        })}
    </div>
);

/**
 * DropdownSelect – um dropdown estilizado que substitui o select nativo
 * Props: options=[{value, label, icon?}], value, onChange, placeholder?
 */
export const DropdownSelect = ({ options, value, onChange, placeholder = 'Selecione...' }) => {
    const [open, setOpen] = useState(false);
    const selected = options.find(o => o.value === value);

    return (
        <div className="relative">
            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="dark-input flex items-center justify-between text-left cursor-pointer"
            >
                <span className={selected ? 'text-white font-medium' : 'text-slate-600'}>
                    {selected?.icon && <span className="mr-2">{selected.icon}</span>}
                    {selected?.label || placeholder}
                </span>
                <ChevronDown
                    size={16}
                    className={`text-slate-500 transition-transform shrink-0 ml-2 ${open ? 'rotate-180' : ''}`}
                />
            </button>

            {open && (
                <>
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
                    <div className="absolute top-full left-0 right-0 mt-1.5 bg-[#131929] border border-white/10 rounded-xl overflow-hidden shadow-2xl z-50 max-h-52 overflow-y-auto">
                        {options.map((opt) => (
                            <button
                                key={opt.value}
                                type="button"
                                onClick={() => { onChange(opt.value); setOpen(false); }}
                                className={`w-full flex items-center gap-2.5 px-4 py-3 text-sm font-medium text-left transition-colors hover:bg-white/5 ${value === opt.value ? 'text-indigo-300 bg-indigo-500/10' : 'text-slate-300'
                                    }`}
                            >
                                {opt.icon && <span>{opt.icon}</span>}
                                {opt.label}
                                {value === opt.value && <Check size={14} className="ml-auto text-indigo-400" />}
                            </button>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};
