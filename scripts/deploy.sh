#!/usr/bin/env bash
# =============================================================================
# scripts/deploy.sh — MitraDesa Production Deploy
# =============================================================================
# Gunakan di server produksi setelah melakukan git pull.
# Menjalankan: build image → migrate → restart services
#
# Prasyarat:
#   - Docker & Docker Compose terinstall
#   - .env sudah dikonfigurasi (jalankan scripts/setup.sh sekali untuk setup awal)
#   - User terdaftar di grup docker
# =============================================================================

set -euo pipefail

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'
CYAN='\033[0;36m'; BOLD='\033[1m'; NC='\033[0m'

log()     { echo -e "${GREEN}✓${NC}  $*"; }
warn()    { echo -e "${YELLOW}⚠${NC}  $*"; }
error()   { echo -e "${RED}✗${NC}  $*"; exit 1; }
section() { echo -e "\n${CYAN}${BOLD}▶ $*${NC}"; }

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
ENV_FILE="${ROOT_DIR}/.env"

echo ""
echo -e "${BOLD}  ╔══════════════════════════════════════╗${NC}"
echo -e "${BOLD}  ║  MitraDesa — Production Deploy       ║${NC}"
echo -e "${BOLD}  ╚══════════════════════════════════════╝${NC}"
echo -e "  $(date '+%Y-%m-%d %H:%M:%S')\n"

# Pastikan .env ada
[ -f "$ENV_FILE" ] || error ".env tidak ditemukan. Jalankan scripts/setup.sh terlebih dahulu."

# Detect compose command
if docker compose version &>/dev/null 2>&1; then
  COMPOSE="docker compose"
elif docker-compose version &>/dev/null 2>&1; then
  COMPOSE="docker-compose"
else
  error "Docker Compose tidak ditemukan"
fi

cd "$ROOT_DIR"

# =============================================================================
section "Membangun Docker images..."
$COMPOSE -f docker-compose.prod.yml build --parallel
log "Build selesai"

# =============================================================================
section "Menjalankan migrasi database..."
# Jalankan migrate sekali menggunakan image api
$COMPOSE -f docker-compose.prod.yml run --rm \
  -e NODE_ENV=production \
  api sh -c "node -e \"require('./apps/api/dist/db/migrate')\" 2>/dev/null || npx drizzle-kit migrate" \
  || warn "Auto-migrate via node gagal — pastikan migrasi dijalankan manual jika ada schema baru"
log "Migrasi selesai (atau tidak ada perubahan)"

# =============================================================================
section "Restart services dengan zero-downtime..."
# Update satu per satu: api dulu, baru worker dan frontend
$COMPOSE -f docker-compose.prod.yml up -d --no-deps postgres redis
sleep 3

$COMPOSE -f docker-compose.prod.yml up -d --no-deps --force-recreate api
log "API restart"

$COMPOSE -f docker-compose.prod.yml up -d --no-deps --force-recreate worker-pdf worker-notif
log "Workers restart"

$COMPOSE -f docker-compose.prod.yml up -d --no-deps --force-recreate frontend
log "Frontend restart"

# =============================================================================
section "Verifikasi health..."
sleep 5
if $COMPOSE -f docker-compose.prod.yml exec -T api wget -qO- http://localhost:3001/health &>/dev/null; then
  log "API sehat ✓"
else
  warn "API health check gagal — cek logs: $COMPOSE -f docker-compose.prod.yml logs api"
fi

# =============================================================================
echo ""
echo -e "${BOLD}${GREEN}  ✅ Deploy selesai!${NC}"
echo ""
echo -e "  ${BOLD}Status services:${NC}"
$COMPOSE -f docker-compose.prod.yml ps
echo ""
echo -e "  ${CYAN}Lihat logs:${NC} $COMPOSE -f docker-compose.prod.yml logs -f"
echo ""
