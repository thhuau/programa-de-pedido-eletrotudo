import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Navigation,
  Store,
  Truck,
} from 'lucide-react';
import type { Delivery, DeliveryStatus } from '../types.ts';
import { NEIGHBORHOOD_COORDS, STATUS_META } from '../utils/formatters.ts';

interface RouteMapViewProps {
  deliveries: Delivery[];
  onSelectDelivery: (delivery: Delivery) => void;
}

const HUB_MATRIZ = { x: 28, y: 40 };

export const RouteMapView: React.FC<RouteMapViewProps> = ({
  deliveries,
  onSelectDelivery,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | DeliveryStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    deliveries[0]?.id || null
  );

  const visibleDeliveries = useMemo(() => {
    const base = deliveries.filter((d) => d.status !== 'cancelada');
    if (statusFilter === 'all') return base;
    return base.filter((d) => d.status === statusFilter);
  }, [deliveries, statusFilter]);

  const selectedDelivery =
    visibleDeliveries.find((d) => d.id === selectedId) || visibleDeliveries[0] || null;

  const filterButtons: Array<{ key: 'all' | DeliveryStatus; label: string }> = [
    { key: 'all', label: 'Todas' },
    { key: 'pendente', label: 'Pendentes' },
    { key: 'em_rota', label: 'Em rota' },
    { key: 'concluida', label: 'Concluídas' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10 space-y-5">
      {/* Header + Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#0B1B36]">
            Mapa de Rotas
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Distribuição geográfica das entregas a partir da Matriz EletroTudo
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl self-start sm:self-auto">
          {filterButtons.map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => setStatusFilter(btn.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === btn.key
                  ? 'bg-[#09449C] text-white'
                  : 'text-slate-600 hover:text-[#0B1B36]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* Map + Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Interactive Vector Zone Map */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-4 flex flex-col">
          <div className="relative w-full h-[380px] sm:h-[460px] rounded-xl bg-[#EDF3FA] border border-[#D8E5F4] overflow-hidden">
            {/* Subtle street/avenue grid SVG */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full"
              aria-hidden="true"
            >
              {/* Coastline accent on East */}
              <path
                d="M 86 0 Q 90 35 88 65 T 92 100 L 100 100 L 100 0 Z"
                fill="#CFE6FA"
              />
              {/* Main arterial corridors */}
              <path
                d="M 10 36 Q 45 35 84 37"
                stroke="#FFFFFF"
                strokeWidth="1.6"
                fill="none"
              />
              <path
                d="M 28 12 Q 35 45 54 88"
                stroke="#FFFFFF"
                strokeWidth="1.4"
                fill="none"
              />
              <path
                d="M 18 66 Q 52 63 82 55"
                stroke="#FFFFFF"
                strokeWidth="1.1"
                fill="none"
              />
              <path
                d="M 72 8 L 76 52"
                stroke="#FFFFFF"
                strokeWidth="1.1"
                fill="none"
              />

              {/* Active route lines from Matriz to Em Rota deliveries */}
              {visibleDeliveries
                .filter((d) => d.status === 'em_rota')
                .map((d) => (
                  <line
                    key={`route-${d.id}`}
                    x1={HUB_MATRIZ.x}
                    y1={HUB_MATRIZ.y}
                    x2={d.coords.x}
                    y2={d.coords.y}
                    stroke="#0095F6"
                    strokeWidth="0.7"
                    strokeDasharray="1.8 1.2"
                  />
                ))}
            </svg>

            {/* Neighborhood labels */}
            {Object.entries(NEIGHBORHOOD_COORDS)
              .slice(0, 9)
              .map(([name, pos]) => (
                <div
                  key={name}
                  style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                  className="absolute -translate-x-1/2 translate-y-4 text-[10px] font-semibold text-slate-500/80 pointer-events-none select-none whitespace-nowrap"
                >
                  {name}
                </div>
              ))}

            {/* Matriz Hub Pin */}
            <div
              style={{ left: `${HUB_MATRIZ.x}%`, top: `${HUB_MATRIZ.y}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
            >
              <div className="w-9 h-9 rounded-xl bg-[#0B1B36] text-white border-2 border-white shadow-md flex items-center justify-center">
                <Store className="w-4 h-4 text-[#38BDF8]" />
              </div>
              <span className="mt-1 px-1.5 py-0.5 rounded bg-[#0B1B36] text-white text-[10px] font-bold whitespace-nowrap shadow-xs">
                Matriz
              </span>
            </div>

            {/* Delivery Pins */}
            {visibleDeliveries.map((d) => {
              const isSelected = selectedDelivery?.id === d.id;
              const meta = STATUS_META[d.status];
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedId(d.id)}
                  style={{ left: `${d.coords.x}%`, top: `${d.coords.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform focus-visible:outline-none ${
                    isSelected ? 'z-30 scale-115' : 'z-20 hover:scale-110'
                  }`}
                  title={`#${d.orderNumber} - ${d.customerName}`}
                >
                  <div
                    className={`min-w-[36px] h-9 px-2 rounded-full border-2 border-white shadow-md flex items-center justify-center gap-1 text-white text-xs font-mono font-bold tabular-nums ${
                      isSelected ? 'ring-2 ring-[#0B1B36]' : ''
                    }`}
                    style={{ backgroundColor: meta.accentHex }}
                  >
                    {d.status === 'em_rota' ? (
                      <Truck className="w-3.5 h-3.5 shrink-0" />
                    ) : d.status === 'concluida' ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>#{d.orderNumber}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Map Legend */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 px-1">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D97706]" /> Pendente
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 text-[#0284C7]" /> Em rota
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#16A34A]" /> Concluída
              </span>
            </div>
            <span className="text-slate-500 tabular-nums">
              {visibleDeliveries.length} paradas exibidas
            </span>
          </div>
        </div>

        {/* Selected Stop Inspector + Stop List */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {selectedDelivery ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-500">
                  Parada selecionada
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    STATUS_META[selectedDelivery.status].bgClass
                  } ${STATUS_META[selectedDelivery.status].textClass}`}
                >
                  {STATUS_META[selectedDelivery.status].label}
                </span>
              </div>

              <div>
                <div className="text-lg font-bold font-mono text-[#0B1B36] tabular-nums">
                  #{selectedDelivery.orderNumber}
                </div>
                <div className="text-base font-bold text-[#0B1B36] mt-0.5">
                  {selectedDelivery.customerName}
                </div>
                <div className="text-xs text-slate-600 mt-1 flex items-start gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#09449C] shrink-0 mt-0.5" />
                  <span>
                    {selectedDelivery.address}, {selectedDelivery.number} —{' '}
                    {selectedDelivery.neighborhood}
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                <div>
                  Entregador:{' '}
                  <span className="font-semibold text-[#0B1B36]">
                    {selectedDelivery.driverName || 'Não atribuído'}
                  </span>
                </div>
                {selectedDelivery.referencePoint && (
                  <div>Ref.: {selectedDelivery.referencePoint}</div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onSelectDelivery(selectedDelivery)}
                className="w-full h-11 rounded-xl bg-[#09449C] hover:bg-[#07367D] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Navigation className="w-4 h-4" />
                <span>Abrir detalhes do pedido</span>
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">
              Nenhuma entrega encontrada neste filtro.
            </div>
          )}

          {/* Compact Stop Queue */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden flex-1">
            <div className="px-4 py-3 border-b border-slate-100 text-xs font-bold text-[#0B1B36]">
              Pontos no mapa ({visibleDeliveries.length})
            </div>
            <div className="divide-y divide-slate-100 max-h-[240px] overflow-y-auto">
              {visibleDeliveries.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setSelectedId(d.id)}
                  className={`w-full text-left px-4 py-3 flex items-center justify-between gap-2 transition-colors ${
                    selectedDelivery?.id === d.id
                      ? 'bg-[#EEF6FF]'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#0B1B36] truncate">
                      <span className="font-mono tabular-nums">#{d.orderNumber}</span>{' '}
                      · {d.customerName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {d.neighborhood}
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold shrink-0 ${
                      STATUS_META[d.status].textClass
                    }`}
                  >
                    {STATUS_META[d.status].shortLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
