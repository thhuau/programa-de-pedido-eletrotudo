import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock,
  Hand,
  Headset,
  ListChecks,
  MapPin,
  Package,
  Plus,
  Radio,
  ShieldCheck,
  Tag,
  Truck,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import type {
  AppTab,
  AppUser,
  Delivery,
  DeliveryStatus,
  OnlineSession,
  UserRole,
} from '../types.ts';
import { ROLE_META, STATUS_META, TYPE_META } from '../utils/formatters.ts';
import { BrandLogo } from './BrandLogo.tsx';

interface DashboardHomeProps {
  currentUser: AppUser;
  users: AppUser[];
  onlineSessions: OnlineSession[];
  deliveries: Delivery[];
  unreadNotifications: number;
  onOpenNotifications: () => void;
  onNavigateTab: (tab: AppTab, statusFilter?: 'all' | DeliveryStatus) => void;
  onSelectDelivery: (delivery: Delivery) => void;
  onQuickStartRoute: (delivery: Delivery) => Promise<void>;
  onQuickClaim: (delivery: Delivery) => Promise<void>;
  onOpenUserRegister: (defaultRole: UserRole) => void;
}

const TRUCK_BANNER = '/src/assets/images/delivery_truck_banner_1795728666201.jpg';

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  currentUser,
  users,
  onlineSessions,
  deliveries,
  unreadNotifications,
  onOpenNotifications,
  onNavigateTab,
  onSelectDelivery,
  onQuickStartRoute,
  onQuickClaim,
  onOpenUserRegister,
}) => {
  const [bannerError, setBannerError] = useState(false);

  const firstName = currentUser.name.split(' ')[0];

  const scopedDeliveries =
    currentUser.role === 'vendedor'
      ? deliveries.filter((d) => d.sellerId === currentUser.id || d.branch === currentUser.branch)
      : deliveries;

  const pendingCount = scopedDeliveries.filter((d) => d.status === 'pendente').length;
  const inRouteCount = scopedDeliveries.filter((d) => d.status === 'em_rota').length;
  const completedCount = scopedDeliveries.filter((d) => d.status === 'concluida').length;

  const latestDeliveries = scopedDeliveries
    .filter((d) => d.status !== 'cancelada')
    .slice(0, 5);

  const canCreateDelivery =
    currentUser.role === 'vendedor' ||
    currentUser.role === 'operador' ||
    currentUser.role === 'administrador';

  const isOperatorOrAdmin =
    currentUser.role === 'operador' || currentUser.role === 'administrador';

  const formatTwoDigits = (n: number) => String(n).padStart(2, '0');
  const activeUsersCount = users.filter((u) => u.active).length;

  return (
    <div className="pb-24 lg:pb-10">
      {/* Royal Blue Hero Header matching Image 2 */}
      <div className="relative bg-gradient-to-br from-[#061D46] via-[#09449C] to-[#0D56BE] text-white overflow-hidden">
        {!bannerError && (
          <img
            src={TRUCK_BANNER}
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            onError={() => setBannerError(true)}
            className="absolute inset-0 w-full h-full object-cover object-right opacity-35 mix-blend-luminosity pointer-events-none"
          />
        )}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#061D46]/90 via-[#09449C]/75 to-[#09449C]/45"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-7 sm:py-7">
          {/* Top Brand + Tagline */}
          <div className="flex items-center justify-between gap-4">
            <BrandLogo variant="compact" className="lg:hidden" />
            <div className="hidden lg:block text-xs font-semibold text-sky-200 tracking-wide">
              Painel Operacional · EletroTudo Materiais Elétricos
            </div>
            <p className="text-xs sm:text-sm italic text-sky-100 text-right">
              Mais agilidade para você e seu cliente!
            </p>
          </div>

          {/* Greeting + Notifications */}
          <div className="mt-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-12 h-12 rounded-full bg-[#1C5CC4] border-2 border-white/25 flex items-center justify-center shrink-0">
                <User className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold leading-tight truncate">
                  Olá, {firstName}!
                </h1>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-sky-100 mt-0.5 truncate">
                  <Tag className="w-3.5 h-3.5 shrink-0 text-[#38BDF8]" />
                  <span>{ROLE_META[currentUser.role].label}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentUser.branch}</span>
                  {currentUser.station && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{currentUser.station}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenNotifications}
              className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-[#061D46]/65 hover:bg-[#061D46]/85 border border-white/20 text-white transition-colors min-h-[44px] shrink-0"
            >
              <span className="relative inline-flex">
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {unreadNotifications}
                  </span>
                )}
              </span>
              <span className="text-xs font-semibold hidden sm:inline whitespace-nowrap">
                Notificações
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-3 relative z-20 space-y-5">
        {/* Entregas de Hoje Card */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EEF6FF] text-[#09449C] flex items-center justify-center shrink-0">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#0B1B36] leading-tight">
                  Entregas de hoje
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {currentUser.role === 'entregador'
                    ? 'Acompanhe os pedidos disponíveis e suas rotas ativas'
                    : currentUser.role === 'operador'
                    ? 'Coordene despachos simultâneos e acompanhe a fila em tempo real'
                    : 'Acompanhe o andamento das suas entregas'}
                </p>
              </div>
            </div>
          </div>

          {/* 3 KPI Stat Cards matching Image 2 */}
          <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
            <button
              type="button"
              onClick={() => onNavigateTab('entregas', 'pendente')}
              className="rounded-xl bg-[#FFF6EB] hover:bg-[#FEEAD1] border border-[#FDE2C0] px-2.5 py-3.5 sm:p-4 flex flex-col items-center justify-center text-center transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#F59E0B] text-white flex items-center justify-center mb-2">
                <Clock className="w-4 h-4" />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#C25E00] leading-none tabular-nums">
                {formatTwoDigits(pendingCount)}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#C25E00] mt-1.5">
                Pendentes
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('entregas', 'em_rota')}
              className="rounded-xl bg-[#ECF5FF] hover:bg-[#DCEEFF] border border-[#CBE4FE] px-2.5 py-3.5 sm:p-4 flex flex-col items-center justify-center text-center transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#09449C] text-white flex items-center justify-center mb-2">
                <Truck className="w-4 h-4" />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#09449C] leading-none tabular-nums">
                {formatTwoDigits(inRouteCount)}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#09449C] mt-1.5">
                Em rota
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('entregas', 'concluida')}
              className="rounded-xl bg-[#ECF9F0] hover:bg-[#DCF4E3] border border-[#C5ECD1] px-2.5 py-3.5 sm:p-4 flex flex-col items-center justify-center text-center transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-[#16A34A] text-white flex items-center justify-center mb-2">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#15803D] leading-none tabular-nums">
                {formatTwoDigits(completedCount)}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-[#15803D] mt-1.5">
                Concluídas
              </div>
            </button>
          </div>

          {/* Primary CTA Button */}
          {canCreateDelivery ? (
            <button
              type="button"
              onClick={() => onNavigateTab('nova_entrega')}
              className="w-full h-12 sm:h-13 rounded-xl bg-[#09449C] hover:bg-[#07367D] text-white font-bold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] transition-all"
            >
              <Plus className="w-5 h-5" />
              <span>NOVA ENTREGA</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigateTab('mapa')}
              className="w-full h-12 sm:h-13 rounded-xl bg-[#09449C] hover:bg-[#07367D] text-white font-bold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2.5 shadow-sm active:scale-[0.99] transition-all"
            >
              <MapPin className="w-5 h-5" />
              <span>VER MAPA DE ROTAS</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </section>

        {/* Live Multi-Access Presence Strip for Operators & Admins */}
        {isOperatorOrAdmin && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#EAF8EE] text-[#15803D] flex items-center justify-center shrink-0">
                <Radio className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#0B1B36] tabular-nums">
                  {onlineSessions.length}{' '}
                  {onlineSessions.length === 1
                    ? 'acesso conectado em tempo real'
                    : 'acessos conectados em tempo real'}
                </div>
                <div className="text-xs text-slate-600 truncate mt-0.5">
                  {onlineSessions.length > 0
                    ? onlineSessions
                        .map(
                          (s) =>
                            `${s.userName} (${ROLE_META[s.role].label}${
                              s.station ? ` · ${s.station}` : ''
                            })`
                        )
                        .join(' · ')
                    : 'Sincronização em tempo real ativa'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('entregas', 'pendente')}
              className="h-9 px-3.5 rounded-lg bg-[#EEF6FF] hover:bg-[#DCEBFE] text-[#09449C] text-xs font-bold shrink-0 self-start sm:self-auto whitespace-nowrap"
            >
              Abrir fila de despacho
            </button>
          </section>
        )}

        {/* Admin Quick Registration Card */}
        {currentUser.role === 'administrador' && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF6FF] text-[#09449C] flex items-center justify-center shrink-0">
                  <UserPlus className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#0B1B36] leading-tight">
                    Cadastro de Equipe e Perfis
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                    {activeUsersCount} colaboradores ativos · Cadastre operador, entregador, vendedor ou admin
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateTab('relatorios')}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#09449C] hover:text-[#07367D] min-h-[40px] px-2"
              >
                <Users className="w-4 h-4" />
                <span>Gerenciar equipe</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => onOpenUserRegister('operador')}
                className="h-12 px-3 rounded-xl bg-[#F4F8FD] hover:bg-[#E4F0FC] border border-[#D4E6FC] text-[#09449C] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Headset className="w-4 h-4 shrink-0" />
                <span className="truncate">+ Operador</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenUserRegister('entregador')}
                className="h-12 px-3 rounded-xl bg-[#F4F8FD] hover:bg-[#E4F0FC] border border-[#D4E6FC] text-[#09449C] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Truck className="w-4 h-4 shrink-0" />
                <span className="truncate">+ Entregador</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenUserRegister('vendedor')}
                className="h-12 px-3 rounded-xl bg-[#F4F8FD] hover:bg-[#E4F0FC] border border-[#D4E6FC] text-[#09449C] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <User className="w-4 h-4 shrink-0" />
                <span className="truncate">+ Vendedor</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenUserRegister('administrador')}
                className="h-12 px-3 rounded-xl bg-[#F4F8FD] hover:bg-[#E4F0FC] border border-[#D4E6FC] text-[#09449C] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="truncate">+ Admin</span>
              </button>
            </div>
          </section>
        )}

        {/* Últimas entregas Section */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ListChecks className="w-5 h-5 text-[#09449C]" />
              <h2 className="text-base sm:text-lg font-bold text-[#0B1B36]">
                Últimas entregas
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('entregas', 'all')}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#09449C] hover:text-[#07367D] min-h-[40px] px-2"
            >
              <span>Ver todas</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {latestDeliveries.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <p className="text-sm text-slate-500">
                Nenhuma entrega registrada ainda hoje.
              </p>
              {canCreateDelivery && (
                <button
                  type="button"
                  onClick={() => onNavigateTab('nova_entrega')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#09449C] text-white text-xs font-bold"
                >
                  <Plus className="w-4 h-4" />
                  Cadastrar primeira entrega
                </button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {latestDeliveries.map((d) => {
                const statusMeta = STATUS_META[d.status];
                return (
                  <div
                    key={d.id}
                    className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectDelivery(d)}
                      className="flex-1 min-w-0 flex items-center gap-3.5 text-left group min-h-[56px]"
                    >
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${statusMeta.bgClass} ${statusMeta.textClass}`}
                      >
                        <Package className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-sm sm:text-base font-bold font-mono text-[#0B1B36] tabular-nums">
                            #{d.orderNumber}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span className="text-xs font-medium text-slate-500">
                            {TYPE_META[d.deliveryType].label}
                          </span>
                          {d.handlingByUserName && d.status === 'pendente' && (
                            <>
                              <span className="text-xs text-slate-400">·</span>
                              <span className="text-xs font-semibold text-[#09449C]">
                                Em atendimento: {d.handlingByUserName.split(' ')[0]}
                              </span>
                            </>
                          )}
                        </div>
                        <div className="text-sm font-semibold text-slate-800 truncate">
                          {d.customerName}
                        </div>
                        <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-[#09449C] shrink-0" />
                          <span className="truncate">
                            {d.address}, {d.number} - {d.neighborhood}
                          </span>
                        </div>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {isOperatorOrAdmin &&
                        d.status === 'pendente' &&
                        !d.handlingByUserId && (
                          <button
                            type="button"
                            onClick={() => onQuickClaim(d)}
                            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EEF6FF] hover:bg-[#DCEBFE] text-[#09449C] text-xs font-semibold"
                          >
                            <Hand className="w-3.5 h-3.5" />
                            <span>Assumir</span>
                          </button>
                        )}

                      {currentUser.role === 'entregador' && d.status === 'pendente' && (
                        <button
                          type="button"
                          onClick={() => onQuickStartRoute(d)}
                          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#09449C] hover:bg-[#07367D] text-white text-xs font-semibold"
                        >
                          <Truck className="w-3.5 h-3.5" />
                          <span>Iniciar</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => onSelectDelivery(d)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusMeta.bgClass} ${statusMeta.textClass}`}
                      >
                        {d.status === 'concluida' ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : d.status === 'em_rota' ? (
                          <Truck className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <Clock className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span className="whitespace-nowrap">{statusMeta.label}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSelectDelivery(d)}
                        aria-label={`Abrir pedido #${d.orderNumber}`}
                        className="w-8 h-8 rounded-lg text-slate-400 hover:text-[#09449C] hover:bg-slate-100 flex items-center justify-center"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
