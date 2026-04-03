import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button, Card, Table, Drawer, Modal } from "@/components/ui/index";
import { pendudukApi } from "@/lib/mcp-client";
import { getUser } from "@/lib/auth";
import Papa from "papaparse";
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
const normalize = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const COLUMN_ALIASES = {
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
function Toast({ message, type, onClose, }) {
    useEffect(() => {
        const t = setTimeout(onClose, 3000);
        return () => clearTimeout(t);
    }, [onClose]);
    return (_jsxs(motion.div, { initial: { opacity: 0, y: 40, scale: 0.95 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: 20, scale: 0.95 }, className: `fixed bottom-10 right-10 z-[100] px-10 py-5 rounded-none shadow-2xl text-[10px] font-space font-black tracking-[0.2em] flex items-center gap-6 border ${type === "success" ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-red-500/10 text-red-400 border-red-500/20"}`, children: [_jsx("div", { className: `w-8 h-8 flex items-center justify-center border ${type === "success" ? "border-emerald-500/20 bg-emerald-500/5" : "border-red-500/20 bg-red-500/5"}`, children: type === "success" ? "✓" : "✕" }), _jsx("span", { className: "uppercase", children: message })] }));
}
// ─── SKELETON ────────────────────────────────────────────────────────────────
function TableSkeleton({ rows = 8, cols = 5, }) {
    return (_jsx("div", { className: "space-y-4 p-10 bg-card rounded-none border border-border", children: Array.from({ length: rows }).map((_, r) => (_jsx("div", { className: "flex gap-8 animate-pulse", children: Array.from({ length: cols }).map((_, c) => (_jsx("div", { className: `h-10 bg-white/5 rounded-none ${c === 1 ? "flex-[2]" : "flex-1"}` }, c))) }, r))) }));
}
// ─── DRAWER SECTION ──────────────────────────────────────────────────────────
function DetailSection({ title, icon, items, }) {
    const validItems = items.filter((i) => i.value != null && i.value !== "" && i.value !== "-");
    if (validItems.length === 0)
        return null;
    return (_jsxs("div", { className: "space-y-8", children: [_jsxs("div", { className: "flex items-center gap-6 border-b border-white/5 pb-6", children: [_jsx("span", { className: "text-primary font-oswald text-xl", children: icon }), _jsx("h4", { className: "text-xs font-oswald font-black text-white/40 tracking-[0.5em] uppercase", children: title })] }), _jsx("div", { className: "grid grid-cols-2 gap-x-16 gap-y-10", children: validItems.map(({ label, value }) => (_jsxs("div", { className: `${label === "Alamat" || label === "Kondisi Fisik" || label === "Sumber Penghasilan" ? "col-span-2" : ""}`, children: [_jsx("dt", { className: "text-[10px] font-space font-black text-primary tracking-[0.3em] uppercase mb-3 opacity-60", children: label }), _jsx("dd", { className: "text-2xl font-oswald text-white tracking-widest uppercase", children: String(value) })] }, label))) })] }));
}
// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export function PendudukPage() {
    const user = getUser();
    const [data, setData] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState(null);
    const [detailData, setDetailData] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [stats, setStats] = useState(null);
    const [dbStatus, setDbStatus] = useState("SYNCING");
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
    const [importLogs, setImportLogs] = useState([]);
    const [createOpen, setCreateOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState("");
    const [createError, setCreateError] = useState("");
    const [creating, setCreating] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [deleteId, setDeleteId] = useState("");
    const [deleting, setDeleting] = useState(false);
    const [viewPreset, setViewPreset] = useState("SMART");
    const [toast, setToast] = useState(null);
    const [wilayahList, setWilayahList] = useState([]);
    const [pekerjaanList, setPekerjaanList] = useState([]);
    const [truncateModal, setTruncateModal] = useState(false);
    const [truncateConfirm, setTruncateConfirm] = useState("");
    const [truncating, setTruncating] = useState(false);
    const [formData, setFormData] = useState({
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
    const updateForm = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));
    const limit = 20;
    const showToast = (message, type = "success") => setToast({ message, type });
    const fetchData = useCallback(async () => {
        if (!user)
            return;
        setLoading(true);
        setPageError("");
        const filters = {};
        if (genderFilter !== "ALL")
            filters.jenisKelamin = genderFilter;
        if (dusunFilter !== "Semua")
            filters.dusun = dusunFilter;
        if (agamaFilter !== "Semua")
            filters.agama = agamaFilter;
        if (pendidikanFilter !== "Semua")
            filters.pendidikan = pendidikanFilter;
        if (statusFilter !== "Semua")
            filters.statusPerkawinan = statusFilter;
        try {
            const res = await pendudukApi.list(user.tenantId, search || undefined, page, limit, filters);
            if (res.success) {
                setData(res.data.data ?? []);
                setTotal(res.data.total ?? 0);
                setDbStatus("CONNECTED");
            }
            else {
                setDbStatus("ERROR");
                setPageError(res.message || "Data penduduk belum dapat dimuat.");
            }
        }
        catch (err) {
            setDbStatus("ERROR");
            setPageError(err instanceof Error
                ? err.message
                : "Data penduduk belum dapat dimuat.");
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
        if (!user)
            return;
        setStatsLoading(true);
        try {
            const res = await pendudukApi.stats(user.tenantId);
            if (res.success) {
                setStats(res.data);
                setDbStatus("CONNECTED");
            }
            else {
                setDbStatus("ERROR");
                setPageError(res.message || "Ringkasan data belum dapat dimuat.");
            }
        }
        catch (err) {
            setDbStatus("ERROR");
            setPageError(err instanceof Error
                ? err.message
                : "Ringkasan data belum dapat dimuat.");
        }
        setStatsLoading(false);
    }, [user?.tenantId]);
    const fetchRefs = useCallback(async () => {
        if (!user)
            return;
        try {
            const [wRes, pRes] = await Promise.all([
                pendudukApi.wilayahList(user.tenantId),
                pendudukApi.pekerjaanList(),
            ]);
            if (wRes.success)
                setWilayahList(wRes.data || []);
            if (pRes.success)
                setPekerjaanList(pRes.data || []);
            if (!wRes.success || !pRes.success) {
                setPageError("Referensi wilayah/pekerjaan belum lengkap dimuat.");
            }
        }
        catch (err) {
            setPageError(err instanceof Error
                ? err.message
                : "Referensi wilayah/pekerjaan belum dapat dimuat.");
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
    const handleRowClick = async (row) => {
        if (!user)
            return;
        setSelected(row);
        setDrawerOpen(true);
        setDetailData(null);
        setDetailLoading(true);
        try {
            const res = await pendudukApi.get(user.tenantId, row.id, user.role);
            if (res.success) {
                setDetailData(res.data);
            }
            else {
                showToast(res.message || "Gagal memuat detail penduduk.", "error");
            }
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Gagal memuat detail penduduk.", "error");
        }
        finally {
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
        if (!selected)
            return;
        setIsEditing(true);
        setEditId(selected.id);
        setCreateError("");
        const d = detailData || selected;
        setFormData({ ...d, nik: d.nik || d.nikFull });
        setCreateOpen(true);
        setDrawerOpen(false);
    };
    const handleCreate = async () => {
        if (!user)
            return;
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
            let res;
            if (isEditing) {
                const { nik: _nik, ...editFields } = formData;
                res = await pendudukApi.update({
                    tenantId: user.tenantId,
                    id: editId,
                    updatedBy: user.id,
                    ...editFields,
                });
            }
            else {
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
            showToast(isEditing
                ? "Data berhasil diperbarui"
                : "Data baru berhasil ditambahkan");
            fetchData();
            fetchStats();
        }
        catch (err) {
            setCreateError(err instanceof Error
                ? err.message
                : "Terjadi kesalahan saat menyimpan data");
        }
        finally {
            setCreating(false);
        }
    };
    const handleDelete = async () => {
        if (!user || !deleteId)
            return;
        setDeleting(true);
        try {
            const res = await pendudukApi.delete(user.tenantId, deleteId, user.id);
            if (res.success) {
                setDeleteModal(false);
                setDrawerOpen(false);
                showToast("Data penduduk berhasil dihapus");
                fetchData();
                fetchStats();
            }
            else {
                showToast(res.message || "Gagal menghapus data penduduk.", "error");
            }
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Gagal menghapus data penduduk.", "error");
        }
        finally {
            setDeleting(false);
        }
    };
    const handleTruncate = async () => {
        if (!user || truncateConfirm !== "HAPUS SEMUA DATA")
            return;
        setTruncating(true);
        try {
            const res = await pendudukApi.truncate(user.tenantId, user.id);
            if (res.success) {
                setTruncateModal(false);
                setTruncateConfirm("");
                showToast("Seluruh database penduduk telah dibersihkan.");
                fetchData();
                fetchStats();
            }
            else {
                showToast(res.message || "Gagal menghapus seluruh data penduduk.", "error");
            }
        }
        catch (err) {
            showToast(err instanceof Error
                ? err.message
                : "Gagal menghapus seluruh data penduduk.", "error");
        }
        finally {
            setTruncating(false);
        }
    };
    const handleExport = async () => {
        if (!user)
            return;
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
            }
            else {
                showToast(res.message || "Gagal export data penduduk.", "error");
            }
        }
        catch (err) {
            showToast(err instanceof Error ? err.message : "Gagal export data penduduk.", "error");
        }
    };
    const handleImport = (e) => {
        const file = e.target.files?.[0];
        if (!file || !user)
            return;
        setImportLoading(true);
        setImportLogs(["Membaca file CSV...", `Filename: ${file.name}`]);
        Papa.parse(file, {
            header: true,
            skipEmptyLines: true,
            complete: async (results) => {
                try {
                    const csvHeaders = results.meta.fields || [];
                    const mapping = {};
                    const logs = [];
                    // Fuzzy Mapping Logic
                    Object.keys(COLUMN_ALIASES).forEach((internalKey) => {
                        const aliases = COLUMN_ALIASES[internalKey];
                        const normalizedAliases = aliases.map(normalize);
                        const match = csvHeaders.find((h) => normalizedAliases.includes(normalize(h)));
                        if (match) {
                            mapping[match] = internalKey;
                            logs.push(`✅ MATCH: [${match}] -> ${internalKey}`);
                        }
                    });
                    if (!csvHeaders.some((h) => normalize(h).includes("nik")) &&
                        !csvHeaders.some((h) => normalize(h).includes("nama"))) {
                        setImportLogs((prev) => [
                            ...prev,
                            "❌ ERROR: Kolom NIK atau NAMA tidak ditemukan. Harap pastikan header CSV sesuai.",
                        ]);
                        showToast("Kolom NIK atau nama tidak ditemukan pada file CSV.", "error");
                        setImportLoading(false);
                        return;
                    }
                    setImportLogs((prev) => [
                        ...prev,
                        ...logs,
                        `Memproses ${results.data.length} baris data...`,
                    ]);
                    // Transform Data
                    const transformedData = results.data.map((row) => {
                        const newRow = {};
                        Object.keys(row).forEach((csvKey) => {
                            const internalKey = mapping[csvKey];
                            if (internalKey) {
                                newRow[internalKey] = row[csvKey];
                            }
                        });
                        return newRow;
                    });
                    const res = await pendudukApi.importBulk(user.tenantId, user.id, transformedData);
                    if (res.success) {
                        const d = res.data;
                        setImportLogs((prev) => [
                            ...prev,
                            `✅ Berhasil sinkronisasi ${d.totalProcessed} baris.`,
                            `- Baru: ${d.createdCount}`,
                            `- Update: ${d.updatedCount}`,
                        ]);
                        showToast("Impor data penduduk berhasil diproses.");
                        fetchData();
                        fetchStats();
                    }
                    else {
                        setImportLogs((prev) => [...prev, `❌ Gagal: ${res.message}`]);
                        showToast(res.message || "Impor data penduduk gagal.", "error");
                    }
                }
                catch (err) {
                    setImportLogs((prev) => [...prev, `❌ Error: ${err.message}`]);
                    showToast(err.message || "Impor data penduduk gagal.", "error");
                }
                finally {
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
            render: (r) => (_jsx("span", { className: "font-space text-[9px] text-white/40 whitespace-nowrap uppercase tracking-widest", children: r.dusun })),
        },
        {
            key: "rt",
            header: "RT",
            render: (r) => (_jsx("span", { className: "font-space text-[9px] text-white/40 whitespace-nowrap uppercase tracking-widest", children: r.rt })),
        },
        {
            key: "nama",
            header: "NAMA",
            render: (r) => (_jsx("div", { className: "font-oswald text-sm tracking-widest text-white whitespace-nowrap uppercase", children: r.nama })),
        },
        {
            key: "jenisKelamin",
            header: "GENDER",
            render: (r) => (_jsx("span", { className: "font-space text-[9px] text-primary/60 font-black", children: r.jenisKelamin?.charAt(0) || "-" })),
        },
        { key: "statusHubunganKeluarga", header: "RELATION", hidden: true },
        {
            key: "nomorKK",
            header: "NO_KK",
            render: (r) => (_jsx("span", { className: "font-space text-[9px] text-white/40 whitespace-nowrap tracking-tighter", children: r.nomorKK ?? "-" })),
        },
        {
            key: "nikMasked",
            header: "NIK",
            render: (r) => (_jsx("span", { className: "font-space text-[10px] text-primary font-black whitespace-nowrap tracking-widest", children: r.nikMasked })),
        },
        { key: "statusPerkawinan", header: "MARITAL", hidden: true },
        {
            key: "tempatLahir",
            header: "POB",
            render: (r) => (_jsx("span", { className: "font-space text-[9px] text-white/30 whitespace-nowrap uppercase", children: r.tempatLahir })),
        },
        {
            key: "tanggalLahir",
            header: "DOB",
            render: (r) => (_jsx("span", { className: "font-space text-[9px] text-white/30 whitespace-nowrap uppercase", children: r.tanggalLahir })),
        },
        { key: "pendidikan", header: "EDU", hidden: true },
        {
            key: "pekerjaan",
            header: "JOB",
            render: (r) => (_jsx("span", { className: "font-space text-[9px] text-white/30 whitespace-nowrap uppercase tracking-wide", children: r.pekerjaan || "-" })),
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
    const columns = viewPreset === "SMART"
        ? masterColumns.filter((c) => !c.hidden)
        : masterColumns;
    const totalPages = Math.ceil(total / limit);
    const startNo = (page - 1) * limit;
    return (_jsxs(motion.div, { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, className: "space-y-10 pb-20", children: [_jsx(AnimatePresence, { children: toast && (_jsx(Toast, { message: toast.message, type: toast.type, onClose: () => setToast(null) })) }), _jsx("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-6", children: [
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
                ].map((s, i) => (_jsxs(Card, { variant: "elite", className: "!p-8 group hover:bg-white/[0.02] transition-colors relative overflow-hidden", children: [_jsx("div", { className: "absolute top-0 left-0 w-1 h-0 group-hover:h-full bg-primary transition-all duration-500" }), _jsxs("div", { className: "flex justify-between items-start mb-8", children: [_jsx("div", { className: "text-[10px] font-space text-primary font-black tracking-[0.2em] uppercase", children: s.label }), _jsx("div", { className: "w-8 h-8 flex items-center justify-center border border-white/5 bg-white/[0.02] text-[8px] font-space text-white/20 uppercase", children: s.trend })] }), _jsx("div", { className: "text-5xl font-oswald font-bold text-white tracking-tighter leading-none mb-6", children: statsLoading ? (_jsx(motion.span, { animate: { opacity: [0.2, 0.5, 0.2] }, transition: { repeat: Infinity, duration: 1.5 }, children: "---" })) : (s.value) }), _jsxs("div", { className: "flex items-center gap-4", children: [_jsx("div", { className: "h-1 bg-white/5 flex-1 relative overflow-hidden", children: _jsx(motion.div, { initial: { x: "-100%" }, animate: { x: 0 }, transition: {
                                            duration: 1.5,
                                            delay: i * 0.1,
                                            ease: "circOut",
                                        }, className: "h-full bg-primary w-1/3" }) }), _jsx("div", { className: "text-[8px] font-space text-white/10 tracking-widest", children: "Sinkron aktif" })] })] }, s.label))) }), _jsxs("div", { className: "flex flex-col md:flex-row items-end justify-between gap-8 border-b border-white/5 pb-10", children: [_jsxs("div", { className: "space-y-6", children: [_jsx(Button, { variant: "elite", className: "!bg-white/5 !text-white/40 !text-[9px] !py-2 !px-5 font-space tracking-[0.2em]", onClick: () => (window.location.href = "/"), children: "Kembali ke Beranda" }), _jsxs("div", { className: "space-y-2", children: [_jsxs("h2", { className: "text-6xl font-oswald font-bold tracking-tighter leading-none uppercase", children: ["Data ", _jsx("span", { className: "text-primary italic", children: "Penduduk." })] }), _jsxs("div", { className: "text-[10px] font-space tracking-[0.4em] text-white/20 uppercase flex items-center gap-3", children: [_jsx("span", { className: "w-2 h-2 bg-primary animate-pulse" }), total, " Data Terverifikasi"] }), _jsxs("div", { className: `text-[10px] font-space tracking-[0.3em] uppercase ${dbStatus === "CONNECTED"
                                            ? "text-emerald-600"
                                            : dbStatus === "ERROR"
                                                ? "text-red-600"
                                                : "text-amber-600"}`, children: ["DB_", dbStatus] })] })] }), _jsxs("div", { className: "flex flex-wrap gap-4", children: [_jsx(Button, { variant: "danger", onClick: () => setTruncateModal(true), className: "!text-[9px] !bg-red-500/10 !text-red-400 !border-red-500/20 font-space tracking-widest px-6 uppercase", children: "Hapus Semua Data" }), _jsx("div", { className: "w-[1px] h-12 bg-white/5 mx-2" }), _jsx(Button, { variant: "elite", onClick: () => setImportOpen(true), className: "!bg-white/5 !text-white/40 !text-[9px] font-space tracking-widest px-6 uppercase", children: "Impor CSV" }), _jsx(Button, { variant: "elite", onClick: handleExport, className: "!bg-white/5 !text-white/40 !text-[9px] font-space tracking-widest px-6 uppercase", children: "Ekspor CSV" }), _jsx(Button, { variant: "elite", onClick: openCreateModal, className: "!text-[9px] font-space tracking-widest px-8 !bg-primary !text-black border-none hover:bg-primary/90 uppercase", children: "+ Tambah Warga" })] })] }), pageError && (_jsx("div", { className: "px-5 py-4 border border-[#f3b3b3] bg-[#fff3f3] text-[#8a1f1f] text-sm", children: pageError })), _jsxs("div", { className: "flex flex-col md:flex-row gap-6", children: [_jsxs("div", { className: "flex-1 relative group", children: [_jsx("div", { className: "absolute left-6 top-1/2 -translate-y-1/2 text-primary/40 font-space text-xs", children: "Cari:" }), _jsx("input", { type: "search", placeholder: "Cari nama, NIK, atau KK...", value: search, onChange: (e) => setSearch(e.target.value), className: "w-full bg-card border border-border px-24 py-5 text-sm font-space tracking-[0.2em] outline-none focus:border-primary/40 transition-all text-white placeholder:text-white/5 uppercase" })] }), _jsxs("div", { className: "flex bg-card border border-border p-1 shrink-0", children: [_jsx("button", { onClick: () => setViewPreset("SMART"), className: `px-8 py-2 text-[9px] font-space font-black tracking-[0.2em] transition-all uppercase ${viewPreset === "SMART" ? "bg-primary text-black" : "text-white/20 hover:text-white hover:bg-white/5"}`, children: "Tampilan Ringkas" }), _jsx("button", { onClick: () => setViewPreset("FULL"), className: `px-8 py-2 text-[9px] font-space font-black tracking-[0.2em] transition-all uppercase ${viewPreset === "FULL" ? "bg-primary text-black" : "text-white/20 hover:text-white hover:bg-white/5"}`, children: "Semua Data" })] }), _jsx(Button, { variant: "elite", onClick: () => setShowFilters(!showFilters), className: `!px-10 !text-[9px] font-space tracking-widest uppercase ${showFilters ? "!bg-primary !text-black" : "!bg-white/5 !text-white/40"}`, children: showFilters ? "Tutup Filter" : "Buka Filter" })] }), _jsx(AnimatePresence, { children: showFilters && (_jsx(motion.div, { initial: { height: 0, opacity: 0 }, animate: { height: "auto", opacity: 1 }, exit: { height: 0, opacity: 0 }, className: "overflow-hidden", children: _jsx(Card, { variant: "elite", className: "!p-10 !bg-card border-primary/20", children: _jsx("div", { className: "grid grid-cols-2 md:grid-cols-5 gap-10", children: [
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
                            ].map((f) => (_jsxs("div", { className: "space-y-4", children: [_jsx("label", { className: "text-[9px] font-space font-black text-primary tracking-[0.3em] uppercase opacity-40", children: f.label }), _jsx("select", { value: f.value, onChange: (e) => f.setter(e.target.value), className: "w-full bg-white/[0.03] border border-white/5 p-4 text-[10px] font-space text-white outline-none focus:border-primary/40 uppercase cursor-pointer", children: f.options.map((o) => (_jsx("option", { value: o.value, className: "bg-[#111]", children: o.label }, o.value))) })] }, f.label))) }) }) })) }), _jsxs("div", { className: "relative", children: [loading ? (_jsx(TableSkeleton, { rows: 10, cols: 7 })) : (_jsx(Table, { variant: "elite", columns: columns, data: data, onRowClick: handleRowClick, loading: false })), !loading && data.length === 0 && (_jsx("div", { className: "mt-4 px-6 py-10 border border-border bg-card text-sm text-muted", children: "Belum ada data penduduk sesuai pencarian atau filter." }))] }), totalPages > 1 && (_jsxs("div", { className: "flex flex-col md:flex-row items-center justify-between gap-6 border-t border-white/5 pt-12", children: [_jsxs("div", { className: "text-[9px] font-space text-white/20 tracking-[0.2em] uppercase", children: ["Menampilkan ", startNo + 1, "\u2014", Math.min(startNo + limit, total), " dari", " ", total, " data"] }), _jsxs("div", { className: "flex items-center gap-6", children: [_jsx(Button, { variant: "elite", className: "!bg-white/5 !text-white/40 !text-[9px] font-space tracking-widest px-8 uppercase", disabled: page === 1, onClick: () => setPage((p) => p - 1), children: "Sebelumnya" }), _jsxs("div", { className: "flex items-center gap-3", children: [_jsx("span", { className: "text-[10px] font-space text-primary font-black", children: String(page).padStart(2, "0") }), _jsx("span", { className: "text-[10px] font-space text-white/10", children: "/" }), _jsx("span", { className: "text-[10px] font-space text-white/20", children: String(totalPages).padStart(2, "0") })] }), _jsx(Button, { variant: "elite", className: "!bg-white/5 !text-white/40 !text-[9px] font-space tracking-widest px-8 uppercase", disabled: page === totalPages, onClick: () => setPage((p) => p + 1), children: "Berikutnya" })] })] })), _jsx(Drawer, { variant: "elite", open: drawerOpen, onClose: () => {
                    setDrawerOpen(false);
                    setSelected(null);
                }, title: "Detail Data Penduduk", children: selected && (_jsxs("div", { className: "space-y-12", children: [_jsxs("div", { className: "flex items-center gap-10 pb-12 border-b border-white/5", children: [_jsx("div", { className: "w-24 h-24 bg-white/[0.02] border border-white/5 flex items-center justify-center font-oswald font-bold text-5xl text-primary/40 shrink-0 pointer-events-none", children: selected.nama.charAt(0) }), _jsxs("div", { className: "space-y-2", children: [_jsx("div", { className: "text-4xl font-oswald font-bold text-white tracking-widest uppercase", children: selected.nama }), _jsx("div", { className: "text-[10px] font-space text-primary font-black tracking-[0.4em] uppercase", children: selected.nikMasked })] })] }), detailLoading ? (_jsx("div", { className: "space-y-8 animate-pulse", children: [1, 2, 3, 4].map((i) => (_jsx("div", { className: "h-20 bg-white/5" }, i))) })) : (_jsxs("div", { className: "space-y-16", children: [_jsx(DetailSection, { title: "Identitas Personal", icon: "::", items: [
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
                                    ] }), _jsx(DetailSection, { title: "Domisili & Wilayah", icon: "::", items: [
                                        { label: "Provinsi", value: detailData?.provinsi },
                                        { label: "Kabupaten", value: detailData?.kabupaten },
                                        { label: "Kecamatan", value: detailData?.kecamatan },
                                        { label: "Desa", value: detailData?.desa },
                                        { label: "Dusun", value: selected.dusun },
                                        {
                                            label: "RT / RW",
                                            value: `${selected.rt} / ${detailData?.rw || "00"}`,
                                        },
                                    ] }), _jsx(DetailSection, { title: "Ekonomi & Pendidikan", icon: "::", items: [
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
                                    ] }), _jsx(DetailSection, { title: "Kesejahteraan Asset", icon: "::", items: [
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
                                    ] }), _jsx(DetailSection, { title: "Bantuan & Kondisi", icon: "::", items: [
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
                                    ] })] })), _jsxs("div", { className: "pt-10 border-t border-white/5 flex gap-4", children: [_jsx(Button, { variant: "elite", className: "flex-1 !text-[10px]", onClick: openEditModal, children: "EDIT DATA" }), _jsx(Button, { variant: "danger", className: "!bg-red-500/10 !text-red-400 !border-red-500/20 !px-8 !text-[10px]", onClick: () => {
                                        setDeleteId(selected.id);
                                        setDeleteModal(true);
                                    }, children: "HAPUS" })] })] })) }), _jsx(Modal, { variant: "elite", open: createOpen, onClose: () => setCreateOpen(false), title: isEditing ? "Ubah Data Penduduk" : "Tambah Data Penduduk", children: _jsxs("div", { className: "space-y-12 max-h-[80vh] overflow-y-auto pr-6 scrollbar-thin scrollbar-thumb-white/10", children: [createError && (_jsx("div", { className: "bg-red-500/10 border border-red-500/20 p-6 text-[10px] text-red-400 font-space font-black uppercase tracking-[0.3em]", children: createError })), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-12", children: [_jsxs("fieldset", { className: "border border-white/5 p-8 space-y-8 md:col-span-2 bg-white/[0.01] relative", children: [_jsx("legend", { className: "text-[10px] font-space font-black text-primary px-5 tracking-[0.4em] uppercase bg-[#0A0A0A] border border-white/5 mx-4", children: ":: IDENTITAS_DASAR_01" }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-8", children: [_jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "NAMA_LENGKAP" }), _jsx("input", { required: true, value: formData.nama, onChange: (e) => updateForm("nama", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase focus:border-primary/50 outline-none", placeholder: ":: INPUT_REQUIRED" })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "NIK" }), _jsx("input", { disabled: isEditing, value: formData.nik, onChange: (e) => updateForm("nik", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase focus:border-primary/50 outline-none disabled:opacity-20", placeholder: ":: 16_DIGIT_ID" })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "Nomor KK" }), _jsx("input", { value: formData.nomorKK, onChange: (e) => updateForm("nomorKK", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase focus:border-primary/50 outline-none", placeholder: ":: 16_DIGIT_KK" })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "GENDER_SEX" }), _jsxs("select", { value: formData.jenisKelamin, onChange: (e) => updateForm("jenisKelamin", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none appearance-none cursor-pointer", children: [_jsx("option", { value: "", className: "bg-[#0A0A0A]", children: "Pilih jenis kelamin" }), _jsx("option", { value: "Laki-Laki", className: "bg-[#0A0A0A]", children: "LAKI-LAKI" }), _jsx("option", { value: "Perempuan", className: "bg-[#0A0A0A]", children: "PEREMPUAN" })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "Tempat Lahir" }), _jsx("input", { value: formData.tempatLahir, onChange: (e) => updateForm("tempatLahir", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none", placeholder: ":: CITY_NAME" })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "Tanggal Lahir" }), _jsx("input", { type: "date", value: formData.tanggalLahir, onChange: (e) => updateForm("tanggalLahir", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white outline-none color-scheme-dark" })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "MOTHER_NAME" }), _jsx("input", { value: formData.namaIbu, onChange: (e) => updateForm("namaIbu", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none", placeholder: ":: FULL_NAME" })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "FATHER_NAME" }), _jsx("input", { value: formData.namaAyah, onChange: (e) => updateForm("namaAyah", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none", placeholder: ":: FULL_NAME" })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: "BLOOD_GROUP" }), _jsxs("select", { value: formData.golonganDarah, onChange: (e) => updateForm("golonganDarah", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white outline-none appearance-none cursor-pointer", children: [_jsx("option", { value: "", className: "bg-[#0A0A0A]", children: "Pilih golongan darah" }), GOLONGAN_DARAH_LIST.map((g) => (_jsx("option", { value: g, className: "bg-[#0A0A0A]", children: g }, g)))] })] })] })] }), _jsxs("fieldset", { className: "border border-white/5 p-8 space-y-8 bg-white/[0.01]", children: [_jsx("legend", { className: "text-[10px] font-space font-black text-primary px-5 tracking-[0.4em] uppercase bg-[#0A0A0A] border border-white/5 mx-4", children: ":: GEOGRAPHIC_DATA_02" }), _jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 tracking-widest uppercase", children: "DUSUN_REGION" }), _jsxs("select", { value: formData.dusun, onChange: (e) => updateForm("dusun", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none appearance-none cursor-pointer", children: [_jsx("option", { value: "", className: "bg-[#0A0A0A]", children: "Pilih dusun" }), wilayahList
                                                                    .map((w) => w.dusun)
                                                                    .filter((v, i, a) => a.indexOf(v) === i)
                                                                    .map((d) => (_jsx("option", { value: d, className: "bg-[#0A0A0A]", children: d.toUpperCase() }, d)))] })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 tracking-widest uppercase", children: "RT_CODE" }), _jsx("input", { value: formData.rt, onChange: (e) => updateForm("rt", e.target.value), placeholder: "000", className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none" })] }), _jsxs("div", { className: "space-y-3 col-span-2", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 tracking-widest uppercase", children: "RW_DESA_MAPPING" }), _jsxs("div", { className: "flex gap-4", children: [_jsx("input", { value: formData.rw, onChange: (e) => updateForm("rw", e.target.value), placeholder: "000", className: "w-24 bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none" }), _jsx("input", { value: formData.desa, disabled: true, className: "flex-1 bg-white/[0.01] border border-white/5 p-4 text-sm font-oswald text-white/40 uppercase outline-none" })] })] })] })] }), _jsxs("fieldset", { className: "border border-white/5 p-8 space-y-8 bg-white/[0.01]", children: [_jsx("legend", { className: "text-[10px] font-space font-black text-primary px-5 tracking-[0.4em] uppercase bg-[#0A0A0A] border border-white/5 mx-4", children: ":: SOCIAL_ECONOMY_03" }), _jsxs("div", { className: "grid grid-cols-2 gap-6", children: [_jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 tracking-widest", children: "EDUCATION_LVL" }), _jsx("select", { value: formData.pendidikan, onChange: (e) => updateForm("pendidikan", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase appearance-none cursor-pointer", children: ["-", ...PENDIDIKAN_LIST].map((p) => (_jsx("option", { value: p, className: "bg-[#0A0A0A]", children: p.toUpperCase() }, p))) })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 tracking-widest", children: "Pekerjaan" }), _jsxs("select", { value: formData.pekerjaan, onChange: (e) => updateForm("pekerjaan", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase appearance-none cursor-pointer", children: [_jsx("option", { value: "", className: "bg-[#0A0A0A]", children: "Pilih pekerjaan" }), pekerjaanList.map((p) => (_jsx("option", { value: p.nama, className: "bg-[#0A0A0A]", children: p.nama.toUpperCase() }, p.nama)))] })] }), _jsxs("div", { className: "space-y-3 col-span-2", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 tracking-widest", children: "MONTHLY_INCOME_EST" }), _jsx("input", { value: formData.pendapatanBulanan, onChange: (e) => updateForm("pendapatanBulanan", e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none", placeholder: ":: AMOUNT_VAL" })] })] })] }), _jsxs("fieldset", { className: "border border-white/5 p-8 space-y-8 md:col-span-2 bg-white/[0.01]", children: [_jsx("legend", { className: "text-[10px] font-space font-black text-primary px-5 tracking-[0.4em] uppercase bg-[#0A0A0A] border border-white/5 mx-4", children: ":: WELFARE_ASSETS_04" }), _jsx("div", { className: "grid grid-cols-2 lg:grid-cols-4 gap-6", children: [
                                                { label: "HOUSE_STAT", key: "kepemilikanRumah" },
                                                { label: "FLOOR_TYPE", key: "jenisLantai" },
                                                { label: "ROOF_TYPE", key: "jenisAtap" },
                                                { label: "WATER_SRC", key: "sumberAir" },
                                                { label: "POWER_STAT", key: "penerangan" },
                                                { label: "SOCIAL_AID", key: "bantuanSosial" },
                                                { label: "HEALTH_INS", key: "bpjsKesehatan" },
                                                { label: "PHYSICAL_STAT", key: "kondisiFisik" },
                                            ].map((f) => (_jsxs("div", { className: "space-y-3", children: [_jsx("label", { className: "text-[9px] font-space font-black text-white/30 uppercase tracking-widest", children: f.label }), _jsx("input", { value: formData[f.key], onChange: (e) => updateForm(f.key, e.target.value), className: "w-full bg-white/[0.03] border border-white/10 p-4 text-sm font-oswald text-white uppercase outline-none focus:border-primary/50", placeholder: "Isi data" })] }, f.key))) })] })] }), _jsxs("div", { className: "flex justify-end gap-6 pt-12 border-t border-white/5", children: [_jsx(Button, { variant: "elite", className: "!bg-white/[0.02] !text-white/20 font-space text-[10px] tracking-widest px-10", onClick: () => setCreateOpen(false), children: "Batal" }), _jsx(Button, { variant: "elite", loading: creating, onClick: handleCreate, className: "!px-16 font-space text-[10px] tracking-widest uppercase", children: isEditing ? "Simpan Perubahan" : "Simpan Data" })] })] }) }), _jsx(Modal, { variant: "elite", open: importOpen, onClose: () => setImportOpen(false), title: "Impor Data Penduduk", children: _jsxs("div", { className: "space-y-12", children: [_jsxs("div", { className: "border border-dashed border-white/10 bg-white/[0.01] p-16 text-center group hover:bg-primary/5 hover:border-primary/20 transition-all cursor-pointer relative", children: [_jsx("input", { type: "file", accept: ".csv", onChange: handleImport, className: "absolute inset-0 opacity-0 cursor-pointer" }), _jsxs("div", { className: "space-y-6", children: [_jsx("div", { className: "text-5xl font-oswald font-bold text-white/10 group-hover:text-primary/20 transition-colors", children: "Unggah File" }), _jsx("div", { className: "text-[10px] font-space font-black tracking-[0.5em] text-white/20 group-hover:text-primary transition-colors uppercase", children: importLoading
                                                ? "Sedang memproses data..."
                                                : "Unggah arsip CSV penduduk" })] })] }), _jsx("div", { className: "bg-black border border-white/5 p-8 h-72 overflow-y-auto font-space text-[10px] leading-relaxed scrollbar-thin scrollbar-thumb-white/10", children: importLogs.length === 0 ? (_jsx("div", { className: "text-white/5 uppercase tracking-[0.5em] text-center mt-24 font-space", children: "Menunggu proses impor..." })) : (importLogs.map((log, i) => (_jsxs("div", { className: `flex gap-4 mb-2 ${log.startsWith("✅") ? "text-emerald-400" : log.startsWith("❌") ? "text-red-400" : "text-white/30"}`, children: [_jsxs("span", { className: "opacity-20 shrink-0", children: ["[", new Date().toLocaleTimeString("en-GB"), "]"] }), _jsx("span", { className: "uppercase tracking-wider", children: log })] }, i)))) }), _jsx("div", { className: "flex justify-end pt-4", children: _jsx(Button, { variant: "elite", onClick: () => setImportOpen(false), className: "!text-[9px] font-space tracking-[0.3em] uppercase", children: "Tutup" }) })] }) }), _jsx(Modal, { variant: "elite", open: deleteModal, onClose: () => setDeleteModal(false), title: "Konfirmasi Hapus Data", children: _jsxs("div", { className: "p-12 space-y-12 text-center", children: [_jsx("div", { className: "text-5xl font-oswald font-bold text-red-500/20 animate-pulse tracking-[0.2em]", children: "Perhatian" }), _jsxs("div", { className: "text-lg font-oswald tracking-[0.1em] text-white/60 uppercase leading-relaxed max-w-md mx-auto", children: ["Apakah Anda yakin ingin menghapus data ini secara permanen? Tindakan ini ", _jsx("span", { className: "text-red-500", children: "tidak dapat dibatalkan" }), "."] }), _jsxs("div", { className: "flex gap-6", children: [_jsx(Button, { variant: "elite", className: "flex-1 !bg-white/[0.02] font-space text-[10px] tracking-widest uppercase", onClick: () => setDeleteModal(false), children: "Batal" }), _jsx(Button, { variant: "danger", className: "flex-[1.5] !bg-red-500/10 !text-red-500 !border-red-500/20 font-space text-[10px] tracking-widest uppercase", loading: deleting, onClick: handleDelete, children: "Ya, Hapus Data" })] })] }) }), _jsx(Modal, { variant: "elite", open: truncateModal, onClose: () => setTruncateModal(false), title: "Konfirmasi Hapus Seluruh Data", children: _jsxs("div", { className: "p-14 space-y-12 text-center", children: [_jsx("div", { className: "inline-block px-12 py-3 bg-red-500/10 text-red-500 text-[10px] font-space font-black tracking-[0.4em] uppercase border border-red-500/30", children: "Operasi Kritis" }), _jsxs("div", { className: "space-y-6", children: [_jsx("div", { className: "text-2xl font-oswald text-white uppercase tracking-wider", children: "Hapus Seluruh Data Penduduk" }), _jsxs("div", { className: "text-[10px] font-space text-white/40 tracking-widest uppercase", children: ["Ketik \"", _jsx("span", { className: "text-white font-bold", children: "HAPUS SEMUA DATA" }), "\" untuk melanjutkan."] })] }), _jsx("input", { value: truncateConfirm, onChange: (e) => setTruncateConfirm(e.target.value), className: "w-full bg-white/[0.02] border border-red-500/20 p-6 text-center text-red-500 font-oswald text-2xl font-bold tracking-[0.3em] outline-none focus:border-red-500 transition-all placeholder:opacity-10", placeholder: "Ketik konfirmasi..." }), _jsxs("div", { className: "flex gap-6", children: [_jsx(Button, { variant: "elite", className: "flex-1 !bg-white/[0.02] font-space text-[10px] tracking-widest uppercase", onClick: () => {
                                        setTruncateModal(false);
                                        setTruncateConfirm("");
                                    }, children: "Batal" }), _jsx(Button, { variant: "danger", disabled: truncateConfirm !== "HAPUS SEMUA DATA", loading: truncating, onClick: handleTruncate, className: "flex-[2] !py-6 font-space text-[10px] font-black tracking-[0.4em] uppercase border-red-500/40", children: "Hapus Semua Data" })] })] }) })] }));
}
