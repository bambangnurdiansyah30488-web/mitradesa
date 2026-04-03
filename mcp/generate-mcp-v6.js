const fs = require('fs');

const modules = [
  { id: 1, name: 'mcp-core', port: 4000, cat: 'gateway', func: 'API Gateway, Routing, Zod Validasi, Rate Limit, Enkripsi, Health Check', scale: '100K+', color: '#10B981', isNew: false },
  { id: 2, name: 'mcp-auth', port: 4001, cat: 'gateway', func: 'SSO, JWT Auth, RBAC, Role & Permission', scale: '10K+', color: '#10B981', isNew: false },
  { id: 3, name: 'mcp-tenant', port: 4002, cat: 'admin', func: 'Tenant Management, Provisioning, Multi-tenant Config', scale: '1K+', color: '#3B82F6', isNew: false },
  { id: 4, name: 'mcp-db', port: 4003, cat: 'admin', func: 'PostgreSQL CRUD, Prisma, Redis Cache, Bulk Ops, Log Versioning', scale: '100K+', color: '#3B82F6', isNew: false },
  { id: 5, name: 'mcp-pipeline', port: 4004, cat: 'worker', func: 'Import/Export CSV, ETL, Migrasi Data', scale: '50K+', color: '#8B5CF6', isNew: false },
  { id: 6, name: 'mcp-queue', port: 4005, cat: 'worker', func: 'BullMQ Async Jobs, Cron Scheduler, Retry Mechanism', scale: '100K+', color: '#8B5CF6', isNew: false },
  { id: 7, name: 'mcp-document', port: 4006, cat: 'worker', func: 'PDF Generator, Dynamic Forms, QRCode, E-Sign', scale: '10K+', color: '#8B5CF6', isNew: false },
  { id: 8, name: 'mcp-media', port: 4007, cat: 'public', func: 'Sharp Image Optimizer, Upload, Galeri Media, Lightbox, MinIO', scale: '10K+', color: '#F59E0B', isNew: false },
  { id: 9, name: 'mcp-analytics', port: 4008, cat: 'admin', func: 'Statistik, Rekapitulasi, BI Dashboard, Analisa Tren', scale: '100K+', color: '#3B82F6', isNew: false },
  { id: 10, name: 'mcp-notify', port: 4009, cat: 'worker', func: 'Email, WhatsApp API, Web Push, WebSocket', scale: '10K+', color: '#8B5CF6', isNew: false },
  { id: 11, name: 'mcp-akuntansi', port: 4010, cat: 'admin', func: 'General Ledger, Jurnal, Laba/Rugi, Neraca', scale: '10K+', color: '#3B82F6', isNew: false },
  { id: 12, name: 'mcp-infra', port: 4011, cat: 'gateway', func: 'Backup DB, Data Snapshot, Audit Trail System', scale: '100K+', color: '#10B981', isNew: false },
  { id: 13, name: 'mcp-search', port: 4012, cat: 'public', func: 'Elasticsearch Full-Text Search, Geospatial Indexing', scale: '50K+', color: '#F59E0B', isNew: false },
  { id: 14, name: 'mcp-market', port: 4013, cat: 'public', func: 'UMKM Marketplace, Katalog Produk, Transaksi', scale: '1K+', color: '#F59E0B', isNew: false },
  { id: 15, name: 'mcp-cms', port: 4014, cat: 'public', func: 'CMS, Portal Berita, SEO Meta, Diskusi/Komentar', scale: '50K+', color: '#FCD34D', isNew: true },
  { id: 16, name: 'mcp-design', port: 4015, cat: 'public', func: 'Frontend Theme System, CSS Vars, Shadcn Components', scale: '—', color: '#FCD34D', isNew: true },
];

const checklists = [
  {
    title: '🔐 Security & Routing (Gateway Cluster)',
    items: ['PgBouncer mode Transaction jalan', 'Rate Limit 100 req/min/IP via Redis', 'Helmet & CORS policy terkonfigurasi', 'Zod validation interceptor aktif']
  },
  {
    title: '🚀 CMS & Publik (Public Cluster)',
    items: ['SSR SEO Next/Vite aktif', 'Elasticsearch /search sync', 'TipTap Editor sanitize HTML', 'Cache Redis 5 menit artikel']
  },
  {
    title: '🛠️ Admin & Data (Admin Cluster)',
    items: ['Prisma Schema sinkron dengan tenant', 'Audit trail triggers berfungsi', 'Dashboard BI /stat cache']
  },
  {
    title: '⚙️ Asynchronous (Worker Cluster)',
    items: ['Cronjobs mcp-queue terjadwal', 'Import CSV 10K rows benchmark 12s', 'Notifikasi WA/Email dead-letter queue']
  }
];

