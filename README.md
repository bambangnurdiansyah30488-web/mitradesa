# MitraDesa — Sistem Manajemen Desa

Platform administrasi desa berbasis **Multi-Tenant** dan **Model Context Protocol (MCP)**.
Dirancang untuk spesifikasi menengah ke bawah, siap produksi, dan dapat diinstall oleh banyak desa secara mandiri.

**Stack:**

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + MCP SDK + Drizzle ORM (PostgreSQL)
- **Queue**: BullMQ + Redis
- **Notifikasi**: WhatsApp via Fonnte API
- **Monorepo**: Turborepo + pnpm workspaces

---

## Struktur Proyek

```
mitradesa/
├── apps/
│   ├── api/               # MCP API server + PDF & notif workers
│   └── frontend/          # React SPA (Vite)
├── packages/
│   ├── shared-types/      # TypeScript interfaces bersama
│   └── zod-schemas/       # Zod validation schemas bersama
├── scripts/
│   ├── setup.sh           # 1-click setup (otomatis .env + migrate + seed)
│   └── deploy.sh          # Production deploy script
├── .github/workflows/     # GitHub Actions CI/CD
├── docker-compose.yml     # Dev: Postgres + Redis
├── docker-compose.prod.yml# Prod: semua service
└── turbo.json
```

---

## Prasyarat

| Tool       | Versi Min | Catatan                    |
| ---------- | --------- | -------------------------- |
| Node.js    | 18+       | LTS direkomendasikan       |
| pnpm       | 9+        | `npm install -g pnpm`      |
| Docker     | 24+       | Untuk Postgres & Redis dev |
| PostgreSQL | 16+       | Atau via Docker            |
| Redis      | 7+        | Atau via Docker            |

---

## Setup Development (1-Click)

```bash
# Clone dan masuk ke folder
git clone <repo-url> mitradesa && cd mitradesa

# Jalankan setup otomatis — ini yang mengerjakan segalanya:
bash scripts/setup.sh
```

Script `setup.sh` secara otomatis:

1. Memeriksa prasyarat (Node, pnpm, Docker)
2. Generate `.env` dengan `JWT_SECRET` dan `WORKER_SECRET` yang aman & acak
3. Install semua dependencies (`pnpm install`)
4. Jalankan Postgres & Redis via Docker Compose
5. Jalankan migrasi database
6. Seed data awal (tenant + SUPER_ADMIN + contoh data)

Setelah selesai, jalankan:

```bash
pnpm dev
```

**Akses:**
| URL | Keterangan |
|------------------------------|---------------------------|
| http://localhost:5173 | Frontend (React SPA) |
| http://localhost:3001/health | API health check |

**Login default:**
| Field | Nilai |
|----------|---------------------------------|
| Domain | `serunimumbul` |
| Email | `admin@serunimumbul.desa.id` |
| Password | `Admin@1234` (ganti segera) |

---

## Setup Manual (tanpa script)

```bash
# 1. Install dependencies
pnpm install

# 2. Salin dan edit env
cp .env.example .env
# Edit DATABASE_URL, JWT_SECRET (min 32 char), WORKER_SECRET (min 32 char)

# 3. Jalankan database
docker compose up -d

# 4. Migrate
pnpm db:migrate

# 5. Seed data awal
pnpm db:seed

# 6. Jalankan semua service
pnpm dev
```

---

## Environment Variables

Semua variabel ada di `.env.example`. Variabel wajib:

| Variabel        | Keterangan                                        |
| --------------- | ------------------------------------------------- |
| `DATABASE_URL`  | PostgreSQL connection string                      |
| `JWT_SECRET`    | Min 32 karakter acak — jangan hardcode            |
| `WORKER_SECRET` | Min 32 karakter — shared antara API dan workers   |
| `REDIS_URL`     | Redis connection string                           |
| `STORAGE_PATH`  | Path direktori untuk menyimpan PDF                |
| `FONNTE_TOKEN`  | (Opsional) Token Fonnte untuk notifikasi WhatsApp |

---

## Workflow Surat

```
DRAFT → VERIFIKASI → SELESAI
             ↓
          DITOLAK
```

1. **DRAFT**: Operator buat draft via SuratPage
2. **VERIFIKASI**: Submit → Admin memverifikasi
3. **SELESAI**: SUPER_ADMIN approve → PDF di-generate otomatis via worker
4. **DITOLAK**: Admin/SUPER_ADMIN tolak dengan catatan

---

## Produksi (Docker)

```bash
# Build dan jalankan seluruh stack
docker compose -f docker-compose.prod.yml up -d

# Atau gunakan deploy script (setelah git pull):
bash scripts/deploy.sh
```

---

## Scripts Tersedia

```bash
pnpm setup         # 1-click setup
pnpm dev           # Jalankan semua service dalam mode development
pnpm build         # Build semua packages
pnpm db:generate   # Generate migrasi baru dari perubahan schema
pnpm db:migrate    # Jalankan migrasi database
pnpm db:seed       # Seed data awal
pnpm worker:pdf    # Jalankan PDF worker
pnpm worker:notif  # Jalankan notification worker
```
