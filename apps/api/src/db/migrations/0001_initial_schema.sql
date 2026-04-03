-- Migration: 0001_initial_schema.sql
-- Generated for MITRA v1.0

CREATE TYPE role AS ENUM ('SUPER_ADMIN', 'ADMIN', 'OPERATOR');
CREATE TYPE surat_status AS ENUM ('DRAFT', 'VERIFIKASI', 'SELESAI', 'DITOLAK');

CREATE TABLE tenant (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE admin_user (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenant(id) ON DELETE RESTRICT,
  email VARCHAR(255) NOT NULL,
  password_hash TEXT NOT NULL,
  role role NOT NULL DEFAULT 'OPERATOR',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(tenant_id, email)
);

CREATE TABLE keluarga (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenant(id) ON DELETE RESTRICT,
  nomor_kk VARCHAR(16) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  UNIQUE(tenant_id, nomor_kk)
);

CREATE TABLE penduduk (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenant(id) ON DELETE RESTRICT,
  keluarga_id UUID REFERENCES keluarga(id) ON DELETE RESTRICT,
  nama VARCHAR(255) NOT NULL,
  nik_hash VARCHAR(64) NOT NULL,
  tanggal_lahir VARCHAR(10) NOT NULL,
  alamat TEXT NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMP,
  UNIQUE(tenant_id, nik_hash)
);

CREATE TABLE surat_template (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenant(id) ON DELETE RESTRICT,
  name VARCHAR(255) NOT NULL,
  html_template TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE surat_submission (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenant(id) ON DELETE RESTRICT,
  penduduk_id UUID NOT NULL REFERENCES penduduk(id) ON DELETE RESTRICT,
  template_id UUID NOT NULL REFERENCES surat_template(id) ON DELETE RESTRICT,
  data JSONB NOT NULL DEFAULT '{}',
  status surat_status NOT NULL DEFAULT 'DRAFT',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE generated_document (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id UUID NOT NULL UNIQUE REFERENCES surat_submission(id) ON DELETE RESTRICT,
  file_path TEXT NOT NULL,
  generated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenant(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100) NOT NULL,
  entity_id UUID NOT NULL,
  payload JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_penduduk_tenant ON penduduk(tenant_id) WHERE deleted_at IS NULL;
CREATE INDEX idx_surat_submission_tenant ON surat_submission(tenant_id);
CREATE INDEX idx_surat_submission_status ON surat_submission(tenant_id, status);
CREATE INDEX idx_audit_log_tenant ON audit_log(tenant_id, created_at DESC);
