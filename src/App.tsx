import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Bell,
  CheckCircle2,
  Home,
  LogOut,
  MapPin,
  Package,
  Plus,
  User,
  Users,
} from 'lucide-react';
import type {
  AppNotification,
  AppTab,
  AppUser,
  Delivery,
  DeliveryStatus,
  DeliveryType,
  StoreState,
  UserRole,
} from './types.ts';
import {
  clearApiSessionToken,
  clearPresence,
  createDeliveryRequest,
  createStaffSession,
  deleteStaffUserRequest,
  fetchStoreState,
  markNotificationsReadRequest,
  saveStaffUserRequest,
  subscribeToStoreEvents,
  toggleStaffUserActiveRequest,
  updateDeliveryRequest,
} from './services/api.ts';
import { ROLE_META } from './utils/formatters.ts';
import { AdminReportsView } from './components/AdminReportsView.tsx';
import { BrandLogo, DeliveryLockup } from './components/BrandLogo.tsx';
import { DashboardHome } from './components/DashboardHome.tsx';
import { DeliveriesListView } from './components/DeliveriesListView.tsx';
import { DeliveryDetailModal } from './components/DeliveryDetailModal.tsx';
import { NewDeliveryForm } from './components/NewDeliveryForm.tsx';
import { NotificationDrawer } from './components/NotificationDrawer.tsx';
import { ProfileView } from './components/ProfileView.tsx';
import { RouteMapView } from './components/RouteMapView.tsx';
import { UserFormModal } from './components/UserFormModal.tsx';
import { WelcomeScreen } from './components/WelcomeScreen.tsx';