const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>BALEDATA MCP v6.0 OPTIMIZED (Perfected Edition)</title>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet" />
<script src="https://cdn.tailwindcss.com"></script>
<script>
tailwind.config = {
  theme: {
    extend: {
      fontFamily: { sans: ['Space Grotesk', 'sans-serif'], mono: ['JetBrains Mono', 'monospace'] },
      colors: {
        gateway: '#10B981', admin: '#3B82F6', public: '#F59E0B', worker: '#8B5CF6'
      }
    }
  }
}
</script>
<style>
body { background: #0A0F1C; color: #E2E8F0; }
.card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; }
.card:hover { border-color: rgba(6,182,212,0.4); transform: translateY(-2px); transition: all 0.3s; }
.bg-grid { background-image: radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px); background-size: 24px 24px; }
.cluster-btn.active { background: rgba(255,255,255,0.1); border-color: #fff; }
</style>
</head>
<body class="bg-grid min-h-screen">

<nav class="sticky top-0 z-50 bg-[#0A0F1C]/90 backdrop-blur border-b border-white/10 px-6 py-4 flex justify-between items-center">
  <div class="flex items-center gap-4">
    <div class="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center font-bold text-lg shadow-lg shadow-cyan-500/20">B</div>
    <div>
      <h1 class="font-bold text-xl tracking-tight leading-none text-white">BALEDATA <span class="text-cyan-400">MCP v6.0</span></h1>
      <div class="text-[10px] text-slate-400 font-mono mt-1 uppercase tracking-widest">Domain-Driven Clean Architecture</div>
    </div>
  </div>
  <div class="flex gap-4 font-mono text-xs text-slate-300 items-center">
    <div class="flex items-center gap-2"><div class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div> 16 Consolidated Domains</div>
    <div class="px-3 py-1 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded">NO VIDEO/AI Module</div>
    <div class="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">PgBouncer Ready</div>
  </div>
</nav>

<div class="max-w-7xl mx-auto p-6 space-y-8">
  <section class="card p-8 bg-gradient-to-br from-slate-900 to-[#0A0F1C]">
    <h2 class="text-2xl font-bold text-white mb-2">Penyempurnaan Arsitektur v6.0</h2>
    <p class="text-slate-400 mb-6 max-w-4xl">Platform telah direfaktor untuk skalabilitas produksi. Menghapus fungsionalitas yang tidak perlu (Video, AI) dan melakukan penggabungan (merger) modul serupa untuk menghemat overhead memory, mencegah exhaust memory, dan menstabilkan connection pooling (via PgBouncer). 46 modul v5 dikompres menjadi 16 modul v6 yang fokus pada domain (Domain-Driven UI).</p>
    
    <div class="grid grid-cols-4 gap-4">
      <div class="border border-emerald-500/20 bg-emerald-500/5 p-4 rounded-lg">
        <h3 class="font-bold text-emerald-400 mb-1">Gateway Cluster</h3>
        <p class="text-xs text-slate-400">Core, Auth, Infra. Menangani routing, validasi, dan keamanan lintas modul.</p>
      </div>
      <div class="border border-blue-500/20 bg-blue-500/5 p-4 rounded-lg">
        <h3 class="font-bold text-blue-400 mb-1">Admin Cluster</h3>
        <p class="text-xs text-slate-400">DB, Akuntansi, Analisa, Tenant. Beban logika administrasi desa/tenant.</p>
      </div>
      <div class="border border-amber-500/20 bg-amber-500/5 p-4 rounded-lg">
        <h3 class="font-bold text-amber-400 mb-1">Public Cluster</h3>
        <p class="text-xs text-slate-400">CMS, Design, Market, Media, Search. Melayani render public website dengan cepat.</p>
      </div>
      <div class="border border-purple-500/20 bg-purple-500/5 p-4 rounded-lg">
        <h3 class="font-bold text-purple-400 mb-1">Worker Cluster</h3>
        <p class="text-xs text-slate-400">Queue, Notify, Document, Pipeline. Background jobs, upload, dan ekspor berat.</p>
      </div>
    </div>
  </section>

  <section>
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-bold text-white">16 MCP Core Domains</h2>
      <div class="flex gap-2" id="filters">
        <button onclick="filter('all', this)" class="cluster-btn active px-4 py-2 rounded text-sm text-slate-300 border border-slate-700">Semua (16)</button>
        <button onclick="filter('gateway', this)" class="cluster-btn px-4 py-2 rounded text-sm text-emerald-400 border border-emerald-900/50">Gateway</button>
        <button onclick="filter('admin', this)" class="cluster-btn px-4 py-2 rounded text-sm text-blue-400 border border-blue-900/50">Admin</button>
        <button onclick="filter('public', this)" class="cluster-btn px-4 py-2 rounded text-sm text-amber-400 border border-amber-900/50">Public</button>
        <button onclick="filter('worker', this)" class="cluster-btn px-4 py-2 rounded text-sm text-purple-400 border border-purple-900/50">Worker</button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4" id="modulesGrid">
      <!-- Modules injected by JS -->
    </div>
  </section>

  <section class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
    <!-- Checklist -->
    <div class="card p-6">
      <h2 class="text-lg font-bold text-white mb-4 flex gap-2 items-center"><span class="text-xl">✅</span> Deployment Checklist</h2>
      <div class="space-y-4" id="checklistGrid">
      </div>
    </div>
    
    <!-- PgBouncer Architecture -->
    <div class="card p-6 bg-gradient-to-br from-[#0B1120] to-[#101B30] border-cyan-900/50">
      <h2 class="text-lg font-bold text-cyan-400 mb-4 flex gap-2 items-center"><span class="text-xl">🛠️</span> Infrastruktur Core</h2>
      <div class="font-mono text-xs text-slate-400 space-y-2 p-4 bg-black/40 rounded-lg border border-white/5">
        <div class="text-cyan-300">> NGINX Load Balancer</div>
        <div>  │ Rate limit, SSL Term, Proxy</div>
        <div class="text-emerald-300">> MCP GATEWAY CLUSTER (PM2)</div>
        <div>  │ JWT Validation, Zod, Tenant Check</div>
        <div class="text-blue-300">> DOMAIN CLUSTERS (Admin/Public/Worker)</div>
        <div>  │ Menerima traffic dari Gateway</div>
        <div class="text-rose-400">> PGBOUNCER (Transaction Mode)</div>
        <div>  │ Pooling koneksi dari 16 Modul Node.js</div>
        <div>  │ Maksimalisasi idle connections</div>
        <div class="text-purple-400">> POSTGRESQL 16 & REDIS 7</div>
        <div>  │ Database & Cache / Queue Backend</div>
      </div>
      <p class="text-sm text-slate-400 mt-4 leading-relaxed">Penggunaan PgBouncer mencegah masalah "FATAL: sorry, too many clients already". Memori server dapat dimaksimalkan karena duplikat logika (di v5.0) telah dibersihkan sepenuhnya.</p>
    </div>
  </section>
</div>

<script>
const modules = ${JSON.stringify(modules)};
const checklists = ${JSON.stringify(checklists)};

function getBgColor(cat) {
  if(cat === 'gateway') return 'bg-emerald-500/10 border-emerald-500/20';
  if(cat === 'admin') return 'bg-blue-500/10 border-blue-500/20';
  if(cat === 'public') return 'bg-amber-500/10 border-amber-500/20';
  if(cat === 'worker') return 'bg-purple-500/10 border-purple-500/20';
  return 'bg-white/5 border-white/10';
}

function getTextColor(cat) {
  if(cat === 'gateway') return 'text-emerald-400';
  if(cat === 'admin') return 'text-blue-400';
  if(cat === 'public') return 'text-amber-400';
  if(cat === 'worker') return 'text-purple-400';
  return 'text-slate-200';
}

function renderModules(filterCat) {
  const filtered = filterCat === 'all' ? modules : modules.filter(m => m.cat === filterCat);
  const html = filtered.map(m => \`
    <div class="card p-4 flex flex-col h-full \${getBgColor(m.cat)} transition-colors">
      <div class="flex justify-between items-start mb-3">
        <div>
          <div class="font-mono text-sm font-bold \${getTextColor(m.cat)}">\${m.name}</div>
          <div class="text-[10px] text-slate-500 font-mono mt-1 uppercase tracking-wider">PORT :\${m.port}</div>
        </div>
        \${m.isNew ? '<span class="px-2 py-0.5 bg-cyan-500/20 text-cyan-400 text-[9px] font-bold rounded">NEW</span>' : ''}
      </div>
      <div class="text-xs text-slate-300 leading-relaxed mb-4 flex-1">
        \${m.func}
      </div>
      <div class="pt-3 border-t border-white/5 flex justify-between items-center text-[10px] text-slate-500">
        <span class="uppercase tracking-widest">\${m.cat} Cluster</span>
        <span>Scale: \${m.scale}</span>
      </div>
    </div>
  \`).join('');
  document.getElementById('modulesGrid').innerHTML = html;
}

function renderChecklist() {
  const html = checklists.map(c => \`
    <div class="mb-4">
      <h3 class="text-sm font-bold text-slate-200 mb-2">\${c.title}</h3>
      <div class="space-y-1 mt-2 pl-2">
        \${c.items.map(i => \`
          <label class="flex items-center gap-2 cursor-pointer group">
            <input type="checkbox" class="accent-cyan-500 w-3 h-3 group-hover:scale-110 transition-transform" />
            <span class="text-xs text-slate-400 group-hover:text-slate-300">\${i}</span>
          </label>
        \`).join('')}
      </div>
    </div>
  \`).join('');
  document.getElementById('checklistGrid').innerHTML = html;
}

window.filter = function(cat, btn) {
  document.querySelectorAll('.cluster-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderModules(cat);
}

renderModules('all');
renderChecklist();
</script>
</body>
</html>`;

fs.writeFileSync('baledata-mcp-v6-optimized.html', html, 'utf-8');
console.log('Successfully created baledata-mcp-v6-optimized.html');
