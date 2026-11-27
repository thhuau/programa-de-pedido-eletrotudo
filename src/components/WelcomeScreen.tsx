import React, { useState } from 'react';
import { ChevronRight, Headset, ShieldCheck, Truck, User } from 'lucide-react';
import type { AppUser, UserRole } from '../types.ts';
import { ROLE_META } from '../utils/formatters.ts';
import { BrandLogo, DeliveryLockup } from './BrandLogo.tsx';

interface WelcomeScreenProps {
  users: AppUser[];
  selecting?: boolean;
  errorMessage?: string | null;
  onSelectUser: (user: AppUser) => void;
}

const STORE_PHOTO = '/src/assets/images/store_facade_eletrotudo_1795728665572.jpg';

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  users,
  selecting = false,
  errorMessage,
  onSelectUser,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [imageError, setImageError] = useState(false);

  const activeUsers = users.filter((u) => u.active);

  const handleRoleClick = (role: UserRole) => {
    const matches = activeUsers.filter((u) => u.role === role);
    if (matches.length === 1) {
      onSelectUser(matches[0]);
      return;
    }
    setSelectedRole((prev) => (prev === role ? null : role));
  };

  const roles: Array<{
    role: UserRole;
    icon: React.ReactNode;
    highlighted?: boolean;
  }> = [
    {
      role: 'vendedor',
      icon: <User className="w-6 h-6 text-[#0095F6]" />,
      highlighted: true,
    },
    {
      role: 'operador',
      icon: <Headset className="w-6 h-6 text-[#0B1B36]" />,
    },
    {
      role: 'entregador',
      icon: <Truck className="w-6 h-6 text-[#0B1B36]" />,
    },
    {
      role: 'administrador',
      icon: <ShieldCheck className="w-6 h-6 text-[#0B1B36]" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#061428] flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">
      {/* Top / Left Brand Hero Area */}
      <div className="relative lg:col-span-6 bg-gradient-to-b from-[#EEF4FA] via-[#E5EFF8] to-[#D6E6F6] flex flex-col justify-between overflow-hidden">
        <div className="relative z-10 px-6 pt-8 pb-6 sm:px-10 sm:pt-12 flex flex-col items-center text-center">
          <BrandLogo variant="full" />

          <div className="mt-6">
            <DeliveryLockup />
          </div>

          <p className="mt-2.5 text-sm sm:text-base font-medium italic text-[#0B1B36]">
            Mais agilidade para você e seu cliente!
          </p>
        </div>

        <div className="relative h-44 sm:h-60 lg:h-80 w-full mt-2">
          {!imageError ? (
            <img
              src={STORE_PHOTO}
              alt="Fachada da loja EletroTudo Materiais Elétricos"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover object-center"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#09449C] to-[#0095F6]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#061428] via-[#061428]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#061428]/15 lg:to-[#061428]/40" />

          <div
            className="lg:hidden absolute -bottom-1 left-0 right-0 h-14 bg-[#0095F6]"
            style={{ clipPath: 'polygon(0 0, 100% 72%, 100% 100%, 0 100%)' }}
          />
          <div
            className="lg:hidden absolute -bottom-1 left-0 right-0 h-12 bg-[#061428]"
            style={{ clipPath: 'polygon(0 18%, 100% 84%, 100% 100%, 0 100%)' }}
          />
        </div>
      </div>

      {/* Bottom / Right Profile Selector Panel */}
      <div className="relative lg:col-span-6 bg-[#061428] text-white flex flex-col justify-between px-6 py-8 sm:px-12 sm:py-12">
        <div className="max-w-md w-full mx-auto my-auto">
          <div className="text-center lg:text-left">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold leading-snug text-balance">
              Bem-vindo ao app de entregas da{' '}
              <span className="text-[#0095F6]">EletroTudo!</span>
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              Escolha seu perfil para continuar.
            </p>
          </div>

          {errorMessage && (
            <div className="mt-4 p-3.5 rounded-xl bg-red-950/70 border border-red-500/40 text-xs text-red-200">
              {errorMessage}
            </div>
          )}

          <div className="mt-6 space-y-3.5">
            {roles.map(({ role, icon, highlighted }) => {
              const meta = ROLE_META[role];
              const roleUsers = activeUsers.filter((u) => u.role === role);
              const isExpanded = selectedRole === role;

              return (
                <div key={role} className="space-y-2">
                  <button
                    type="button"
                    disabled={selecting}
                    onClick={() => handleRoleClick(role)}
                    className={`w-full text-left bg-white text-[#0B1B36] rounded-2xl px-4 py-4 flex items-center gap-4 transition-transform duration-150 active:scale-[0.99] hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0095F6] min-h-[72px] disabled:opacity-70 ${
                      highlighted || isExpanded
                        ? 'ring-2 ring-[#0095F6] shadow-lg shadow-[#0095F6]/15'
                        : 'border border-slate-200'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#F0F6FE] flex items-center justify-center shrink-0">
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-base text-[#0B1B36] leading-tight">
                        {meta.label}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 leading-snug">
                        {meta.description}
                      </p>
                    </div>
                    <ChevronRight
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-150 ${
                        isExpanded ? 'rotate-90 text-[#0095F6]' : ''
                      }`}
                    />
                  </button>

                  {isExpanded && roleUsers.length > 0 && (
                    <div className="bg-[#0D213F] border border-[#1E3A63] rounded-xl p-2 space-y-1.5">
                      <div className="px-2.5 pt-1 pb-0.5 text-xs font-medium text-slate-300">
                        Selecione o colaborador conectado:
                      </div>
                      {roleUsers.map((u) => (
                        <button
                          key={u.id}
                          type="button"
                          disabled={selecting}
                          onClick={() => onSelectUser(u)}
                          className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg bg-[#132C52] hover:bg-[#193B6E] text-left transition-colors min-h-[44px] disabled:opacity-70"
                        >
                          <div className="min-w-0">
                            <div className="text-sm font-semibold text-white truncate">
                              {u.name}
                            </div>
                            <div className="text-xs text-slate-300 truncate">
                              {u.branch}
                              {u.station ? ` · ${u.station}` : ''}
                              {u.vehicle ? ` · ${u.vehicle}` : ''}
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-[#38BDF8] whitespace-nowrap shrink-0 ml-3">
                            Entrar
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 pt-4 text-center">
          <div className="inline-flex flex-col items-center">
            <div className="text-lg font-extrabold tracking-tight">
              <span className="text-white">Eletro</span>
              <span className="text-[#0095F6]">Tudo</span>
            </div>
            <div className="w-24 h-0.5 bg-[#0095F6] rounded-full my-1" />
            <span className="text-sm italic text-slate-200">Sempre com você!</span>
          </div>
        </div>
      </div>
    </div>
  );
};
