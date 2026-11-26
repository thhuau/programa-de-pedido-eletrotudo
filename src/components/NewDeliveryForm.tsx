import React, { useState } from 'react';
import {
  ArrowLeft,
  Bell,
  Building2,
  Calendar,
  Check,
  ChevronRight,
  Clock,
  Info,
  MapPin,
  MessageSquare,
  Package,
  Phone,
  Plus,
  ShieldCheck,
  Truck,
  User,
  Zap,
} from 'lucide-react';
import type { AppUser, DeliveryType } from '../types.ts';
import {
  formatPhoneMask,
  getTodayISO,
  getWhatsAppUrl,
  NEIGHBORHOOD_COORDS,
} from '../utils/formatters.ts';
import { BrandLogo, DeliveryLockup } from './BrandLogo.tsx';

interface NewDeliveryFormProps {
  currentUser: AppUser;
  suggestedOrderNumber: string;
  unreadNotifications: number;
  onOpenNotifications: () => void;
  onBack: () => void;
  onSubmit: (payload: {
    orderNumber: string;
    deliveryDate: string;
    customerName: string;
    customerPhone: string;
    address: string;
    number: string;
    neighborhood: string;
    referencePoint: string;
    notes: string;
    deliveryType: DeliveryType;
  }) => Promise<void>;
}

