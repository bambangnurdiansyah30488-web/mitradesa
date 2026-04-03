/**
 * Menghasilkan string di mana setiap awal kata adalah huruf kapital,
 * dan sisa katanya adalah huruf kecil (Capitalize Each Word).
 * Contoh: "NAMA LENGKAP" -> "Nama Lengkap"
 *         "budi s. santoso" -> "Budi S. Santoso"
 */
export function capitalizeEachWord(str) {
    if (!str)
        return "";
    return str
        .toLowerCase()
        .split(" ")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
}
