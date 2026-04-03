import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Card, Table, Drawer, Modal } from "@/components/ui/index";
import { pendudukApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";
import Papa from "papaparse";

// ─── TYPES ───────────────────────────────────────────────────────────────────
interface PendudukRow {
  id: string;
  nama: string;
  nik?: string;
  nikMasked: string;
  nomorKK?: string;
  jenisKelamin?: string;
  tempatLahir?: string;
  tanggalLahir: string;
  statusHubunganKeluarga?: string;
  statusPerkawinan?: string;
  agama?: string;
  pendidikan?: string;
  pekerjaan?: string;
  kewarganegaraan?: string;
  rt?: string;
  rw?: string;
  dusun?: string;
  desa?: string;
  kecamatan?: string;
  kabupaten?: string;
  provinsi?: string;
  // Socio-economic
  pendapatanBulanan?: string;
  suku?: string;
  kepemilikanRumah?: string;
  luasRumah?: string;
  jumlahLantai?: string;
  jenisLantai?: string;
  jenisDinding?: string;
  jenisAtap?: string;
  kepemilikanTanah?: string;
  luasTanah?: string;
  penerangan?: string;
  energiMasak?: string;
  mck?: string;
  sumberAir?: string;
  // Welfare
  bantuanSosial?: string;
  bantuanExtra?: string;
  bpjsKesehatan?: string;
  bpjsKetenagakerjaan?: string;
  kepemilikanAset?: string;
  kondisiFisik?: string;
  namaIbu?: string;
  namaAyah?: string;
  golonganDarah?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface Stats {
  totalPenduduk: number;
  totalKeluarga: number;
  usia: { anak: number; dewasa: number; lansia: number };
}

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const GENDER_FILTERS = [
  { label: "Semua", value: "ALL" },
  { label: "Laki-Laki", value: "Laki-Laki" },
  { label: "Perempuan", value: "Perempuan" },
];
const DUSUN_LIST = ["Dusun I", "Dusun II", "Dusun III"];
const AGAMA_LIST = [
  "Islam",
  "Kristen",
  "Katolik",
  "Hindu",
  "Buddha",
  "Konghucu",
];
const PENDIDIKAN_LIST = [
  "Tidak/Belum Sekolah",
  "SD/Sederajat",
  "SMP/Sederajat",
  "SMA/Sederajat",
  "D1",
  "D2",
  "D3",
  "S1",
  "S2",
  "S3",
];
const STATUS_KAWIN_LIST = ["Belum Kawin", "Kawin", "Cerai Hidup", "Cerai Mati"];
const GOLONGAN_DARAH_LIST = [
  "A",
  "B",
  "AB",
  "O",
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
  "Tidak Tahu",
];

// ─── COLUMN MAPPING HELPERS ──────────────────────────────────────────────────
const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

const COLUMN_ALIASES: Record<string, string[]> = {
  provinsi: ["provinsi", "province"],
  kabupaten: ["kabupaten", "kota", "regency", "city"],
  kecamatan: ["kecamatan", "district"],
  desa: ["desa", "kelurahan", "village"],
  dusun: ["dusun", "lingkungan", "hamlet"],
  rt: ["rt", "rukun tetangga"],
  nama: ["nama", "nama lengkap", "name", "fullname", "nama_penduduk"],
  jenisKelamin: ["jenis kelamin", "jk", "l/p", "gender", "sex"],
  statusHubunganKeluarga: [
    "status hubungan keluarga",
    "hub keluarga",
    "shdk",
    "status_dalam_kk",
  ],
  nomorKK: ["nomor kk", "no kk", "nkk", "no_kk"],
  nik: ["nik", "nomor induk kependudukan", "id_penduduk"],
  statusPerkawinan: [
    "status perkawinan",
    "status kawin",
    "marital status",
    "status_perkawinan",
  ],
  tempatLahir: ["tempat lahir", "tmp lahir", "pob", "tempat_lahir"],
  tanggalLahir: ["tanggal lahir", "tgl lahir", "dob", "tanggal_lahir"],
  pendidikan: ["pendidikan", "pendidikan terakhir", "education"],
  pekerjaan: ["pekerjaan", "profesi", "occupation", "job"],
  pendapatanBulanan: [
    "pendapatan",
    "penghasilan",
    "income",
    "pendapatan_bulan",
  ],
  agama: ["agama", "religion"],
  suku: ["suku", "etnis", "tribe"],
  kepemilikanRumah: ["kepemilikan rumah", "status rumah", "home ownership"],
  luasRumah: ["luas rumah", "house area"],
  jumlahLantai: ["jumlah lantai", "floors"],
  jenisLantai: ["jenis lantai", "floor type"],
  jenisDinding: ["jenis dinding", "wall type"],
  jenisAtap: ["jenis atap", "roof type"],
  kepemilikanTanah: ["kepemilikan tanah", "land ownership"],
  luasTanah: ["luas tanah", "land area"],
  penerangan: ["penerangan", "listrik", "lighting"],
  energiMasak: [
    "energi masak",
    "bahan bakar masak",
    "cooking energy",
    "sumber_energi_masak",
  ],
  mck: ["mck", "sanitasi", "toilet"],
  sumberAir: ["sumber air", "air bersih", "water source"],
  bantuanSosial: ["bantuan sosial", "bansos", "social assistance"],
  bantuanExtra: ["bantuan extra", "bantuan tambahan"],
  bpjsKesehatan: ["bpjs kesehatan", "kis"],
  bpjsKetenagakerjaan: ["bpjs ketenagakerjaan", "jamsostek"],
  kepemilikanAset: ["kepemilikan aset", "aset", "assets"],
  kondisiFisik: ["kondisi fisik", "disabilitas", "physical condition"],
  namaIbu: ["nama ibu", "mother name"],
  namaAyah: ["nama ayah", "nama bapak", "father name"],
  golonganDarah: ["golongan darah", "goldar", "blood type"],
};

// ─── TOAST ───────────────────────────────────────────────────────────────────
function Toast({
  message,
  type,
  onClose,
}: {
  message: string;
  type: "success" | "error";
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [onClose]);
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className={`fixed bottom-10 right-10 z-[100] px-10 py-5 rounded-none shadow-2xl text-[10px] font-space font-black tracking-[0.2em] flex items-center gap-6 border ${type === "success" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`}
    >
      <div
        className={`w-8 h-8 flex items-center justify-center border ${type === "success" ? "border-emerald-500/20 bg-emerald-500/5" : "border-red-500/20 bg-red-500/5"}`}
      >
        {type === "success" ? "✓" : "✕"}
      </div>
      <span className="uppercase">{message}</span>
    </motion.div>
  );
}

// ─── SKELETON ────────────────────────────────────────────────────────────────
function TableSkeleton({
  rows = 8,
  cols = 5,
}: {
  rows?: number;
  cols?: number;
}) {
  return (
    <div className="space-y-4 p-10 bg-card rounded-none border border-border">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-8 animate-pulse">
          {Array.from({ length: cols }).map((_, c) => (
            <div
              key={c}
              className={`h-10 bg-white/5 rounded-none ${c === 1 ? "flex-[2]" : "flex-1"}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

// ─── DRAWER SECTION ──────────────────────────────────────────────────────────
function DetailSection({
  title,
  icon,
  items,
}: {
  title: string;
  icon: string;
  items: { label: string; value?: string | number | null }[];
}) {
  const validItems = items.filter(
    (i) => i.value != null && i.value !== "" && i.value !== "-",
  );
  if (validItems.length === 0) return null;
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-6 border-b border-white/5 pb-6">
        <span className="text-primary font-oswald text-xl">{icon}</span>
        <h4 className="text-xs font-oswald font-black text-white/40 tracking-[0.5em] uppercase">
          {title}
        </h4>
      </div>
      <div className="grid grid-cols-2 gap-x-16 gap-y-10">
        {validItems.map(({ label, value }) => (
          <div
            key={label}
            className={`${label === "Alamat" || label === "Kondisi Fisik" || label === "Sumber Penghasilan" ? "col-span-2" : ""}`}
          >
            <dt className="text-[10px] font-space font-black text-primary tracking-[0.3em] uppercase mb-3 opacity-60">
              {label}
            </dt>
            <dd className="text-2xl font-oswald text-white tracking-widest uppercase">
              {String(value)}
            </dd>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export function PendudukPage() {
  const user = getUser();
  const [data, setData] = useState<PendudukRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<PendudukRow | null>(null);
  const [detailData, setDetailData] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [stats, setStats] = useState<Stats | null>(null);
  const [dbStatus, setDbStatus] = useState<"SYNCING" | "CONNECTED" | "ERROR">(
    "SYNCING",
  );
  const [pageError, setPageError] = useState("");
  const [statsLoading, setStatsLoading] = useState(false);
  const [genderFilter, setGenderFilter] = useState("ALL");
  const [dusunFilter, setDusunFilter] = useState("Semua");
  const [agamaFilter, setAgamaFilter] = useState("Semua");
  const [pendidikanFilter, setPendidikanFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState("Semua");
  const [showFilters, setShowFilters] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [importLogs, setImportLogs] = useState<string[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editId, setEditId] = useState("");
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [deleteId, setDeleteId] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [viewPreset, setViewPreset] = useState<"SMART" | "FULL">("SMART");
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);
  const [wilayahList, setWilayahList] = useState<any[]>([]);
  const [pekerjaanList, setPekerjaanList] = useState<any[]>([]);

  const [truncateModal, setTruncateModal] = useState(false);
  const [truncateConfirm, setTruncateConfirm] = useState("");
  const [truncating, setTruncating] = useState(false);

  const [formData, setFormData] = useState<any>({
    provinsi: "Nusa Tenggara Barat",
    kabupaten: "Lombok Timur",
    kecamatan: "Pringgabaya",
    desa: "Seruni Mumbul",
    dusun: "",
    rt: "",
    nama: "",
    jenisKelamin: "",
    statusHubunganKeluarga: "",
    nomorKK: "",
    nik: "",
    statusPerkawinan: "",
    tempatLahir: "",
    tanggalLahir: "",
    pendidikan: "",
    pekerjaan: "",
    pendapatanBulanan: "",
    agama: "",
    suku: "",
    kewarganegaraan: "WNI",
    kepemilikanRumah: "",
    luasRumah: "",
    jumlahLantai: "",
    jenisLantai: "",
    jenisDinding: "",
    jenisAtap: "",
    kepemilikanTanah: "",
    luasTanah: "",
    penerangan: "",
    energiMasak: "",
    mck: "",
    sumberAir: "",
    bantuanSosial: "",
    bantuanExtra: "",
    bpjsKesehatan: "",
    bpjsKetenagakerjaan: "",
    kepemilikanAset: "",
    kondisiFisik: "",
    namaIbu: "",
    namaAyah: "",
    golonganDarah: "",
  });

  const updateForm = (field: string, value: string) =>
    setFormData((prev: any) => ({ ...prev, [field]: value }));

  const limit = 20;
  const showToast = (message: string, type: "success" | "error" = "success") =>
    setToast({ message, type });

  const fetchData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setPageError("");
    const filters: any = {};
    if (genderFilter !== "ALL") filters.jenisKelamin = genderFilter;
    if (dusunFilter !== "Semua") filters.dusun = dusunFilter;
    if (agamaFilter !== "Semua") filters.agama = agamaFilter;
    if (pendidikanFilter !== "Semua") filters.pendidikan = pendidikanFilter;
    if (statusFilter !== "Semua") filters.statusPerkawinan = statusFilter;

    try {
      const res = await pendudukApi.list(
        user.tenantId,
        search || undefined,
        page,
        limit,
        filters,
      );
      if (res.success) {
        setData((res as any).data.data ?? []);
        setTotal((res as any).data.total ?? 0);
        setDbStatus("CONNECTED");
      } else {
        setDbStatus("ERROR");
        setPageError(res.message || "Data penduduk belum dapat dimuat.");
      }
    } catch (err) {
      setDbStatus("ERROR");
      setPageError(
        err instanceof Error
          ? err.message
          : "Data penduduk belum dapat dimuat.",
      );
    }
    setLoading(false);
  }, [
    page,
    search,
    user?.tenantId,
    genderFilter,
    dusunFilter,
    agamaFilter,
    pendidikanFilter,
    statusFilter,
  ]);

  const fetchStats = useCallback(async () => {
    if (!user) return;
    setStatsLoading(true);
    try {
      const res = await pendudukApi.stats(user.tenantId);
      if (res.success) {
        setStats(res.data as Stats);
        setDbStatus("CONNECTED");
      } else {
        setDbStatus("ERROR");
        setPageError(res.message || "Ringkasan data belum dapat dimuat.");
      }
    } catch (err) {
      setDbStatus("ERROR");
      setPageError(
        err instanceof Error
          ? err.message
          : "Ringkasan data belum dapat dimuat.",
      );
    }
    setStatsLoading(false);
  }, [user?.tenantId]);

  const fetchRefs = useCallback(async () => {
    if (!user) return;
    try {
      const [wRes, pRes] = await Promise.all([
        pendudukApi.wilayahList(user.tenantId),
        pendudukApi.pekerjaanList(),
      ]);
      if (wRes.success) setWilayahList(wRes.data || []);
      if (pRes.success) setPekerjaanList(pRes.data || []);
      if (!wRes.success || !pRes.success) {
        setPageError("Referensi wilayah/pekerjaan belum lengkap dimuat.");
      }
    } catch (err) {
      setPageError(
        err instanceof Error
          ? err.message
          : "Referensi wilayah/pekerjaan belum dapat dimuat.",
      );
    }
  }, [user?.tenantId]);

  useEffect(() => {
    fetchData();
  }, [
    page,
    genderFilter,
    dusunFilter,
    agamaFilter,
    pendidikanFilter,
    statusFilter,
    fetchData,
  ]);
  useEffect(() => {
    fetchStats();
    fetchRefs();
  }, [fetchStats, fetchRefs]);
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchData();
    }, 500);
    return () => clearTimeout(timer);
  }, [search, fetchData]);

  const handleRowClick = async (row: PendudukRow) => {
    if (!user) return;
    setSelected(row);
    setDrawerOpen(true);
    setDetailData(null);
    setDetailLoading(true);
    try {
      const res = await pendudukApi.get(user.tenantId, row.id, user.role);
      if (res.success) {
        setDetailData((res as any).data);
      } else {
        showToast(res.message || "Gagal memuat detail penduduk.", "error");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memuat detail penduduk.",
        "error",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setEditId("");
    setCreateError("");
    setFormData({
      provinsi: "Nusa Tenggara Barat",
      kabupaten: "Lombok Timur",
      kecamatan: "Pringgabaya",
      desa: "Seruni Mumbul",
      dusun: "",
      rt: "",
      nama: "",
      jenisKelamin: "",
      statusHubunganKeluarga: "",
      nomorKK: "",
      nik: "",
      statusPerkawinan: "",
      tempatLahir: "",
      tanggalLahir: "",
      pendidikan: "",
      pekerjaan: "",
      pendapatanBulanan: "",
      agama: "",
      suku: "",
      kewarganegaraan: "WNI",
      kepemilikanRumah: "",
      luasRumah: "",
      jumlahLantai: "",
      jenisLantai: "",
      jenisDinding: "",
      jenisAtap: "",
      kepemilikanTanah: "",
      luasTanah: "",
      penerangan: "",
      energiMasak: "",
      mck: "",
      sumberAir: "",
      bantuanSosial: "",
      bantuanExtra: "",
      bpjsKesehatan: "",
      bpjsKetenagakerjaan: "",
      kepemilikanAset: "",
      kondisiFisik: "",
      namaIbu: "",
      namaAyah: "",
      golonganDarah: "",
    });
    setCreateOpen(true);
  };

  const openEditModal = () => {
    if (!selected) return;
    setIsEditing(true);
    setEditId(selected.id);
    setCreateError("");
    const d = detailData || selected;
    setFormData({ ...d, nik: d.nik || d.nikFull });
    setCreateOpen(true);
    setDrawerOpen(false);
  };

  const handleCreate = async () => {
    if (!user) return;
    if (!formData.nama || formData.nama.length < 3) {
      setCreateError("Nama wajib diisi (min 3 karakter)");
      return;
    }
    if (!isEditing && !/^\d{16}$/.test(formData.nik)) {
      setCreateError("NIK harus 16 digit angka");
      return;
    }

    setCreating(true);
    try {
      let res: any;
      if (isEditing) {
        const { nik: _nik, ...editFields } = formData;
        res = await pendudukApi.update({
          tenantId: user.tenantId,
          id: editId,
          updatedBy: user.id,
          ...editFields,
        });
      } else {
        res = await pendudukApi.create({
          tenantId: user.tenantId,
          createdBy: user.id,
          ...formData,
        });
      }
      if (!res.success) {
        setCreateError(res.message || "Terjadi kesalahan saat menyimpan data");
        return;
      }
      setCreateOpen(false);
      showToast(
        isEditing
          ? "Data berhasil diperbarui"
          : "Data baru berhasil ditambahkan",
      );
      fetchData();
      fetchStats();
    } catch (err) {
      setCreateError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menyimpan data",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!user || !deleteId) return;
    setDeleting(true);
    try {
      const res = await pendudukApi.delete(user.tenantId, deleteId, user.id);
      if (res.success) {
        setDeleteModal(false);
        setDrawerOpen(false);
        showToast("Data penduduk berhasil dihapus");
        fetchData();
        fetchStats();
      } else {
        showToast(res.message || "Gagal menghapus data penduduk.", "error");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus data penduduk.",
        "error",
      );
    } finally {
      setDeleting(false);
    }
  };

  const handleTruncate = async () => {
    if (!user || truncateConfirm !== "HAPUS SEMUA DATA") return;
    setTruncating(true);
    try {
      const res = await pendudukApi.truncate(user.tenantId, user.id);
      if (res.success) {
        setTruncateModal(false);
        setTruncateConfirm("");
        showToast("Seluruh database penduduk telah dibersihkan.");
        fetchData();
        fetchStats();
      } else {
        showToast(
          res.message || "Gagal menghapus seluruh data penduduk.",
          "error",
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Gagal menghapus seluruh data penduduk.",
        "error",
      );
    } finally {
      setTruncating(false);
    }
  };

  const handleExport = async () => {
    if (!user) return;
    showToast("Memulai proses export database...");
    try {
      const res = await pendudukApi.exportCsv(user.tenantId);
      if (res.success && typeof res.data === "string") {
        const blob = new Blob(["\uFEFF" + res.data], {
          type: "text/csv;charset=utf-8;",
        });
        const a = document.createElement("a");
        a.href = URL.createObjectURL(blob);
        a.download = `Data_Penduduk_${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        showToast("Export data penduduk berhasil.");
      } else {
        showToast(
          (res as any).message || "Gagal export data penduduk.",
          "error",
        );
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal export data penduduk.",
        "error",
      );
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setImportLoading(true);
    setImportLogs(["Membaca file CSV...", `Filename: ${file.name}`]);

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const csvHeaders = results.meta.fields || [];
          const mapping: Record<string, string> = {};
          const logs: string[] = [];

          // Fuzzy Mapping Logic
          Object.keys(COLUMN_ALIASES).forEach((internalKey) => {
            const aliases = COLUMN_ALIASES[internalKey];
            const normalizedAliases = aliases.map(normalize);

            const match = csvHeaders.find((h) =>
              normalizedAliases.includes(normalize(h)),
            );
            if (match) {
              mapping[match] = internalKey;
              logs.push(`✅ MATCH: [${match}] -> ${internalKey}`);
            }
          });

          if (
            !csvHeaders.some((h) => normalize(h).includes("nik")) &&
            !csvHeaders.some((h) => normalize(h).includes("nama"))
          ) {
            setImportLogs((prev) => [
              ...prev,
              "❌ ERROR: Kolom NIK atau NAMA tidak ditemukan. Harap pastikan header CSV sesuai.",
            ]);
            showToast(
              "Kolom NIK atau nama tidak ditemukan pada file CSV.",
              "error",
            );
            setImportLoading(false);
            return;
          }

          setImportLogs((prev) => [
            ...prev,
            ...logs,
            `Memproses ${results.data.length} baris data...`,
          ]);

          // Transform Data
          const transformedData = results.data.map((row: any) => {
            const newRow: any = {};
            Object.keys(row).forEach((csvKey) => {
              const internalKey = mapping[csvKey];
              if (internalKey) {
                newRow[internalKey] = row[csvKey];
              }
            });
            return newRow;
          });

          const res = await pendudukApi.importBulk(
            user.tenantId,
            user.id,
            transformedData,
          );
          if (res.success) {
            const d = (res as any).data;
            setImportLogs((prev) => [
              ...prev,
              `✅ Berhasil sinkronisasi ${d.totalProcessed} baris.`,
              `- Baru: ${d.createdCount}`,
              `- Update: ${d.updatedCount}`,
            ]);
            showToast("Impor data penduduk berhasil diproses.");
            fetchData();
            fetchStats();
          } else {
            setImportLogs((prev) => [...prev, `❌ Gagal: ${res.message}`]);
            showToast(res.message || "Impor data penduduk gagal.", "error");
          }
        } catch (err: any) {
          setImportLogs((prev) => [...prev, `❌ Error: ${err.message}`]);
          showToast(err.message || "Impor data penduduk gagal.", "error");
        } finally {
          setImportLoading(false);
        }
      },
    });
  };

  const masterColumns = [
    { key: "provinsi", header: "PROVINSI", hidden: true },
    { key: "kabupaten", header: "KABUPATEN", hidden: true },
    { key: "kecamatan", header: "KECAMATAN", hidden: true },
    { key: "desa", header: "DESA", hidden: true },
    {
      key: "dusun",
      header: "DUSUN",
      render: (r: PendudukRow) => (
        <span className="font-space text-[9px] text-white/40 whitespace-nowrap uppercase tracking-widest">
          {r.dusun}
        </span>
      ),
    },
    {
      key: "rt",
      header: "RT",
      render: (r: PendudukRow) => (
        <span className="font-space text-[9px] text-white/40 whitespace-nowrap uppercase tracking-widest">
          {r.rt}
        </span>
      ),
    },
    {
      key: "nama",
      header: "NAMA",
      render: (r: PendudukRow) => (
        <div className="font-oswald text-sm tracking-widest text-white whitespace-nowrap uppercase">
          {r.nama}
        </div>
      ),
    },
    {
      key: "jenisKelamin",
      header: "GENDER",
      render: (r: PendudukRow) => (
        <span className="font-space text-[9px] text-primary/60 font-black">
          {r.jenisKelamin?.charAt(0) || "-"}
        </span>
      ),
    },
    { key: "statusHubunganKeluarga", header: "RELATION", hidden: true },
    {
      key: "nomorKK",
      header: "NO_KK",
      render: (r: PendudukRow) => (
        <span className="font-space text-[9px] text-white/40 whitespace-nowrap tracking-tighter">
          {r.nomorKK ?? "-"}
        </span>
      ),
    },
    {
      key: "nikMasked",
      header: "NIK",
      render: (r: PendudukRow) => (
        <span className="font-space text-[10px] text-primary font-black whitespace-nowrap tracking-widest">
          {r.nikMasked}
        </span>
      ),
    },
    { key: "statusPerkawinan", header: "MARITAL", hidden: true },
    {
      key: "tempatLahir",
      header: "POB",
      render: (r: PendudukRow) => (
        <span className="font-space text-[9px] text-white/30 whitespace-nowrap uppercase">
          {r.tempatLahir}
        </span>
      ),
    },
    {
      key: "tanggalLahir",
      header: "DOB",
      render: (r: PendudukRow) => (
        <span className="font-space text-[9px] text-white/30 whitespace-nowrap uppercase">
          {r.tanggalLahir}
        </span>
      ),
    },
    { key: "pendidikan", header: "EDU", hidden: true },
    {
      key: "pekerjaan",
      header: "JOB",
      render: (r: PendudukRow) => (
        <span className="font-space text-[9px] text-white/30 whitespace-nowrap uppercase tracking-wide">
          {r.pekerjaan || "-"}
        </span>
      ),
    },
    { key: "pendapatanBulanan", header: "INCOME", hidden: true },
    { key: "agama", header: "RELIGION", hidden: true },
    { key: "suku", header: "TRIBE", hidden: true },
    { key: "kepemilikanRumah", header: "HOUSE", hidden: true },
    { key: "luasRumah", header: "AREA", hidden: true },
    { key: "jumlahLantai", header: "FLOORS", hidden: true },
    { key: "jenisLantai", header: "FLOOR_TYPE", hidden: true },
    { key: "jenisDinding", header: "WALL_TYPE", hidden: true },
    { key: "jenisAtap", header: "ROOF_TYPE", hidden: true },
    { key: "kepemilikanTanah", header: "LAND", hidden: true },
    { key: "luasTanah", header: "LAND_AREA", hidden: true },
    { key: "penerangan", header: "LIGHTING", hidden: true },
    { key: "energiMasak", header: "FUEL", hidden: true },
    { key: "mck", header: "CH", hidden: true },
    { key: "sumberAir", header: "WATER", hidden: true },
    { key: "bantuanSosial", header: "SOCIAL", hidden: true },
    { key: "bantuanExtra", header: "EXTRA", hidden: true },
    { key: "bpjsKesehatan", header: "BPJS_H", hidden: true },
    { key: "bpjsKetenagakerjaan", header: "BPJS_K", hidden: true },
    { key: "kepemilikanAset", header: "ASSET", hidden: true },
    { key: "kondisiFisik", header: "PHYSICAL", hidden: true },
    { key: "namaIbu", header: "MOTHER", hidden: true },
    { key: "namaAyah", header: "FATHER", hidden: true },
    { key: "golonganDarah", header: "BLOOD", hidden: true },
  ];

  const columns =
    viewPreset === "SMART"
      ? masterColumns.filter((c) => !c.hidden)
      : masterColumns;

  const totalPages = Math.ceil(total / limit);
  const startNo = (page - 1) * limit;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-10 pb-20"
    >
      <AnimatePresence>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          {
            label: "Total Populasi",
            value: stats?.totalPenduduk ?? "—",
            trend: "Jiwa",
          },
          {
            label: "Total Keluarga",
            value: stats?.totalKeluarga ?? "—",
            trend: "KK",
          },
          {
            label: "Usia Anak",
            value: stats?.usia?.anak ?? "—",
            trend: "Jiwa",
          },
          {
            label: "Lanjut Usia",
            value: stats?.usia?.lansia ?? "—",
            trend: "Jiwa",
          },
        ].map((s, i) => (
          <Card
            key={s.label}
            variant="elite"
            className="!p-8 group hover:bg-white/[0.02] transition-colors relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-1 h-0 group-hover:h-full bg-primary transition-all duration-500" />
            <div className="flex justify-between items-start mb-8">
              <div className="text-[10px] font-space text-primary font-black tracking-[0.2em] uppercase">
                {s.label}
              </div>
              <div className="w-8 h-8 flex items-center justify-center border border-white/5 bg-white/[0.02] text-[8px] font-space text-white/20 uppercase">
                {s.trend}
              </div>
            </div>
            <div className="text-5xl font-oswald font-bold text-white tracking-tighter leading-none mb-6">
              {statsLoading ? (
                <motion.span
                  animate={{ opacity: [0.2, 0.5, 0.2] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  ---
                </motion.span>
              ) : (
                s.value
              )}
            </div>
            <div className="flex items-center gap-4">
              <div className="h-1 bg-white/5 flex-1 relative overflow-hidden">
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: 0 }}
                  transition={{
                    duration: 1.5,
                    delay: i * 0.1,
                    ease: "circOut",
                  }}
                  className="h-full bg-primary w-1/3"
                />
              </div>
              <div className="text-[8px] font-space text-white/10 tracking-widest">
                Sinkron aktif
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-col md:flex-row items-end justify-between gap-8 border-b border-white/5 pb-10">
        <div className="space-y-6">
          <Button
            variant="elite"
            className="!bg-white/5 !text-white/40 !text-[9px] !py-2 !px-5 font-space tracking-[0.2em]"
            onClick={() => (window.location.href = "/")}
          >
            Kembali ke Beranda
          </Button>
          <div className="space-y-2">
            <h2 className="text-6xl font-oswald font-bold tracking-tighter leading-none uppercase">
              Data <span className="text-primary italic">Penduduk.</span>
            </h2>
            <div className="text-[10px] font-space tracking-[0.4em] text-white/20 uppercase flex items-center gap-3">
              <span className="w-2 h-2 bg-primary animate-pulse" />
              {total} Data Terverifikasi
            </div>
            <div
              className={`text-[10px] font-space tracking-[0.3em] uppercase ${
                dbStatus === "CONNECTED"
                  ? "text-emerald-600"
                  : dbStatus === "ERROR"
                    ? "text-red-600"
                    : "text-amber-600"
              }`}
            >
              DB_{dbStatus}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-4">
          <Button
            variant="danger"
            onClick={() => setTruncateModal(true)}
            className="!text-[9px] !bg-red-500/10 !text-red-400 !border-red-500/20 font-space tracking-widest px-6 uppercase"
          >
            Hapus Semua Data
          </Button>
          <div className="w-[1px] h-12 bg-white/5 mx-2" />
          <Button
            variant="elite"
            onClick={() => setImportOpen(true)}
            className="!bg-white/5 !text-white/40 !text-[9px] font-space tracking-widest px-6 uppercase"
          >
            Impor CSV
          </Button>
          <Button
            variant="elite"
            onClick={handleExport}
            className="!bg-white/5 !text-white/40 !text-[9px] font-space tracking-widest px-6 uppercase"
          >
            Ekspor CSV
          </Button>
          <Button
            variant="elite"
            onClick={openCreateModal}
            className="!text-[9px] font-space tracking-widest px-8 !bg-primary !text-black border-none hover:bg-primary/90 uppercase"
          >
            + Tambah Warga
          </Button>
        </div>
      </div>

      {pageError && (
        <div className="px-5 py-4 border border-[#f3b3b3] bg-[#fff3f3] text-[#8a1f1f] text-sm">
          {pageError}
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-6">
        <div className="flex-1 relative group">
          <div className="absolute left-6 top-1/2 -translate-y-1/2 text-primary/40 font-space text-xs">
            Cari:
          </div>
          <input
            type="search"
            placeholder="Cari nama, NIK, atau KK..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-card border border-border px-24 py-5 text-sm font-space tracking-[0.2em] outline-none focus:border-primary/40 transition-all text-white placeholder:text-white/5 uppercase"
          />
        </div>
        <div className="flex bg-card border border-border p-1 shrink-0">
          <button
            onClick={() => setViewPreset("SMART")}
            className={`px-8 py-2 text-[9px] font-space font-black tracking-[0.2em] transition-all uppercase ${viewPreset === "SMART" ? "bg-primary text-black" : "text-white/20 hover:text-white hover:bg-white/5"}`}
          >
            Tampilan Ringkas
          </button>
          <button
            onClick={() => setViewPreset("FULL")}
            className={`px-8 py-2 text-[9px] font-space font-black tracking-[0.2em] transition-all uppercase ${viewPreset === "FULL" ? "bg-primary text-black" : "text-white/20 hover:text-white hover:bg-white/5"}`}
          >
            Semua Data
          </button>
        </div>
        <Button
          variant="elite"
          onClick={() => setShowFilters(!showFilters)}
          className={`!px-10 !text-[9px] font-space tracking-widest uppercase ${showFilters ? "!bg-primary !text-black" : "!bg-white/5 !text-white/40"}`}
        >
          {showFilters ? "Tutup Filter" : "Buka Filter"}
        </Button>
      </div>

      <AnimatePresence>
        {showFilters && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <Card variant="elite" className="!p-10 !bg-card border-primary/20">
              <div className="grid grid-cols-2 md:grid-cols-5 gap-10">
                {[
                  {
                    label: "Jenis Kelamin",
                    value: genderFilter,
                    setter: setGenderFilter,
                    options: GENDER_FILTERS,
                  },
                  {
                    label: "Dusun",
                    value: dusunFilter,
                    setter: setDusunFilter,
                    options: ["Semua", ...DUSUN_LIST].map((d) => ({
                      label: d,
                      value: d,
                    })),
                  },
                  {
                    label: "Agama",
                    value: agamaFilter,
                    setter: setAgamaFilter,
                    options: ["Semua", ...AGAMA_LIST].map((a) => ({
                      label: a,
                      value: a,
                    })),
                  },
                  {
                    label: "Pendidikan",
                    value: pendidikanFilter,
                    setter: setPendidikanFilter,
                    options: ["Semua", ...PENDIDIKAN_LIST].map((p) => ({
                      label: p,
                      value: p,
                    })),
                  },
                  {
                    label: "Status Kawin",
                    value: statusFilter,
                    setter: setStatusFilter,
                    options: ["Semua", ...STATUS_KAWIN_LIST].map((s) => ({
                      label: s,
                      value: s,
                    })),
                  },
                ].map((f) => (
                  <div key={f.label} className="space-y-4">
                    <label className="text-[9px] font-space font-black text-primary tracking-[0.3em] uppercase opacity-40">
                      {f.label}
                    </label>
                    <select
                      value={f.value}
                      onChange={(e) => f.setter(e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/5 p-4 text-[10px] font-space text-white outline-none focus:border-primary/40 uppercase cursor-pointer"
                    >
                      {f.options.map((o: any) => (
                        <option
                          key={o.value}
                          value={o.value}
                          className="bg-[#111]"
                        >
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        {loading ? (
          <TableSkeleton rows={10} cols={7} />
        ) : (
          <Table
            variant="elite"
            columns={columns}
            data={data}
            onRowClick={handleRowClick}
            loading={false}
          />
        )}
        {!loading && data.length === 0 && (
          <div className="mt-4 px-6 py-10 border border-border bg-card text-sm text-muted">
            Belum ada data penduduk sesuai pencarian atau filter.
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-t border-white/5 pt-12">
          <div className="text-[9px] font-space text-white/20 tracking-[0.2em] uppercase">
            Menampilkan {startNo + 1}—{Math.min(startNo + limit, total)} dari{" "}
            {total} data
          </div>
          <div className="flex items-center gap-6">
            <Button
              variant="elite"
              className="!bg-white/5 !text-white/40 !text-[9px] font-space tracking-widest px-8 uppercase"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Sebelumnya
            </Button>
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-space text-primary font-black">
                {String(page).padStart(2, "0")}
              </span>
              <span className="text-[10px] font-space text-white/10">/</span>
              <span className="text-[10px] font-space text-white/20">
                {String(totalPages).padStart(2, "0")}
              </span>
            </div>
            <Button
              variant="elite"
              className="!bg-white/5 !text-white/40 !text-[9px] font-space tracking-widest px-8 uppercase"
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Berikutnya
            </Button>
          </div>
        </div>
      )}

      {/* ─── DRAWER ────────────────────────────────────────────────────── */}
      <Drawer
        variant="elite"
        open={drawerOpen}
        onClose={() => {
          setDrawerOpen(false);
          setSelected(null);
        }}
        title="Detail Data Penduduk"
      >
        {selected && (
          <div className="space-y-12">
            <div className="flex items-center gap-10 pb-12 border-b border-white/5">
              <div className="w-24 h-24 bg-white/[0.02] border border-white/5 flex items-center justify-center font-oswald font-bold text-5xl text-primary/40 shrink-0 pointer-events-none">
                {selected.nama.charAt(0)}
              </div>
              <div className="space-y-2">
                <div className="text-4xl font-oswald font-bold text-white tracking-widest uppercase">
                  {selected.nama}
                </div>
                <div className="text-[10px] font-space text-primary font-black tracking-[0.4em] uppercase">
                  {selected.nikMasked}
                </div>
              </div>
            </div>

            {detailLoading ? (
              <div className="space-y-8 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-20 bg-white/5" />
                ))}
              </div>
            ) : (
              <div className="space-y-16">
                <DetailSection
                  title="Identitas Personal"
                  icon="::"
                  items={[
                    { label: "Nama Lengkap", value: selected.nama },
                    {
                      label: "NIK Full",
                      value: detailData?.nik || detailData?.nikFull || "-",
                    },
                    { label: "Nomor KK", value: selected.nomorKK },
                    { label: "Gender", value: selected.jenisKelamin },
                    { label: "Tempat Lahir", value: selected.tempatLahir },
                    { label: "Tanggal Lahir", value: selected.tanggalLahir },
                    {
                      label: "Golongan Darah",
                      value: detailData?.golonganDarah || "-",
                    },
                    { label: "Nama Ibu", value: detailData?.namaIbu || "-" },
                    { label: "Nama Ayah", value: detailData?.namaAyah || "-" },
                  ]}
                />

                <DetailSection
                  title="Domisili & Wilayah"
                  icon="::"
                  items={[
                    { label: "Provinsi", value: detailData?.provinsi },
                    { label: "Kabupaten", value: detailData?.kabupaten },
                    { label: "Kecamatan", value: detailData?.kecamatan },
                    { label: "Desa", value: detailData?.desa },
                    { label: "Dusun", value: selected.dusun },
                    {
                      label: "RT / RW",
                      value: `${selected.rt} / ${detailData?.rw || "00"}`,
                    },
                  ]}
                />

                <DetailSection
                  title="Ekonomi & Pendidikan"
                  icon="::"
                  items={[
                    { label: "Pendidikan", value: selected.pendidikan },
                    { label: "Pekerjaan", value: selected.pekerjaan },
                    {
                      label: "Sumber Penghasilan",
                      value: detailData?.pendapatanBulanan,
                    },
                    { label: "Suku", value: detailData?.suku },
                    { label: "Agama", value: selected.agama },
                    {
                      label: "Kewarganegaraan",
                      value: detailData?.kewarganegaraan,
                    },
                    {
                      label: "Status Hub. Keluarga",
                      value: selected.statusHubunganKeluarga,
                    },
                    {
                      label: "Status Perkawinan",
                      value: selected.statusPerkawinan,
                    },
                  ]}
                />

                <DetailSection
                  title="Kesejahteraan Asset"
                  icon="::"
                  items={[
                    {
                      label: "Rumah",
                      value: `${detailData?.kepemilikanRumah} (${detailData?.luasRumah}m²)`,
                    },
                    {
                      label: "Lantai / Dinding / Atap",
                      value: `${detailData?.jenisLantai} / ${detailData?.jenisDinding} / ${detailData?.jenisAtap}`,
                    },
                    { label: "Penerangan", value: detailData?.penerangan },
                    { label: "Energi Masak", value: detailData?.energiMasak },
                    {
                      label: "Sanitasi (MCK) / Air",
                      value: `${detailData?.mck} / ${detailData?.sumberAir}`,
                    },
                    {
                      label: "Status Tanah",
                      value: `${detailData?.kepemilikanTanah} (${detailData?.luasTanah}m²)`,
                    },
                  ]}
                />

                <DetailSection
                  title="Bantuan & Kondisi"
                  icon="::"
                  items={[
                    {
                      label: "Bantuan Sosial",
                      value: detailData?.bantuanSosial,
                    },
                    { label: "Bantuan Extra", value: detailData?.bantuanExtra },
                    {
                      label: "BPJS Kesehatan",
                      value: detailData?.bpjsKesehatan,
                    },
                    {
                      label: "BPJS Ketenagakerjaan",
                      value: detailData?.bpjsKetenagakerjaan,
                    },
                    {
                      label: "Kepemilikan Aset",
                      value: detailData?.kepemilikanAset,
                    },
                    { label: "Kondisi Fisik", value: detailData?.kondisiFisik },
                  ]}
                />
              </div>
            )}

            <div className="pt-10 border-t border-white/5 flex gap-4">
              <Button
                variant="elite"
                className="flex-1 !text-[10px]"
                onClick={openEditModal}
              >
                EDIT DATA
              </Button>
              <Button
                variant="danger"
                className="!bg-red-500/10 !text-red-400 !border-red-500/20 !px-8 !text-[10px]"
                onClick={() => {
                  setDeleteId(selected.id);
                  setDeleteModal(true);
                }}
              >
                HAPUS
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      {/* ─── CREATION MODAL ────────────────────────────────────────────── */}
      <Modal
        variant="elite"
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={isEditing ? "Ubah Data Penduduk" : "Tambah Data Penduduk"}
      >
        <div className="space-y-12 max-h-[80vh] overflow-y-auto pr-6 scrollbar-thin scrollbar-thumb-white/10">
          {createError && (
            <div className="bg-red-500/10 border border-red-500/20 p-6 text-[10px] text-red-400 font-space font-black uppercase tracking-[0.3em]">
              {createError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            {/* GROUP A: IDENTITAS DASAR */}
            <fieldset className="border border-white/5 p-8 space-y-8 md:col-span-2 bg-white/[0.01] relative">
              <legend className="text-[10px] font-space font-black text-primary px-5 tracking-[0.4em] uppercase bg-[#0A0A0A] border border-white/5 mx-4">
                :: IDENTITAS_DASAR_01
              </legend>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    NAMA_LENGKAP
                  </label>
                  <input
                    required
                    value={formData.nama}
                    onChange={(e) => updateForm("nama", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase focus:border-primary/50 outline-none"
                    placeholder=":: INPUT_REQUIRED"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    NIK
                  </label>
                  <input
                    disabled={isEditing}
                    value={formData.nik}
                    onChange={(e) => updateForm("nik", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase focus:border-primary/50 outline-none disabled:opacity-20"
                    placeholder=":: 16_DIGIT_ID"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    Nomor KK
                  </label>
                  <input
                    value={formData.nomorKK}
                    onChange={(e) => updateForm("nomorKK", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase focus:border-primary/50 outline-none"
                    placeholder=":: 16_DIGIT_KK"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    GENDER_SEX
                  </label>
                  <select
                    value={formData.jenisKelamin}
                    onChange={(e) => updateForm("jenisKelamin", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-[#0A0A0A]">
                      Pilih jenis kelamin
                    </option>
                    <option value="Laki-Laki" className="bg-[#0A0A0A]">
                      LAKI-LAKI
                    </option>
                    <option value="Perempuan" className="bg-[#0A0A0A]">
                      PEREMPUAN
                    </option>
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    Tempat Lahir
                  </label>
                  <input
                    value={formData.tempatLahir}
                    onChange={(e) => updateForm("tempatLahir", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none"
                    placeholder=":: CITY_NAME"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={formData.tanggalLahir}
                    onChange={(e) => updateForm("tanggalLahir", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white outline-none color-scheme-dark"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    MOTHER_NAME
                  </label>
                  <input
                    value={formData.namaIbu}
                    onChange={(e) => updateForm("namaIbu", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none"
                    placeholder=":: FULL_NAME"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    FATHER_NAME
                  </label>
                  <input
                    value={formData.namaAyah}
                    onChange={(e) => updateForm("namaAyah", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none"
                    placeholder=":: FULL_NAME"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                    BLOOD_GROUP
                  </label>
                  <select
                    value={formData.golonganDarah}
                    onChange={(e) =>
                      updateForm("golonganDarah", e.target.value)
                    }
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white outline-none appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-[#0A0A0A]">
                      Pilih golongan darah
                    </option>
                    {GOLONGAN_DARAH_LIST.map((g) => (
                      <option key={g} value={g} className="bg-[#0A0A0A]">
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </fieldset>

            {/* GROUP B: WILAYAH DOMISILI */}
            <fieldset className="border border-white/5 p-8 space-y-8 bg-white/[0.01]">
              <legend className="text-[10px] font-space font-black text-primary px-5 tracking-[0.4em] uppercase bg-[#0A0A0A] border border-white/5 mx-4">
                :: GEOGRAPHIC_DATA_02
              </legend>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 tracking-widest uppercase">
                    DUSUN_REGION
                  </label>
                  <select
                    value={formData.dusun}
                    onChange={(e) => updateForm("dusun", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-[#0A0A0A]">
                      Pilih dusun
                    </option>
                    {wilayahList
                      .map((w) => w.dusun)
                      .filter((v, i, a) => a.indexOf(v) === i)
                      .map((d) => (
                        <option key={d} value={d} className="bg-[#0A0A0A]">
                          {d.toUpperCase()}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 tracking-widest uppercase">
                    RT_CODE
                  </label>
                  <input
                    value={formData.rt}
                    onChange={(e) => updateForm("rt", e.target.value)}
                    placeholder="000"
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none"
                  />
                </div>
                <div className="space-y-3 col-span-2">
                  <label className="text-[9px] font-space font-black text-white/30 tracking-widest uppercase">
                    RW_DESA_MAPPING
                  </label>
                  <div className="flex gap-4">
                    <input
                      value={formData.rw}
                      onChange={(e) => updateForm("rw", e.target.value)}
                      placeholder="000"
                      className="w-24 bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none"
                    />
                    <input
                      value={formData.desa}
                      disabled
                      className="flex-1 bg-white/[0.01] border border-white/5 p-4 text-sm font-oswald text-white/40 uppercase outline-none"
                    />
                  </div>
                </div>
              </div>
            </fieldset>

            {/* GROUP C: SOSIAL EKONOMI */}
            <fieldset className="border border-white/5 p-8 space-y-8 bg-white/[0.01]">
              <legend className="text-[10px] font-space font-black text-primary px-5 tracking-[0.4em] uppercase bg-[#0A0A0A] border border-white/5 mx-4">
                :: SOCIAL_ECONOMY_03
              </legend>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 tracking-widest">
                    EDUCATION_LVL
                  </label>
                  <select
                    value={formData.pendidikan}
                    onChange={(e) => updateForm("pendidikan", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase appearance-none cursor-pointer"
                  >
                    {["-", ...PENDIDIKAN_LIST].map((p) => (
                      <option key={p} value={p} className="bg-[#0A0A0A]">
                        {p.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[9px] font-space font-black text-white/30 tracking-widest">
                    Pekerjaan
                  </label>
                  <select
                    value={formData.pekerjaan}
                    onChange={(e) => updateForm("pekerjaan", e.target.value)}
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase appearance-none cursor-pointer"
                  >
                    <option value="" className="bg-[#0A0A0A]">
                      Pilih pekerjaan
                    </option>
                    {pekerjaanList.map((p) => (
                      <option
                        key={p.nama}
                        value={p.nama}
                        className="bg-[#0A0A0A]"
                      >
                        {p.nama.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-3 col-span-2">
                  <label className="text-[9px] font-space font-black text-white/30 tracking-widest">
                    MONTHLY_INCOME_EST
                  </label>
                  <input
                    value={formData.pendapatanBulanan}
                    onChange={(e) =>
                      updateForm("pendapatanBulanan", e.target.value)
                    }
                    className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none"
                    placeholder=":: AMOUNT_VAL"
                  />
                </div>
              </div>
            </fieldset>

            {/* GROUP D: KESEJAHTERAAN & ASSET */}
            <fieldset className="border border-white/5 p-8 space-y-8 md:col-span-2 bg-white/[0.01]">
              <legend className="text-[10px] font-space font-black text-primary px-5 tracking-[0.4em] uppercase bg-[#0A0A0A] border border-white/5 mx-4">
                :: WELFARE_ASSETS_04
              </legend>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: "HOUSE_STAT", key: "kepemilikanRumah" },
                  { label: "FLOOR_TYPE", key: "jenisLantai" },
                  { label: "ROOF_TYPE", key: "jenisAtap" },
                  { label: "WATER_SRC", key: "sumberAir" },
                  { label: "POWER_STAT", key: "penerangan" },
                  { label: "SOCIAL_AID", key: "bantuanSosial" },
                  { label: "HEALTH_INS", key: "bpjsKesehatan" },
                  { label: "PHYSICAL_STAT", key: "kondisiFisik" },
                ].map((f) => (
                  <div key={f.key} className="space-y-3">
                    <label className="text-[9px] font-space font-black text-white/30 uppercase tracking-widest">
                      {f.label}
                    </label>
                    <input
                      value={formData[f.key]}
                      onChange={(e) => updateForm(f.key, e.target.value)}
                      className="w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none focus:border-primary/50"
                      placeholder="Isi data"
                    />
                  </div>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="flex justify-end gap-6 pt-12 border-t border-white/5">
            <Button
              variant="elite"
              className="!bg-white/[0.02] !text-white/20 font-space text-[10px] tracking-widest px-10"
              onClick={() => setCreateOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="elite"
              loading={creating}
              onClick={handleCreate}
              className="!px-16 font-space text-[10px] tracking-widest uppercase"
            >
              {isEditing ? "Simpan Perubahan" : "Simpan Data"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ─── IMPORT MODAL ──────────────────────────────────────────────── */}
      <Modal
        variant="elite"
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Impor Data Penduduk"
      >
        <div className="space-y-12">
          <div className="border border-dashed border-white/10 bg-white/[0.01] p-16 text-center group hover:bg-primary/5 hover:border-primary/20 transition-all cursor-pointer relative">
            <input
              type="file"
              accept=".csv"
              onChange={handleImport}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <div className="space-y-6">
              <div className="text-5xl font-oswald font-bold text-white/10 group-hover:text-primary/20 transition-colors">
                Unggah File
              </div>
              <div className="text-[10px] font-space font-black tracking-[0.5em] text-white/20 group-hover:text-primary transition-colors uppercase">
                {importLoading
                  ? "Sedang memproses data..."
                  : "Unggah arsip CSV penduduk"}
              </div>
            </div>
          </div>

          <div className="bg-black border border-white/5 p-8 h-72 overflow-y-auto font-space text-[10px] leading-relaxed scrollbar-thin scrollbar-thumb-white/10">
            {importLogs.length === 0 ? (
              <div className="text-white/5 uppercase tracking-[0.5em] text-center mt-24 font-space">
                Menunggu proses impor...
              </div>
            ) : (
              importLogs.map((log, i) => (
                <div
                  key={i}
                  className={`flex gap-4 mb-2 ${log.startsWith("✅") ? "text-emerald-400" : log.startsWith("❌") ? "text-red-400" : "text-white/30"}`}
                >
                  <span className="opacity-20 shrink-0">
                    [{new Date().toLocaleTimeString("en-GB")}]
                  </span>
                  <span className="uppercase tracking-wider">{log}</span>
                </div>
              ))
            )}
          </div>

          <div className="flex justify-end pt-4">
            <Button
              variant="elite"
              onClick={() => setImportOpen(false)}
              className="!text-[9px] font-space tracking-[0.3em] uppercase"
            >
              Tutup
            </Button>
          </div>
        </div>
      </Modal>

      {/* ─── DELETE MODAL ──────────────────────────────────────────────── */}
      <Modal
        variant="elite"
        open={deleteModal}
        onClose={() => setDeleteModal(false)}
        title="Konfirmasi Hapus Data"
      >
        <div className="p-12 space-y-12 text-center">
          <div className="text-5xl font-oswald font-bold text-red-500/20 animate-pulse tracking-[0.2em]">
            Perhatian
          </div>
          <div className="text-lg font-oswald tracking-[0.1em] text-white/60 uppercase leading-relaxed max-w-md mx-auto">
            Apakah Anda yakin ingin menghapus data ini secara permanen? Tindakan
            ini <span className="text-red-500">tidak dapat dibatalkan</span>.
          </div>
          <div className="flex gap-6">
            <Button
              variant="elite"
              className="flex-1 !bg-white/[0.02] font-space text-[10px] tracking-widest uppercase"
              onClick={() => setDeleteModal(false)}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              className="flex-[1.5] !bg-red-500/10 !text-red-500 !border-red-500/20 font-space text-[10px] tracking-widest uppercase"
              loading={deleting}
              onClick={handleDelete}
            >
              Ya, Hapus Data
            </Button>
          </div>
        </div>
      </Modal>

      {/* ─── TRUNCATE MODAL ────────────────────────────────────────────── */}
      <Modal
        variant="elite"
        open={truncateModal}
        onClose={() => setTruncateModal(false)}
        title="Konfirmasi Hapus Seluruh Data"
      >
        <div className="p-14 space-y-12 text-center">
          <div className="inline-block px-12 py-3 bg-red-500/10 text-red-500 text-[10px] font-space font-black tracking-[0.4em] uppercase border border-red-500/30">
            Operasi Kritis
          </div>
          <div className="space-y-6">
            <div className="text-2xl font-oswald text-white uppercase tracking-wider">
              Hapus Seluruh Data Penduduk
            </div>
            <div className="text-[10px] font-space text-white/40 tracking-widest uppercase">
              Ketik "
              <span className="text-white font-bold">HAPUS SEMUA DATA</span>"
              untuk melanjutkan.
            </div>
          </div>
          <input
            value={truncateConfirm}
            onChange={(e) => setTruncateConfirm(e.target.value)}
            className="w-full bg-white/[0.02] border border-red-500/20 p-6 text-center text-red-500 font-oswald text-2xl font-bold tracking-[0.3em] outline-none focus:border-red-500 transition-all placeholder:opacity-10"
            placeholder="Ketik konfirmasi..."
          />
          <div className="flex gap-6">
            <Button
              variant="elite"
              className="flex-1 !bg-white/[0.02] font-space text-[10px] tracking-widest uppercase"
              onClick={() => {
                setTruncateModal(false);
                setTruncateConfirm("");
              }}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              disabled={truncateConfirm !== "HAPUS SEMUA DATA"}
              loading={truncating}
              onClick={handleTruncate}
              className="flex-[2] !py-6 font-space text-[10px] font-black tracking-[0.4em] uppercase border-red-500/40"
            >
              Hapus Semua Data
            </Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
