import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Card } from "@/components/ui/index";
import { profilApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";

interface ProfilDesa {
  id: string;
  name: string;
  domain: string;
  createdAt: string;
}

export function ProfilPage() {
  const user = getUser();
  const [profil, setProfil] = useState<ProfilDesa | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const nameRef   = useRef<HTMLInputElement>(null);
  const domainRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<"IDENTITAS" | "PERANGKAT" | "LEMBAGA">("IDENTITAS");

  // Mock states for Perangkat and Lembaga since backend UI isn't fully ready
  const [perangkat] = useState([
    { id: "1", nama: "Budi Santoso", jabatan: "Kepala Desa", isActive: true },
    { id: "2", nama: "Siti Aminah", jabatan: "Sekretaris Desa", isActive: true }
  ]);
  
  const [lembaga] = useState([
    { id: "1", nama: "BPD", deskripsi: "Badan Permusyawaratan Desa" },
    { id: "2", nama: "Karang Taruna", deskripsi: "Organisasi Pemuda" }
  ]);

  const canEdit = user?.role === "SUPER_ADMIN";

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    profilApi.get(user.tenantId).then((res) => {
      if (res.success && res.data) setProfil(res.data as ProfilDesa);
      setLoading(false);
    });
  }, [user?.tenantId]);

  const openEdit = () => {
    setError("");
    setSuccess("");
    setEditing(true);
  };

  const handleSave = async () => {
    if (!user || !profil) return;
    const name   = nameRef.current?.value.trim() ?? "";
    const domain = domainRef.current?.value.trim() ?? "";

    if (name.length < 3)  { setError("IDENTITY_REJECTED: NAME_MIN_LENGTH_3"); return; }
    if (!/^[a-z0-9-]+$/.test(domain)) {
      setError("DOMAIN_SYNTAX_ERROR: ALPHANUMERIC_AND_HYPHEN_ONLY");
      return;
    }

    setError("");
    setSaving(true);
    const res = await profilApi.update({
      tenantId:       user.tenantId,
      updatedBy:      user.id,
      updatedByRole:  user.role,
      name:           name !== profil.name   ? name   : undefined,
      domain:         domain !== profil.domain ? domain : undefined,
    });
    setSaving(false);

    if (!res.success) {
      setError((res as any).message ?? "GATEWAY_ERROR: SYNCHRONIZATION_FAILED");
      return;
    }

    setProfil((res as any).data);
    setEditing(false);
    setSuccess("PROTOCOL_SUCCESS: IDENTITY_REALIGNED");
    setTimeout(() => setSuccess(""), 4000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-10"
    >
      {/* ─── HEADER ─── */}
       <div className="flex flex-col md:flex-row items-end justify-between gap-8 border-b-2 border-white/5 pb-14 overflow-hidden relative">
         <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
         <div className="space-y-4">
            <h2 className="text-8xl font-oswald tracking-tighter uppercase font-black leading-none italic text-white/90">
               VILLAGE <span className="text-primary">IDENTITY.</span>
            </h2>
            <div className="flex items-center gap-6">
               <div className="flex items-center gap-3">
                  <div className="w-1.5 h-6 bg-primary" />
                  <span className="text-[11px] font-space tracking-[0.6em] text-white/30 font-black uppercase">:: CORE_DATA_REGISTRY_v6.0</span>
               </div>
               <div className="h-[1px] w-48 bg-white/5" />
            </div>
         </div>
       </div>

      {/* ─── TAB NAVIGATION ─── */}
       <div className="flex bg-black p-1 border border-white/5 w-fit">
         {[
           { id: "IDENTITAS", label: "PROFIL_DASAR", icon: "🏘" },
           { id: "PERANGKAT", label: "PERANGKAT_DESA", icon: "👔" },
           { id: "LEMBAGA",   label: "LEMBAGA_DESA", icon: "🏛️" },
         ].map(t => (
           <button 
             key={t.id} 
             onClick={() => setActiveTab(t.id as any)}
             className={`px-10 py-5 font-space text-[11px] font-black tracking-[0.3em] transition-all flex items-center gap-4 relative overflow-hidden ${activeTab === t.id ? "bg-primary text-white shadow-[0_20px_50px_rgba(255,127,17,0.3)] z-10" : "text-white/20 hover:text-white/60 hover:bg-white/[0.02]"}`}
           >
             {activeTab === t.id && <div className="absolute top-0 left-0 w-full h-[2px] bg-white/40 animate-pulse" />}
             <span className="opacity-50">{t.icon}</span> {t.label}
           </button>
         ))}
       </div>

       <AnimatePresence>
         {success && (
           <motion.p initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="text-[10px] font-space font-black text-emerald-400 bg-emerald-500/10 px-8 py-5 border-l-4 border-emerald-500 tracking-[0.5em] uppercase">
             :: {success}
           </motion.p>
         )}
       </AnimatePresence>

      {/* ─── TAB CONTENT ─── */}
      {activeTab === "IDENTITAS" && (
        <Card variant="elite" className="!p-12 relative overflow-hidden max-w-4xl">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#FF7F11]/5 blur-[80px] rounded-none" />
          <div className="flex justify-between items-start mb-12">
             <p className="text-[11px] text-white/20 tracking-[0.8em] font-space font-black uppercase">:: DATA_REGISTRY_MASTER</p>
             {canEdit && !editing && profil && (
              <Button variant="elite" className="!px-8 !py-3 !text-[10px] font-space font-black tracking-widest text-primary border-primary/20 bg-primary/5 hover:!bg-primary hover:!text-white" onClick={openEdit}>[ MODIFY_IDENTITY_NODE ]</Button>
             )}
          </div>

          {loading ? (
            <div className="py-24 flex flex-col items-center justify-center gap-8">
              <div className="w-16 h-16 border-4 border-primary border-t-transparent animate-spin" />
              <span className="font-space text-[11px] text-white/20 tracking-[0.5em] animate-pulse uppercase">:: SYNCING_REGISTRY_DATA...</span>
            </div>
          ) : !profil ? (
            <div className="py-12 text-center text-red-500 font-space text-[11px] tracking-[0.3em] font-black uppercase">:: DATA_NOT_FOUND: NO_REGISTRY_MATCH</div>
          ) : editing ? (
            <div className="space-y-12 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                 <div className="p-8 bg-white/[0.02] border border-white/5 space-y-6">
                   <label className="text-[11px] font-space font-black text-primary tracking-[0.3em] uppercase">:: VILLAGE_OFFICIAL_NAME</label>
                   <input ref={nameRef} defaultValue={profil.name} className="w-full bg-black border-l-4 border-l-primary border-white/10 p-6 text-2xl font-oswald tracking-tighter text-white outline-none focus:bg-primary/5 transition-all uppercase" />
                 </div>
                 <div className="p-8 bg-white/[0.02] border border-white/5 space-y-6">
                   <label className="text-[11px] font-space font-black text-primary tracking-[0.3em] uppercase">:: ACCESS_DOMAIN_SLUG</label>
                   <input ref={domainRef} defaultValue={profil.domain} className="w-full bg-black border-l-4 border-l-primary border-white/10 p-6 text-xl font-space font-black tracking-widest text-primary outline-none focus:bg-primary/5 transition-all" />
                   <div className="p-5 bg-red-500/5 border-l-4 border-l-red-500">
                      <p className="text-[10px] font-space text-red-400 font-black tracking-[0.2em] leading-relaxed uppercase">⚠ WARNING: MODIFICATION_DISRUPTS_GATEWAY_PROTOCOL. USER_REDIRECT_CRITICAL.</p>
                   </div>
                 </div>
              </div>
              {error && <div className="bg-red-500/10 border-l-8 border-red-500 p-6 text-red-400 text-[11px] tracking-[0.2em] font-space font-black uppercase">:: CRITICAL_FAULT: {error}</div>}
              <div className="flex gap-8 pt-10 border-t border-white/5">
                <Button variant="elite" className="!bg-white/5 !text-white/20 flex-1 !py-8 font-space font-black tracking-[0.2em]" onClick={() => { setEditing(false); setError(""); }}>[ ABORT_SYNC ]</Button>
                <Button variant="elite" loading={saving} onClick={handleSave} className="flex-[2] !py-8 font-space font-black tracking-[0.4em] uppercase hover:!bg-primary">COMMIT_DOMAIN_REALIGNMENT</Button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-12 relative z-10">
              {[
                { label: ":: REGISTRY_TENANT_ID", value: profil.id, mono: true, highlight: false },
                { label: ":: PRIMARY_IDENTITY", value: profil.name, mono: false, highlight: true },
                { label: ":: GATEWAY_DOMAIN_LINK", value: `${profil.domain}.mitradesa.id`, mono: true, highlight: false },
                { label: ":: ESTABLISHMENT_DATE", value: new Date(profil.createdAt).toLocaleDateString("id-ID", { dateStyle: "long" }), mono: false, highlight: false, uppercase: true },
              ].map(({ label, value, mono, highlight, uppercase }) => (
                <div key={label} className="group p-8 border border-white/5 bg-white/[0.01] hover:bg-white/[0.02] transition-all">
                  <dt className="text-[11px] font-space font-black text-primary tracking-[0.5em] mb-6 opacity-30">{label}</dt>
                  <dd className={`${mono ? "font-space text-sm tracking-widest py-3 px-4 bg-black border border-white/5" : "font-oswald text-6xl tracking-tighter uppercase font-black"} ${highlight ? "text-white" : "text-white/60"} ${uppercase ? "uppercase" : ""} group-hover:text-primary transition-all leading-none`}>
                    {value}
                  </dd>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {activeTab === "PERANGKAT" && (
         <div className="space-y-10">
            <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-10">
                <div className="space-y-2">
                   <h3 className="text-5xl font-oswald tracking-tighter text-white uppercase font-black italic">CORE_STAFF_INFRASTRUCTURE</h3>
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-[1px] bg-primary" />
                      <p className="text-[10px] font-space font-black text-white/30 tracking-[0.4em] uppercase">:: PERANGKAT_DESA_MANAGEMENT_v1.0</p>
                   </div>
                </div>
                <Button variant="elite" className="!py-6 !px-10 font-space font-black tracking-widest text-[11px]">[ + ADD_STAFF_NODE ]</Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-10">
               {perangkat.map(p => (
                 <div key={p.id} className="p-10 border border-white/5 bg-black hover:border-primary/50 transition-all group relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 left-0 w-full h-[1px] bg-white/5" />
                    <div className="w-20 h-20 bg-white/5 flex items-center justify-center text-4xl mb-8 group-hover:bg-primary/10 group-hover:text-primary transition-all border border-white/5 shadow-inner">👤</div>
                    <h4 className="text-3xl font-oswald font-black text-white tracking-tighter uppercase leading-none mb-3">{p.nama}</h4>
                    <p className="text-[11px] font-space font-black tracking-[0.4em] text-primary uppercase">:: {p.jabatan}</p>
                    <div className="absolute top-8 right-8"><span className="text-[10px] font-space font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1.5 uppercase tracking-widest animate-pulse">ACTIVE_STATUS</span></div>
                 </div>
               ))}
            </div>
         </div>
      )}

      {activeTab === "LEMBAGA" && (
         <div className="space-y-10">
            <div className="flex justify-between items-center bg-white/[0.02] border border-white/5 p-10">
                <div className="space-y-2">
                   <h3 className="text-5xl font-oswald tracking-tighter text-white uppercase font-black italic">INSTITUTIONAL_ARRAY</h3>
                   <div className="flex items-center gap-4">
                      <div className="w-10 h-[1px] bg-primary" />
                      <p className="text-[10px] font-space font-black text-white/30 tracking-[0.4em] uppercase">:: LEMBAGA_DESA_REGISTRY</p>
                   </div>
                </div>
                <Button variant="elite" className="!py-6 !px-10 font-space font-black tracking-widest text-[11px]">[ + INIT_ENTITY ]</Button>
            </div>
            <div className="space-y-6">
               {lembaga.map(l => (
                 <div key={l.id} className="flex justify-between items-center p-10 border border-white/5 bg-black hover:border-primary/50 transition-all group relative overflow-hidden">
                    <div className="space-y-3">
                      <h4 className="text-4xl font-oswald font-black text-white tracking-tighter uppercase">{l.nama}</h4>
                      <div className="flex items-center gap-4">
                         <span className="text-[10px] font-space font-black text-primary uppercase tracking-[0.2em]">:: DESCRIPTION</span>
                         <p className="text-[11px] font-space text-white/40 uppercase tracking-widest">{l.deskripsi}</p>
                      </div>
                    </div>
                    <Button variant="elite" className="!bg-white/5 !border-white/10 !text-white/40 !text-[10px] !px-10 !py-4 font-space font-black tracking-widest hover:!bg-primary hover:!text-white uppercase transition-all">[ MANAGE_NODE ]</Button>
                 </div>
               ))}
            </div>
         </div>
      )}

    </motion.div>
  );
}
