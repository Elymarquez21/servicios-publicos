CREATE SCHEMA IF NOT EXISTS servicios_publicos;

CREATE TABLE IF NOT EXISTS servicios_publicos.cliente (
  id        integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  -- Cuenta que registró el cliente (1 a N). Sin llave foránea: es de otro microservicio.
  cuenta_id uuid NOT NULL,
  documento varchar(20) NOT NULL UNIQUE,
  nombre    varchar(120) NOT NULL,
  correo    varchar(150) NOT NULL,
  telefono  varchar(20),
  direccion varchar(200) NOT NULL,
  ciudad    varchar(80) NOT NULL,
  estado    smallint NOT NULL DEFAULT 1 CHECK (estado IN (0, 1))
);

CREATE TABLE IF NOT EXISTS servicios_publicos.servicio_contratado (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id   integer NOT NULL REFERENCES servicios_publicos.cliente (id),
  tipo         text NOT NULL CHECK (tipo IN ('Acueducto', 'Energía', 'Gas')),
  direccion    varchar(200) NOT NULL,
  fecha_inicio date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Bogota')::date,
  estado       smallint NOT NULL DEFAULT 1 CHECK (estado IN (0, 1))
);

-- Un cliente no puede tener dos servicios activos del mismo tipo.
CREATE UNIQUE INDEX IF NOT EXISTS servicio_activo_unico
  ON servicios_publicos.servicio_contratado (cliente_id, tipo) WHERE estado = 1;

CREATE TABLE IF NOT EXISTS servicios_publicos.consumo (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  servicio_id      integer NOT NULL REFERENCES servicios_publicos.servicio_contratado (id),
  periodo          text NOT NULL CHECK (periodo ~ '^\d{4}-(0[1-9]|1[0-2])$'),
  lectura_anterior numeric(12, 2) NOT NULL CHECK (lectura_anterior >= 0),
  lectura_actual   numeric(12, 2) NOT NULL,
  consumo          numeric(12, 2) GENERATED ALWAYS AS (lectura_actual - lectura_anterior) STORED,
  fecha_lectura    date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Bogota')::date,
  temperatura_promedio_c    numeric(5, 2),
  precipitacion_promedio_mm numeric(7, 2),
  CHECK (lectura_actual > lectura_anterior),
  UNIQUE (servicio_id, periodo)
);

-- Para bases creadas con la versión anterior de este script.
ALTER TABLE servicios_publicos.consumo
  ADD COLUMN IF NOT EXISTS temperatura_promedio_c    numeric(5, 2),
  ADD COLUMN IF NOT EXISTS precipitacion_promedio_mm numeric(7, 2);

CREATE TABLE IF NOT EXISTS servicios_publicos.factura (
  id                integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  consumo_id        integer NOT NULL UNIQUE REFERENCES servicios_publicos.consumo (id),
  tarifa_unitaria   numeric(12, 2) NOT NULL,
  valor             numeric(14, 2) NOT NULL,
  fecha_emision     date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Bogota')::date,
  fecha_vencimiento date NOT NULL DEFAULT (now() AT TIME ZONE 'America/Bogota')::date + 15,
  estado            text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'pagada')),
  fecha_pago        timestamptz
);

CREATE TABLE IF NOT EXISTS servicios_publicos.pqrs (
  id            integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  cliente_id    integer NOT NULL REFERENCES servicios_publicos.cliente (id),
  tipo          text NOT NULL CHECK (tipo IN ('Petición', 'Queja', 'Reclamo', 'Sugerencia')),
  asunto        varchar(150) NOT NULL,
  descripcion   varchar(2000) NOT NULL,
  estado        text NOT NULL DEFAULT 'abierta' CHECK (estado IN ('abierta', 'respondida')),
  respuesta     varchar(4000),
  creada_en     timestamptz NOT NULL DEFAULT now(),
  respondida_en timestamptz,
  CHECK ((estado = 'respondida') = (respuesta IS NOT NULL))
);

-- Para bases creadas con una versión anterior de este script: tamaños y fechas en hora de Colombia.
ALTER TABLE servicios_publicos.cliente
  ALTER COLUMN documento TYPE varchar(20),
  ALTER COLUMN nombre TYPE varchar(120),
  ALTER COLUMN correo TYPE varchar(150),
  ALTER COLUMN telefono TYPE varchar(20),
  ALTER COLUMN direccion TYPE varchar(200),
  ALTER COLUMN ciudad TYPE varchar(80);
ALTER TABLE servicios_publicos.servicio_contratado
  ALTER COLUMN direccion TYPE varchar(200);
ALTER TABLE servicios_publicos.pqrs
  ALTER COLUMN asunto TYPE varchar(150),
  ALTER COLUMN descripcion TYPE varchar(2000),
  ALTER COLUMN respuesta TYPE varchar(4000);
ALTER TABLE servicios_publicos.servicio_contratado ALTER COLUMN fecha_inicio SET DEFAULT (now() AT TIME ZONE 'America/Bogota')::date;
ALTER TABLE servicios_publicos.consumo ALTER COLUMN fecha_lectura SET DEFAULT (now() AT TIME ZONE 'America/Bogota')::date;
ALTER TABLE servicios_publicos.factura ALTER COLUMN fecha_emision SET DEFAULT (now() AT TIME ZONE 'America/Bogota')::date;
ALTER TABLE servicios_publicos.factura ALTER COLUMN fecha_vencimiento SET DEFAULT (now() AT TIME ZONE 'America/Bogota')::date + 15;

