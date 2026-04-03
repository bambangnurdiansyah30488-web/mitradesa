import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Table, Drawer, Badge, Modal } from "@/components/ui/index";
import { suratApi, documentApi, pendudukApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";
import { FormWizard } from "@/components/ui/FormWizard";

// ─── TYPES ───────────────────────────────────────────────────────────────────

type TabType = "MASTER" | "LAYANAN" | "ARSIP";

interface DnaField {
  name: string;
  label: string;
  type: "text" | "number" | "date" | "dropdown";
  options?: string[]; // for dropdown
  category?: string; // grouping category
}

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const STATUS_FILTERS = [
  { label: "SEMUA", value: "ALL" },
  { label: "DRAFT", value: "DRAFT" },
  { label: "VERIFIKASI", value: "VERIFIKASI" },
  { label: "SELESAI", value: "SELESAI" },
  { label: "DITOLAK", value: "DITOLAK" },
];

// ─── COMPONENT ───────────────────────────────────────────────────────────────

export function SuratPage() {
  const user = getUser();
  const [activeTab, setActiveTab] = useState<TabType>("LAYANAN");

  // Data States
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [archive, setArchive] = useState<any[]>([]);

  // Loading & Pagination
  const [loading, setLoading] = useState(false);
  const [dbStatus, setDbStatus] = useState<"SYNCING" | "CONNECTED" | "ERROR">(
    "SYNCING",
  );
  const [pageError, setPageError] = useState("");
  const [page, setPage] = useState(1);
  const [, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const limit = 20;
  const [actionNotice, setActionNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // UI States
  const [selected, setSelected] = useState<any>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalType, setModalType] = useState<
    "CREATE_DOC" | "MANAGE_TEMPLATE" | "IMPORT_LAYANAN" | "IMPORT_MASTER"
  >("CREATE_DOC");
  const [importResult, setImportResult] = useState<any>(null);
  const [workflowLoading, setWorkflowLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  // Template Form State
  const [templateForm, setTemplateForm] = useState({
    id: "",
    name: "",
    code: "",
    description: "",
    dna: [] as DnaField[],
    htmlTemplate: "<p>Template baru</p>",
  });

  // Doc Submission Form State (WIZARD V2)
  const [formStep, setFormStep] = useState(1);
  const [residentData, setResidentData] = useState<any>(null);
  const [docForm, setDocForm] = useState({
    templateId: "",
    pendudukId: "",
    pendudukSearch: "",
    catatan: "",
    dnaValues: {} as Record<string, any>,
  });

  const [pendudukResults, setPendudukResults] = useState<any[]>([]);
  const [, setIsSearchingPenduduk] = useState(false);

  // Rejection State
  const [rejectionModal, setRejectionModal] = useState(false);
  const [rejectionText, setRejectionText] = useState("");

  useEffect(() => {
    if (!actionNotice) return;
    const timer = window.setTimeout(() => setActionNotice(null), 3500);
    return () => window.clearTimeout(timer);
  }, [actionNotice]);

  // ─── FETCHING DATA ────────────────────────────────────────────────────────

  const fetchSubmissions = async () => {
    if (!user) return;
    setLoading(true);
    setPageError("");
    try {
      const res = await suratApi.list(user.tenantId, statusFilter, page, limit);
      if (res.success) {
        setSubmissions((res as any).data.data ?? []);
        setTotal((res as any).data.total ?? 0);
        setDbStatus("CONNECTED");
      } else {
        setDbStatus("ERROR");
        setPageError(res.message || "Data surat belum dapat dimuat.");
      }
    } catch (err) {
      setDbStatus("ERROR");
      setPageError(
        err instanceof Error ? err.message : "Data surat belum dapat dimuat.",
      );
    }
    setLoading(false);
  };

  const fetchTemplates = async () => {
    if (!user) return;
    setLoading(true);
    setPageError("");
    try {
      const res = await suratApi.templateList(user.tenantId);
      if (res.success) {
        setTemplates((res as any).data ?? []);
        setDbStatus("CONNECTED");
      } else {
        setDbStatus("ERROR");
        setPageError(res.message || "Template surat belum dapat dimuat.");
      }
    } catch (err) {
      setDbStatus("ERROR");
      setPageError(
        err instanceof Error
          ? err.message
          : "Template surat belum dapat dimuat.",
      );
    }
    setLoading(false);
  };

  const fetchArchive = async () => {
    if (!user) return;
    setLoading(true);
    setPageError("");
    // Arsip is basically SELESAI status ordered by nomor urut
    try {
      const res = await suratApi.list(user.tenantId, "SELESAI", page, limit);
      if (res.success) {
        setArchive((res as any).data.data ?? []);
        setTotal((res as any).data.total ?? 0);
        setDbStatus("CONNECTED");
      } else {
        setDbStatus("ERROR");
        setPageError(res.message || "Arsip surat belum dapat dimuat.");
      }
    } catch (err) {
      setDbStatus("ERROR");
      setPageError(
        err instanceof Error ? err.message : "Arsip surat belum dapat dimuat.",
      );
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!user) {
      setPageError("Sesi pengguna tidak ditemukan. Silakan login ulang.");
      return;
    }

    // Selalu ambil template untuk modal pengajuan
    fetchTemplates();

    if (activeTab === "LAYANAN") fetchSubmissions();
    else if (activeTab === "ARSIP") fetchArchive();
  }, [activeTab, page, statusFilter, user]);

  // ─── MASTER TEMPLATE ACTIONS ──────────────────────────────────────────────

  const handleSaveTemplate = async () => {
    if (!user) return;
    setActionLoading(true);
    try {
      let res: any;
      if (templateForm.id) {
        res = await suratApi.templateUpdate({
          tenantId: user.tenantId,
          id: templateForm.id,
          name: templateForm.name,
          code: templateForm.code,
          description: templateForm.description,
          dna: templateForm.dna,
          updatedBy: user.id,
        });
      } else {
        res = await suratApi.templateCreate({
          tenantId: user.tenantId,
          name: templateForm.name,
          code: templateForm.code,
          description: templateForm.description,
          dna: templateForm.dna,
          createdBy: user.id,
        });
      }

      if (res.success) {
        setModalOpen(false);
        fetchTemplates();
        setActionNotice({
          type: "success",
          message: templateForm.id
            ? "Template surat berhasil diperbarui."
            : "Template surat berhasil dibuat.",
        });
      } else {
        setActionNotice({
          type: "error",
          message: res.message || "Gagal menyimpan template surat.",
        });
      }
    } catch (err) {
      setActionNotice({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menyimpan template surat.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteTemplate = async () => {
    if (!user || !templateForm.id) return;
    if (
      !confirm(
        "Apakah Anda yakin ingin menghapus jenis surat ini? Data lama mungkin akan terpengaruh.",
      )
    )
      return;
    setActionLoading(true);
    try {
      const res = await suratApi.templateDelete(
        user.tenantId,
        templateForm.id,
        user.id,
      );
      if (res.success) {
        setModalOpen(false);
        fetchTemplates();
        setActionNotice({
          type: "success",
          message: "Template surat berhasil dihapus.",
        });
      } else {
        setActionNotice({
          type: "error",
          message: res.message || "Gagal menghapus template surat.",
        });
      }
    } catch (err) {
      setActionNotice({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Gagal menghapus template surat.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleExportTemplates = async () => {
    if (!user) return;
    setLoading(true);
    const res = await suratApi.templateExportCsv(user.tenantId, user.id);
    if (res.success && (res as any).data.url) {
      window.open((res as any).data.url, "_blank");
      setActionNotice({
        type: "success",
        message: "Ekspor template berhasil diproses.",
      });
    } else {
      setActionNotice({
        type: "error",
        message: (res as any).message || "Gagal mengekspor template.",
      });
    }
    setLoading(false);
  };

  const handleExportSubmissions = async () => {
    if (!user) return;
    setLoading(true);
    const res = await suratApi.exportCsv(user.tenantId, statusFilter, user.id);
    if (res.success && (res as any).data.url) {
      window.open((res as any).data.url, "_blank");
      setActionNotice({
        type: "success",
        message: "Ekspor data surat berhasil diproses.",
      });
    } else {
      setActionNotice({
        type: "error",
        message: (res as any).message || "Gagal mengekspor data surat.",
      });
    }
    setLoading(false);
  };

  const handleImportFile = async (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "LAYANAN" | "MASTER",
  ) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setActionLoading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const text = event.target?.result as string;
      const lines = text
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l);
      if (lines.length < 2) {
        setActionLoading(false);
        setActionNotice({
          type: "error",
          message: "File CSV tidak valid atau tidak memiliki data.",
        });
        return;
      }

      const headers = lines[0]
        .split(",")
        .map((h) => h.replace(/"/g, "").trim());
      const records = lines.slice(1).map((line) => {
        const parts = line
          .split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/)
          .map((p) => p.replace(/"/g, "").trim());
        const obj: any = {};
        headers.forEach((h, i) => {
          const key = h.toLowerCase();
          if (key === "nama") obj.name = parts[i];
          else if (key === "kode") obj.code = parts[i];
          else if (key === "deskripsi") obj.description = parts[i];
          else if (key === "is_active")
            obj.is_active = parts[i]; // Backend now handles both
          else if (key === "dna_json") obj.dna_json = parts[i];
          else obj[key] = parts[i];
        });
        // Special handling for DNA JSON in templates
        if (type === "MASTER" && obj.dna_json) {
          try {
            obj.dna = JSON.parse(obj.dna_json);
          } catch (e) {
            obj.dna = [];
          }
        }
        return obj;
      });

      let res: any;
      if (type === "MASTER") {
        res = await suratApi.templateImportBulk(
          user.tenantId,
          user.id,
          records,
        );
      } else {
        res = await suratApi.importBulk(user.tenantId, user.id, records);
      }

      setActionLoading(false);
      if (res.success) {
        setImportResult((res as any).data);
        if (type === "MASTER") fetchTemplates();
        else fetchSubmissions();
        setActionNotice({
          type: "success",
          message:
            type === "MASTER"
              ? "Impor template surat berhasil."
              : "Impor data surat berhasil.",
        });
      } else {
        setActionNotice({
          type: "error",
          message: (res as any).message || "Gagal mengimpor data surat.",
        });
      }
    };
    reader.readAsText(file);
  };

  const handleSearchPenduduk = async (q: string) => {
    setDocForm((p) => ({ ...p, pendudukSearch: q }));
    if (q.length < 3) {
      setPendudukResults([]);
      return;
    }
    if (!user) return;
    setIsSearchingPenduduk(true);
    const res = await pendudukApi.list(user.tenantId, q, 1, 10);
    if (res.success) setPendudukResults((res as any).data.data || []);
    setIsSearchingPenduduk(false);
  };

  const handleSelectPenduduk = async (p: any) => {
    setDocForm((prev) => ({
      ...prev,
      pendudukId: p.id,
      pendudukSearch: `${p.nama} (${p.nikMasked})`,
    }));

    // FETCH FULL DATA
    const res = await pendudukApi.get(user?.tenantId!, p.id, user?.role!);
    if (res.success) {
      const fullData = (res as any).data;
      setResidentData(fullData);

      const newDnaValues = { ...docForm.dnaValues };
      const template = templates.find((t) => t.id === docForm.templateId);

      if (template?.dna) {
        template.dna.forEach((f: any) => {
          const key = f.name.toLowerCase();
          const label = f.label.toLowerCase();

          // MAP VALUES - Exhaustive identity mapping
          const isNik = key.includes("nik") || label.includes("nik");
          const isNama = key.includes("nama") || label.includes("nama");
          const isTglLahir =
            key.includes("tanggal_lahir") ||
            label.includes("tanggal lahir") ||
            key.includes("tgl_lahir");
          const isTmptLahir =
            key.includes("tempat_lahir") ||
            label.includes("tempat lahir") ||
            key.includes("tmpt_lahir");
          const isGender =
            key.includes("jenis_kelamin") ||
            label.includes("jenis kelamin") ||
            key.includes("sex");
          const isPekerjaan =
            key.includes("pekerjaan") || label.includes("pekerjaan");
          const isAgama = key.includes("agama") || label.includes("agama");
          const isWarga =
            key.includes("kewarganegaraan") ||
            label.includes("kewarga") ||
            key.includes("wni");
          const isAlamat =
            key === "alamat" ||
            label === "alamat domisili" ||
            label === "alamat lengkap";
          const isStatus =
            key.includes("status_perkawinan") ||
            label.includes("status perkawinan");
          const isGoldar =
            key.includes("golongan_darah") ||
            label.includes("golongan darah") ||
            key === "goldar";

          if (isNik) newDnaValues[f.name] = fullData.nik || "";
          if (isNama) newDnaValues[f.name] = fullData.nama || "";
          if (isGender) newDnaValues[f.name] = fullData.jenisKelamin || "";
          if (isTmptLahir) newDnaValues[f.name] = fullData.tempatLahir || "";
          if (isTglLahir)
            newDnaValues[f.name] = fullData.tanggalLahir?.split("T")[0] || "";
          if (isPekerjaan) newDnaValues[f.name] = fullData.pekerjaan || "";
          if (isAgama) newDnaValues[f.name] = fullData.agama || "";
          if (isWarga) newDnaValues[f.name] = fullData.kewarganegaraan || "WNI";
          if (isStatus) newDnaValues[f.name] = fullData.statusPerkawinan || "";
          if (isGoldar) newDnaValues[f.name] = fullData.golonganDarah || "";

          if (isAlamat) {
            const parts = [
              fullData.rt ? `RT ${fullData.rt}` : null,
              fullData.rw ? `RW ${fullData.rw}` : null,
              fullData.dusun,
              fullData.desa,
            ].filter(Boolean);
            newDnaValues[f.name] = parts.join(", ");
          }
        });
      }

      setDocForm((prev) => ({ ...prev, dnaValues: newDnaValues }));
      setFormStep(2); // Move to Step 2: Verification
    }
    setPendudukResults([]);
  };

  const handleCreateDoc = async () => {
    if (!user) return;
    if (!docForm.templateId || !docForm.pendudukId) {
      setActionNotice({
        type: "error",
        message: "Lengkapi data pemohon dan jenis surat.",
      });
      return;
    }
    setWorkflowLoading(true);
    try {
      const res = await suratApi.draftCreate({
        tenantId: user.tenantId,
        templateId: docForm.templateId,
        pendudukId: docForm.pendudukId,
        createdBy: user.id,
        data: {
          catatan: docForm.catatan,
          dna: docForm.dnaValues,
        },
      });
      if (res.success) {
        setModalOpen(false);
        fetchSubmissions();
        setActionNotice({
          type: "success",
          message: "Draft surat berhasil dibuat.",
        });
        // Reset form
        setDocForm({
          templateId: "",
          pendudukId: "",
          pendudukSearch: "",
          catatan: "",
          dnaValues: {},
        });
        setFormStep(1);
        setResidentData(null);
      } else {
        setActionNotice({
          type: "error",
          message: (res as any).message || "Gagal membuat draft surat.",
        });
      }
    } catch (err) {
      setActionNotice({
        type: "error",
        message:
          err instanceof Error ? err.message : "Gagal membuat draft surat.",
      });
    } finally {
      setWorkflowLoading(false);
    }
  };

  const addDnaField = () => {
    setTemplateForm((p) => ({
      ...p,
      dna: [...p.dna, { name: "", label: "", type: "text", category: "UMUM" }],
    }));
  };

  const updateDnaField = (index: number, key: keyof DnaField, value: any) => {
    const newDna = [...templateForm.dna];
    (newDna[index] as any)[key] = value;
    setTemplateForm((p) => ({ ...p, dna: newDna }));
  };

  // ─── WORKFLOW ACTIONS ─────────────────────────────────────────────────────

  const handleRowClick = async (row: any) => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await suratApi.get(user.tenantId, row.id);
      if (res.success) {
        setSelected((res as any).data);
        setDrawerOpen(true);
      } else {
        setActionNotice({
          type: "error",
          message: res.message || "Gagal memuat detail surat.",
        });
      }
    } catch (err) {
      setActionNotice({
        type: "error",
        message:
          err instanceof Error ? err.message : "Gagal memuat detail surat.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleWorkflow = async (
    action: "SUBMIT" | "VERIFY" | "APPROVE" | "REJECT",
  ) => {
    if (!user || !selected) return;
    setWorkflowLoading(true);
    try {
      let res: any;
      if (action === "SUBMIT") {
        res = await suratApi.submit(user.tenantId, selected.id, user.id);
      } else if (action === "VERIFY") {
        res = await suratApi.verify({
          tenantId: user.tenantId,
          submissionId: selected.id,
          verifiedBy: user.id,
          verifiedByRole: user.role,
          action: "APPROVE_VERIFY",
        });
      } else if (action === "APPROVE") {
        res = await suratApi.approve({
          tenantId: user.tenantId,
          submissionId: selected.id,
          approvedBy: user.id,
          approvedByRole: user.role,
        });
      } else if (action === "REJECT") {
        if (!rejectionText.trim()) {
          setActionNotice({
            type: "error",
            message: "Alasan penolakan wajib diisi.",
          });
          return;
        }
        res = await suratApi.verify({
          tenantId: user.tenantId,
          submissionId: selected.id,
          verifiedBy: user.id,
          verifiedByRole: user.role,
          action: "REJECT",
          catatan: rejectionText,
        });
      }

      if (res?.success) {
        setDrawerOpen(false);
        setRejectionModal(false);
        setRejectionText("");
        fetchSubmissions();
        fetchArchive();
        const workflowMessage: Record<string, string> = {
          SUBMIT: "Surat berhasil dikirim ke tahap verifikasi.",
          VERIFY: "Surat berhasil diverifikasi.",
          APPROVE: "Surat berhasil disetujui dan diterbitkan.",
          REJECT: "Pengajuan surat berhasil ditolak.",
        };
        setActionNotice({ type: "success", message: workflowMessage[action] });
      } else {
        setActionNotice({
          type: "error",
          message: res?.message || "Proses alur surat gagal dijalankan.",
        });
      }
    } catch (err) {
      setActionNotice({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Proses alur surat gagal dijalankan.",
      });
    } finally {
      setWorkflowLoading(false);
    }
  };

  // ─── RENDERING COLUMNS ───────────────────────────────────────────────────

  const masterColumns = [
    {
      key: "code",
      header: ":: KODE",
      render: (r: any) => (
        <span className="font-space text-primary font-bold tracking-widest">
          {r.code || "NULL"}
        </span>
      ),
    },
    {
      key: "name",
      header: ":: NAMA TEMPLATE",
      render: (r: any) => (
        <span className="font-oswald text-white font-bold uppercase tracking-tight">
          {r.name}
        </span>
      ),
    },
    {
      key: "dna",
      header: ":: FIELD TEMPLATE",
      render: (r: any) => (
        <div className="flex gap-2 flex-wrap">
          {r.dna?.map((f: any) => (
            <span
              key={f.name}
              className="text-[8px] bg-white/[0.03] border border-white/5 px-2 py-0.5 rounded-none opacity-40 font-space uppercase tracking-widest"
            >
              {f.label}
            </span>
          ))}
          {!r.dna?.length && (
            <span className="text-[8px] font-space opacity-10 uppercase tracking-widest">
              Tidak ada field
            </span>
          )}
        </div>
      ),
    },
    {
      key: "actions",
      header: ":: AKSI",
      render: (r: any) => (
        <Button
          variant="elite"
          className="!py-1.5 !px-5 !text-[9px] font-space tracking-widest uppercase"
          onClick={(e) => {
            e.stopPropagation();
            setTemplateForm({
              id: r.id,
              name: r.name,
              code: r.code,
              description: r.description || "",
              dna: r.dna || [],
              htmlTemplate: r.htmlTemplate,
            });
            setModalType("MANAGE_TEMPLATE");
            setModalOpen(true);
          }}
        >
          Ubah Template
        </Button>
      ),
    },
  ];

  const submissionColumns = [
    {
      key: "id",
      header: ":: ID PELACAKAN",
      render: (r: any) => (
        <span className="text-[10px] opacity-20 font-space">
          #{r.id.slice(0, 8).toUpperCase()}
        </span>
      ),
    },
    {
      key: "pendudukNama",
      header: ":: NAMA PEMOHON",
      render: (r: any) => (
        <span className="font-oswald text-white font-bold uppercase tracking-tight">
          {r.pendudukNama}
        </span>
      ),
    },
    {
      key: "templateName",
      header: ":: JENIS SURAT",
      render: (r: any) => (
        <Badge
          label={r.templateName}
          variant="elite"
          className="!px-3 !py-0.5 !text-[9px] font-space tracking-widest"
        />
      ),
    },
    {
      key: "status",
      header: ":: STATUS",
      render: (r: any) => (
        <Badge
          label={r.status}
          variant="elite"
          className="!px-3 !py-0.5 !text-[9px] font-space tracking-widest"
        />
      ),
    },
    {
      key: "createdAt",
      header: ":: TANGGAL",
      render: (r: any) => (
        <span className="text-[10px] font-space opacity-40 tracking-widest">
          {new Date(r.createdAt).toLocaleDateString("id-ID")}
        </span>
      ),
    },
  ];

  const archiveColumns = [
    {
      key: "nomorUrut",
      header: ":: NOMOR",
      render: (r: any) => (
        <span className="text-4xl font-oswald text-primary leading-none">
          {String(r.nomorUrut || 0).padStart(3, "0")}
        </span>
      ),
    },
    {
      key: "templateCode",
      header: ":: KODE TEMPLATE",
      render: (r: any) => (
        <span className="font-space bg-white/[0.02] border border-white/5 px-4 py-1.5 rounded-none text-[10px] tracking-widest uppercase">
          {r.templateCode || "-"}
        </span>
      ),
    },
    {
      key: "nomorSurat",
      header: ":: NOMOR SURAT",
      render: (r: any) => (
        <span className="font-oswald font-bold text-emerald-400 tracking-widest">
          {r.nomorSurat}
        </span>
      ),
    },
    {
      key: "pendudukNama",
      header: ":: DITUJUKAN KEPADA",
      render: (r: any) => (
        <span className="font-oswald text-white/60 uppercase tracking-tight">
          {r.pendudukNama}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: ":: TANGGAL TERBIT",
      render: (r: any) => (
        <span className="text-[10px] font-space opacity-40 tracking-widest">
          {new Date(r.updatedAt).toLocaleDateString("id-ID")}
        </span>
      ),
    },
  ];

  // ─── MAIN RENDER ─────────────────────────────────────────────────────────

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-12"
    >
      {/* ─── HEADER ─── */}
      <div className="flex flex-col md:flex-row items-end justify-between gap-12 border-b border-white/5 pb-16">
        <div className="space-y-4">
          <h2 className="text-8xl font-oswald font-black tracking-tighter leading-none uppercase">
            Layanan <span className="text-primary italic">Surat.</span>
          </h2>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-none bg-primary animate-pulse shadow-[0_0_10px_rgba(255,127,17,0.5)]" />
              <span className="text-[10px] font-space tracking-[0.35em] text-white/30 font-black uppercase">
                Sistem layanan administrasi desa
              </span>
            </div>
            <span
              className={`text-[10px] font-space uppercase tracking-[0.3em] ${
                dbStatus === "CONNECTED"
                  ? "text-emerald-600"
                  : dbStatus === "ERROR"
                    ? "text-red-600"
                    : "text-amber-600"
              }`}
            >
              DB_{dbStatus}
            </span>
          </div>
        </div>
        <div className="flex gap-4">
          {activeTab === "LAYANAN" && (
            <>
              <Button
                variant="elite"
                className="!px-8 !bg-white/5 !text-white/40 font-space text-[9px] tracking-widest"
                onClick={handleExportSubmissions}
              >
                Ekspor Data Surat
              </Button>
              <Button
                variant="elite"
                className="!px-8 !bg-white/5 !text-white/40 font-space text-[9px] tracking-widest"
                onClick={() => {
                  setModalType("IMPORT_LAYANAN");
                  setModalOpen(true);
                  setImportResult(null);
                }}
              >
                Impor Data Surat
              </Button>
              <Button
                variant="elite"
                className="!px-12 !py-7 font-space text-[10px] tracking-widest uppercase hover:!bg-primary/20 transition-all shadow-2xl shadow-primary/10"
                onClick={() => {
                  setModalType("CREATE_DOC");
                  setModalOpen(true);
                }}
              >
                <span className="text-primary mr-2">+</span> Buat Surat Baru
              </Button>
            </>
          )}
          {activeTab === "MASTER" && (
            <>
              <Button
                variant="elite"
                className="!px-8 !bg-white/5 !text-white/40 font-space text-[9px] tracking-widest"
                onClick={handleExportTemplates}
              >
                Ekspor Template
              </Button>
              <Button
                variant="elite"
                className="!px-8 !bg-white/5 !text-white/40 font-space text-[9px] tracking-widest"
                onClick={() => {
                  setModalType("IMPORT_MASTER");
                  setModalOpen(true);
                  setImportResult(null);
                }}
              >
                Impor Template
              </Button>
              <Button
                variant="elite"
                className="!px-12 !py-7 font-space text-[10px] tracking-widest uppercase hover:!bg-primary/20 transition-all shadow-2xl shadow-primary/10"
                onClick={() => {
                  setTemplateForm({
                    id: "",
                    name: "",
                    code: "",
                    description: "",
                    dna: [],
                    htmlTemplate: "",
                  });
                  setModalType("MANAGE_TEMPLATE");
                  setModalOpen(true);
                }}
              >
                <span className="text-primary mr-2">+</span> Tambah Template
              </Button>
            </>
          )}
        </div>
      </div>

      {/* ─── TAB NAVIGATION ─── */}
      {pageError && (
        <div className="px-5 py-4 border border-[#f3b3b3] bg-[#fff3f3] text-[#8a1f1f] text-sm">
          {pageError}
        </div>
      )}

      {actionNotice && (
        <div
          className={`px-5 py-4 border text-sm ${
            actionNotice.type === "success"
              ? "border-[#b6e4c2] bg-[#eefcf2] text-[#1f6f36]"
              : "border-[#f3b3b3] bg-[#fff3f3] text-[#8a1f1f]"
          }`}
        >
          {actionNotice.message}
        </div>
      )}

      <div className="flex bg-[#0A0A0A] p-2 rounded-none border border-white/5 w-fit shadow-inner">
        {[
          { id: "LAYANAN", label: "Surat Masuk", icon: "::" },
          { id: "ARSIP", label: "Arsip Surat", icon: "::" },
          { id: "MASTER", label: "Template Surat", icon: "::" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => {
              setActiveTab(t.id as TabType);
              setPage(1);
            }}
            className={`px-10 py-5 rounded-none font-space text-[10px] font-black tracking-[0.3em] transition-all flex items-center gap-4 uppercase ${activeTab === t.id ? "bg-primary text-white shadow-[0_0_30px_rgba(255,127,17,0.2)]" : "text-white/20 hover:text-white hover:bg-white/[0.02]"}`}
          >
            <span
              className={activeTab === t.id ? "text-white" : "text-primary/40"}
            >
              {t.icon}
            </span>{" "}
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-10">
        {activeTab === "LAYANAN" && (
          <>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide border-b border-white/5">
              {STATUS_FILTERS.map((f) => (
                <button
                  key={f.value}
                  onClick={() => setStatusFilter(f.value)}
                  className={`px-8 py-3 rounded-none text-[9px] font-space font-bold tracking-[0.3em] transition-all ${statusFilter === f.value ? "bg-white text-black underline underline-offset-8 decoration-primary decoration-2" : "text-white/20 hover:text-white"}`}
                >
                  {f.label.toUpperCase()}
                </button>
              ))}
            </div>
            <Table
              variant="elite"
              columns={submissionColumns}
              data={submissions}
              loading={loading}
              onRowClick={handleRowClick}
            />
            {!loading && submissions.length === 0 && (
              <div className="px-6 py-10 border border-border bg-card text-sm text-muted">
                Belum ada data surat untuk filter ini.
              </div>
            )}
          </>
        )}

        {activeTab === "MASTER" && (
          <>
            <Table
              variant="elite"
              columns={masterColumns}
              data={templates}
              loading={loading}
            />
            {!loading && templates.length === 0 && (
              <div className="px-6 py-10 border border-border bg-card text-sm text-muted">
                Belum ada template surat. Tambahkan template terlebih dahulu.
              </div>
            )}
          </>
        )}

        {activeTab === "ARSIP" && (
          <>
            <Table
              variant="elite"
              columns={archiveColumns}
              data={archive}
              loading={loading}
              onRowClick={handleRowClick}
            />
            {!loading && archive.length === 0 && (
              <div className="px-6 py-10 border border-border bg-card text-sm text-muted">
                Arsip surat belum tersedia.
              </div>
            )}
          </>
        )}
      </div>

      {/* ─── MODALS ─── */}

      {/* 1. Modal Manage Template (Master Data) */}
      <Modal
        variant="elite"
        open={modalOpen && modalType === "MANAGE_TEMPLATE"}
        onClose={() => setModalOpen(false)}
        title="PENGATURAN JENIS SURAT"
      >
        <div className="space-y-8 min-w-[600px]">
          <div className="grid grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="text-[10px] font-space font-black tracking-[0.3em] text-primary uppercase">
                :: NAMA_TEMPLATE
              </label>
              <input
                type="text"
                value={templateForm.name}
                onChange={(e) =>
                  setTemplateForm((p) => ({ ...p, name: e.target.value }))
                }
                className="w-full bg-white/[0.03] border border-white/10 p-5 text-white outline-none focus:border-primary font-oswald text-xl uppercase tracking-wider transition-all"
                placeholder="E.G. SURAT_KETERANGAN_USAHA"
              />
            </div>
            <div className="space-y-4">
              <label className="text-[10px] font-space font-black tracking-[0.3em] text-primary uppercase">
                :: KODE_INTERNAL
              </label>
              <input
                type="text"
                value={templateForm.code}
                onChange={(e) =>
                  setTemplateForm((p) => ({ ...p, code: e.target.value }))
                }
                className="w-full bg-white/[0.03] border border-white/10 p-5 text-white outline-none focus:border-primary font-space text-sm font-black tracking-[0.2em] uppercase transition-all"
                placeholder="E.G. SKU"
              />
            </div>
          </div>
          <div className="space-y-4">
            <label className="text-[10px] font-space font-black tracking-[0.3em] text-primary uppercase">
              :: DESKRIPSI_PROTOKOL
            </label>
            <textarea
              value={templateForm.description}
              onChange={(e) =>
                setTemplateForm((p) => ({ ...p, description: e.target.value }))
              }
              className="w-full bg-white/[0.03] border border-white/10 p-5 text-white outline-none focus:border-primary font-oswald tracking-wide leading-relaxed"
              rows={2}
            />
          </div>

          <div className="space-y-6 pt-8 border-t border-white/5">
            <div className="flex justify-between items-center">
              <label className="text-[10px] font-black tracking-[0.4em] text-white/40 uppercase">
                KONFIGURASI DNA (FIELD DINAMIS)
              </label>
              <Button
                variant="elite"
                className="!py-1 !text-[8px]"
                onClick={addDnaField}
              >
                + TAMBAH FIELD
              </Button>
            </div>
            <div className="space-y-4 max-h-[300px] overflow-y-auto pr-4 scrollbar-thin">
              {templateForm.dna.map((field, idx) => (
                <div
                  key={idx}
                  className="flex gap-4 items-end bg-white/[0.02] p-5 border border-white/5 rounded-none group hover:border-primary/20 transition-all"
                >
                  <div className="flex-1 space-y-3">
                    <p className="text-[9px] font-space font-black opacity-20 tracking-widest uppercase">
                      :: FIELD_ID
                    </p>
                    <input
                      type="text"
                      value={field.name}
                      onChange={(e) =>
                        updateDnaField(idx, "name", e.target.value)
                      }
                      className="w-full bg-transparent border-b border-white/10 text-[10px] font-space font-bold py-2 outline-none focus:border-primary uppercase tracking-widest"
                      placeholder="NAMA_USAHA"
                    />
                  </div>
                  <div className="flex-1 space-y-3">
                    <p className="text-[9px] font-space font-black opacity-20 tracking-widest uppercase">
                      :: DISPLAY_LABEL
                    </p>
                    <input
                      type="text"
                      value={field.label}
                      onChange={(e) =>
                        updateDnaField(idx, "label", e.target.value)
                      }
                      className="w-full bg-transparent border-b border-white/10 text-[10px] font-oswald py-2 outline-none focus:border-primary uppercase tracking-wide"
                      placeholder="NAMA USAHA"
                    />
                  </div>
                  <div className="w-40 space-y-3">
                    <p className="text-[9px] font-space font-black opacity-20 tracking-widest uppercase">
                      :: CLASS
                    </p>
                    <select
                      value={field.category || ""}
                      onChange={(e) =>
                        updateDnaField(idx, "category", e.target.value)
                      }
                      className="w-full bg-transparent border-b border-white/10 text-[10px] font-space font-bold py-2 outline-none focus:border-primary uppercase cursor-pointer"
                    >
                      <option value="">UNCATEGORIZED</option>
                      <option value="IDENTITAS">IDENTITAS</option>
                      <option value="USAHA">USAHA</option>
                      <option value="KEPERLUAN">KEPERLUAN</option>
                      <option value="ALAMAT">ALAMAT</option>
                      <option value="PERNYATAAN">PERNYATAAN</option>
                    </select>
                  </div>
                  <div className="w-40 space-y-3">
                    <p className="text-[9px] font-space font-black opacity-20 tracking-widest uppercase">
                      :: TYPE
                    </p>
                    <select
                      value={field.type}
                      onChange={(e) =>
                        updateDnaField(idx, "type", e.target.value as any)
                      }
                      className="w-full bg-transparent border-b border-white/10 text-[10px] font-space font-bold py-2 outline-none focus:border-primary uppercase cursor-pointer"
                    >
                      <option value="text">Teks</option>
                      <option value="number">Angka</option>
                      <option value="date">Tanggal</option>
                      <option value="dropdown">Pilihan</option>
                    </select>
                    {field.type === "dropdown" && (
                      <input
                        type="text"
                        placeholder="Pilihan (contoh: A, B, C)"
                        value={field.options?.join(", ") || ""}
                        onChange={(e) =>
                          updateDnaField(
                            idx,
                            "options",
                            e.target.value.split(",").map((o) => o.trim()),
                          )
                        }
                        className="w-full bg-transparent mt-2 text-[8px] text-primary font-space tracking-widest uppercase"
                      />
                    )}
                  </div>
                  <Button
                    variant="elite"
                    className="!bg-red-500/10 !text-red-500 !px-4 !py-3 border border-red-500/20 hover:!bg-red-500 hover:!text-white"
                    onClick={() =>
                      setTemplateForm((p) => ({
                        ...p,
                        dna: p.dna.filter((_, i) => i !== idx),
                      }))
                    }
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-white/5">
            {templateForm.id && (
              <Button
                variant="elite"
                className="!bg-red-500/10 !text-red-500"
                onClick={handleDeleteTemplate}
              >
                HAPUS JENIS SURAT
              </Button>
            )}
            <Button
              variant="elite"
              className="flex-1 !bg-[#FF7F11]"
              onClick={handleSaveTemplate}
              loading={actionLoading}
            >
              Simpan Perubahan Template
            </Button>
          </div>
        </div>
      </Modal>

      {/* 2. Modal Create Document */}
      <Modal
        variant="elite"
        open={modalOpen && modalType === "CREATE_DOC"}
        onClose={() => {
          setModalOpen(false);
          setFormStep(1);
        }}
        title="PENGAJUAN SURAT v4.0"
      >
        <FormWizard
          steps={[
            {
              title: "Identifikasi",
              description: "Pilih layanan & pemohon",
              content: null,
            },
            {
              title: "Verifikasi",
              description: "Validasi data pemohon",
              content: null,
            },
            {
              title: "Detail Informasi",
              description: "Lengkapi data pendukung",
              content: null,
            },
            {
              title: "Finalisasi",
              description: "Tinjau & terbitkan surat",
              content: null,
            },
          ]}
          currentStep={formStep}
          onStepChange={setFormStep}
          onNext={() => setFormStep((s) => s + 1)}
          onPrev={() => setFormStep((s) => s - 1)}
          isFirstStep={formStep === 1}
          isLastStep={formStep === 4}
          onComplete={handleCreateDoc}
          loading={workflowLoading}
          disableNext={
            formStep === 1 && (!docForm.pendudukId || !docForm.templateId)
          }
        >
          <div className="min-w-[700px]">
            <AnimatePresence mode="wait">
              {formStep === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-10 py-4"
                >
                  <div className="space-y-8">
                    <div className="space-y-4">
                      <label className="text-[10px] font-space font-black tracking-[0.3em] text-primary uppercase">
                        :: PILIH JENIS SURAT
                      </label>
                      <select
                        className="w-full bg-white/[0.03] border border-white/10 p-5 text-[11px] text-white font-space tracking-widest font-black appearance-none outline-none focus:border-primary uppercase"
                        value={docForm.templateId}
                        onChange={(e) =>
                          setDocForm((p) => ({
                            ...p,
                            templateId: e.target.value,
                            dnaValues: {},
                          }))
                        }
                      >
                        <option value="">-- Pilih jenis surat --</option>
                        {templates.map((t) => (
                          <option
                            key={t.id}
                            value={t.id}
                            className="bg-[#1A1A1A]"
                          >
                            {t.name.toUpperCase()}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-4">
                      <label className="text-[10px] font-space font-black tracking-[0.3em] text-primary uppercase">
                        :: CARI DATA PEMOHON
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          autoFocus
                          value={docForm.pendudukSearch}
                          onChange={(e) => handleSearchPenduduk(e.target.value)}
                          className="w-full bg-white/[0.03] border border-white/10 p-6 text-xl font-oswald tracking-[0.1em] text-white focus:border-primary outline-none transition-all placeholder:opacity-10 placeholder:font-space font-bold uppercase"
                          placeholder="Masukkan NIK atau nama pemohon..."
                        />
                        <AnimatePresence>
                          {pendudukResults.length > 0 &&
                            !docForm.pendudukId && (
                              <motion.div
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0 }}
                                className="absolute z-50 w-full mt-1 max-h-60 overflow-y-auto bg-[#0F0F0F] border border-primary/30 shadow-2xl backdrop-blur-3xl"
                              >
                                {pendudukResults.map((p) => (
                                  <button
                                    key={p.id}
                                    onClick={() => handleSelectPenduduk(p)}
                                    className="w-full p-6 text-left hover:bg-primary/10 border-b border-white/5 last:border-0 transition-all group flex justify-between items-center"
                                  >
                                    <div>
                                      <div className="text-base font-oswald font-bold text-white group-hover:text-primary transition-colors tracking-wide uppercase">
                                        {p.nama}
                                      </div>
                                      <div className="text-[9px] opacity-40 font-space tracking-widest mt-1">
                                        NIK {p.nikMasked}
                                      </div>
                                    </div>
                                    <div className="text-primary text-[9px] font-space font-black tracking-widest">
                                      Pilih Pemohon
                                    </div>
                                  </button>
                                ))}
                              </motion.div>
                            )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {formStep === 2 && residentData && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-10"
                >
                  <div className="grid grid-cols-2 gap-px bg-white/5 border border-white/5 shadow-2xl">
                    <div className="p-8 bg-white/[0.02] space-y-6">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 bg-primary rounded-none" />
                        <p className="text-[10px] font-space font-black text-primary tracking-[0.3em] uppercase">
                          :: APPLICANT_PROFILER_v4.1
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-space opacity-30 uppercase tracking-widest">
                          :: FULL_NAME
                        </p>
                        <p className="text-2xl font-oswald font-bold tracking-tight text-white uppercase">
                          {residentData.nama}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-space opacity-30 uppercase tracking-widest">
                          :: UNIQUE_IDENTITY_CODE
                        </p>
                        <p className="font-space text-xs font-bold tracking-[0.2em] text-primary">
                          {residentData.nik}
                        </p>
                      </div>
                    </div>
                    <div className="p-8 bg-white/[0.02] space-y-6 border-l border-white/5">
                      <div className="flex items-center gap-3">
                        <div className="w-1.5 h-1.5 bg-primary rounded-none" />
                        <p className="text-[10px] font-space font-black text-primary tracking-[0.3em] uppercase">
                          :: DOMICI_LOCATOR
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-space opacity-30 uppercase tracking-widest">
                          :: PHYSICAL_ADDRESS
                        </p>
                        <p className="text-xs font-oswald leading-relaxed opacity-70 tracking-wide uppercase">
                          {residentData.alamatLengkap || "—"}
                        </p>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[9px] font-space opacity-30 uppercase tracking-widest">
                          :: OCCUPANT_LABOR
                        </p>
                        <p className="text-xs font-oswald font-bold tracking-widest text-white uppercase">
                          {residentData.pekerjaan || "—"}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="p-6 bg-primary/5 border border-primary/20 flex items-center gap-6">
                    <div className="text-2xl opacity-40">⚠️</div>
                    <p className="text-[10px] font-space font-bold text-primary/60 leading-relaxed uppercase tracking-widest">
                      CONFIRM_DATA_VALIDITY: Ensure parameters match legal
                      identification documents before dispatching to pipeline.
                    </p>
                  </div>
                </motion.div>
              )}

              {formStep === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="space-y-10">
                    {Object.entries(
                      (
                        templates.find((t) => t.id === docForm.templateId)
                          ?.dna || []
                      )
                        .filter((f: any) => {
                          const name = f.name.toLowerCase();
                          const label = f.label.toLowerCase();
                          // FILTER OUT REDUNDANT FIELDS
                          return ![
                            "nik",
                            "nama",
                            "nama_lengkap",
                            "nik_pemohon",
                            "nama_pemohon",
                            "tempat_lahir",
                            "tanggal_lahir",
                            "jenis_kelamin",
                            "pekerjaan",
                            "agama",
                            "kewarganegaraan",
                            "alamat",
                          ].some(
                            (term) =>
                              name.includes(term) || label.includes(term),
                          );
                        })
                        .reduce((acc: any, field: DnaField) => {
                          const cat = field.category || "UMUM";
                          if (!acc[cat]) acc[cat] = [];
                          acc[cat].push(field);
                          return acc;
                        }, {}),
                    ).map(([category, fields]: [string, any]) => (
                      <div key={category} className="space-y-8">
                        <div className="flex items-center gap-6">
                          <div className="w-1.5 h-1.5 bg-primary rounded-none" />
                          <h5 className="text-[10px] font-space font-black tracking-[0.4em] text-primary uppercase whitespace-nowrap">
                            :: CATEGORY_{category}
                          </h5>
                          <div className="w-full h-px bg-white/5" />
                        </div>
                        <div className="grid grid-cols-2 gap-x-12 gap-y-8">
                          {fields.map((field: any) => (
                            <div key={field.name} className="space-y-3 group">
                              <label className="text-[10px] font-space font-black text-white/30 tracking-[0.2em] flex justify-between uppercase">
                                :: {field.label}
                                {docForm.dnaValues[field.name] && (
                                  <span className="text-[8px] text-primary opacity-60 font-black">
                                    Terisi otomatis
                                  </span>
                                )}
                              </label>
                              {field.type === "dropdown" ? (
                                <select
                                  value={docForm.dnaValues[field.name] || ""}
                                  onChange={(e) =>
                                    setDocForm((p) => ({
                                      ...p,
                                      dnaValues: {
                                        ...p.dnaValues,
                                        [field.name]: e.target.value,
                                      },
                                    }))
                                  }
                                  className="w-full bg-white/[0.03] border border-white/10 p-4 text-[11px] text-white font-space font-bold tracking-widest outline-none focus:border-primary transition-all rounded-none appearance-none uppercase"
                                >
                                  <option value="">
                                    -- Pilih
                                    {field.label
                                      .toUpperCase()
                                      .replace(/\s/g, "_")}{" "}
                                    --
                                  </option>
                                  {field.options?.map((opt: string) => (
                                    <option
                                      key={opt}
                                      value={opt}
                                      className="bg-[#1A1A1A]"
                                    >
                                      {opt.toUpperCase()}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  type={
                                    field.type === "date"
                                      ? "date"
                                      : field.type === "number"
                                        ? "number"
                                        : "text"
                                  }
                                  value={docForm.dnaValues[field.name] || ""}
                                  onChange={(e) =>
                                    setDocForm((p) => ({
                                      ...p,
                                      dnaValues: {
                                        ...p.dnaValues,
                                        [field.name]: e.target.value,
                                      },
                                    }))
                                  }
                                  className="w-full bg-white/[0.03] border border-white/10 p-4 text-xs text-white font-oswald font-bold tracking-widest outline-none focus:border-primary transition-all rounded-none color-scheme-dark uppercase"
                                  placeholder={`Isi ${field.label}...`}
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                    {/* If all fields are filtered, show a note */}
                    {templates.find((t) => t.id === docForm.templateId)?.dna
                      ?.length > 0 &&
                      Object.keys(
                        (
                          templates.find((t) => t.id === docForm.templateId)
                            ?.dna || []
                        ).filter((f: any) => {
                          const name = f.name.toLowerCase();
                          const label = f.label.toLowerCase();
                          return ![
                            "nik",
                            "nama",
                            "nama_lengkap",
                            "nik_pemohon",
                            "nama_pemohon",
                            "tempat_lahir",
                            "tanggal_lahir",
                            "jenis_kelamin",
                            "pekerjaan",
                            "agama",
                            "kewarganegaraan",
                            "alamat",
                          ].some(
                            (term) =>
                              name.includes(term) || label.includes(term),
                          );
                        }),
                      ).length === 0 && (
                        <div className="p-10 border border-white/5 bg-white/[0.01] text-center">
                          <p className="text-xs opacity-30 italic">
                            Semua field telah terisi secara otomatis dari data
                            kependudukan.
                          </p>
                        </div>
                      )}
                  </div>
                </motion.div>
              )}

              {formStep === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-10"
                >
                  <div className="space-y-8">
                    <div className="p-10 border border-white/5 bg-white/[0.01]">
                      <h4 className="text-[10px] font-space font-black text-primary tracking-[0.5em] mb-10 uppercase text-center">
                        :: RINGKASAN PENGAJUAN
                      </h4>
                      <div className="space-y-6">
                        <div className="flex justify-between border-b border-white/5 pb-4">
                          <span className="text-[10px] font-space text-white/30 uppercase font-black tracking-widest">
                            :: JENIS SURAT
                          </span>
                          <span className="text-sm font-oswald font-black text-primary tracking-widest uppercase">
                            {(
                              templates.find((t) => t.id === docForm.templateId)
                                ?.name || ""
                            ).toUpperCase()}
                          </span>
                        </div>
                        <div className="flex justify-between border-b border-white/5 pb-4">
                          <span className="text-[10px] font-space text-white/30 uppercase font-black tracking-widest">
                            :: NAMA PEMOHON
                          </span>
                          <span className="text-sm font-oswald font-black text-white tracking-widest uppercase">
                            {residentData?.nama}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 text-left">
                      <label className="text-[10px] font-space font-black tracking-[0.3em] text-primary uppercase">
                        :: CATATAN TAMBAHAN
                      </label>
                      <textarea
                        value={docForm.catatan}
                        onChange={(e) =>
                          setDocForm((p) => ({ ...p, catatan: e.target.value }))
                        }
                        className="w-full bg-white/[0.03] border border-white/10 p-5 text-xs text-white font-oswald outline-none focus:border-primary min-h-[120px] tracking-wide"
                        placeholder="Tambahkan catatan jika diperlukan..."
                      />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </FormWizard>
      </Modal>

      {/* 3. Modal Import (Layanan & Master) */}
      <Modal
        variant="elite"
        open={
          modalOpen &&
          (modalType === "IMPORT_LAYANAN" || modalType === "IMPORT_MASTER")
        }
        onClose={() => setModalOpen(false)}
        title={`Sistem Impor Data ${modalType === "IMPORT_MASTER" ? "Master" : "Transaksi"}`}
      >
        <div className="space-y-8 min-w-[500px]">
          {!importResult ? (
            <div className="space-y-6">
              <div className="p-20 border-2 border-dashed border-white/10 rounded-none flex flex-col items-center justify-center gap-6 group hover:border-[#FF7F11]/40 transition-all cursor-pointer relative bg-white/[0.01]">
                <div className="text-7xl group-hover:scale-110 group-hover:-translate-y-2 transition-transform duration-500">
                  📥
                </div>
                <div className="text-center space-y-2">
                  <p className="text-sm font-black text-white tracking-[0.3em] uppercase">
                    Tarik file CSV ke sini
                  </p>
                  <p className="text-[10px] text-white/30 font-['Space_Mono'] uppercase tracking-widest leading-loose">
                    Ukuran maks: 10MB
                    <br />
                    Format: RFC 4180 (.csv)
                  </p>
                </div>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) =>
                    handleImportFile(
                      e,
                      modalType === "IMPORT_MASTER" ? "MASTER" : "LAYANAN",
                    )
                  }
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
              </div>
              <div className="bg-[#FF7F11]/5 p-6 border-l-4 border-[#FF7F11] flex gap-4 items-start">
                <div className="text-xl">⚠️</div>
                <p className="text-[10px] text-[#FF7F11] leading-relaxed font-bold uppercase tracking-wider">
                  Pastikan header file CSV sesuai dengan standar DNA sistem
                  MitraDesa v4.0. Skema data yang tidak cocok akan ditolak
                  secara otomatis oleh mesin validasi.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-10 duration-700">
              <div className="flex items-center gap-6 p-8 bg-emerald-500/10 border-l-8 border-emerald-500">
                <div className="text-5xl">⚡</div>
                <div>
                  <h4 className="text-3xl font-['Bebas_Neue'] text-emerald-400 tracking-tighter">
                    IMPOR SELESAI.
                  </h4>
                  <p className="text-[10px] text-emerald-400/60 font-black uppercase tracking-widest">
                    Pipeline sinkronisasi data berhasil diproses.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="p-8 border border-white/5 bg-white/[0.02]">
                  <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-4">
                    DATA BARU (INSERT)
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-6xl font-['Bebas_Neue'] text-white leading-none">
                      {String(importResult.inserted || 0).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] text-zinc-600 font-bold uppercase">
                      Data
                    </span>
                  </div>
                </div>
                <div className="p-8 border border-white/5 bg-white/[0.02]">
                  <p className="text-[10px] text-zinc-500 uppercase font-black tracking-widest mb-4">
                    DATA DIPERBARUI (UPDATE)
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-6xl font-['Bebas_Neue'] text-[#FF7F11] leading-none">
                      {String(importResult.updated || 0).padStart(2, "0")}
                    </span>
                    <span className="text-[10px] text-zinc-600 font-bold uppercase">
                      Data
                    </span>
                  </div>
                </div>
              </div>

              {importResult.errors?.length > 0 && (
                <div className="p-6 border border-red-500/20 bg-red-500/5 max-h-40 overflow-y-auto">
                  <p className="text-[10px] text-red-500 font-black mb-2 uppercase">
                    Log Kesalahan ({importResult.errors.length})
                  </p>
                  {importResult.errors.map((err: any, i: number) => (
                    <p
                      key={i}
                      className="text-[8px] text-red-400/60 font-mono mb-1"
                    >
                      Line {err.line}: {err.message}
                    </p>
                  ))}
                </div>
              )}

              <Button
                variant="elite"
                className="w-full !py-6 !tracking-[0.4em] font-black"
                onClick={() => setModalOpen(false)}
              >
                KONFIRMASI & TUTUP
              </Button>
            </div>
          )}
        </div>
      </Modal>

      {/* ─── DETAIL DRAWER ─── */}
      <Drawer
        variant="elite"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="RINCIAN SURAT LAYANAN"
        width="w-[600px]"
      >
        {selected && (
          <div className="space-y-12">
            <div className="flex items-center gap-10 pb-12 border-b border-white/5">
              <div className="w-24 h-24 rounded-none bg-white/5 border border-white/10 flex items-center justify-center text-5xl">
                📄
              </div>
              <div className="space-y-4">
                <h3 className="text-5xl font-oswald font-black text-white tracking-tighter leading-none uppercase italic">
                  {selected.template?.name}
                </h3>
                <div className="flex items-center gap-6">
                  <Badge
                    label={selected.status}
                    variant="elite"
                    className="!px-4 !py-1 !text-[10px] font-space tracking-widest"
                  />
                  <span className="text-[10px] font-space font-black opacity-20 tracking-[0.3em]">
                    ID: #{selected.id?.slice(-8).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-12">
              {[
                { label: "NAMA PEMOHON", value: selected.penduduk?.nama },
                { label: "NIK", value: selected.penduduk?.nikMasked },
                { label: "STATUS", value: selected.status },
                {
                  label: "TANGGAL DIBUAT",
                  value: new Date(selected.createdAt).toLocaleString("id-ID"),
                },
                ...(selected.nomorSurat
                  ? [
                      {
                        label: "NOMOR SURAT",
                        value: selected.nomorSurat,
                      },
                    ]
                  : []),
              ].map((i) => (
                <div key={i.label} className="space-y-3 group">
                  <p className="text-[10px] font-space font-black text-primary tracking-[0.3em] uppercase">
                    :: {i.label}
                  </p>
                  <p className="text-xl font-oswald font-bold text-white tracking-wider uppercase">
                    {i.value || "—"}
                  </p>
                </div>
              ))}
            </div>

            {/* DISPLAY DNA DATA IF EXISTS */}
            {selected.data?.dna &&
              Object.keys(selected.data.dna).length > 0 && (
                <div className="p-10 bg-white/[0.02] border border-white/5 rounded-none space-y-10">
                  <p className="text-[10px] font-space font-black tracking-[0.5em] text-white/20 uppercase text-center">
                    :: DATA DINAMIS SURAT
                  </p>
                  <div className="grid grid-cols-2 gap-10">
                    {Object.entries(selected.data.dna).map(([key, val]) => (
                      <div key={key} className="space-y-1.5">
                        <p className="text-[10px] text-primary uppercase font-space font-black tracking-widest opacity-60">
                          :: {key.toUpperCase()}
                        </p>
                        <p className="text-xl font-oswald font-bold text-white uppercase tracking-tight">
                          {String(val)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="space-y-6 pt-12 border-t border-white/5">
              <p className="text-[10px] font-space font-black tracking-[0.5em] text-center text-white/10 uppercase mb-6">
                :: AKSI LAYANAN
              </p>

              {selected.generatedDocument && (
                <Button
                  variant="elite"
                  className="w-full !py-6 !bg-primary/10 !text-primary border-primary/20 font-space font-black tracking-[0.2em] text-[10px]"
                  onClick={async () => {
                    setWorkflowLoading(true);
                    const res = await documentApi.getUrl(
                      user?.tenantId!,
                      selected.id,
                    );
                    if (res.success && (res as any).data?.downloadUrl)
                      window.open((res as any).data.downloadUrl, "_blank");
                    setWorkflowLoading(false);
                  }}
                >
                  Unduh Dokumen PDF
                </Button>
              )}

              <div className="flex gap-6">
                {selected.status === "DRAFT" && (
                  <Button
                    variant="elite"
                    className="w-full !py-8 font-space font-black tracking-[0.3em] uppercase transition-all hover:!bg-primary hover:!text-white"
                    onClick={() => handleWorkflow("SUBMIT")}
                    loading={workflowLoading}
                  >
                    Kirim untuk Verifikasi
                  </Button>
                )}
                {selected.status === "VERIFIKASI" &&
                  (user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && (
                    <div className="flex flex-col w-full gap-6">
                      <Button
                        variant="elite"
                        className="w-full !py-6 !bg-emerald-500/10 !text-emerald-400 border-emerald-500/20 font-space font-black tracking-[0.2em]"
                        onClick={() => handleWorkflow("VERIFY")}
                        loading={workflowLoading}
                      >
                        Setujui Verifikasi
                      </Button>
                      <Button
                        variant="elite"
                        className="w-full !py-6 !bg-red-500/10 !text-red-400 border-red-500/20 font-space font-black tracking-[0.2em]"
                        onClick={() => setRejectionModal(true)}
                      >
                        Tolak Pengajuan
                      </Button>
                    </div>
                  )}
                {selected.status === "VERIFIKASI" &&
                  user?.role === "SUPER_ADMIN" && (
                    <Button
                      variant="elite"
                      className="w-full !py-10 !bg-primary !text-white shadow-[0_0_50px_rgba(255,127,17,0.3)] font-space font-black tracking-[0.4em] text-sm"
                      onClick={() => handleWorkflow("APPROVE")}
                      loading={workflowLoading}
                    >
                      Terbitkan Nomor Surat
                    </Button>
                  )}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        variant="elite"
        open={rejectionModal}
        onClose={() => setRejectionModal(false)}
        title="Alasan Penolakan"
      >
        <div className="space-y-10 min-w-[500px]">
          <div className="space-y-4">
            <label className="text-[10px] font-space font-black tracking-[0.3em] text-primary uppercase">
              :: TULIS ALASAN PENOLAKAN
            </label>
            <textarea
              value={rejectionText}
              onChange={(e) => setRejectionText(e.target.value)}
              className="w-full bg-white/[0.03] border border-white/10 p-6 text-sm text-white font-oswald outline-none focus:border-red-500 transition-all min-h-[150px] tracking-wide"
              placeholder="Tuliskan alasan penolakan..."
            />
          </div>
          <Button
            variant="elite"
            className="w-full !py-6 !bg-red-500/10 !text-red-500 !border-red-500/20 font-space font-black tracking-[0.4em]"
            onClick={() => handleWorkflow("REJECT")}
            loading={workflowLoading}
          >
            Konfirmasi Penolakan
          </Button>
        </div>
      </Modal>
    </motion.div>
  );
}
