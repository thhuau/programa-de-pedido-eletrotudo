import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Hand,
  MapPin,
  MessageSquare,
  Phone,
  RotateCcw,
  Truck,
  Unlock,
  User,
  X,
  XCircle,
} from 'lucide-react';
import type { AppUser, Delivery, DeliveryStatus } from '../types.ts';
import {
  formatDateBR,
  formatTimeBR,
  getWhatsAppUrl,
  STATUS_META,
  TYPE_META,
} from '../utils/formatters.ts';

interface DeliveryDetailModalProps {
  delivery: Delivery | null;
  currentUser: AppUser;
  drivers: AppUser[];
  onClose: () => void;
  onUpdateDelivery: (
    id: string,
    patch: {
      status?: DeliveryStatus;
      driverId?: string;
      driverName?: string;
      receiverName?: string;
      completionNotes?: string;
      handlingAction?: 'claim' | 'release';
      expectedVersion?: number;
    }
  ) => Promise<void>;
}

export const DeliveryDetailModal: React.FC<DeliveryDetailModalProps> = ({
  delivery,
  currentUser,
  drivers,
  onClose,
  onUpdateDelivery,
}) => {
  const [receiverName, setReceiverName] = useState('');
  const [completionNotes, setCompletionNotes] = useState('');
  const [selectedDriverId, setSelectedDriverId] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!delivery) return null;

  const statusMeta = STATUS_META[delivery.status];
  const canDriveAction =
    currentUser.role === 'entregador' ||
    currentUser.role === 'operador' ||
    currentUser.role === 'administrador';
  const canAssignDriver =
    currentUser.role === 'administrador' || currentUser.role === 'operador';
  const isAdmin = currentUser.role === 'administrador';
  const isOperatorOrAdmin =
    currentUser.role === 'operador' || currentUser.role === 'administrador';

  const activeDriverId = selectedDriverId || delivery.driverId || '';
  const isHandledByOther =
    Boolean(delivery.handlingByUserId) &&
    delivery.handlingByUserId !== currentUser.id;
  const isHandledByMe = delivery.handlingByUserId === currentUser.id;

  const runUpdate = async (patch: Parameters<typeof onUpdateDelivery>[1]) => {
    setBusy(true);
    setErrorMsg('');
    try {
      await onUpdateDelivery(delivery.id, {
        ...patch,
        expectedVersion: delivery.version,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao atualizar pedido.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleStartRoute = async () => {
    const assignedDriver =
      drivers.find((d) => d.id === activeDriverId) ||
      (currentUser.role === 'entregador' ? currentUser : drivers[0]);

    await runUpdate({
      status: 'em_rota',
      driverId: assignedDriver?.id || currentUser.id,
      driverName: assignedDriver?.name || currentUser.name,
    });
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    await runUpdate({
      status: 'concluida',
      receiverName: receiverName.trim() || delivery.customerName,
      completionNotes: completionNotes.trim(),
    });
    setReceiverName('');
    setCompletionNotes('');
  };

  const handleAssignDriver = async (driverId: string) => {
    setSelectedDriverId(driverId);
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) return;
    await runUpdate({
      driverId: driver.id,
      driverName: driver.name,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#061428]/55 backdrop-blur-xs p-0 sm:p-4">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-label={`Detalhes do pedido #${delivery.orderNumber}`}
        className="relative z-10 w-full sm:max-w-2xl bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${statusMeta.bgClass} ${statusMeta.textClass}`}
            >
              {delivery.status === 'concluida' ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : delivery.status === 'em_rota' ? (
                <Truck className="w-5 h-5" />
              ) : delivery.status === 'cancelada' ? (
                <XCircle className="w-5 h-5" />
              ) : (
                <Clock className="w-5 h-5" />
              )}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold font-mono text-[#0B1B36] tabular-nums">
                  #{delivery.orderNumber}
                </h2>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusMeta.bgClass} ${statusMeta.textClass}`}
                >
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {TYPE_META[delivery.deliveryType].label} · Entrega em{' '}
                {formatDateBR(delivery.deliveryDate)} · {delivery.branch}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar detalhes"
            className="w-10 h-10 rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
              {errorMsg}
            </div>
          )}

          {/* Multi-operator Claim / Lock Banner */}
          {isOperatorOrAdmin && delivery.status === 'pendente' && (
            <div
              className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                isHandledByOther
                  ? 'bg-amber-50 border-amber-200'
                  : isHandledByMe
                  ? 'bg-[#EEF6FF] border-[#C7E2FE]'
                  : 'bg-[#F8FAFC] border-slate-200'
              }`}
            >
              <div className="text-xs">
                {isHandledByOther ? (
                  <>
                    <div className="font-bold text-amber-900">
                      Em atendimento por {delivery.handlingByUserName}
                    </div>
                    <p className="text-amber-800 mt-0.5">
                      Outro operador já assumiu o despacho deste pedido para evitar duplicidade.
                    </p>
                  </>
                ) : isHandledByMe ? (
                  <>
                    <div className="font-bold text-[#09449C]">
                      Você assumiu o atendimento deste pedido
                    </div>
                    <p className="text-slate-600 mt-0.5">
                      Demais operadores veem que este despacho está com você.
                    </p>
                  </>
                ) : (
                  <>
                    <div className="font-bold text-[#0B1B36]">
                      Pedido livre na fila de despacho
                    </div>
                    <p className="text-slate-600 mt-0.5">
                      Assuma o atendimento antes de despachar para coordenar com outros operadores.
                    </p>
                  </>
                )}
              </div>

              {!isHandledByOther && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    runUpdate({
                      handlingAction: isHandledByMe ? 'release' : 'claim',
                    })
                  }
                  className={`h-10 px-4 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap ${
                    isHandledByMe
                      ? 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                      : 'bg-[#09449C] hover:bg-[#07367D] text-white'
                  }`}
                >
                  {isHandledByMe ? (
                    <>
                      <Unlock className="w-3.5 h-3.5" />
                      <span>Liberar para fila</span>
                    </>
                  ) : (
                    <>
                      <Hand className="w-3.5 h-3.5" />
                      <span>Assumir atendimento</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Customer & Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1.5">
              <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" /> Cliente
              </div>
              <div className="text-base font-bold text-[#0B1B36]">
                {delivery.customerName}
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={`tel:${delivery.customerPhone.replace(/\D/g, '')}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-[#0B1B36] hover:bg-slate-50 tabular-nums"
                >
                  <Phone className="w-3.5 h-3.5 text-[#09449C]" />
                  {delivery.customerPhone}
                </a>
                <a
                  href={getWhatsAppUrl(
                    delivery.customerPhone,
                    `Olá ${delivery.customerName}, somos da EletroTudo Materiais Elétricos referente ao pedido #${delivery.orderNumber}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#EAF8EE] text-xs font-semibold text-[#15803D] hover:bg-[#D5F3DE]"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-1.5">
              <div className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" /> Endereço de entrega
              </div>
              <div className="text-sm font-bold text-[#0B1B36]">
                {delivery.address}, {delivery.number}
              </div>
              <div className="text-xs text-slate-600">
                Bairro {delivery.neighborhood}
                {delivery.referencePoint ? ` · Ref.: ${delivery.referencePoint}` : ''}
              </div>
            </div>
          </div>

          {/* Notes & Metadata */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500">Vendedor responsável:</span>{' '}
                <span className="font-semibold text-[#0B1B36]">
                  {delivery.sellerName}
                </span>
              </div>
              <div>
                <span className="text-slate-500">Entregador designado:</span>{' '}
                <span className="font-semibold text-[#0B1B36]">
                  {delivery.driverName || 'Aguardando retirada'}
                </span>
              </div>
            </div>

            {delivery.notes && (
              <div className="pt-2 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-500 mb-1">
                  Observações do pedido
                </div>
                <p className="text-sm text-[#0B1B36] leading-relaxed">
                  {delivery.notes}
                </p>
              </div>
            )}

            {delivery.status === 'concluida' && delivery.receiverName && (
              <div className="pt-2 border-t border-slate-100 bg-[#F4FBF6] -mx-4 -mb-4 p-4 rounded-b-xl">
                <div className="text-xs font-semibold text-[#15803D]">
                  Comprovante de entrega
                </div>
                <p className="text-sm font-semibold text-[#0B1B36] mt-0.5">
                  Recebido por: {delivery.receiverName}
                </p>
                {delivery.completionNotes && (
                  <p className="text-xs text-slate-600 mt-1">
                    {delivery.completionNotes}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Admin / Operador Driver Assignment */}
          {canAssignDriver && delivery.status !== 'concluida' && delivery.status !== 'cancelada' && (
            <div className="rounded-xl bg-[#F4F8FD] border border-[#DCE8F8] p-4 space-y-2.5">
              <label
                htmlFor="assignDriver"
                className="block text-xs font-bold text-[#09449C]"
              >
                Atribuir entregador responsável
              </label>
              <select
                id="assignDriver"
                value={activeDriverId}
                disabled={busy}
                onChange={(e) => handleAssignDriver(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 bg-white text-sm font-medium text-[#0B1B36] focus:border-[#0095F6] outline-none"
              >
                <option value="">Selecionar entregador...</option>
                {drivers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.branch}
                    {d.vehicle ? ` · ${d.vehicle}` : ''})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Entregador / Operador / Admin Status Actions */}
          {canDriveAction && delivery.status === 'pendente' && (
            <div className="rounded-xl bg-[#EEF6FF] border border-[#C7E2FE] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-bold text-[#0B1B36]">
                  Pronto para sair na rota?
                </div>
                <p className="text-xs text-slate-600 mt-0.5">
                  Ao iniciar, todos os operadores, vendedores e o administrador serão notificados.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleStartRoute}
                className="h-11 px-5 rounded-xl bg-[#09449C] hover:bg-[#07367D] text-white text-sm font-bold flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
              >
                <Truck className="w-4 h-4" />
                <span>Iniciar Rota</span>
              </button>
            </div>
          )}

          {canDriveAction && delivery.status === 'em_rota' && (
            <form
              onSubmit={handleComplete}
              className="rounded-xl bg-[#F4FBF6] border border-[#C5ECD1] p-4 space-y-3"
            >
              <div className="text-sm font-bold text-[#15803D]">
                Finalizar entrega no destino
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Nome de quem recebeu
                  </label>
                  <input
                    type="text"
                    value={receiverName}
                    onChange={(e) => setReceiverName(e.target.value)}
                    placeholder={delivery.customerName}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-[#0B1B36] outline-none focus:border-[#16A34A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Observação da entrega
                  </label>
                  <input
                    type="text"
                    value={completionNotes}
                    onChange={(e) => setCompletionNotes(e.target.value)}
                    placeholder="Ex.: Entregue na portaria"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm text-[#0B1B36] outline-none focus:border-[#16A34A]"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full sm:w-auto h-11 px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-sm font-bold flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirmar Entrega Concluída</span>
              </button>
            </form>
          )}

          {/* Timeline History */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Histórico de movimentações
            </h3>
            <div className="space-y-2.5">
              {delivery.history.map((evt) => (
                <div key={evt.id} className="flex items-start gap-3 text-xs">
                  <div className="font-mono text-slate-400 tabular-nums pt-0.5 shrink-0">
                    {formatTimeBR(evt.timestamp)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-[#0B1B36]">{evt.message}</div>
                    <div className="text-slate-500 mt-0.5">
                      {evt.actorName} · {evt.actorRole}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Admin Footer Controls */}
        {isAdmin && (
          <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
            {delivery.status !== 'cancelada' && delivery.status !== 'concluida' ? (
              <button
                type="button"
                disabled={busy}
                onClick={() => runUpdate({ status: 'cancelada' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#B91C1C] hover:bg-red-50 transition-colors"
              >
                <XCircle className="w-4 h-4" />
                <span>Cancelar pedido</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={busy}
                onClick={() => runUpdate({ status: 'pendente' })}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold text-[#09449C] hover:bg-[#E8F4FF] transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reabrir para pendente</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
