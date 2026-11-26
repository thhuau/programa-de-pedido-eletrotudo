import type { Delivery, DeliveryStatus, DeliveryType, UserRole } from '../types.ts';

export const NEIGHBORHOOD_COORDS: Record<string, { x: number; y: number; zone: string }> = {
  Torre: { x: 42, y: 38, zone: 'Zona Norte' },
  Centro: { x: 24, y: 34, zone: 'Centro' },
  Expedicionários: { x: 48, y: 45, zone: 'Zona Leste' },
  Tambauzinho: { x: 54, y: 36, zone: 'Zona Leste' },
  Manaíra: { x: 74, y: 24, zone: 'Orla Norte' },
  Tambaú: { x: 78, y: 37, zone: 'Orla Leste' },
  Bessa: { x: 72, y: 12, zone: 'Orla Norte' },
  'Cabo Branco': { x: 82, y: 50, zone: 'Orla Sul' },
  Bancários: { x: 58, y: 66, zone: 'Zona Sul' },
  Mangabeira: { x: 52, y: 83, zone: 'Zona Sul' },
  Geisel: { x: 35, y: 78, zone: 'Zona Sul' },
  Jaguaribe: { x: 31, y: 46, zone: 'Centro' },
  Altiplano: { x: 74, y: 56, zone: 'Zona Leste' },
  Cristo: { x: 33, y: 64, zone: 'Zona Sul' },
};

export function getCoordsForNeighborhood(neighborhood: string): { x: number; y: number } {
  const normalized = neighborhood.trim().toLowerCase();
  for (const [key, val] of Object.entries(NEIGHBORHOOD_COORDS)) {
    if (key.toLowerCase() === normalized || normalized.includes(key.toLowerCase())) {
      const jitterX = ((normalized.length * 7) % 5) - 2;
      const jitterY = ((normalized.charCodeAt(0) || 0) % 5) - 2;
      return {
        x: Math.min(90, Math.max(10, val.x + jitterX)),
        y: Math.min(90, Math.max(10, val.y + jitterY)),
      };
    }
  }
  const hash = Array.from(normalized).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return {
    x: 20 + (hash % 60),
    y: 20 + ((hash * 3) % 60),
  };
}

export function formatPhoneMask(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function getWhatsAppUrl(phone: string, text?: string): string {
  const digits = phone.replace(/\D/g, '');
  const full = digits.startsWith('55') ? digits : `55${digits}`;
  const query = text ? `?text=${encodeURIComponent(text)}` : '';
  return `https://wa.me/${full}${query}`;
}

export function formatDateBR(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('T')[0].split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatTimeBR(isoTimestamp: string): string {
  if (!isoTimestamp) return '';
  const d = new Date(isoTimestamp);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

export function formatRelativeTime(isoTimestamp: string): string {
  const diffMs = Date.now() - new Date(isoTimestamp).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Agora';
  if (mins < 60) return `${mins} min atrás`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h atrás`;
  return formatDateBR(isoTimestamp);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const STATUS_META: Record<
  DeliveryStatus,
  {
    label: string;
    shortLabel: string;
    bgClass: string;
    textClass: string;
    borderClass: string;
    accentHex: string;
  }
> = {
  pendente: {
    label: 'Pendente',
    shortLabel: 'Pendente',
    bgClass: 'bg-[#FFF4E5]',
    textClass: 'text-[#B45309]',
    borderClass: 'border-[#FDE6C4]',
    accentHex: '#D97706',
  },
  em_rota: {
    label: 'Em rota',
    shortLabel: 'Em rota',
    bgClass: 'bg-[#E8F4FF]',
    textClass: 'text-[#09449C]',
    borderClass: 'border-[#C7E2FE]',
    accentHex: '#0284C7',
  },
  concluida: {
    label: 'Concluída',
    shortLabel: 'Concluída',
    bgClass: 'bg-[#EAF8EE]',
    textClass: 'text-[#15803D]',
    borderClass: 'border-[#C5ECD1]',
    accentHex: '#16A34A',
  },
  cancelada: {
    label: 'Cancelada',
    shortLabel: 'Cancelada',
    bgClass: 'bg-[#FEF2F2]',
    textClass: 'text-[#B91C1C]',
    borderClass: 'border-[#FECACA]',
    accentHex: '#DC2626',
  },
};

export const TYPE_META: Record<DeliveryType, { label: string }> = {
  normal: { label: 'Normal' },
  expressa: { label: 'Expressa' },
  agendada: { label: 'Agendada' },
};

export const ROLE_META: Record<UserRole, { label: string; description: string }> = {
  vendedor: {
    label: 'Vendedor',
    description: 'Cadastre entregas e acompanhe seus pedidos.',
  },
  operador: {
    label: 'Operador',
    description: 'Organize rotas, atribua entregadores e acompanhe despachos.',
  },
  entregador: {
    label: 'Entregador',
    description: 'Receba suas entregas e atualize o status.',
  },
  administrador: {
    label: 'Administrador',
    description: 'Acompanhe todas as entregas, usuários e relatórios.',
  },
};

export function exportDeliveriesToCSV(deliveries: Delivery[]) {
  const headers = [
    'Pedido',
    'Data Entrega',
    'Cliente',
    'Telefone',
    'Endereco',
    'Numero',
    'Bairro',
    'Referencia',
    'Tipo',
    'Status',
    'Vendedor',
    'Filial',
    'Entregador',
    'Recebedor',
    'Observacoes',
  ];

  const escapeCell = (val: string | undefined) => {
    const str = (val || '').replace(/"/g, '""');
    return `"${str}"`;
  };

  const rows = deliveries.map((d) =>
    [
      `#${d.orderNumber}`,
      formatDateBR(d.deliveryDate),
      d.customerName,
      d.customerPhone,
      d.address,
      d.number,
      d.neighborhood,
      d.referencePoint,
      TYPE_META[d.deliveryType].label,
      STATUS_META[d.status].label,
      d.sellerName,
      d.branch,
      d.driverName || 'Não atribuído',
      d.receiverName || '',
      d.notes,
    ]
      .map(escapeCell)
      .join(';')
  );

  const csvContent = '\uFEFF' + [headers.join(';'), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `eletrotudo-entregas-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