-- Datos de ejemplo FICTICIOS (nombres, documentos y correos inventados). Se puede ejecutar varias veces.
-- cuenta_id apunta a la cuenta de demostración de autenticación (sin llave foránea: es otro microservicio).

INSERT INTO servicios_publicos.cliente (cuenta_id, documento, nombre, correo, telefono, direccion, ciudad) VALUES
  ('00000000-0000-4000-8000-000000000001', '1000000001', 'Laura Gómez Ejemplo',   'laura.gomez@example.com',   '3001110001', 'Calle 10 # 20-30', 'Medellín'),
  ('00000000-0000-4000-8000-000000000001', '1000000002', 'Carlos Pérez Ejemplo',  'carlos.perez@example.com',  '3001110002', 'Carrera 7 # 45-12', 'Bogotá'),
  ('00000000-0000-4000-8000-000000000001', '1000000003', 'Marta Ríos Ejemplo',    'marta.rios@example.com',    NULL,         'Avenida 6N # 25-10', 'Cali')
ON CONFLICT (documento) DO NOTHING;

INSERT INTO servicios_publicos.servicio_contratado (cliente_id, tipo, direccion)
SELECT c.id, v.tipo, c.direccion
FROM (VALUES ('1000000001', 'Acueducto'), ('1000000001', 'Energía'), ('1000000002', 'Gas'), ('1000000003', 'Energía')) AS v (documento, tipo)
JOIN servicios_publicos.cliente c ON c.documento = v.documento
WHERE NOT EXISTS (
  SELECT 1 FROM servicios_publicos.servicio_contratado s
  WHERE s.cliente_id = c.id AND s.tipo = v.tipo AND s.estado = 1
);

-- Consumos de Laura (Medellín) con el clima del periodo, como lo guardaría el servicio.
INSERT INTO servicios_publicos.consumo (servicio_id, periodo, lectura_anterior, lectura_actual, fecha_lectura, temperatura_promedio_c, precipitacion_promedio_mm)
SELECT s.id, v.periodo, v.anterior, v.actual, v.fecha::date, v.temp, v.lluvia
FROM (VALUES
  ('1000000001', 'Acueducto', '2026-08', 100.00, 118.50, '2026-09-02', 21.8, 3.9),
  ('1000000001', 'Acueducto', '2026-09', 118.50, 135.00, '2026-10-02', 21.5, 5.2),
  ('1000000001', 'Acueducto', '2026-10', 135.00, 149.20, '2026-11-02', 21.2, 7.1),
  ('1000000001', 'Energía',   '2026-09', 500.00, 640.00, '2026-10-02', 21.5, 5.2),
  ('1000000001', 'Energía',   '2026-10', 640.00, 770.00, '2026-11-02', 21.2, 7.1),
  ('1000000002', 'Gas',       '2026-10', 50.00,  62.00,  '2026-11-03', NULL, NULL)
) AS v (documento, tipo, periodo, anterior, actual, fecha, temp, lluvia)
JOIN servicios_publicos.cliente c ON c.documento = v.documento
JOIN servicios_publicos.servicio_contratado s ON s.cliente_id = c.id AND s.tipo = v.tipo AND s.estado = 1
ON CONFLICT (servicio_id, periodo) DO NOTHING;

-- Facturas de los consumos más antiguos (valor = consumo × tarifa de ejemplo).
INSERT INTO servicios_publicos.factura (consumo_id, tarifa_unitaria, valor, fecha_emision, fecha_vencimiento, estado, fecha_pago)
SELECT co.id, v.tarifa, co.consumo * v.tarifa, v.emision::date, v.emision::date + 15, v.estado, v.pago::timestamptz
FROM (VALUES
  ('1000000001', 'Acueducto', '2026-08', 3200, '2026-09-03', 'pagada',    '2026-09-10 10:00-05'),
  ('1000000001', 'Acueducto', '2026-09', 3200, '2026-10-03', 'pendiente', NULL),
  ('1000000001', 'Energía',   '2026-09',  850, '2026-10-03', 'pendiente', NULL)
) AS v (documento, tipo, periodo, tarifa, emision, estado, pago)
JOIN servicios_publicos.cliente c ON c.documento = v.documento
JOIN servicios_publicos.servicio_contratado s ON s.cliente_id = c.id AND s.tipo = v.tipo AND s.estado = 1
JOIN servicios_publicos.consumo co ON co.servicio_id = s.id AND co.periodo = v.periodo
ON CONFLICT (consumo_id) DO NOTHING;

INSERT INTO servicios_publicos.pqrs (cliente_id, tipo, asunto, descripcion, estado, respuesta, respondida_en)
SELECT c.id, v.tipo, v.asunto, v.descripcion, v.estado, v.respuesta, v.respondida::timestamptz
FROM (VALUES
  ('1000000001', 'Reclamo',    'Cobro alto de acueducto', 'El consumo de octubre me parece mayor al de otros meses. Solicito revisar el medidor.', 'abierta', NULL, NULL),
  ('1000000002', 'Petición',   'Cambio de dirección de envío', 'Solicito actualizar la dirección donde recibo la factura de gas.', 'abierta', NULL, NULL),
  ('1000000003', 'Sugerencia', 'Factura digital', 'Sería útil recibir la factura por correo electrónico.', 'respondida', 'Gracias por su sugerencia; la trasladamos al área correspondiente.', '2026-11-05 09:00-05')
) AS v (documento, tipo, asunto, descripcion, estado, respuesta, respondida)
JOIN servicios_publicos.cliente c ON c.documento = v.documento
WHERE NOT EXISTS (
  SELECT 1 FROM servicios_publicos.pqrs p WHERE p.cliente_id = c.id AND p.asunto = v.asunto
);