export const NewDeliveryForm: React.FC<NewDeliveryFormProps> = ({
  currentUser,
  suggestedOrderNumber,
  unreadNotifications,
  onOpenNotifications,
  onBack,
  onSubmit,
}) => {
  const [orderNumber, setOrderNumber] = useState(suggestedOrderNumber);
  const [deliveryDate, setDeliveryDate] = useState(getTodayISO());
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [number, setNumber] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [referencePoint, setReferencePoint] = useState('');
  const [notes, setNotes] = useState('');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('normal');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (
      !orderNumber.trim() ||
      !deliveryDate ||
      !customerName.trim() ||
      !customerPhone.trim() ||
      !address.trim() ||
      !number.trim() ||
      !neighborhood.trim()
    ) {
      setErrorMsg('Preencha todos os campos obrigatórios marcados com *.');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit({
        orderNumber: orderNumber.trim(),
        deliveryDate,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        address: address.trim(),
        number: number.trim(),
        neighborhood: neighborhood.trim(),
        referencePoint: referencePoint.trim(),
        notes: notes.trim(),
        deliveryType,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível enviar o pedido.'
      );
      setSubmitting(false);
    }
  };

  const phoneDigits = customerPhone.replace(/\D/g, '');
  const deliveryTypes: Array<{
    value: DeliveryType;
    label: string;
    icon: React.ReactNode;
  }> = [
    { value: 'normal', label: 'Normal', icon: <Check className="w-4 h-4" /> },
    { value: 'expressa', label: 'Expressa', icon: <Zap className="w-4 h-4" /> },
    { value: 'agendada', label: 'Agendada', icon: <Calendar className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-full pb-24 lg:pb-10">
      {/* Top Banner matching Image 3 on mobile, streamlined on desktop */}
      <div className="lg:hidden bg-gradient-to-r from-[#072D6B] via-[#09449C] to-[#0B50B5] text-white px-4 py-3.5 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-11 h-11 rounded-xl hover:bg-white/10 flex items-center justify-center shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo variant="compact" />
          <div className="hidden xs:block">
            <DeliveryLockup light compact />
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Notificações"
          className="relative w-11 h-11 rounded-xl hover:bg-white/10 flex items-center justify-center shrink-0"
        >
          <Bell className="w-5 h-5" />
          {unreadNotifications > 0 && (
            <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {unreadNotifications}
            </span>
          )}
        </button>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {/* Header Title */}
        <div className="flex items-center gap-3.5 mb-5">
          <button
            type="button"
            onClick={onBack}
            className="hidden lg:inline-flex w-11 h-11 rounded-xl bg-white border border-slate-200 text-[#0B1B36] hover:bg-slate-50 items-center justify-center shrink-0"
            aria-label="Voltar para entregas"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-11 h-11 rounded-xl bg-[#09449C] text-white flex items-center justify-center shrink-0 shadow-sm">
            <Plus className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#0B1B36] leading-tight">
              Nova Entrega
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              Cadastre o pedido e envie para a rota de entregas.
            </p>
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 sm:p-7 space-y-6"
        >
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700 font-medium">
              {errorMsg}
            </div>
          )}

          {/* Section 1: Dados do pedido */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2 text-[#09449C]">
              <Package className="w-5 h-5 shrink-0" />
              <h2 className="text-base font-bold text-[#0B1B36]">Dados do pedido</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="orderNumber"
                  className="block text-xs font-semibold text-[#09449C] mb-1.5"
                >
                  Nº do pedido <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-slate-400 font-mono text-sm select-none">
                    #
                  </span>
                  <input
                    id="orderNumber"
                    type="text"
                    required
                    value={orderNumber}
                    onChange={(e) => setOrderNumber(e.target.value)}
                    placeholder="1529"
                    className="w-full h-11 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm font-mono font-semibold text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="deliveryDate"
                  className="block text-xs font-semibold text-[#09449C] mb-1.5"
                >
                  Data da entrega <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="deliveryDate"
                    type="date"
                    required
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors tabular-nums"
                  />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 2: Cliente */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2 text-[#09449C]">
              <User className="w-5 h-5 shrink-0" />
              <h2 className="text-base font-bold text-[#0B1B36]">Cliente</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="customerName"
                  className="block text-xs font-semibold text-[#09449C] mb-1.5"
                >
                  Nome do cliente <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="customerName"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Ex.: João Silva"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="customerPhone"
                  className="block text-xs font-semibold text-[#09449C] mb-1.5"
                >
                  Telefone <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="customerPhone"
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(formatPhoneMask(e.target.value))}
                    placeholder="(83) 98872-1106"
                    className="w-full h-11 pl-10 pr-11 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors tabular-nums"
                  />
                  {phoneDigits.length >= 10 && (
                    <a
                      href={getWhatsAppUrl(customerPhone)}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Abrir conversa no WhatsApp"
                      className="absolute right-2 w-8 h-8 rounded-lg bg-[#EAF8EE] text-[#15803D] flex items-center justify-center hover:bg-[#D4F2DD] transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 3: Endereço de entrega */}
          <section className="space-y-3.5">
            <div className="flex items-center gap-2 text-[#09449C]">
              <MapPin className="w-5 h-5 shrink-0" />
              <h2 className="text-base font-bold text-[#0B1B36]">Endereço de entrega</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
              <div className="sm:col-span-8">
                <label
                  htmlFor="address"
                  className="block text-xs font-semibold text-[#09449C] mb-1.5"
                >
                  Endereço <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Av. Barão de Mamanguape"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="sm:col-span-4">
                <label
                  htmlFor="number"
                  className="block text-xs font-semibold text-[#09449C] mb-1.5"
                >
                  Número <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-slate-400 font-semibold text-sm select-none">
                    #
                  </span>
                  <input
                    id="number"
                    type="text"
                    required
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    placeholder="520"
                    className="w-full h-11 pl-8 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors tabular-nums"
                  />
                </div>
              </div>

              <div className="sm:col-span-6">
                <label
                  htmlFor="neighborhood"
                  className="block text-xs font-semibold text-[#09449C] mb-1.5"
                >
                  Bairro <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="neighborhood"
                    list="eletrotudo-bairros"
                    type="text"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Torre"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors"
                  />
                  <datalist id="eletrotudo-bairros">
                    {Object.keys(NEIGHBORHOOD_COORDS).map((b) => (
                      <option key={b} value={b} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="sm:col-span-6">
                <label
                  htmlFor="referencePoint"
                  className="block text-xs font-semibold text-[#09449C] mb-1.5"
                >
                  Ponto de referência
                </label>
                <div className="relative flex items-center">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="referencePoint"
                    type="text"
                    value={referencePoint}
                    onChange={(e) => setReferencePoint(e.target.value)}
                    placeholder="Em frente ao mercado"
                    className="w-full h-11 pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors"
                  />
                </div>
              </div>
            </div>
          </section>

          <hr className="border-slate-100" />

          {/* Section 4: Observações */}
          <section className="space-y-2">
            <label
              htmlFor="notes"
              className="flex items-center gap-2 text-sm font-bold text-[#0B1B36]"
            >
              <MessageSquare className="w-4 h-4 text-[#09449C]" />
              <span>Observações</span>
              <span className="text-xs font-normal text-slate-400">(opcional)</span>
            </label>
            <div className="relative">
              <textarea
                id="notes"
                rows={3}
                maxLength={200}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ex.: Entrega pela manhã, não deixar no portão, etc."
                className="w-full p-3.5 rounded-xl border border-slate-200 bg-[#F8FAFC] text-sm text-[#0B1B36] focus:bg-white focus:border-[#0095F6] focus:ring-2 focus:ring-[#0095F6]/20 outline-none transition-colors resize-none"
              />
              <span className="absolute bottom-2.5 right-3 text-xs text-slate-400 tabular-nums">
                {notes.length}/200
              </span>
            </div>
          </section>

          {/* Vendedor responsável (Automático) */}
          <div className="rounded-xl bg-[#F4F8FD] border border-[#DCE8F8] px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white border border-[#DCE8F8] text-[#09449C] flex items-center justify-center shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs text-slate-500">Vendedor responsável</div>
                <div className="text-sm font-bold text-[#0B1B36] truncate">
                  {currentUser.name}
                </div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#09449C] shrink-0">
              <ShieldCheck className="w-4 h-4 text-[#0095F6]" />
              Automático
            </span>
          </div>

          {/* Tipo de entrega */}
          <section className="space-y-2.5">
            <div className="flex items-center gap-2 text-sm font-bold text-[#0B1B36]">
              <Truck className="w-4 h-4 text-[#09449C]" />
              <span>Tipo de entrega</span>
            </div>
            <div className="grid grid-cols-3 gap-2.5">
              {deliveryTypes.map((opt) => {
                const isActive = deliveryType === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setDeliveryType(opt.value)}
                    className={`h-11 px-3 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'bg-[#09449C] text-white border-[#09449C] shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.icon}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-13 rounded-xl bg-[#09449C] hover:bg-[#07367D] disabled:opacity-60 text-white font-bold text-sm sm:text-base tracking-wide flex items-center justify-center gap-2.5 shadow-md shadow-[#09449C]/20 active:scale-[0.99] transition-all"
          >
            {submitting ? (
              <>
                <Clock className="w-5 h-5 animate-spin" />
                <span>ENVIANDO PEDIDO...</span>
              </>
            ) : (
              <>
                <Truck className="w-5 h-5" />
                <span>ENVIAR PARA ENTREGA</span>
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>

          {/* Info box matching Image 3 */}
          <div className="rounded-xl bg-[#EEF6FF] border border-[#D4E6FC] p-3.5 flex items-start gap-3">
            <Info className="w-5 h-5 text-[#09449C] shrink-0 mt-0.5" />
            <p className="text-xs text-[#0B326B] leading-relaxed">
              Após o envio, a entrega será exibida automaticamente para os entregadores e todos os usuários do app receberão uma notificação.
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};
