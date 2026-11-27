CREATE TABLE IF NOT EXISTS staff_users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(160) NOT NULL,
    role VARCHAR(32) NOT NULL CHECK (role IN ('vendedor', 'operador', 'entregador', 'administrador')),
    branch VARCHAR(100) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    vehicle VARCHAR(120),
    station VARCHAR(120),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS deliveries (
    id VARCHAR(64) PRIMARY KEY,
    order_number VARCHAR(32) NOT NULL,
    delivery_date VARCHAR(20) NOT NULL,
    customer_name VARCHAR(160) NOT NULL,
    customer_phone VARCHAR(32) NOT NULL,
    address VARCHAR(200) NOT NULL,
    number VARCHAR(32) NOT NULL,
    neighborhood VARCHAR(120) NOT NULL,
    reference_point VARCHAR(200) NOT NULL DEFAULT '',
    notes VARCHAR(250) NOT NULL DEFAULT '',
    seller_id VARCHAR(64) NOT NULL REFERENCES staff_users(id) ON DELETE RESTRICT,
    seller_name VARCHAR(160) NOT NULL,
    branch VARCHAR(100) NOT NULL,
    driver_id VARCHAR(64) REFERENCES staff_users(id) ON DELETE SET NULL,
    driver_name VARCHAR(160),
    handling_by_user_id VARCHAR(64) REFERENCES staff_users(id) ON DELETE SET NULL,
    handling_by_user_name VARCHAR(160),
    version INTEGER NOT NULL DEFAULT 1,
    delivery_type VARCHAR(32) NOT NULL DEFAULT 'normal' CHECK (delivery_type IN ('normal', 'expressa', 'agendada')),
    status VARCHAR(32) NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'em_rota', 'concluida', 'cancelada')),
    receiver_name VARCHAR(160),
    completion_notes VARCHAR(250),
    coord_x INTEGER NOT NULL DEFAULT 50,
    coord_y INTEGER NOT NULL DEFAULT 50,
    created_at VARCHAR(40) NOT NULL,
    updated_at VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS delivery_events (
    id VARCHAR(64) PRIMARY KEY,
    delivery_id VARCHAR(64) NOT NULL REFERENCES deliveries(id) ON DELETE CASCADE,
    timestamp VARCHAR(40) NOT NULL,
    actor_name VARCHAR(160) NOT NULL,
    actor_role VARCHAR(32) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(32) NOT NULL
);

CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(160) NOT NULL,
    message TEXT NOT NULL,
    delivery_id VARCHAR(64) REFERENCES deliveries(id) ON DELETE SET NULL,
    order_number VARCHAR(32),
    type VARCHAR(32) NOT NULL,
    created_at VARCHAR(40) NOT NULL,
    read_by_json TEXT NOT NULL DEFAULT '[]'
);

CREATE INDEX IF NOT EXISTS idx_staff_users_role_active ON staff_users(role, active);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_order_number ON deliveries(order_number);
CREATE INDEX IF NOT EXISTS idx_delivery_events_delivery_id ON delivery_events(delivery_id);
