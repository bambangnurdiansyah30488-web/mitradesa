#!/usr/bin/env bash
# =============================================================================
# scripts/setup.sh — MitraDesa 1-Click Setup
# =============================================================================
# Otomatis:
#   1. Periksa prasyarat (Node, pnpm, Docker)
#   2. Generate .env dengan secret yang aman (acak) jika belum ada
#   3. Install dependencies
#   4. Jalankan Docker (Postgres + Redis)
#   5. Tunggu Postgres siap, lalu migrate + seed
# =============================================================================

set -euo pipefail

# ─── Warna ───────────────────────────────────────────────────────────────────
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

log()     { echo -e "${GREEN}✓${NC}  $*"; }
warn()    { echo -e "${YELLOW}⚠${NC}  $*"; }
error()   { echo -e "${RED}✗${NC}  $*"; exit 1; }
section() { echo -e "\n${CYAN}${BOLD}▶ $*${NC}"; }
info()    { echo -e "   $*"; }

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${ROOT_DIR}/.env"

# ─── Banner ───────────────────────────────────────────────────────────────────
echo ""
echo -e "${BOLD}  ╔══════════════════════════════════╗${NC}"
echo -e "${BOLD}  ║    MitraDesa — Setup Otomatis    ║${NC}"
echo -e "${BOLD}  ╚══════════════════════════════════╝${NC}"
echo ""

# =============================================================================
# 1. PERIKSA PRASYARAT
# =============================================================================
section "Memeriksa prasyarat..."

# Node.js >= 18
if ! command -v node &>/dev/null; then
  error "Node.js tidak ditemukan. Install dari https://nodejs.org (versi 18+)"
fi
NODE_VER=$(node -e "process.stdout.write(process.version.slice(1))")
NODE_MAJOR=$(echo "$NODE_VER" | cut -d. -f1)
if [ "$NODE_MAJOR" -lt 18 ]; then
  error "Node.js versi 18+ diperlukan. Versi saat ini: v${NODE_VER}"
fi
log "Node.js v${NODE_VER}"

# pnpm
if ! command -v pnpm &>/dev/null; then
  warn "pnpm tidak ditemukan. Menginstall via corepack..."
  corepack enable && corepack prepare pnpm@latest --activate || \
    npm install -g pnpm || error "Gagal install pnpm"
fi
PNPM_VER=$(pnpm --version)
log "pnpm v${PNPM_VER}"

# Docker
if ! command -v docker &>/dev/null; then
  warn "Docker tidak ditemukan. Anda perlu menyediakan PostgreSQL dan Redis secara manual."
  DOCKER_AVAILABLE=false
else
  DOCKER_AVAILABLE=true
  log "Docker $(docker --version | grep -oE '[0-9]+\.[0-9]+\.[0-9]+')"
fi

# openssl (untuk generate secret)
if command -v openssl &>/dev/null; then
  OPENSSL_AVAILABLE=true
else
  OPENSSL_AVAILABLE=false
  warn "openssl tidak ditemukan — akan menggunakan fallback untuk generate secret"
fi

# =============================================================================
# 2. GENERATE .ENV
# =============================================================================
section "Mengonfigurasi environment..."

generate_secret() {
  local length="${1:-32}"
  if [ "$OPENSSL_AVAILABLE" = true ]; then
    openssl rand -hex "$length"
  else
    # Fallback: gunakan /dev/urandom atau date+process id
    if [ -r /dev/urandom ]; then
      head -c "$length" /dev/urandom | xxd -p | tr -d '\n' | head -c $((length * 2))
    else
      echo "${RANDOM}${RANDOM}${RANDOM}$(date +%s%N)" | sha256sum | head -c $((length * 2))
    fi
  fi
}

if [ -f "$ENV_FILE" ]; then
  warn ".env sudah ada — melewati pembuatan (tidak ditimpa)"
  info "Hapus .env lalu jalankan ulang jika ingin reset konfigurasi"
else
  log "Membuat .env baru dengan secret yang aman..."

  JWT_SECRET=$(generate_secret 32)
  WORKER_SECRET=$(generate_secret 32)

  cat > "$ENV_FILE" <<EOF
# ─── Database ─────────────────────────────────────────────────────────────────
# Digunakan oleh API server dan script migrasi/seed
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mitradesa

# ─── JWT ─────────────────────────────────────────────────────────────────────
# Secret di-generate otomatis — JANGAN di-commit ke git
JWT_SECRET=${JWT_SECRET}
JWT_ACCESS_EXPIRES=1h
JWT_REFRESH_EXPIRES=7d

# ─── Storage ─────────────────────────────────────────────────────────────────
# Path lokal untuk menyimpan PDF yang digenerate
STORAGE_PATH=./data/documents

# ─── Redis ────────────────────────────────────────────────────────────────────
REDIS_URL=redis://localhost:6379

