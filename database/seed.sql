-- Carga inicial idempotente — EletroTudo Entregas

INSERT INTO staff_users (id, name, role, branch, phone, vehicle, station, active)
VALUES
    ('usr-vendedor-1', 'Guilherme Pereira', 'vendedor', 'Matriz', '(83) 99104-2210', NULL, 'Balcão 1', TRUE),
    ('usr-vendedor-2', 'Camila Andrade', 'vendedor', 'Filial Sul', '(83) 99188-4402', NULL, 'Balcão Sul', TRUE),
    ('usr-operador-1', 'Diego Martins', 'operador', 'Matriz', '(83) 99155-7720', NULL, 'Despacho 01', TRUE),
    ('usr-operador-2', 'Patrícia Lima', 'operador', 'Filial Sul', '(83) 99210-3388', NULL, 'Despacho 02', TRUE),
    ('usr-entregador-1', 'Rafael Costa', 'entregador', 'Matriz', '(83) 98811-3340', 'Fiorino Branca · QFX-4210', NULL, TRUE),
    ('usr-entregador-2', 'Lucas Ferreira', 'entregador', 'Filial Sul', '(83) 98745-9012', 'Saveiro Cab. Simples · RJS-1982', NULL, TRUE),
    ('usr-admin-1', 'Mariana Alves', 'administrador', 'Matriz', '(83) 99920-0011', NULL, 'Gerência', TRUE)
ON CONFLICT (id) DO NOTHING;

INSERT INTO deliveries (
    id, order_number, delivery_date, customer_name, customer_phone,
    address, number, neighborhood, reference_point, notes,
    seller_id, seller_name, branch, driver_id, driver_name,
    version, delivery_type, status, receiver_name, completion_notes,
    coord_x, coord_y, created_at, updated_at
)
VALUES
    ('del-1528', '1528', CURRENT_DATE::TEXT, 'João Silva', '(83) 98872-1106',
     'Av. Barão de Mamanguape', '520', 'Torre', 'Em frente ao mercado',
     'Entrega pela manhã, 3 rolos de cabo flexível 2,5mm e quadro de distribuição.',
     'usr-vendedor-1', 'Guilherme Pereira', 'Matriz', NULL, NULL,
     1, 'normal', 'pendente', NULL, NULL, 42, 38,
     to_char((NOW() - INTERVAL '14 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     to_char((NOW() - INTERVAL '14 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')),
    ('del-1527', '1527', CURRENT_DATE::TEXT, 'Maria Souza', '(83) 99640-8812',
     'Rua das Acácias', '210', 'Bancários', 'Próximo à Praça da Paz',
     'Ligar 10 minutos antes de chegar na obra.',
     'usr-vendedor-1', 'Guilherme Pereira', 'Matriz', 'usr-entregador-1', 'Rafael Costa',
     2, 'expressa', 'em_rota', NULL, NULL, 58, 66,
     to_char((NOW() - INTERVAL '65 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     to_char((NOW() - INTERVAL '22 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"')),
    ('del-1526', '1526', CURRENT_DATE::TEXT, 'Carlos Lima', '(83) 98712-5590',
     'Av. Esperança', '1450', 'Mangabeira', 'Ao lado da farmácia',
     'Material de iluminação LED completo. Entregar na recepção.',
     'usr-vendedor-1', 'Guilherme Pereira', 'Matriz', 'usr-entregador-2', 'Lucas Ferreira',
     3, 'normal', 'concluida', 'Carlos Lima (Proprietário)', 'Materiais conferidos e assinados no canhoto.', 52, 83,
     to_char((NOW() - INTERVAL '190 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     to_char((NOW() - INTERVAL '85 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'))
ON CONFLICT (id) DO NOTHING;

INSERT INTO delivery_events (id, delivery_id, timestamp, actor_name, actor_role, message, status)
VALUES
    ('evt-1528-1', 'del-1528', to_char((NOW() - INTERVAL '14 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     'Guilherme Pereira', 'vendedor', 'Pedido cadastrado e enviado para a fila de entregas.', 'pendente'),
    ('evt-1527-1', 'del-1527', to_char((NOW() - INTERVAL '65 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     'Guilherme Pereira', 'vendedor', 'Pedido expresso cadastrado.', 'pendente'),
    ('evt-1527-2', 'del-1527', to_char((NOW() - INTERVAL '22 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     'Rafael Costa', 'entregador', 'Saiu para entrega com Rafael Costa.', 'em_rota'),
    ('evt-1526-1', 'del-1526', to_char((NOW() - INTERVAL '190 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     'Guilherme Pereira', 'vendedor', 'Pedido cadastrado.', 'pendente'),
    ('evt-1526-2', 'del-1526', to_char((NOW() - INTERVAL '85 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
     'Lucas Ferreira', 'entregador', 'Entrega concluída para Carlos Lima (Proprietário).', 'concluida')
ON CONFLICT (id) DO NOTHING;

INSERT INTO notifications (id, title, message, delivery_id, order_number, type, created_at, read_by)
VALUES
    ('notif-1', 'Nova entrega #1528', 'Guilherme Pereira cadastrou entrega para João Silva (Torre).',
     'del-1528', '1528', 'new_order',
     to_char((NOW() - INTERVAL '14 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), '[]'::jsonb),
    ('notif-2', 'Entrega #1527 em rota', 'Rafael Costa iniciou a entrega para Maria Souza (Bancários).',
     'del-1527', '1527', 'status_change',
     to_char((NOW() - INTERVAL '22 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), '[]'::jsonb),
    ('notif-3', 'Entrega #1526 concluída', 'Lucas Ferreira finalizou a entrega para Carlos Lima (Mangabeira).',
     'del-1526', '1526', 'status_change',
     to_char((NOW() - INTERVAL '85 minutes') AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'), '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;