function getOrCreateTabSessionId(): string {
  try {
    const existing = sessionStorage.getItem('eletrotudo_session_id');
    if (existing) return existing;
    const created = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    sessionStorage.setItem('eletrotudo_session_id', created);
    return created;
  } catch {
    return `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }
}

export default function App() {
  const [tabSessionId] = useState<string>(() => getOrCreateTabSessionId());
  const [store, setStore] = useState<StoreState | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);
  const [selectingUser, setSelectingUser] = useState(false);

  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem('eletrotudo_user_id');
    } catch {
      return null;
    }
  });
  const [activeTab, setActiveTab] = useState<AppTab>('inicio');
  const [listFilter, setListFilter] = useState<'all' | DeliveryStatus>('all');
  const [selectedDeliveryId, setSelectedDeliveryId] = useState<string | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userModalRole, setUserModalRole] = useState<UserRole>('operador');
  const [editingUser, setEditingUser] = useState<AppUser | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3800);
  }, []);

  useEffect(() => {
    let active = true;
    let events: EventSource | null = null;

    (async () => {
      try {
        setLoadError(null);
        const initial = await fetchStoreState();
        if (active) setStore(initial);

        if (currentUserId) {
          try {
            const session = await createStaffSession(currentUserId, tabSessionId);
            if (active && session.state) {
              setStore(session.state);
            }
          } catch {
            clearApiSessionToken();
            if (active) {
              setCurrentUserId(null);
              try {
                sessionStorage.removeItem('eletrotudo_user_id');
              } catch {
                // ignore
              }
            }
          }
        }

        events = subscribeToStoreEvents(tabSessionId, currentUserId, (nextState) => {
          if (active) {
            setStore(nextState);
          }
        });
      } catch (err) {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : 'Não foi possível carregar os dados.'
          );
        }
      }
    })();

    return () => {
      active = false;
      events?.close();
    };
  }, [tabSessionId]);

  const currentUser = useMemo(() => {
    if (!store || !currentUserId) return null;
    return store.users.find((u) => u.id === currentUserId && u.active) || null;
  }, [store, currentUserId]);

  const handleSelectUser = async (user: AppUser) => {
    setSelectingUser(true);
    setSessionError(null);
    try {
      const session = await createStaffSession(user.id, tabSessionId);
      setStore(session.state);
      setCurrentUserId(user.id);
      try {
        sessionStorage.setItem('eletrotudo_user_id', user.id);
      } catch {
        // ignore storage issues
      }
      setActiveTab('inicio');
    } catch (err) {
      setSessionError(
        err instanceof Error ? err.message : 'Não foi possível entrar neste perfil.'
      );
    } finally {
      setSelectingUser(false);
    }
  };

  const handleLogout = async () => {
    await clearPresence(tabSessionId, currentUserId);
    setCurrentUserId(null);
    try {
      sessionStorage.removeItem('eletrotudo_user_id');
    } catch {
      // ignore storage issues
    }
    setActiveTab('inicio');
  };

  const unreadNotifications = useMemo(() => {
    if (!store || !currentUser) return 0;
    return store.notifications.filter((n) => !n.readBy.includes(currentUser.id)).length;
  }, [store, currentUser]);

  const suggestedOrderNumber = useMemo(() => {
    if (!store || store.deliveries.length === 0) return '1529';
    const maxNum = store.deliveries.reduce((max, d) => {
      const n = Number.parseInt(d.orderNumber.replace(/\D/g, ''), 10);
      return Number.isFinite(n) && n > max ? n : max;
    }, 1528);
    return String(maxNum + 1);
  }, [store]);

  const selectedDelivery = useMemo(() => {
    if (!store || !selectedDeliveryId) return null;
    return store.deliveries.find((d) => d.id === selectedDeliveryId) || null;
  }, [store, selectedDeliveryId]);

  const drivers = useMemo(() => {
    if (!store) return [];
    return store.users.filter((u) => u.role === 'entregador' && u.active);
  }, [store]);

  const handleNavigateTab = (tab: AppTab, statusFilter?: 'all' | DeliveryStatus) => {
    if (statusFilter) {
      setListFilter(statusFilter);
    } else if (tab === 'entregas' && activeTab !== 'entregas') {
      setListFilter('all');
    }
    setActiveTab(tab);
  };

  const handleOpenUserModal = (defaultRole: UserRole, userToEdit?: AppUser) => {
    setUserModalRole(defaultRole);
    setEditingUser(userToEdit || null);
    setUserModalOpen(true);
  };

  const handleCreateDelivery = async (payload: {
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
  }) => {
    if (!currentUser) return;
    const data = await createDeliveryRequest(payload, tabSessionId, currentUser.id);
    if (data.state) setStore(data.state);
    setActiveTab('inicio');
    showToast(`Entrega #${payload.orderNumber} enviada para a rota!`);
  };

  const handleUpdateDelivery = async (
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
  ) => {
    if (!currentUser) return;
    const result = await updateDeliveryRequest(
      id,
      patch,
      tabSessionId,
      currentUser.id
    );
    if (result.state) setStore(result.state);
    if (!result.ok || !result.delivery) {
      const msg = result.error || 'Pedido atualizado por outro operador.';
      showToast(msg);
      throw new Error(msg);
    }
    showToast(`Pedido #${result.delivery.orderNumber} atualizado.`);
  };

  const handleQuickStartRoute = async (delivery: Delivery) => {
    if (!currentUser) return;
    try {
      await handleUpdateDelivery(delivery.id, {
        status: 'em_rota',
        driverId: currentUser.id,
        driverName: currentUser.name,
        expectedVersion: delivery.version,
      });
    } catch {
      // toast already shown
    }
  };

  const handleQuickClaim = async (delivery: Delivery) => {
    if (!currentUser) return;
    try {
      await handleUpdateDelivery(delivery.id, {
        handlingAction: 'claim',
        expectedVersion: delivery.version,
      });
    } catch {
      // toast already shown
    }
  };

  const handleMarkAllRead = async () => {
    if (!currentUser) return;
    const data = await markNotificationsReadRequest(tabSessionId, currentUser.id);
    if (data.state) setStore(data.state);
  };

  const handleSelectNotification = async (notif: AppNotification) => {
    if (!currentUser) return;
    markNotificationsReadRequest(tabSessionId, currentUser.id, notif.id)
      .then((d) => {
        if (d.state) setStore(d.state);
      })
      .catch(() => {});

    setNotifOpen(false);
    if (notif.deliveryId) {
      setSelectedDeliveryId(notif.deliveryId);
    }
  };

  const handleSaveUser = async (payload: {
    id?: string;
    name: string;
    role: UserRole;
    branch: string;
    phone: string;
    vehicle?: string;
    station?: string;
  }) => {
    if (!currentUser) return;
    const data = await saveStaffUserRequest(payload, tabSessionId, currentUser.id);
    if (data.state) setStore(data.state);
    if (payload.id) {
      showToast(`Colaborador ${payload.name} atualizado.`);
    } else {
      showToast(`${ROLE_META[payload.role].label} ${payload.name} cadastrado com sucesso.`);
    }
  };

  const handleToggleUserActive = async (userId: string) => {
    if (!currentUser) return;
    const data = await toggleStaffUserActiveRequest(
      userId,
      tabSessionId,
      currentUser.id
    );
    if (data.state) setStore(data.state);
  };

  const handleDeleteUser = async (userId: string) => {
    if (!currentUser) return;
    const result = await deleteStaffUserRequest(
      userId,
      tabSessionId,
      currentUser.id
    );
    if (!result.ok) {
      showToast(result.error || 'Não foi possível remover colaborador.');
      return;
    }
    if (result.state) setStore(result.state);
    showToast('Colaborador removido da equipe.');
  };

  if (loadError) {
    return (
      <div className="min-h-screen bg-[#061428] flex flex-col items-center justify-center text-white px-6 text-center gap-4">
        <BrandLogo variant="full" />
        <p className="text-sm text-red-200 max-w-md">{loadError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-4 py-2.5 rounded-xl bg-[#0095F6] text-white text-xs font-bold"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  if (!store) {
    return (
      <div className="min-h-screen bg-[#061428] flex flex-col items-center justify-center text-white gap-4">
        <BrandLogo variant="full" />
        <p className="text-sm text-sky-200">Carregando dados da operação...</p>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <WelcomeScreen
        users={store.users}
        selecting={selectingUser}
        errorMessage={sessionError}
        onSelectUser={handleSelectUser}
      />
    );
  }

  const isAdmin = currentUser.role === 'administrador';

  const navItems: Array<{
    key: AppTab;
    label: string;
    mobileLabel?: string;
    icon: React.ReactNode;
  }> = [
    { key: 'inicio', label: 'Início', icon: <Home className="w-5 h-5" /> },
    { key: 'entregas', label: 'Entregas', icon: <Package className="w-5 h-5" /> },
    { key: 'mapa', label: 'Mapa', icon: <MapPin className="w-5 h-5" /> },
    ...(isAdmin
      ? [
          {
            key: 'relatorios' as AppTab,
            label: 'Equipe & Relatórios',
            mobileLabel: 'Equipe',
            icon: <Users className="w-5 h-5" />,
          },
        ]
      : []),
    { key: 'perfil', label: 'Perfil', icon: <User className="w-5 h-5" /> },
  ];

  const canCreate =
    currentUser.role === 'vendedor' ||
    currentUser.role === 'operador' ||
    currentUser.role === 'administrador';

  const onlineSessions = store.onlineSessions || [];

  return (
    <div className="min-h-screen bg-[#F4F7FB] flex">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#061428] text-white border-r border-[#12294D] z-30">
        <div className="p-5 border-b border-[#12294D] flex flex-col items-center gap-3">
          <BrandLogo variant="compact" />
          <DeliveryLockup light compact />
        </div>

        <nav className="flex-1 p-3.5 space-y-1.5">
          {navItems.map((item) => {
            const isActive =
              activeTab === item.key ||
              (activeTab === 'nova_entrega' && item.key === 'entregas');
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => handleNavigateTab(item.key)}
                className={`w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#09449C] text-white shadow-xs'
                    : 'text-slate-300 hover:bg-[#0D213F] hover:text-white'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {canCreate && (
            <button
              type="button"
              onClick={() => handleNavigateTab('nova_entrega')}
              className={`w-full mt-4 flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-colors ${
                activeTab === 'nova_entrega'
                  ? 'bg-[#0095F6] text-white'
                  : 'bg-[#0D213F] text-[#38BDF8] hover:bg-[#132E57]'
              }`}
            >
              <Plus className="w-5 h-5" />
              <span>Nova Entrega</span>
            </button>
          )}
        </nav>

        <div className="p-4 border-t border-[#12294D] space-y-3">
          <button
            type="button"
            onClick={() => setNotifOpen(true)}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl bg-[#0D213F] hover:bg-[#132E57] text-xs font-semibold text-slate-200 transition-colors"
          >
            <span className="inline-flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#38BDF8]" />
              Notificações
            </span>
            {unreadNotifications > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-[#DC2626] text-white text-[11px] font-bold tabular-nums">
                {unreadNotifications}
              </span>
            )}
          </button>

          <div className="flex items-center justify-between gap-2 px-1">
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                {currentUser.name}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {ROLE_META[currentUser.role].label} · {currentUser.branch}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Trocar perfil"
              aria-label="Trocar perfil"
              className="w-9 h-9 rounded-lg hover:bg-[#0D213F] text-slate-300 hover:text-white flex items-center justify-center shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 min-w-0">
        {activeTab === 'inicio' && (
          <DashboardHome
            currentUser={currentUser}
            users={store.users}
            onlineSessions={onlineSessions}
            deliveries={store.deliveries}
            unreadNotifications={unreadNotifications}
            onOpenNotifications={() => setNotifOpen(true)}
            onNavigateTab={handleNavigateTab}
            onSelectDelivery={(d) => setSelectedDeliveryId(d.id)}
            onQuickStartRoute={handleQuickStartRoute}
            onQuickClaim={handleQuickClaim}
            onOpenUserRegister={(role) => handleOpenUserModal(role)}
          />
        )}

        {activeTab === 'entregas' && (
          <DeliveriesListView
            key={listFilter}
            currentUser={currentUser}
            deliveries={store.deliveries}
            initialFilter={listFilter}
            onSelectDelivery={(d) => setSelectedDeliveryId(d.id)}
            onCreateNew={() => handleNavigateTab('nova_entrega')}
            onQuickStartRoute={handleQuickStartRoute}
            onQuickClaim={handleQuickClaim}
          />
        )}

        {activeTab === 'nova_entrega' && (
          <NewDeliveryForm
            currentUser={currentUser}
            suggestedOrderNumber={suggestedOrderNumber}
            unreadNotifications={unreadNotifications}
            onOpenNotifications={() => setNotifOpen(true)}
            onBack={() => handleNavigateTab('inicio')}
            onSubmit={handleCreateDelivery}
          />
        )}

        {activeTab === 'mapa' && (
          <RouteMapView
            deliveries={store.deliveries}
            onSelectDelivery={(d) => setSelectedDeliveryId(d.id)}
          />
        )}

        {activeTab === 'relatorios' && isAdmin && (
          <AdminReportsView
            currentUserId={currentUser.id}
            deliveries={store.deliveries}
            users={store.users}
            onOpenUserModal={handleOpenUserModal}
            onToggleUserActive={handleToggleUserActive}
            onDeleteUser={handleDeleteUser}
          />
        )}

        {activeTab === 'perfil' && (
          <div className="space-y-4">
            {isAdmin && (
              <div className="lg:hidden max-w-3xl mx-auto px-4 pt-5">
                <button
                  type="button"
                  onClick={() => handleNavigateTab('relatorios')}
                  className="w-full h-12 rounded-xl bg-[#09449C] text-white text-sm font-bold flex items-center justify-center gap-2 shadow-xs"
                >
                  <BarChart3 className="w-4 h-4" />
                  <span>Abrir Relatórios & Equipe</span>
                </button>
              </div>
            )}
            <ProfileView
              currentUser={currentUser}
              users={store.users}
              onSwitchUser={handleSelectUser}
              onLogout={handleLogout}
              onOpenUserRegister={
                isAdmin ? (role) => handleOpenUserModal(role) : undefined
              }
            />
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        aria-label="Navegação principal"
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 h-16 grid ${
          isAdmin ? 'grid-cols-5' : 'grid-cols-4'
        }`}
      >
        {navItems.map((item) => {
          const isActive =
            activeTab === item.key ||
            (activeTab === 'nova_entrega' && item.key === 'entregas');
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => handleNavigateTab(item.key)}
              className={`relative flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors min-h-[44px] ${
                isActive ? 'text-[#09449C]' : 'text-slate-500 hover:text-[#0B1B36]'
              }`}
            >
              {item.icon}
              <span className="truncate max-w-full px-1">
                {item.mobileLabel || item.label}
              </span>
              {isActive && (
                <span className="absolute bottom-0 w-10 h-0.5 bg-[#0095F6] rounded-full" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Modals & Drawers */}
      <NotificationDrawer
        open={notifOpen}
        notifications={store.notifications}
        currentUserId={currentUser.id}
        onClose={() => setNotifOpen(false)}
        onMarkAllRead={handleMarkAllRead}
        onSelectNotification={handleSelectNotification}
      />

      <DeliveryDetailModal
        delivery={selectedDelivery}
        currentUser={currentUser}
        drivers={drivers}
        onClose={() => setSelectedDeliveryId(null)}
        onUpdateDelivery={handleUpdateDelivery}
      />

      <UserFormModal
        open={userModalOpen}
        initialRole={userModalRole}
        editingUser={editingUser}
        onClose={() => setUserModalOpen(false)}
        onSave={handleSaveUser}
      />

      {/* Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 bg-[#0B1B36] text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-2.5 text-sm font-medium max-w-sm"
        >
          <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
