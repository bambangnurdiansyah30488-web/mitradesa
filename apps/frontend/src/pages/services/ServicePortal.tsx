import { useParams, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo, useEffect } from "react";
import { MultiDirScrollTitle } from "../../components/ui/MultiDirScrollTitle";
import { Highlight } from "../../components/ui/Highlight";
import { FormWizard } from "../../components/ui/FormWizard";
import {
  pendudukApi,
  suratApi,
  profilApi,
  notificationApi,
  getTenantDomain,
} from "../../lib/mcp-client";
import { capitalizeEachWord } from "../../lib/string-utils";

// Categories mapping for icons
const CATEGORY_ICONS: Record<string, string> = {
  PENDIDIKAN: "🎓",
  "KESEHATAN & KHUSUS": "🏥",
  "PERTANIAN & LINGKUNGAN": "🌿",
  "SURAT UMUM & LAINNYA": "📄",
  "SOSIAL & EKONOMI": "🤝",
  KEPENDUDUKAN: "👤",
  "PERNIKAHAN & KELUARGA": "💍",
  "USAHA & EKONOMI": "💼",
  "TANAH & PROPERTI": "🏠",
  "SURAT DINAS": "🏢",
  UMUM: "📄",
};

export function ServicePortal() {
  const { slug } = useParams();
  const [tenantId, setTenantId] = useState<string>("");
  const [villageName, setVillageName] = useState("DESA");
  const [dbTemplates, setDbTemplates] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("POPULER");
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedLetter, setSelectedLetter] = useState<any>(null);
  const [isSearchingNik, setIsSearchingNik] = useState(false);
  const [nikInput, setNikInput] = useState("");
  const [nikError, setNikError] = useState("");
  const [formData, setFormData] = useState({
    nama: "",
    alamat: "",
    pekerjaan: "",
    pendudukId: "",
  });
  const [dynamicFields, setDynamicFields] = useState<Record<string, string>>(
    {},
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccessId, setSubmissionSuccessId] = useState("");
  const [wilayahList, setWilayahList] = useState<any[]>([]);

  // Registration Portal Specific States
  const [regData, setRegData] = useState({
    nama: "",
    nik: "",
    tanggalLahir: "",
    tempatLahir: "",
    jenisKelamin: "",
    agama: "",
    dusun: "",
    rt: "",
    rw: "",
    alamat: "",
    pekerjaan: "",
    pendidikan: "",
    statusPerkawinan: "",
    kewarganegaraan: "WNI",
  });
  const updateReg = (f: string, v: string) =>
    setRegData((prev) => ({ ...prev, [f]: v }));

  // --- Dynamic Categories ---
  const availableCategories = useMemo(() => {
    const base = [{ id: "POPULER", name: "Paling Dicari", icon: "⭐" }];
    if (dbTemplates.length === 0) return base;

    const cats = new Set<string>();
    dbTemplates.forEach((l: any) => {
      const desc = l.deskripsi || l.description || "";
      if (desc.includes("Kategori: ")) {
        const catName = desc.split("Kategori: ")[1].split("\n")[0].trim();
        cats.add(catName);
      }
    });

    const dynamic = Array.from(cats)
      .sort()
      .map((name) => ({
        id: name.toUpperCase().replace(/\s/g, "_"),
        name: name,
        icon: CATEGORY_ICONS[name.toUpperCase()] || "📄",
      }));

    return [...base, ...dynamic];
  }, [dbTemplates]);

  // --- Filtering Logic ---
  const filteredLetters = useMemo(() => {
    if (dbTemplates.length === 0) return [];

    return dbTemplates
      .filter((l: any) => {
        const name = l.nama || l.name || "";
        const matchesSearch = name
          .toLowerCase()
          .includes(searchQuery.toLowerCase());

        const desc = l.deskripsi || l.description || "";
        let categoryName = "UMUM";
        if (desc.includes("Kategori: ")) {
          categoryName = desc.split("Kategori: ")[1].split("\n")[0].trim();
        }

        const categoryId = categoryName.toUpperCase().replace(/\s/g, "_");
        const matchesCategory =
          activeCategory === "POPULER" ? true : categoryId === activeCategory;

        return matchesSearch && (searchQuery ? true : matchesCategory);
      })
      .map((l: any) => {
        // Parse DNA from DB
        let fields = [];
        try {
          const dna = typeof l.dna === "string" ? JSON.parse(l.dna) : l.dna;
          if (dna) {
            if (Array.isArray(dna.fields)) {
              fields = dna.fields;
            } else if (Array.isArray(dna)) {
              fields = dna;
            }
          }
        } catch (e) {
          console.error("Failed to parse DNA for", l.nama, e);
        }

        // Normalize fields: ensure each has an id
        fields = (fields || []).map((f: any) => ({
          ...f,
          id: f.id || f.name || f.label?.toLowerCase().replace(/\s/g, "_"),
        }));

        // If no DNA fields, provide a default "Keterangan" field
        if (fields.length === 0) {
          fields = [
            {
              id: "keterangan",
              label: "Keterangan Tambahan",
              placeholder: "CONTOH: UNTUK KEPERLUAN ADMINISTRASI",
            },
          ];
        }

        const desc = l.deskripsi || l.description || "";
        let categoryName = "UMUM";
        if (desc.includes("Kategori: ")) {
          categoryName = desc.split("Kategori: ")[1].split("\n")[0].trim();
        }

        return {
          id: l.id,
          code: l.code || l.id,
          name: l.nama || l.name || "Surat",
          category: categoryName,
          description:
            desc.replace(/Kategori: .*/, "").trim() ||
            "Layanan surat administrasi desa.",
          fields: fields,
        };
      });
  }, [searchQuery, activeCategory, dbTemplates]);

  // --- Initialization ---
  useEffect(() => {
    const domain = getTenantDomain();

    profilApi
      .getTenantByDomain(domain)
      .then((res: any) => {
        if (res.success && res.data?.id) {
          setTenantId(res.data.id);
          setVillageName(res.data.name?.toUpperCase() || "DESA");
          fetchTemplates(res.data.id);
          fetchAuxData(res.data.id);
        } else {
          setNikError("VILLAGE_NODE_UNRESOLVED: Hubungi Admin Pusat.");
        }
      })
      .catch((err) => {
        console.error(err);
        setNikError("CONNECTION_ERROR: Periksa jaringan Anda.");
      });
  }, []);

  const fetchTemplates = (tId: string) => {
    suratApi.templateList(tId).then((tRes: any) => {
      if (tRes.success && tRes.data) {
        setDbTemplates(tRes.data);
      }
    });
  };

  const fetchAuxData = (tId: string) => {
    pendudukApi.wilayahList(tId).then((res) => {
      if (res.success) setWilayahList(res.data || []);
    });
  };

  // --- NIK Autofill Logic ---
  useEffect(() => {
    if (nikInput.length === 16 && tenantId) {
      handleNikCheck();
    } else {
      setNikError("");
    }
  }, [nikInput, tenantId]);

  const handleNikCheck = async () => {
    setIsSearchingNik(true);
    setNikError("");
    try {
      const res = await pendudukApi.publicCheck(tenantId, nikInput);
      if (res.success && res.data) {
        const p = res.data as any;
        setFormData({
          nama: p.nama,
          alamat: p.alamatLengkap,
          pekerjaan: p.pekerjaan,
          pendudukId: p.id,
        });

        const profile = p;
        const newDynamicFields = { ...dynamicFields };

        const ALIAS_MAP: Record<string, string[]> = {
          nama: [
            "nama",
            "nama_lengkap",
            "nama_pemohon",
            "nama_warga",
            "nama_pendaftar",
            "pemohon",
          ],
          nik: ["nik", "nik_pemohon", "nomor_ktp", "no_ktp", "identitas"],
          tempatLahir: ["tempat_lahir", "tmpt_lahir", "kota_lahir", "tempat"],
          tanggalLahir: [
            "tanggal_lahir",
            "tgl_lahir",
            "tgl_lhr",
            "lahir",
            "date_of_birth",
            "dob",
            "birth_date",
          ],
          jenisKelamin: ["jenis_kelamin", "jk", "sex", "gender", "kelamin"],
          pekerjaan: ["pekerjaan", "profesi", "occupation", "kerja"],
          agama: ["agama", "religion", "kepercayaan"],
          statusPerkawinan: ["status_perkawinan", "status_nikah", "perkawinan"],
          pendidikan: ["pendidikan", "school", "lulusan"],
          alamatLengkap: [
            "alamat",
            "alamat_lengkap",
            "domisili",
            "jalan",
            "address",
          ],
          dusun: ["dusun", "lingkungan", "wilayah", "area"],
          rt: ["rt", "rukun_tetangga"],
          rw: ["rw", "rukun_warga"],
          kewarganegaraan: [
            "kewarganegaraan",
            "wn",
            "citizen",
            "nationality",
            "negara",
          ],
        };

        const normalize = (s: string) =>
          s.toLowerCase().replace(/[\s\-_]/g, "");

        selectedLetter?.fields?.forEach((f: any) => {
          const fieldId = normalize(f.id || "");
          const fieldLabel = normalize(f.label || "");

          for (const [profKey, aliases] of Object.entries(ALIAS_MAP)) {
            const isMatch = aliases.some(
              (alias) =>
                normalize(alias) === fieldId ||
                normalize(alias) === fieldLabel ||
                fieldId.includes(normalize(alias)),
            );

            if (isMatch) {
              //@ts-ignore
              let val = profile[profKey];
              if (profKey === "tanggalLahir" && val) {
                try {
                  // Ensure YYYY-MM-DD format for date input
                  const dateObj = new Date(val);
                  if (!isNaN(dateObj.getTime())) {
                    val = dateObj.toISOString().split("T")[0];
                  }
                } catch (e) {
                  console.error("Date parse fail:", val);
                }
              }

              if (val !== undefined && val !== null) {
                // Formatting based on field type or key
                if (
                  profKey === "tanggalLahir" ||
                  profKey === "jenisKelamin" ||
                  profKey === "nik"
                ) {
                  newDynamicFields[f.id] = String(val).toUpperCase();
                } else {
                  newDynamicFields[f.id] =
                    typeof val === "string"
                      ? capitalizeEachWord(val)
                      : String(val);
                }
              }
              break;
            }
          }
        });

        // Ensure NIK field is filled
        selectedLetter?.fields?.forEach((f: any) => {
          if (normalize(f.id || "").includes("nik")) {
            newDynamicFields[f.id] = nikInput;
          }
        });

        setDynamicFields(newDynamicFields);
      } else {
        setNikError(capitalizeEachWord("Nik tidak terdaftar"));
      }
    } catch (err) {
      console.error(err);
      setNikError(capitalizeEachWord("Gagal menghubungi database"));
    } finally {
      setIsSearchingNik(false);
    }
  };

  const handleRegistrationSubmit = async () => {
    setIsSubmitting(true);
    try {
      const res = await pendudukApi.create({
        ...regData,
        tenantId,
        createdBy: "PORTAL_LAYANAN",
      });
      if (res.success) {
        setSubmissionSuccessId((res.data as any).nik || "SUCCESS");
      } else {
        alert(res.message || "Gagal mendaftarkan data.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // 1. Create Draft
      const draftRes = await suratApi.draftCreate({
        tenantId,
        templateId: selectedLetter.id,
        pendudukId: formData.pendudukId,
        data: dynamicFields,
      });

      if (!draftRes.success || !draftRes.data) {
        throw new Error(
          (draftRes as any).message || "Gagal membuat draf surat",
        );
      }

      const draftId = (draftRes.data as any).id;

      // 2. Submit Automatically
      const submitRes = await suratApi.submit(tenantId, draftId, formData.nama);

      if (submitRes.success) {
        setSubmissionSuccessId(draftId);
        setCurrentStep(3); // Pindah ke langkah sukses

        // 3. Optional: WhatsApp Notification (Fire and Forget)
        try {
          const message = `Halo ${formData.nama}, pengajuan surat ${selectedLetter.name} Anda sedang diproses. No. Tracking: ${draftId}. Silakan cek secara berkala di portal desa.`;
          const phone =
            dynamicFields["nomor_wa"] || dynamicFields["phone"] || "";

          if (phone.startsWith("62")) {
            void notificationApi.send({
              tenantId,
              callerRole: "OPERATOR",
              phone,
              message,
              submissionId: draftId,
            });
          }
        } catch (e) {
          console.warn("WA notify failed:", e);
        }
      } else {
        throw new Error(
          submitRes.message || "Gagal mengajukan surat secara otomatis",
        );
      }
    } catch (err: any) {
      console.error(err);
      alert(err.message || "Terjadi kesalahan sistem saat pengajuan.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLetterSelect = (letter: any) => {
    setSelectedLetter(letter);
    setCurrentStep(1); // Start at NIK verification
  };

  const handleBackToHome = () => {
    window.location.href = "/";
  };

  const registrationSteps = [
    {
      title: "Identitas Diri",
      description: "Informasi dasar sesuai dokumen kependudukan",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Nomor NIK (16 Digit)")}
            </label>
            <input
              type="text"
              maxLength={16}
              value={regData.nik}
              onChange={(e) =>
                updateReg("nik", e.target.value.replace(/\D/g, ""))
              }
              placeholder="3271xxxxxxxxxxxx"
              className="w-full bg-[#1A1A1A] text-[#FF7F11] p-6 outline-none font-['Barlow_Condensed'] text-3xl tracking-tighter"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Nama Lengkap")}
            </label>
            <input
              type="text"
              value={regData.nama}
              onChange={(e) => updateReg("nama", e.target.value)}
              placeholder={capitalizeEachWord("Sesuai KTP")}
              className="w-full bg-[#F5F5F5] text-black p-6 outline-none font-['Barlow_Condensed'] text-3xl tracking-tighter transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Tempat Lahir")}
            </label>
            <input
              type="text"
              value={regData.tempatLahir}
              onChange={(e) => updateReg("tempatLahir", e.target.value)}
              placeholder={capitalizeEachWord("Kota / Kabupaten")}
              className="w-full bg-[#F5F5F5] text-black p-6 outline-none font-['Barlow_Condensed'] text-2xl tracking-tighter transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Tanggal Lahir")}
            </label>
            <input
              type="date"
              value={regData.tanggalLahir}
              onChange={(e) => updateReg("tanggalLahir", e.target.value)}
              className="w-full bg-[#F5F5F5] text-black p-6 outline-none font-['Barlow_Condensed'] text-2xl tracking-tighter transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Jenis Kelamin")}
            </label>
            <select
              value={regData.jenisKelamin}
              onChange={(e) => updateReg("jenisKelamin", e.target.value)}
              className="w-full p-6 bg-[#F5F5F5] text-black border-none font-['Barlow_Condensed'] text-2xl"
            >
              <option value="">-- {capitalizeEachWord("Pilih")} --</option>
              <option value="L">Laki-Laki</option>
              <option value="P">Perempuan</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Kewarganegaraan")}
            </label>
            <select
              value={regData.kewarganegaraan}
              onChange={(e) => updateReg("kewarganegaraan", e.target.value)}
              className="w-full p-6 bg-[#F5F5F5] text-black border-none font-['Barlow_Condensed'] text-2xl"
            >
              <option value="WNI">Warga Negara Indonesia (WNI)</option>
              <option value="WNA">Warga Negara Asing (WNA)</option>
            </select>
          </div>
        </div>
      ),
    },
    {
      title: "Domisili & Wilayah",
      description: "Detail lokasi tempat tinggal saat ini",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-10">
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Pilih Dusun")}
            </label>
            <select
              value={regData.dusun}
              onChange={(e) => updateReg("dusun", e.target.value)}
              className="w-full p-4 md:p-5 bg-white/5 text-white border border-white/5 font-['Barlow_Condensed'] text-lg md:text-xl outline-none focus:border-[#FF7F11] transition-all"
            >
              <option value="" className="bg-[#0A0A0A]">
                -- {capitalizeEachWord("Pilih")} --
              </option>
              {wilayahList.map((w) => (
                <option
                  key={w.dusun}
                  value={w.dusun.toUpperCase()}
                  className="bg-[#0A0A0A]"
                >
                  {capitalizeEachWord(w.dusun)}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("RT")}
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={3}
              value={regData.rt}
              onChange={(e) => updateReg("rt", e.target.value)}
              placeholder="000"
              className="w-full p-4 md:p-5 bg-white/5 text-white border border-white/5 font-['Barlow_Condensed'] text-lg md:text-xl outline-none focus:border-[#FF7F11] transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("RW")}
            </label>
            <input
              type="text"
              inputMode="numeric"
              maxLength={3}
              value={regData.rw}
              onChange={(e) => updateReg("rw", e.target.value)}
              placeholder="000"
              className="w-full p-4 md:p-5 bg-white/5 text-white border border-white/5 font-['Barlow_Condensed'] text-lg md:text-xl outline-none focus:border-[#FF7F11] transition-all"
            />
          </div>
          <div className="md:col-span-3 space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Alamat Lengkap")}
            </label>
            <textarea
              rows={3}
              value={regData.alamat}
              onChange={(e) => updateReg("alamat", e.target.value)}
              placeholder={capitalizeEachWord("Nama Jalan / Nomor Rumah")}
              className="w-full p-4 md:p-5 bg-white/5 text-white border border-white/5 font-['Barlow_Condensed'] text-lg md:text-xl outline-none focus:border-[#FF7F11] transition-all resize-none"
            ></textarea>
          </div>
        </div>
      ),
    },
    {
      title: "Data Pendukung",
      description: "Informasi sosial dan pekerjaan",
      content: (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Pekerjaan")}
            </label>
            <input
              type="text"
              value={regData.pekerjaan}
              onChange={(e) => updateReg("pekerjaan", e.target.value)}
              placeholder={capitalizeEachWord("Contoh: Petani, Buruh")}
              className="w-full p-4 md:p-5 bg-white/5 text-white border border-white/5 font-['Barlow_Condensed'] text-lg md:text-xl outline-none focus:border-[#FF7F11] transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Agama")}
            </label>
            <select
              value={regData.agama}
              onChange={(e) => updateReg("agama", e.target.value)}
              className="w-full p-4 md:p-5 bg-white/5 text-white border border-white/5 font-['Barlow_Condensed'] text-lg md:text-xl outline-none focus:border-[#FF7F11] transition-all"
            >
              <option value="" className="bg-[#0A0A0A]">
                -- {capitalizeEachWord("Pilih")} --
              </option>
              <option value="ISLAM" className="bg-[#0A0A0A]">
                Islam
              </option>
              <option value="KRISTEN" className="bg-[#0A0A0A]">
                Kristen
              </option>
              <option value="KATHOLIK" className="bg-[#0A0A0A]">
                Katholik
              </option>
              <option value="HINDU" className="bg-[#0A0A0A]">
                Hindu
              </option>
              <option value="BUDHA" className="bg-[#0A0A0A]">
                Budha
              </option>
              <option value="KONGHUCU" className="bg-[#0A0A0A]">
                Konghucu
              </option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-['Space_Mono'] uppercase tracking-widest font-black text-white/40">
              {capitalizeEachWord("Status Perkawinan")}
            </label>
            <select
              value={regData.statusPerkawinan}
              onChange={(e) => updateReg("statusPerkawinan", e.target.value)}
              className="w-full p-4 md:p-5 bg-white/5 text-white border border-white/5 font-['Barlow_Condensed'] text-lg md:text-xl outline-none focus:border-[#FF7F11] transition-all"
            >
              <option value="" className="bg-[#0A0A0A]">
                -- {capitalizeEachWord("Pilih")} --
              </option>
              <option value="BELUM KAWIN" className="bg-[#0A0A0A]">
                Belum Kawin
              </option>
              <option value="KAWIN" className="bg-[#0A0A0A]">
                Kawin
              </option>
              <option value="CERAI HIDUP" className="bg-[#0A0A0A]">
                Cerai Hidup
              </option>
              <option value="CERAI MATI" className="bg-[#0A0A0A]">
                Cerai Mati
              </option>
            </select>
          </div>
          <div className="md:col-span-2 p-6 md:p-8 bg-[#FF7F11]/5 border-2 border-dashed border-[#FF7F11]/20 text-center">
            <p className="text-[10px] md:text-xs text-white/40 font-medium leading-relaxed italic">
              {capitalizeEachWord(
                "Saya menyatakan bahwa data yang diisi adalah benar dan sah sesuai dokumen kependudukan yang saya miliki.",
              )}
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Konfirmasi",
      description: "Verifikasi akhir sebelum pengiriman",
      content: (
        <div className="text-center py-20 space-y-10">
          {submissionSuccessId ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10"
            >
              <div className="w-32 h-32 bg-emerald-500 text-white flex items-center justify-center text-7xl mx-auto shadow-2xl">
                ✓
              </div>
              <div className="space-y-4">
                <h3 className="text-7xl font-['Bebas_Neue'] uppercase leading-none">
                  Selamat <Highlight>Datang!</Highlight>
                </h3>
                <p className="font-['Space_Mono'] text-[12px] tracking-[0.2em] uppercase text-white/60 max-w-sm mx-auto">
                  {capitalizeEachWord(
                    "Data Anda telah berhasil direkam sistem.",
                  )}
                </p>
                <div className="bg-[#1A1A1A] text-[#FF7F11] font-['Space_Mono'] text-2xl py-6 px-10 border-2 border-white/10 inline-block">
                  ID: {submissionSuccessId}
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="space-y-8">
              <h3 className="text-4xl font-['Bebas_Neue'] uppercase tracking-tight">
                Siap Untuk <Highlight>Daftar?</Highlight>
              </h3>
              <p className="text-sm font-['Raleway'] text-white/60 max-w-md mx-auto">
                {capitalizeEachWord(
                  "Pastikan kembali NIK dan nama lengkap sudah sesuai dengan KTP asli Anda.",
                )}
              </p>
              <button
                onClick={handleRegistrationSubmit}
                disabled={isSubmitting}
                className="w-full max-w-md py-8 bg-[#FF7F11] text-white font-['Bebas_Neue'] text-3xl uppercase shadow-2xl hover:invert transition-all"
              >
                {isSubmitting
                  ? capitalizeEachWord("Memproses...")
                  : capitalizeEachWord("Kirim Pendaftaran Sekarang →")}
              </button>
            </div>
          )}
        </div>
      ),
    },
  ];

  // Hapus langkah pemilihan surat dari wizard karena sudah dipilih di awal
  const suratSteps = [
    {
      title: "Identitas Pemohon",
      description: "Verifikasi NIK anda untuk autofill data",
      content: (
        <div className="space-y-12">
          <div className="flex justify-start">
            <button
              onClick={() => {
                setSelectedLetter(null);
                setCurrentStep(1);
              }}
              className="text-[9px] font-['Space_Mono'] uppercase tracking-[0.2em] border border-white/10 px-4 py-2 text-white/40 hover:text-[#FF7F11] hover:border-[#FF7F11]/30 transition-all flex items-center gap-2"
            >
              <span>←</span> Kembali Ke Daftar Surat
            </button>
          </div>

          <div className="bg-[#0D0D0D] p-6 md:p-10 text-white space-y-10 border border-white/5">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.3em] text-[#FF7F11] font-bold">
                  {capitalizeEachWord("Nomor NIK (Wajib 16 Digit)")}
                </label>
                {isSearchingNik && (
                  <div className="w-2 h-2 bg-[#FF7F11] animate-ping" />
                )}
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={16}
                  value={nikInput}
                  onChange={(e) =>
                    setNikInput(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder={capitalizeEachWord("Masukkan 16 digit NIK...")}
                  className={`flex-1 bg-transparent border-b ${nikError ? "border-red-500" : "border-white/10"} outline-none py-6 text-2xl md:text-3xl font-['Barlow_Condensed'] font-bold tracking-tighter focus:border-[#FF7F11] transition-all`}
                />
                <button
                  onClick={handleNikCheck}
                  disabled={nikInput.length < 16 || isSearchingNik}
                  className="px-10 py-6 bg-white text-black font-['Bebas_Neue'] text-2xl uppercase hover:bg-[#FF7F11] hover:text-white transition-all disabled:opacity-50 disabled:hover:bg-white disabled:hover:text-black"
                >
                  {isSearchingNik ? "MEMPROSES..." : "VERIFIKASI"}
                </button>
              </div>
              {nikError && (
                <div className="text-red-500 text-[10px] font-['Space_Mono'] font-bold uppercase py-2">
                  ⚠️ {nikError} —{" "}
                  <Link
                    to="/layanan/pendaftaran-warga"
                    className="underline hover:text-white transition-colors"
                  >
                    Daftar Warga Baru
                  </Link>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {formData.nama && (
                <motion.div
                  key="identitas-found"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-8 border-t border-white/5"
                >
                  <div className="space-y-2">
                    <label className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.3em] text-white/40">
                      {capitalizeEachWord("Nama Lengkap")}
                    </label>
                    <div className="text-3xl font-['Barlow_Condensed'] font-bold uppercase py-4 text-[#FF7F11]">
                      {formData.nama}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.3em] text-white/40">
                      {capitalizeEachWord("Alamat Domisili")}
                    </label>
                    <div className="text-lg font-['Barlow_Condensed'] uppercase py-4 leading-tight opacity-80">
                      {formData.alamat}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ),
    },
    {
      title: "Detail Persyaratan",
      description: "Lengkapi informasi khusus untuk surat ini",
      content: (
        <div className="space-y-12">
          <h3 className="text-5xl font-['Bebas_Neue'] uppercase leading-tight">
            Detail <Highlight>Persyaratan</Highlight>
          </h3>

          <div className="bg-[#1A1A1A] p-12 space-y-10 border border-white/10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {selectedLetter?.fields
                .filter((f: any) => {
                  const id = f.id.toLowerCase();
                  return !["nik", "nama", "alamat", "pendudukid"].includes(id);
                })
                .map((f: any) => {
                  const value = dynamicFields[f.id] || "";
                  const fieldId = f.id.toLowerCase();

                  if (fieldId === "dusun") {
                    return (
                      <div key={f.id} className="space-y-2">
                        <label className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.3em] font-black text-[#FF7F11]">
                          {capitalizeEachWord(f.label)}
                        </label>
                        <select
                          value={value}
                          onChange={(e) =>
                            setDynamicFields({
                              ...dynamicFields,
                              [f.id]: e.target.value.toUpperCase(),
                            })
                          }
                          className="w-full bg-[#0A0A0A] text-white border-b border-white/10 outline-none py-4 px-2 text-2xl font-['Barlow_Condensed'] uppercase focus:border-[#FF7F11] transition-all"
                        >
                          <option value="">
                            -- {capitalizeEachWord("Pilih Dusun")} --
                          </option>
                          {wilayahList.map((w: any) => (
                            <option key={w.dusun} value={w.dusun.toUpperCase()}>
                              {capitalizeEachWord(w.dusun)}
                            </option>
                          ))}
                        </select>
                      </div>
                    );
                  }

                  return (
                    <div key={f.id} className="space-y-2">
                      <label className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.3em] font-black text-[#FF7F11]">
                        {capitalizeEachWord(f.label)}
                      </label>
                      <input
                        type={f.type === "date" ? "date" : "text"}
                        placeholder={capitalizeEachWord(
                          f.placeholder || f.label,
                        )}
                        value={value}
                        onChange={(e) =>
                          setDynamicFields({
                            ...dynamicFields,
                            [f.id]: e.target.value.toUpperCase(),
                          })
                        }
                        className="w-full bg-transparent text-white border-b border-white/10 outline-none py-4 text-2xl font-['Barlow_Condensed'] uppercase focus:border-[#FF7F11] transition-all"
                      />
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Konfirmasi Akhir",
      description: "Permohonan anda telah berhasil dikirim",
      content: (
        <div className="text-center py-12 md:py-20 space-y-10 md:space-y-16 animate-in zoom-in duration-700">
          <div className="relative inline-block">
            <div className="w-32 h-32 md:w-40 md:h-40 bg-[#FF7F11] text-white flex items-center justify-center text-7xl md:text-8xl italic font-black shadow-2xl skew-x-[-6deg] border-[12px] border-white/10">
              !
            </div>
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute -top-4 -right-4 bg-white text-[#FF7F11] px-4 py-1 font-['Space_Mono'] text-[10px] font-bold tracking-widest shadow-xl"
            >
              TERKIRIM_
            </motion.div>
          </div>

          <div className="space-y-12">
            <div className="space-y-4">
              <h3 className="text-6xl md:text-9xl font-['Bebas_Neue'] uppercase leading-[0.8] tracking-tighter">
                SUKSES <br />
                <Highlight>DIAJUKAN.</Highlight>
              </h3>
              <div className="flex items-center justify-center gap-4 py-4">
                <div className="h-[1px] w-12 bg-white/10" />
                <p className="font-['Space_Mono'] text-[10px] md:text-[12px] tracking-[0.4em] uppercase text-[#FF7F11] font-bold">
                  Document DNA & Tracking ID
                </p>
                <div className="h-[1px] w-12 bg-white/10" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              <div className="bg-[#111111] p-8 border border-white/5 space-y-6 text-left relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-2 text-[40px] opacity-5 select-none font-black">
                  ID_
                </div>
                <label className="text-[10px] font-['Space_Mono'] text-white/40 uppercase tracking-widest">
                  Kode ID Dokument / Resi
                </label>
                <div className="relative">
                  <div className="text-[#FF7F11] font-['Space_Mono'] text-2xl md:text-3xl font-bold break-all select-all">
                    {submissionSuccessId}
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(submissionSuccessId);
                        alert("ID Berhasil Disalin!");
                      }}
                      className="text-[10px] font-['Space_Mono'] text-white/60 hover:text-white underline uppercase"
                    >
                      Salin Kode ID
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-[#111111] p-8 border border-white/5 flex flex-col items-center justify-center space-y-4 group relative overflow-hidden">
                <div className="absolute inset-0 bg-[#FF7F11]/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="w-32 h-32 bg-white/5 border border-dashed border-white/10 flex flex-col items-center justify-center p-4 relative z-10">
                  <div className="text-[8px] font-['Space_Mono'] text-white/20 text-center uppercase tracking-tighter">
                    Digital Signature Generating...
                  </div>
                  <div className="mt-2 w-16 h-16 border-2 border-[#FF7F11]/20 animate-spin-slow rounded-none flex items-center justify-center">
                    <div className="w-8 h-8 bg-[#FF7F11]/20" />
                  </div>
                </div>
                <div className="text-[10px] font-['Space_Mono'] text-white/40 uppercase text-center tracking-widest">
                  QR Code Seal Status: Processing
                </div>
              </div>
            </div>

            <div className="space-y-8 pt-8">
              <div className="flex flex-col items-center space-y-2">
                <div className="w-2 h-2 bg-[#FF7F11] animate-ping mb-2" />
                <p className="text-[11px] md:text-[13px] font-['Space_Mono'] text-white/60 uppercase font-black tracking-[0.2em] max-w-md mx-auto leading-relaxed">
                  {capitalizeEachWord(
                    "Notifikasi sedang dikirim ke WhatsApp Anda. Simpan nomor di atas untuk melacak status surat.",
                  )}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleBackToHome}
                  className="px-10 py-6 bg-white text-black font-['Bebas_Neue'] text-2xl uppercase hover:bg-[#FF7F11] hover:text-white transition-all shadow-xl"
                >
                  KEMBALI KE BERANDA
                </button>
                <button
                  onClick={() => window.location.reload()}
                  className="px-10 py-6 border-2 border-white/10 text-white font-['Bebas_Neue'] text-2xl uppercase hover:bg-white hover:text-black transition-all shadow-xl"
                >
                  AJUKAN SURAT LAIN
                </button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  const renderLetterSelection = () => (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-white/5 pb-12">
        <div className="space-y-4">
          <h3 className="text-6xl md:text-8xl font-['Bebas_Neue'] uppercase leading-none tracking-tighter">
            Pilih <br />
            <span className="text-[#FF7F11]">Layanan Surat.</span>
          </h3>
          <p className="text-[10px] font-['Space_Mono'] uppercase tracking-[0.5em] text-white/30">
            Select official village document service
          </p>
        </div>
        <div className="relative group w-full md:w-96">
          <input
            type="text"
            placeholder={capitalizeEachWord("Cari Nama Surat...")}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 text-white p-6 outline-none font-['Barlow_Condensed'] text-xl uppercase tracking-tighter border border-white/5 focus:border-[#FF7F11] transition-all"
          />
          <div className="absolute right-6 top-1/2 -translate-y-1/2 text-[#FF7F11] font-black text-xl italic">
            SEARCH_
          </div>
        </div>
      </div>

      <div className="flex overflow-x-auto custom-scrollbar-hide pb-6 gap-4 scroll-smooth">
        <button
          onClick={() => setActiveCategory("all")}
          className={`flex-none px-8 py-3 font-['Space_Mono'] text-[10px] uppercase tracking-[0.2em] transition-all border ${activeCategory === "all" ? "bg-[#FF7F11] border-[#FF7F11] text-white shadow-[0_0_20px_rgba(255,127,17,0.3)]" : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"}`}
        >
          🔥 {capitalizeEachWord("Semua Layanan")}
        </button>
        {availableCategories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex-none px-8 py-3 font-['Space_Mono'] text-[10px] uppercase tracking-[0.2em] transition-all border ${activeCategory === cat.id ? "bg-[#FF7F11] border-[#FF7F11] text-white shadow-[0_0_20px_rgba(255,127,17,0.3)]" : "bg-white/5 border-white/5 text-white/40 hover:bg-white/10"}`}
          >
            {cat.icon} {capitalizeEachWord(cat.name)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredLetters.map((l, i) => (
          <motion.button
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
            key={l.id}
            onClick={() => handleLetterSelect(l)}
            className="p-8 md:p-10 border border-white/5 hover:border-[#FF7F11]/30 text-left transition-all group flex justify-between items-start bg-white/[0.01] hover:bg-white/[0.03] overflow-hidden relative min-h-[160px]"
          >
            <div className="absolute top-0 left-0 w-1 h-0 group-hover:h-full bg-[#FF7F11] transition-all duration-300" />
            <div className="relative z-10 space-y-4">
              <div className="space-y-1">
                <span className="px-2 py-0.5 bg-[#FF7F11]/10 text-[#FF7F11] text-[8px] font-['Space_Mono'] uppercase tracking-widest w-fit border border-[#FF7F11]/20">
                  {capitalizeEachWord(l.category)}
                </span>
                <div className="text-3xl md:text-4xl font-['Barlow_Condensed'] font-black uppercase tracking-tight text-white group-hover:text-[#FF7F11] transition-colors leading-none pt-2">
                  {capitalizeEachWord(l.name)}
                </div>
              </div>
              <p className="text-[11px] font-['Raleway'] text-white/30 max-w-[280px] leading-relaxed">
                {l.description ||
                  "Layanan surat kependudukan resmi untuk warga desa."}
              </p>
            </div>
            <div className="flex flex-col items-end gap-12 font-['Space_Mono']">
              <span className="text-[10px] text-white/10 group-hover:text-[#FF7F11]/40 transition-colors">
                #{String(i + 1).padStart(3, "0")}
              </span>
              <span className="text-3xl text-white/10 group-hover:text-[#FF7F11] transition-all translate-x-2 group-hover:translate-x-0">
                →
              </span>
            </div>
          </motion.button>
        ))}
        {filteredLetters.length === 0 && (
          <div className="md:col-span-2 py-32 text-center border border-dashed border-white/10 bg-white/[0.01]">
            <div className="inline-block p-6 rounded-none border border-white/5 mb-6 text-white/10 text-4xl italic">
              NOT_FOUND
            </div>
            <p className="font-['Space_Mono'] text-[10px] text-white/20 uppercase tracking-[0.5em] font-black">
              Layanan tidak tersedia di kategori ini
            </p>
          </div>
        )}
      </div>
    </div>
  );

  const renderContent = () => {
    if (slug === "pendaftaran-warga" || slug === "penduduk") {
      return (
        <FormWizard
          steps={registrationSteps}
          currentStep={currentStep}
          onStepChange={setCurrentStep}
          onComplete={handleRegistrationSubmit}
          showProgress={true}
          variant="industrial"
          submitLabel="Daftarkan Sekarang"
        />
      );
    }

    if (slug === "e-surat") {
      if (!selectedLetter) return renderLetterSelection();

      return (
        <FormWizard
          steps={suratSteps}
          currentStep={currentStep}
          onStepChange={setCurrentStep}
          onComplete={handleSubmit}
          showProgress={true}
          variant="industrial"
          submitLabel="Ajukan Surat"
          disableNext={currentStep === 1 && !formData.nama}
        />
      );
    }

    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-center border-4 border-dashed border-white/10 p-20 bg-white/[0.02] relative">
        <h3 className="text-7xl font-['Bebas_Neue'] uppercase mb-8 leading-none">
          Layanan <br /> Tidak Ditemukan.
        </h3>
        <Link
          to="/"
          className="mt-12 px-12 py-5 bg-white text-[#1A1A1A] font-['Bebas_Neue'] text-2xl uppercase hover:bg-[#FF7F11] hover:text-white transition-all"
        >
          Kembali Ke Beranda
        </Link>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white">
      {/* Header Section */}
      <div className="bg-[#1A1A1A] pt-40 pb-20 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-16">
          <MultiDirScrollTitle
            lines={["Portal Layanan", "Masyarakat."]}
            variant="dark"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-16 pb-60">
        {slug === "e-surat" && !selectedLetter ? (
          <div className="mt-20">{renderContent()}</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-20 mt-10 md:mt-20 items-start">
            {/* Sidebar / Info Panel - Smaller on form active */}
            <div
              className={`md:col-span-3 lg:col-span-3 space-y-12 sticky top-40 animate-in fade-in slide-in-from-left-4 duration-700 ${selectedLetter ? "hidden lg:block" : "block"}`}
            >
              <div className="p-10 bg-[#FF7F11] text-white shadow-2xl relative overflow-hidden group">
                <div className="absolute bottom-[-20%] right-[-10%] text-[8vw] font-['Bebas_Neue'] opacity-10 group-hover:scale-110 transition-all">
                  STATUS
                </div>
                <h4 className="text-[10px] font-black uppercase tracking-[0.4em] mb-4 relative z-10">
                  CORE_SYSTEM_V{tenantId ? "3.0" : "X.X"}
                </h4>
                <div className="flex items-center gap-4 relative z-10">
                  <div className="w-3 h-3 rounded-none bg-white animate-pulse" />
                  <p className="text-4xl font-['Bebas_Neue'] uppercase italic tracking-wider">
                    {tenantId ? "KONEKSI_AKTIF" : "MENCARI_SIGNAL"}
                  </p>
                </div>
              </div>

              <div className="space-y-6">
                <h5 className="text-[10px] font-['Space_Mono'] uppercase tracking-widest text-[#FF7F11] font-bold">
                  Integritas Data
                </h5>
                <p className="text-lg font-['Barlow_Condensed'] leading-tight text-white/60 text-justify uppercase tracking-tighter">
                  Seluruh pengajuan menggunakan sistem{" "}
                  <span className="text-white font-bold">
                    Verification Logic
                  </span>{" "}
                  untuk menjamin keabsahan pemohon. Data diproses secara
                  terenkripsi melalui{" "}
                  <span className="text-white font-bold">Secure Node</span>{" "}
                  kependudukan {villageName}.
                </p>
              </div>

              <div className="p-8 border border-white/10 bg-white/[0.02] space-y-4">
                <span className="text-[9px] font-['Space_Mono'] uppercase tracking-widest text-white/40">
                  Butuh Bantuan Cepat?
                </span>
                <a
                  href="#"
                  className="block text-2xl font-['Bebas_Neue'] text-[#FF7F11] hover:text-white transition-colors"
                >
                  HUBUNGI OPERATOR DESA
                </a>
              </div>
            </div>

            {/* Main Content Area - Wider on form active */}
            <div
              className={`${selectedLetter ? "md:col-span-12 lg:col-span-9" : "md:col-span-8 lg:col-span-9"} relative animate-in fade-in slide-in-from-right-4 duration-700`}
            >
              {renderContent()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
