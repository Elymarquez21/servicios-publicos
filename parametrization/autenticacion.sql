CREATE SCHEMA IF NOT EXISTS authentication;

CREATE TABLE IF NOT EXISTS authentication.cuenta (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  correo    varchar(254) NOT NULL UNIQUE,
  nombre    varchar(150) NOT NULL,
  foto_url  text,
  creada_en timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS authentication.codigo_oauth (
  codigo_hash text PRIMARY KEY,
  cuenta_id   uuid NOT NULL REFERENCES authentication.cuenta (id) ON DELETE CASCADE,
  expira_en   timestamptz NOT NULL,
  usado_en    timestamptz
);

-- Para bases creadas con una versión anterior de este script.
ALTER TABLE authentication.cuenta
  ALTER COLUMN correo TYPE varchar(254),
  ALTER COLUMN nombre TYPE varchar(150);

-- Datos de ejemplo FICTICIOS. Las cuentas reales se crean solas al iniciar sesión con Google.
INSERT INTO authentication.cuenta (id, correo, nombre)
VALUES ('00000000-0000-4000-8000-000000000001', 'demo.operador@example.com', 'Operador de demostración')
ON CONFLICT (correo) DO NOTHING;