# ─── Worker Security ─────────────────────────────────────────────────────────
# Secret di-generate otomatis — shared antara API server dan workers
WORKER_SECRET=${WORKER_SECRET}

# ─── WhatsApp / Fonnte ────────────────────────────────────────────────────────
# Opsional — isi jika ingin notifikasi WhatsApp aktif
# Daftar di https://fonnte.com untuk mendapatkan token
FONNTE_TOKEN=

# ─── Server ───────────────────────────────────────────────────────────────────
API_PORT=3001
FRONTEND_URL=http://localhost:5173

# ─── Environment ─────────────────────────────────────────────────────────────
NODE_ENV=development
EOF

  log ".env dibuat: ${ENV_FILE}"
  info "JWT_SECRET dan WORKER_SECRET di-generate secara acak dan aman"
  info "Ubah DATABASE_URL jika Postgres tidak berjalan di localhost:5432"
fi

# Pastikan direktori storage ada
STORAGE_PATH=$(grep "^STORAGE_PATH=" "$ENV_FILE" | cut -d= -f2- | tr -d '"' | tr -d "'")
STORAGE_RESOLVED="${ROOT_DIR}/${STORAGE_PATH#./}"
mkdir -p "$STORAGE_RESOLVED"
log "Storage directory: ${STORAGE_RESOLVED}"

# =============================================================================
# 3. INSTALL DEPENDENCIES
# =============================================================================
section "Menginstall dependencies..."

cd "$ROOT_DIR"
pnpm install --frozen-lockfile 2>/dev/null || pnpm install
log "Dependencies terinstall"

# =============================================================================
# 4. DOCKER: POSTGRES + REDIS
# =============================================================================
section "Menjalankan database & cache..."

if [ "$DOCKER_AVAILABLE" = true ]; then
  if docker compose version &>/dev/null 2>&1; then
    COMPOSE_CMD="docker compose"
  elif docker-compose version &>/dev/null 2>&1; then
    COMPOSE_CMD="docker-compose"
  else
    DOCKER_AVAILABLE=false
    warn "Docker Compose tidak ditemukan. Pastikan Postgres dan Redis sudah berjalan."
  fi
fi

if [ "$DOCKER_AVAILABLE" = true ]; then
  cd "$ROOT_DIR"
  $COMPOSE_CMD up -d postgres redis
  log "Postgres & Redis container dijalankan"

  # Tunggu Postgres siap
  info "Menunggu PostgreSQL siap..."
  MAX_WAIT=30
  WAITED=0
  until docker exec "$(docker compose ps -q postgres 2>/dev/null || docker-compose ps -q postgres)" \
    pg_isready -U postgres -d mitradesa &>/dev/null 2>&1; do
    if [ "$WAITED" -ge "$MAX_WAIT" ]; then
      warn "Timeout menunggu Postgres. Lanjut setup — migration mungkin perlu dijalankan manual."
      break
    fi
    sleep 1
    WAITED=$((WAITED + 1))
    printf "."
  done
  echo ""
  if [ "$WAITED" -lt "$MAX_WAIT" ]; then
    log "PostgreSQL siap (${WAITED}s)"
  fi
else
  warn "Pastikan PostgreSQL berjalan di: $(grep DATABASE_URL "$ENV_FILE" | cut -d= -f2-)"
  warn "Pastikan Redis berjalan di: $(grep REDIS_URL "$ENV_FILE" | cut -d= -f2-)"
fi

# =============================================================================
# 5. MIGRATE & SEED
# =============================================================================
section "Menjalankan migrasi database..."

cd "$ROOT_DIR"
# Load env vars untuk perintah drizzle
export $(grep -v '^#' "$ENV_FILE" | xargs -d '\n' 2>/dev/null || grep -v '^#' "$ENV_FILE" | xargs)

pnpm db:migrate
log "Migrasi selesai"

section "Seeding data awal..."
pnpm db:seed
log "Seeding selesai"

# =============================================================================
# RINGKASAN
# =============================================================================
echo ""
echo -e "${BOLD}${GREEN}  ✅ Setup berhasil!${NC}"
echo ""
echo -e "  ${BOLD}Langkah selanjutnya:${NC}"
echo -e "  ${CYAN}pnpm dev${NC}              → Jalankan semua service"
echo ""
echo -e "  ${BOLD}Akses aplikasi:${NC}"
echo -e "  Frontend  → ${CYAN}http://localhost:5173${NC}"
echo -e "  API       → ${CYAN}http://localhost:3001/health${NC}"
echo ""
echo -e "  ${BOLD}Login default:${NC}"
echo -e "  Domain    : ${YELLOW}serunimumbul${NC}"
echo -e "  Email     : ${YELLOW}admin@serunimumbul.desa.id${NC}"
echo -e "  Password  : ${YELLOW}Admin@1234${NC}"
echo -e "  ${RED}⚠  Ganti password segera setelah login pertama!${NC}"
echo ""
