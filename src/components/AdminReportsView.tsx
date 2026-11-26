import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Headset,
  Pencil,
  ShieldCheck,
  Trash2,
  Truck,
  User,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AppUser, Delivery, UserRole } from '../types.ts';
import {
  exportDeliveriesToCSV,
  ROLE_META,
} from '../utils/formatters.ts';

interface AdminReportsViewProps {
  currentUserId: string;
  deliveries: Delivery[];
  users: AppUser[];
  onOpenUserModal: (defaultRole: UserRole, editingUser?: AppUser) => void;
  onToggleUserActive: (userId: string) => Promise<void>;
  onDeleteUser: (userId: string) => Promise<void>;
}

export const AdminReportsView: React.FC<AdminReportsViewProps> = ({
  currentUserId,
  deliveries,
  users,
  onOpenUserModal,
  onToggleUserActive,
  onDeleteUser,
}) => {
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  const metrics = useMemo(() => {
    const total = deliveries.length;
    const completed = deliveries.filter((d) => d.status === 'concluida').length;
    const inRoute = deliveries.filter((d) => d.status === 'em_rota').length;
    const express = deliveries.filter((d) => d.deliveryType === 'expressa').length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byNeighborhood: Record<string, number> = {};
    for (const d of deliveries) {
      byNeighborhood[d.neighborhood] = (byNeighborhood[d.neighborhood] || 0) + 1;
    }
    const topNeighborhoods = Object.entries(byNeighborhood)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const drivers = users.filter((u) => u.role === 'entregador');
    const driverStats = drivers.map((drv) => {
      const assigned = deliveries.filter((d) => d.driverId === drv.id);
      const done = assigned.filter((d) => d.status === 'concluida').length;
      const active = assigned.filter((d) => d.status === 'em_rota').length;
      return { driver: drv, total: assigned.length, done, active };
    });

    return { total, completed, inRoute, express, rate, topNeighborhoods, driverStats };
  }, [deliveries, users]);

  const filteredUsers = useMemo(() => {
    if (roleFilter === 'all') return users;
    return users.filter((u) => u.role === roleFilter);
  }, [users, roleFilter]);

  const roleTabs: Array<{ key: 'all' | UserRole; label: string }> = [
    { key: 'all', label: `Todos (${users.length})` },
    {
      key: 'operador',
      label: `Operadores (${users.filter((u) => u.role === 'operador').length})`,
    },
    {
      key: 'entregador',
      label: `Entregadores (${users.filter((u) => u.role === 'entregador').length})`,
    },
    {
      key: 'vendedor',
      label: `Vendedores (${users.filter((u) => u.role === 'vendedor').length})`,
    },
    {
      key: 'administrador',
      label: `Admins (${users.filter((u) => u.role === 'administrador').length})`,
    },
  ];

  const getRoleIcon = (role: UserRole) => {
    if (role === 'entregador') return <Truck className="w-4 h-4" />;
    if (role === 'operador') return <Headset className="w-4 h-4" />;
    if (role === 'administrador') return <ShieldCheck className="w-4 h-4" />;
    return <User className="w-4 h-4" />;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B1B36]">
            Relatórios & Equipe
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Visão gerencial de desempenho logístico e cadastro de colaboradores
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenUserModal('operador')}
            className="h-11 px-4 rounded-xl bg-[#09449C] hover:bg-[#07367D] text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>Cadastrar Colaborador</span>
          </button>

          <button
            type="button"
            onClick={() => exportDeliveriesToCSV(deliveries)}
            className="h-11 px-4 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#0B1B36] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#09449C]" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Team Management (Prioritized near top for fast Admin access) */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-[#09449C]" />
            <div>
              <h2 className="text-base font-bold text-[#0B1B36]">
                Equipe e Perfis ({users.length})
              </h2>
              <p className="text-xs text-slate-500">
                Cadastre e gerencie operadores, entregadores, vendedores e administradores
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenUserModal('operador')}
              className="h-9 px-3 rounded-lg bg-[#EEF6FF] text-[#09449C] hover:bg-[#DCEBFE] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Headset className="w-3.5 h-3.5" />
              <span>+ Operador</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenUserModal('entregador')}
              className="h-9 px-3 rounded-lg bg-[#EEF6FF] text-[#09449C] hover:bg-[#DCEBFE] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Truck className="w-3.5 h-3.5" />
              <span>+ Entregador</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenUserModal('vendedor')}
              className="h-9 px-3 rounded-lg bg-[#EEF6FF] text-[#09449C] hover:bg-[#DCEBFE] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" />
              <span>+ Vendedor</span>
            </button>
          </div>
        </div>

        {/* Role filter bar */}
        <div className="px-5 py-2.5 border-b border-slate-100 bg-[#F8FAFC] flex items-center gap-1.5 overflow-x-auto">
          {roleTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setRoleFilter(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                roleFilter === tab.key
                  ? 'bg-[#09449C] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-[#0B1B36]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-slate-100">
          {filteredUsers.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Nenhum colaborador cadastrado neste perfil ainda.
            </div>
          ) : (
            filteredUsers.map((u) => {
              const isSelf = u.id === currentUserId;
              return (
                <div
                  key={u.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#EEF6FF] text-[#09449C] flex items-center justify-center shrink-0">
                      {getRoleIcon(u.role)}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#0B1B36] truncate">
                        {u.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {ROLE_META[u.role].label} · {u.branch}
                        {u.station ? ` · ${u.station}` : ''} · {u.phone}
                        {u.vehicle ? ` · ${u.vehicle}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => onOpenUserModal(u.role, u)}
                      title="Editar colaborador"
                      className="h-9 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => onToggleUserActive(u.id)}
                      className={`h-9 px-3 rounded-lg text-xs font-semibold shrink-0 transition-colors disabled:opacity-60 ${
                        u.active
                          ? 'bg-[#EAF8EE] text-[#15803D] hover:bg-[#D5F3DE]'
                          : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        {u.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </button>

                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => onDeleteUser(u.id)}
                        title="Remover colaborador"
                        aria-label={`Remover ${u.name}`}
                        className="w-9 h-9 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-[#B91C1C] flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Total de pedidos</div>
          <div className="text-2xl font-bold text-[#0B1B36] mt-1 tabular-nums">
            {metrics.total}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Taxa de conclusão</div>
          <div className="text-2xl font-bold text-[#15803D] mt-1 tabular-nums">
            {metrics.rate}%
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Em rota agora</div>
          <div className="text-2xl font-bold text-[#09449C] mt-1 tabular-nums">
            {metrics.inRoute}
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-medium text-slate-500">Entregas expressas</div>
          <div className="text-2xl font-bold text-[#B45309] mt-1 tabular-nums">
            {metrics.express}
          </div>
        </div>
      </div>

      {/* Analytics Split */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Driver Performance */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#09449C]" />
            <h2 className="text-base font-bold text-[#0B1B36]">
              Produtividade dos Entregadores
            </h2>
          </div>

          <div className="divide-y divide-slate-100">
            {metrics.driverStats.map(({ driver, total, done, active }) => (
              <div
                key={driver.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#0B1B36] truncate">
                    {driver.name}
                  </div>
                  <div className="text-xs text-slate-500 truncate">
                    {driver.branch} · {driver.vehicle || 'Frota EletroTudo'}
                  </div>
                </div>
                <div className="flex items-center gap-4 text-xs tabular-nums shrink-0">
                  <span className="text-[#09449C] font-semibold">
                    {active} em rota
                  </span>
                  <span className="text-[#15803D] font-bold">
                    {done}/{total} concluídas
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Neighborhood Volume */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#09449C]" />
            <h2 className="text-base font-bold text-[#0B1B36]">
              Entregas por Bairro
            </h2>
          </div>

          <div className="space-y-3">
            {metrics.topNeighborhoods.map(([neighborhood, count]) => {
              const pct = metrics.total > 0 ? Math.round((count / metrics.total) * 100) : 0;
              return (
                <div key={neighborhood} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B1B36]">
                      {neighborhood}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {count} {count === 1 ? 'pedido' : 'pedidos'} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#0095F6]"
                      style={{ width: `${Math.max(8, pct)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
