import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Table, Drawer, Badge, Button } from "@/components/ui/index";
import { auditApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";

export function AuditPage() {
  const user = getUser();
  const [logs, setLogs] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const limit = 20;

  const canAccess = user?.role === "SUPER_ADMIN";

  const fetchLogs = async () => {
    if (!user || !canAccess) return;
    setLoading(true);
    const res = await auditApi.list(user.tenantId, user.role, { page, limit });
    if (res.success) {
      setLogs((res as any).data.data ?? []);
      setTotal((res as any).data.total ?? 0);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLogs();
  }, [page]);

  const columns = [
    {
      key: "createdAt",
      header: "WAKTU KEJADIAN",
      render: (r: any) => (
        <span className="font-['Space_Mono'] text-[10px] text-muted font-bold tracking-[0.1em] uppercase">
          {new Date(r.createdAt).toLocaleString("id-ID", {
            dateStyle: "short",
            timeStyle: "short",
          }).replace(/\//g, ".")}
        </span>
      ),
    },
    {
      key: "action",
      header: "PROTOKOL AKSI",
      render: (r: any) => (
        <span className="font-['Space_Mono'] text-sm tracking-widest text-primary uppercase font-bold">{r.action}</span>
      ),
    },
    {
      key: "entityType",
      header: "ENTITAS SASARAN",
      render: (r: any) => (
        <Badge label={`:: ${r.entityType}`} variant="elite" />
      ),
    },
    {
      key: "userId",
      header: "ID OPERATOR",
      render: (r: any) => (
        <span className="font-['Space_Mono'] text-[10px] text-muted tracking-[0.2em] uppercase">:: {r.userId?.slice(-8) || "SYSTEM_CORE"}</span>
      ),
    },
  ];

  if (!canAccess) {
    return (
      <div className="flex flex-col items-center justify-center h-[70vh] space-y-6 border border-red-500/20 bg-red-500/[0.02] rounded-none p-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-red-500/5 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-red-500/20 via-transparent to-transparent opacity-50 blur-xl pointer-events-none" />
        <div className="absolute inset-0 bg-scanline opacity-10 pointer-events-none" />
        <span className="text-6xl animate-pulse">🛑</span>
        <div className="text-center space-y-2 relative z-10">
          <p className="font-['Oswald'] text-red-500 text-3xl md:text-5xl tracking-tighter uppercase font-black">ACCESS DENIED</p>
          <p className="font-['Space_Mono'] text-red-500/60 text-xs md:text-sm tracking-[0.3em] font-black uppercase">:: INSUFFICIENT_AUTHORIZATION_LEVEL</p>
        </div>
        <div className="w-16 h-1 bg-red-500/20 relative overflow-hidden mt-4">
           <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: "100%" }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 bg-red-500"
           />
        </div>
        <p className="text-muted/60 text-[10px] font-['Space_Mono'] tracking-widest mt-8 uppercase text-center">:: SECURITY_PROTOCOLS_RESTRICT_ACCESS<br/>:: SUPER_ADMIN_TIER_ONLY</p>
      </div>
    );
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-10"
    >
      <div className="flex flex-col md:flex-row items-end justify-between gap-6 border-b border-border pb-10 relative">
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20">
                <div className="w-2 h-2 rounded-none bg-primary animate-pulse" />
                <span className="text-[10px] font-['Space_Mono'] tracking-[0.2em] text-primary font-black uppercase">PEMANTAUAN AKTIF</span>
             </div>
             <div className="w-[1px] h-4 bg-border" />
             <span className="text-[10px] font-['Space_Mono'] tracking-[0.3em] text-muted font-bold uppercase">:: LEVEL_SUPER_ADMIN</span>
          </div>
          <h2 className="text-5xl md:text-7xl font-['Oswald'] tracking-tighter uppercase font-black text-white leading-none">
            SECURITY <span className="text-primary pr-2 italic">LOGS.</span>
          </h2>
        </div>
        <div className="flex items-center gap-4 relative z-10">
           <div className="font-['Space_Mono'] text-[10px] text-muted tracking-widest text-right uppercase">
              :: TOTAL_REKAMAN_TERINDEKS<br />
              <span className="text-white font-['Oswald'] text-2xl tracking-normal">{total}</span>
           </div>
        </div>
      </div>

      <div className="bg-card border border-border">
        <Table
          variant="elite"
          columns={columns}
          data={logs}
          loading={loading}
          onRowClick={(row) => {
            setSelected(row);
            setDrawerOpen(true);
          }}
        />
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-center justify-between mt-10 gap-6 border-t border-border pt-6">
          <div className="font-['Space_Mono'] text-[10px] tracking-[0.2em] text-muted uppercase font-bold">
             [ HALAMAN <span className="text-primary font-black">{page}</span> DARI {totalPages} ]
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="elite"
              className="!px-6 !py-2 !text-xs"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              [ SHIFT_PREV ]
            </Button>
            <div className="w-1 h-1 bg-border" />
            <Button
              variant="elite"
              className="!px-6 !py-2 !text-xs"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              [ SHIFT_NEXT ]
            </Button>
          </div>
        </div>
      )}

      <Drawer
        variant="elite"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title=":: PROTOCOL_SUMMARY_REPORT"
        width="w-[600px]"
      >
        {selected && (
          <div className="space-y-12">
            <div className="flex items-start gap-6 pb-10 border-b border-border">
              <div className="w-16 h-16 bg-card border border-border flex items-center justify-center text-primary text-2xl shrink-0 group hover:border-primary/50 transition-colors">⚡</div>
              <div className="space-y-2 mt-1">
                <div className="text-3xl font-['Oswald'] text-white tracking-tighter leading-none uppercase">{selected.action}</div>
                <div className="font-['Space_Mono'] text-primary text-[10px] font-bold tracking-[0.2em] uppercase">ID_URUTAN::{selected.id?.slice(-12) || "SISTEM"}</div>
              </div>
            </div>

            <div className="space-y-8">
              {[
                { label: ":: WAKTU_EKSEKUSI", value: new Date(selected.createdAt).toLocaleString("id-ID").replace(/\//g, ".") },
                { label: ":: KATEGORI_ENTITAS", value: selected.entityType },
                { label: ":: IDENTIFIKASI_ENTITAS", value: selected.entityId || "N/A" },
                { label: ":: IDENTITAS_OPERATOR", value: selected.userId || "SYSTEM_CORE" },
              ].map(({ label, value }) => (
                <div key={label} className="group border-b border-border/50 pb-4">
                  <dt className="text-[10px] font-['Space_Mono'] font-bold text-muted tracking-[0.2em] mb-2 uppercase">{label}</dt>
                  <dd className="text-lg font-['Space_Mono'] text-white tracking-tight break-all group-hover:text-primary transition-colors">{value}</dd>
                </div>
              ))}
            </div>

            {selected.payload && (
              <div className="space-y-4 pt-4">
                <p className="text-[10px] font-['Space_Mono'] font-bold text-primary tracking-[0.3em] uppercase">:: DATA_PAYLOAD_DUMP</p>
                <div className="bg-[#0A0A0A] border border-border p-6 relative overflow-hidden group">
                   <div className="absolute inset-0 bg-scanline opacity-10 pointer-events-none" />
                   <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-[8px] font-['Space_Mono'] text-muted font-bold">JSON_FORMAT</span>
                   </div>
                   <pre className="text-xs font-['Space_Mono'] text-muted leading-relaxed overflow-x-auto scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
                     {JSON.stringify(selected.payload, null, 2)}
                   </pre>
                </div>
              </div>
            )}

            <div className="pt-8 border-t border-border">
               <Button variant="elite" className="w-full !py-4" onClick={() => setDrawerOpen(false)}>[ CLOSE_INCIDENT_REPORT ]</Button>
            </div>
          </div>
        )}
      </Drawer>
    </motion.div>
  );
}
