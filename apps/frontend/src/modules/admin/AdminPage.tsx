import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Button, Table, Modal, Drawer, Badge } from "@/components/ui/index";
import { adminApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";
import type { AdminUser } from "@mitradesa/shared-types";

export function AdminPage() {
  const user = getUser();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Form refs
  const nikRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLSelectElement>(null);

  const canAccess = user?.role === "SUPER_ADMIN";

  const fetchUsers = async () => {
    if (!user || !canAccess) return;
    setLoading(true);
    const res = await adminApi.userList(user.tenantId, user.role);
    if (res.success && res.data) setUsers(res.data as AdminUser[]);
    setLoading(false);
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreateUser = async () => {
    if (!user) return;
    const nik = nikRef.current?.value.trim() ?? "";
    const email = emailRef.current?.value.trim() ?? "";
    const password = passwordRef.current?.value ?? "";
    const role = roleRef.current?.value ?? "OPERATOR";

    if (!nik || nik.length !== 16 || !/^\d+$/.test(nik)) {
      setFormError("KESALAHAN VALIDASI: NIK HARUS 16 DIGIT ANGKA");
      return;
    }

    if (!email || !password || password.length < 8) {
      setFormError("AUTENTIKASI DITOLAK: EMAIL WAJIB DIISI & KATA SANDI MINIMAL 8 KARAKTER");
      return;
    }

    setFormError("");
    setSubmitting(true);

    const res = await adminApi.userCreate({
      tenantId: user.tenantId,
      nik,
      email,
      password,
      role,
      createdBy: user.id,
      createdByRole: user.role,
    });

    setSubmitting(false);

    if (!res.success) {
      setFormError((res as any).message ?? "GATEWAY_ERROR: USER_CREATION_FAILED");
      return;
    }

    setModalOpen(false);
    fetchUsers();
  };

  const handleUpdateRole = async (newRole: "ADMIN" | "OPERATOR") => {
    if (!user || !selectedUser) return;
    setActionLoading(true);
    const res = await adminApi.updateRole({
      tenantId: user.tenantId,
      userId: selectedUser.id,
      newRole,
      updatedBy: user.id,
      updatedByRole: user.role
    });
    setActionLoading(false);
    if (res.success) {
      setDrawerOpen(false);
      fetchUsers();
    }
  };

  const handleDeactivate = async () => {
    if (!user || !selectedUser) return;
    setActionLoading(true);
    const res = await adminApi.deactivate({
      tenantId: user.tenantId,
      userId: selectedUser.id,
      deactivatedBy: user.id,
      deactivatedByRole: user.role
    });
    setActionLoading(false);
    if (res.success) {
      setDrawerOpen(false);
      fetchUsers();
    }
  };

  const columns = [
    { 
       key: "email", 
       header: "IDENTITAS OPERATOR", 
       render: (r: AdminUser) => (
          <div className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-none bg-white/5 border border-white/10 flex items-center justify-center text-primary font-['Space_Mono']">{r.email.charAt(0).toUpperCase()}</div>
             <span className="font-['Space_Mono'] text-sm tracking-widest uppercase">{r.email}</span>
          </div>
       )
    },
    { 
       key: "role",  
       header: "TINGKAT AKSES",   
       render: (r: AdminUser) => (
          <Badge label={`:: ${r.role === "SUPER_ADMIN" ? "SUPER ADMIN" : r.role}`} variant="elite" />
       ) 
    },
    { 
       key: "isActive", 
       header: "STATUS KONEKSI", 
       render: (r: AdminUser) => (
          <div className="flex items-center gap-2">
             <div className={`w-2 h-2 rounded-none ${r.isActive ? "bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" : "bg-red-500"} animate-pulse`} />
             <span className={`text-[10px] font-['Space_Mono'] font-black tracking-widest uppercase ${r.isActive ? "text-emerald-400" : "text-red-400"}`}>
                {r.isActive ? "TERHUBUNG" : "NONAKTIF"}
             </span>
          </div>
       )
    },
    { 
       key: "createdAt", 
       header: "TANGGAL REGISTRASI", 
       render: (r: AdminUser) => (
          <span className="font-['Space_Mono'] text-[10px] text-muted tracking-[0.2em] uppercase">
             {new Date(r.createdAt).toLocaleDateString("id-ID").replace(/\//g, ".")}
          </span>
       )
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

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="space-y-10"
    >
      <div className="flex flex-col md:flex-row items-end justify-between gap-8 border-b border-border pb-10 relative">
        <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />
        <div className="space-y-4 relative z-10">
          <div className="flex items-center gap-4">
             <div className="flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20">
                <div className="w-2 h-2 rounded-none bg-primary animate-pulse" />
                <span className="text-[10px] font-['Space_Mono'] tracking-[0.2em] text-primary font-black uppercase">KONEKSI_NODE_AKTIF</span>
             </div>
             <div className="w-[1px] h-4 bg-border" />
             <span className="text-[10px] font-['Space_Mono'] tracking-[0.3em] text-muted font-bold uppercase">:: AUTENTIKASI_TERENKRIPSI_V4.2</span>
          </div>
          <h2 className="text-5xl md:text-7xl font-['Oswald'] tracking-tighter uppercase font-black text-white leading-none">
            OPERATOR <span className="text-primary italic pr-2">NETWORK.</span>
          </h2>
        </div>
        
        <div className="flex flex-col md:flex-row items-end gap-6 relative z-10">
          <div className="flex flex-col items-end gap-2 pr-6 border-r border-border h-full">
            <span className="font-['Space_Mono'] text-[10px] text-muted tracking-widest text-right uppercase">:: JUMLAH_NODE_TERDAFTAR</span>
            <span className="text-white font-['Oswald'] tracking-tighter text-4xl">{users.length}</span>
          </div>
          <Button variant="elite" className="!px-10 !py-4" onClick={() => {
            setFormError("");
            if (nikRef.current)      nikRef.current.value      = "";
            if (emailRef.current)    emailRef.current.value    = "";
            if (passwordRef.current) passwordRef.current.value = "";
            if (roleRef.current)     roleRef.current.value     = "OPERATOR";
            setModalOpen(true);
          }}>
            [ + ] ADD_SYS_OPERATOR
          </Button>
        </div>
      </div>

      <div className="bg-card border border-border">
        <Table
          variant="elite"
          columns={columns}
          data={users}
          loading={loading}
          onRowClick={(row) => {
            setSelectedUser(row as AdminUser);
            setDrawerOpen(true);
          }}
        />
      </div>

      <Drawer
        variant="elite"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title=":: SYS_OPERATOR_SPECIFICATION"
        width="w-[580px]"
      >
        {selectedUser && (
          <div className="space-y-12">
            <div className="flex items-start gap-8 pb-10 border-b border-border">
              <div className="w-24 h-24 bg-card border border-border flex items-center justify-center text-primary text-5xl font-['Oswald'] shrink-0">{selectedUser.email.charAt(0).toUpperCase()}</div>
              <div className="space-y-4 mt-2">
                <div className="text-4xl font-['Oswald'] text-white tracking-tighter leading-none truncate max-w-[280px] uppercase">{selectedUser.email}</div>
                <div className="flex items-center gap-2">
                   <div className={`w-2 h-2 rounded-none ${selectedUser.isActive ? "bg-emerald-500 animate-pulse" : "bg-red-500"}`} />
                   <span className={`font-['Space_Mono'] text-[10px] font-black tracking-[0.3em] uppercase ${selectedUser.isActive ? "text-emerald-500/80" : "text-red-500/60"}`}>
                      {selectedUser.isActive ? ":: SECURE_CONNECTION_STABLE" : ":: NO_CONNECTION_DETECTED"}
                   </span>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="group border-b border-border/50 pb-4">
                <dt className="text-[10px] font-['Space_Mono'] font-bold text-muted tracking-[0.2em] mb-4 uppercase">:: TINGKAT_AKSES_SISTEM</dt>
                <dd><Badge label={`:: ${selectedUser.role}`} variant="elite" /></dd>
              </div>
              <div className="group border-b border-border/50 pb-4">
                <dt className="text-[10px] font-['Space_Mono'] font-bold text-muted tracking-[0.2em] mb-2 uppercase">:: HASH_IDENTITAS_NODE</dt>
                <dd className="text-xl font-['Space_Mono'] text-white tracking-widest break-all uppercase">{selectedUser.id}</dd>
              </div>
            </div>

            <div className="pt-8 border-t border-border space-y-6">
              <p className="text-[10px] font-['Space_Mono'] font-bold text-primary tracking-[0.3em] mb-4 text-center uppercase">[ MODUL_PERINTAH_KONTROL_AKSES ]</p>
              
              <div className="flex gap-4">
                 {selectedUser.role === "OPERATOR" ? (
                   <Button variant="elite" onClick={() => handleUpdateRole("ADMIN")} loading={actionLoading} className="flex-1 !bg-blue-500/10 !text-blue-400 border-blue-500/20">
                     [ ELEVATE_TO_ADMIN ]
                   </Button>
                 ) : (
                   <Button variant="elite" onClick={() => handleUpdateRole("OPERATOR")} loading={actionLoading} className="flex-1 !bg-card text-muted">
                     [ DOWNGRADE_TO_OPERATOR ]
                   </Button>
                 )}

                 {selectedUser.isActive && selectedUser.id !== user?.id && (
                   <Button
                     variant="danger"
                     onClick={handleDeactivate}
                     loading={actionLoading}
                     className="!px-10"
                   >
                     [ TERMINATE_NODE ]
                   </Button>
                 )}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Modal variant="elite" open={modalOpen} onClose={() => setModalOpen(false)} title=":: INITIALIZE_NEW_NODE (OPERATOR)">
        <div className="space-y-8 max-w-lg mx-auto">
          <div className="space-y-4">
            <label className="text-[10px] font-['Space_Mono'] font-bold text-muted tracking-[0.2em] uppercase" htmlFor="new-nik">:: KODE_IDENTITAS_PENDUDUK (NIK)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 w-8 border-r border-border bg-card flex items-center justify-center">
                 <span className="text-xs font-['Space_Mono'] text-primary">#</span>
              </div>
              <input
                id="new-nik"
                type="text"
                required
                maxLength={16}
                minLength={16}
                ref={nikRef}
                className="w-full bg-black/40 border border-border pl-12 pr-4 py-4 text-white font-['Space_Mono'] text-base tracking-widest outline-none focus:border-primary transition-colors uppercase"
                placeholder="16_DIGIT_NUMERICS"
              />
            </div>
          </div>
          <div className="space-y-4">
            <label className="text-[10px] font-['Space_Mono'] font-bold text-muted tracking-[0.2em] uppercase" htmlFor="new-email">:: KONTAK_EMAIL_SEKUNDER</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 w-8 border-r border-border bg-card flex items-center justify-center">
                 <span className="text-xs font-['Space_Mono'] text-primary">@</span>
              </div>
              <input
                id="new-email"
                type="email"
                required
                ref={emailRef}
                className="w-full bg-black/40 border border-border pl-12 pr-4 py-4 text-white font-['Space_Mono'] text-base tracking-widest outline-none focus:border-primary transition-colors uppercase"
                placeholder="OPERATOR_EMAIL@NODE.LOCAL"
              />
            </div>
          </div>
          <div className="space-y-4">
            <label className="text-[10px] font-['Space_Mono'] font-bold text-muted tracking-[0.2em] uppercase" htmlFor="new-password">:: SECURITY_KEY (PASSWORD)</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 w-8 border-r border-border bg-card flex items-center justify-center">
                 <span className="text-xs font-['Space_Mono'] text-primary">*</span>
              </div>
              <input
                id="new-password"
                type="password"
                required
                minLength={8}
                ref={passwordRef}
                className="w-full bg-black/40 border border-border pl-12 pr-4 py-4 text-white font-['Space_Mono'] text-base tracking-widest outline-none focus:border-primary transition-colors"
                placeholder="MINIMAL_8_CHARACTERS"
              />
            </div>
          </div>
          <div className="space-y-4">
            <label className="text-[10px] font-['Space_Mono'] font-bold text-muted tracking-[0.2em] uppercase" htmlFor="new-role">:: JENIS_AKSES_NODE</label>
            <div className="relative">
              <select
                id="new-role"
                ref={roleRef}
                className="w-full bg-black/40 border border-border px-4 py-4 text-white font-['Space_Mono'] text-sm tracking-widest outline-none focus:border-primary transition-colors uppercase appearance-none"
              >
                <option value="OPERATOR" className="bg-[#111111]">:: STANDARD_OPERATOR</option>
                <option value="ADMIN" className="bg-[#111111]">:: ELEVATED_ADMIN</option>
              </select>
              <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none">
                 <span className="text-primary text-[10px]">▼</span>
              </div>
            </div>
          </div>
          
          {formError && (
            <div className="bg-red-500/10 border border-red-500/20 p-4 font-['Space_Mono'] text-red-500 text-[10px] tracking-widest font-bold uppercase">{formError}</div>
          )}

          <div className="flex gap-4 pt-6 border-t border-border">
            <Button variant="elite" className="!bg-card !text-muted flex-1" onClick={() => setModalOpen(false)}>[ CANCEL_INIT ]</Button>
            <Button variant="elite" loading={submitting} onClick={handleCreateUser} className="flex-[2]">[ EXECUTE_INIT ]</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
