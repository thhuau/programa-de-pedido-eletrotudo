import React, { useEffect, useState } from 'react';
import {
  Building2,
  Headset,
  Monitor,
  Phone,
  ShieldCheck,
  Truck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import type { AppUser, UserRole } from '../types.ts';
import { formatPhoneMask, ROLE_META } from '../utils/formatters.ts';

interface UserFormModalProps {
  open: boolean;
  initialRole?: UserRole;
  editingUser?: AppUser | null;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    name: string;
    role: UserRole;
    branch: string;
    phone: string;
    vehicle?: string;
    station?: string;
  }) => Promise<void>;
}

export const UserFormModal: React.FC<UserFormModalProps> = ({
  open,
  initialRole = 'operador',
  editingUser = null,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(initialRole);
  const [branch, setBranch] = useState('Matriz');
  const [phone, setPhone] = useState('');
  const [vehicle, setVehicle] = useState('');
  const [station, setStation] = useState('');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingUser) {
      setName(editingUser.name);
      setRole(editingUser.role);
      setBranch(editingUser.branch);
      setPhone(editingUser.phone);
      setVehicle(editingUser.vehicle || '');
      setStation(editingUser.station || '');
    } else {
      setName('');
      setRole(initialRole);
      setBranch('Matriz');
      setPhone('');
      setVehicle('');
      setStation(initialRole === 'operador' ? 'Despacho 01' : '');
    }
    setErrorMsg('');
  }, [open, editingUser, initialRole]);

  if (!open) return null;

  const roleOptions: Array<{
    value: UserRole;
    label: string;
    icon: React.ReactNode;
  }> = [
    { value: 'operador', label: 'Operador', icon: <Headset className="w-4 h-4" /> },
    { value: 'entregador', label: 'Entregador', icon: <Truck className="w-4 h-4" /> },
    { value: 'vendedor', label: 'Vendedor', icon: <User className="w-4 h-4" /> },
    { value: 'administrador', label: 'Administrador', icon: <ShieldCheck className="w-4 h-4" /> },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim() || !branch.trim()) {
      setErrorMsg('Preencha o nome completo e a unidade/filial.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        id: editingUser?.id,
        name: name.trim(),
        role,
        branch: branch.trim(),
        phone: phone.trim() || '(83) 99000-0000',
        vehicle: role === 'entregador' ? vehicle.trim() : undefined,
        station: role !== 'entregador' ? station.trim() : undefined,
      });
      onClose();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao salvar colaborador.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#061428]/55 backdrop-blur-xs p-0 sm:p-4">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-label={editingUser ? 'Editar colaborador' : 'Cadastrar colaborador'}
        className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EEF6FF] text-[#09449C] flex items-center justify-center shrink-0">
              <UserPlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#0B1B36] leading-tight">
                {editingUser ? 'Editar Colaborador' : 'Cadastrar Colaborador'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {ROLE_META[role].description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-10 h-10 rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
              {errorMsg}
            </div>
          )}

          {/* Role selector */}
          <div className="space-y-2">
            <label className="block text-xs font-bold text-[#09449C]">
              Perfil de acesso <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {roleOptions.map((opt) => {
                const active = role === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setRole(opt.value)}
                    className={`h-11 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 border transition-colors ${
                      active
                        ? 'bg-[#09449C] text-white border-[#09449C]'
                        : 'bg-[#F8FAFC] text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="user-name"
              className="block text-xs font-bold text-[#09449C] mb-1.5"
            >
              Nome completo <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                id="user-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Bruno Nascimento"
                className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="user-branch"
                className="block text-xs font-bold text-[#09449C] mb-1.5"
              >
                Unidade / Filial <span className="text-red-500">*</span>
              </label>
              <div className="relative flex items-center">
                <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="user-branch"
                  list="eletrotudo-filiais"
                  type="text"
                  required
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="Matriz"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] outline-none"
                />
                <datalist id="eletrotudo-filiais">
                  <option value="Matriz" />
                  <option value="Filial Sul" />
                  <option value="Filial Centro" />
                  <option value="Centro de Distribuição" />
                </datalist>
              </div>
            </div>

            <div>
              <label
                htmlFor="user-phone"
                className="block text-xs font-bold text-[#09449C] mb-1.5"
              >
                Telefone / WhatsApp
              </label>
              <div className="relative flex items-center">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="user-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(formatPhoneMask(e.target.value))}
                  placeholder="(83) 99999-0000"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          {role === 'entregador' ? (
            <div>
              <label
                htmlFor="user-vehicle"
                className="block text-xs font-bold text-[#09449C] mb-1.5"
              >
                Veículo e placa
              </label>
              <div className="relative flex items-center">
                <Truck className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="user-vehicle"
                  type="text"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  placeholder="Ex.: Fiorino Branca · ABC-1234"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] outline-none"
                />
              </div>
            </div>
          ) : (
            <div>
              <label
                htmlFor="user-station"
                className="block text-xs font-bold text-[#09449C] mb-1.5"
              >
                Estação / Posto de trabalho
              </label>
              <div className="relative flex items-center">
                <Monitor className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                <input
                  id="user-station"
                  type="text"
                  value={station}
                  onChange={(e) => setStation(e.target.value)}
                  placeholder="Ex.: Despacho 03 · Turno Tarde"
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] outline-none"
                />
              </div>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-11 px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="h-11 px-5 rounded-xl bg-[#09449C] hover:bg-[#07367D] disabled:opacity-60 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>
                {saving
                  ? 'Salvando...'
                  : editingUser
                  ? 'Salvar Alterações'
                  : `Cadastrar ${ROLE_META[role].label}`}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
