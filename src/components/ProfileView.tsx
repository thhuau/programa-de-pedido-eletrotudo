import React from 'react';
import {
  Building2,
  Headset,
  LogOut,
  Phone,
  ShieldCheck,
  Truck,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AppUser, UserRole } from '../types.ts';
import { ROLE_META } from '../utils/formatters.ts';

interface ProfileViewProps {
  currentUser: AppUser;
  users: AppUser[];
  onSwitchUser: (user: AppUser) => void;
  onLogout: () => void;
  onOpenUserRegister?: (defaultRole: UserRole) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  users,
  onSwitchUser,
  onLogout,
  onOpenUserRegister,
}) => {
  const activeUsers = users.filter((u) => u.active);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10 space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[#0B1B36]">
          Meu Perfil
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          Dados da conta ativa e troca rápida de colaborador
        </p>
      </div>

      {/* Current User Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-[#09449C] text-white flex items-center justify-center text-lg font-extrabold shrink-0">
              {currentUser.name
                .split(' ')
                .slice(0, 2)
                .map((p) => p[0])
                .join('')}
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-[#0B1B36] truncate">
                {currentUser.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600">
                {ROLE_META[currentUser.role].label} · {currentUser.branch}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="h-11 px-4 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-[#B91C1C] text-xs font-bold inline-flex items-center justify-center gap-2 self-start sm:self-auto whitespace-nowrap"
          >
            <LogOut className="w-4 h-4" />
            <span>Tela inicial / Sair</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-2 text-slate-600">
            <Building2 className="w-4 h-4 text-[#09449C] shrink-0" />
            <span>Unidade: {currentUser.branch}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 tabular-nums">
            <Phone className="w-4 h-4 text-[#09449C] shrink-0" />
            <span>{currentUser.phone}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            {currentUser.role === 'entregador' ? (
              <>
                <Truck className="w-4 h-4 text-[#09449C] shrink-0" />
                <span>{currentUser.vehicle || 'Frota padrão'}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 text-[#09449C] shrink-0" />
                <span>Acesso autorizado</span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Admin quick user creation right in Profile */}
      {currentUser.role === 'administrador' && onOpenUserRegister && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#09449C]" />
            <h3 className="text-base font-bold text-[#0B1B36]">
              Cadastrar novos colaboradores
            </h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => onOpenUserRegister('operador')}
              className="h-11 px-3 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEBFE] text-[#09449C] text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Headset className="w-4 h-4 shrink-0" />
              <span>+ Operador</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenUserRegister('entregador')}
              className="h-11 px-3 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEBFE] text-[#09449C] text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <Truck className="w-4 h-4 shrink-0" />
              <span>+ Entregador</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenUserRegister('vendedor')}
              className="h-11 px-3 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEBFE] text-[#09449C] text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <User className="w-4 h-4 shrink-0" />
              <span>+ Vendedor</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenUserRegister('administrador')}
              className="h-11 px-3 rounded-xl bg-[#EEF6FF] hover:bg-[#DCEBFE] text-[#09449C] text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>+ Admin</span>
            </button>
          </div>
        </div>
      )}

      {/* Quick Role / User Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <Users className="w-5 h-5 text-[#09449C]" />
          <div>
            <h3 className="text-base font-bold text-[#0B1B36]">
              Trocar perfil conectado
            </h3>
            <p className="text-xs text-slate-500">
              Alterne entre Vendedor, Operador, Entregador e Administrador em tempo real
            </p>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {activeUsers.map((u) => {
            const isCurrent = u.id === currentUser.id;
            return (
              <button
                key={u.id}
                type="button"
                onClick={() => onSwitchUser(u)}
                className={`w-full text-left px-5 py-3.5 flex items-center justify-between gap-3 transition-colors ${
                  isCurrent ? 'bg-[#EEF6FF]' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? 'bg-[#09449C] text-white'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {u.role === 'entregador' ? (
                      <Truck className="w-4 h-4" />
                    ) : u.role === 'operador' ? (
                      <Headset className="w-4 h-4" />
                    ) : u.role === 'administrador' ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : (
                      <User className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#0B1B36] truncate">
                      {u.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {ROLE_META[u.role].label} · {u.branch}
                      {u.vehicle ? ` · ${u.vehicle}` : ''}
                    </div>
                  </div>
                </div>

                <span
                  className={`text-xs font-bold shrink-0 ${
                    isCurrent ? 'text-[#09449C]' : 'text-slate-500'
                  }`}
                >
                  {isCurrent ? 'Conectado' : 'Selecionar'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
