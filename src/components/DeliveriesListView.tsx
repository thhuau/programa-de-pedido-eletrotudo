import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Clock,
  Hand,
  MapPin,
  Package,
  Plus,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import type { AppUser, Delivery, DeliveryStatus, DeliveryType } from '../types.ts';
import {
  formatDateBR,
  STATUS_META,
  TYPE_META,
} from '../utils/formatters.ts';

interface DeliveriesListViewProps {
  currentUser: AppUser;
  deliveries: Delivery[];
  initialFilter: 'all' | DeliveryStatus;
  onSelectDelivery: (delivery: Delivery) => void;
  onCreateNew: () => void;
  onQuickStartRoute: (delivery: Delivery) => Promise<void>;
  onQuickClaim: (delivery: Delivery) => Promise<void>;
}

export const DeliveriesListView: React.FC<DeliveriesListViewProps> = ({
  currentUser,
  deliveries,
  initialFilter,
  onSelectDelivery,
  onCreateNew,
  onQuickStartRoute,
  onQuickClaim,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | DeliveryStatus>(initialFilter);
  const [typeFilter, setTypeFilter] = useState<'all' | DeliveryType>('all');
  const [onlyUnclaimed, setOnlyUnclaimed] = useState(false);
  const [query, setQuery] = useState('');

  const isOperatorOrAdmin =
    currentUser.role === 'operador' || currentUser.role === 'administrador';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deliveries.filter((d) => {
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      if (typeFilter !== 'all' && d.deliveryType !== typeFilter) return false;
      if (onlyUnclaimed && (d.handlingByUserId || d.driverId || d.status !== 'pendente')) {
        return false;
      }
      if (!q) return true;
      return (
        d.orderNumber.toLowerCase().includes(q) ||
        d.customerName.toLowerCase().includes(q) ||
        d.neighborhood.toLowerCase().includes(q) ||
        d.address.toLowerCase().includes(q) ||
        d.sellerName.toLowerCase().includes(q) ||
        (d.handlingByUserName || '').toLowerCase().includes(q)
      );
    });
  }, [deliveries, statusFilter, typeFilter, onlyUnclaimed, query]);

  const statusTabs: Array<{ key: 'all' | DeliveryStatus; label: string }> = [
    { key: 'all', label: 'Todas' },
    { key: 'pendente', label: 'Pendentes' },
    { key: 'em_rota', label: 'Em rota' },
    { key: 'concluida', label: 'Concluídas' },
  ];

  const canCreate =
    currentUser.role === 'vendedor' ||
    currentUser.role === 'operador' ||
    currentUser.role === 'administrador';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10 space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B1B36]">
            Todas as Entregas
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5 tabular-nums">
            {filtered.length} {filtered.length === 1 ? 'pedido exibido' : 'pedidos exibidos'}
          </p>
        </div>

        {canCreate && (
          <button
            type="button"
            onClick={onCreateNew}
            className="h-11 px-4 rounded-xl bg-[#09449C] hover:bg-[#07367D] text-white text-sm font-bold inline-flex items-center justify-center gap-2 self-start sm:self-auto whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Entrega</span>
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nº do pedido, cliente, bairro ou operador..."
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] outline-none"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | DeliveryType)}
            aria-label="Filtrar por modalidade"
            className="h-11 px-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm font-medium text-[#0B1B36] outline-none focus:border-[#0095F6]"
          >
            <option value="all">Todas as modalidades</option>
            <option value="normal">Normal</option>
            <option value="expressa">Expressa</option>
            <option value="agendada">Agendada</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {statusTabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.key
                    ? 'bg-[#09449C] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-[#0B1B36]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {isOperatorOrAdmin && (
            <button
              type="button"
              onClick={() => setOnlyUnclaimed((v) => !v)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                onlyUnclaimed
                  ? 'bg-[#EEF6FF] text-[#09449C] border-[#0095F6]'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Somente fila livre
            </button>
          )}
        </div>
      </div>

      {/* Results List */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-[#0B1B36]">
              Nenhum pedido encontrado com esses filtros.
            </p>
            <p className="text-xs text-slate-500">
              Tente limpar a busca ou selecionar outro status.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((d) => {
              const meta = STATUS_META[d.status];
              return (
                <div
                  key={d.id}
                  className="px-4 sm:px-5 py-4 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => onSelectDelivery(d)}
                    className="flex-1 min-w-0 flex items-start sm:items-center gap-3.5 text-left"
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${meta.bgClass} ${meta.textClass}`}
                    >
                      <Package className="w-5 h-5" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm sm:text-base font-bold font-mono text-[#0B1B36] tabular-nums">
                          #{d.orderNumber}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs font-medium text-slate-600">
                          {TYPE_META[d.deliveryType].label}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs text-slate-500 tabular-nums">
                          {formatDateBR(d.deliveryDate)}
                        </span>
                        {d.handlingByUserName && d.status === 'pendente' && (
                          <>
                            <span className="text-xs text-slate-400">·</span>
                            <span className="text-xs font-semibold text-[#09449C]">
                              Em atendimento: {d.handlingByUserName}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="text-sm font-semibold text-[#0B1B36] truncate mt-0.5">
                        {d.customerName}
                      </div>

                      <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#09449C] shrink-0" />
                        <span className="truncate">
                          {d.address}, {d.number} - {d.neighborhood}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 mt-1 truncate">
                        Vendedor: {d.sellerName} ({d.branch})
                        {d.driverName ? ` · Entregador: ${d.driverName}` : ''}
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
                          className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#EEF6FF] hover:bg-[#DCEBFE] text-[#09449C] text-xs font-semibold"
                        >
                          <Hand className="w-3.5 h-3.5" />
                          <span>Assumir</span>
                        </button>
                      )}

                    {currentUser.role === 'entregador' && d.status === 'pendente' && (
                      <button
                        type="button"
                        onClick={() => onQuickStartRoute(d)}
                        className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#09449C] hover:bg-[#07367D] text-white text-xs font-semibold"
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>Iniciar rota</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onSelectDelivery(d)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${meta.bgClass} ${meta.textClass}`}
                    >
                      {d.status === 'concluida' ? (
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      ) : d.status === 'em_rota' ? (
                        <Truck className="w-3.5 h-3.5 shrink-0" />
                      ) : d.status === 'cancelada' ? (
                        <XCircle className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span className="whitespace-nowrap">{meta.label}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectDelivery(d)}
                      aria-label={`Ver pedido #${d.orderNumber}`}
                      className="w-9 h-9 rounded-lg text-slate-400 hover:text-[#09449C] hover:bg-slate-100 flex items-center justify-center"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
