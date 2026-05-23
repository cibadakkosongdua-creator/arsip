/**
 * export.ts — Excel export utility using the xlsx library
 * Install: npm install xlsx
 * Usage: exportToExcel(data, headers, filename)
 */

export interface ExportColumn {
  key: string;
  header: string;
  width?: number;
}

export async function exportToExcel<T extends Record<string, unknown>>(
  data: T[],
  columns: ExportColumn[],
  filename: string,
): Promise<void> {
  try {
    const XLSX = await import("xlsx");

    // Build header row
    const headerRow = columns.map((c) => c.header);

    // Build data rows
    const dataRows = data.map((item) =>
      columns.map((col) => {
        const val = item[col.key];
        if (val instanceof Date) return val.toLocaleDateString("id-ID");
        return val ?? "-";
      }),
    );

    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet([headerRow, ...dataRows]);

    // Set column widths
    ws["!cols"] = columns.map((c) => ({ wch: c.width ?? 20 }));

    // Style header row (bold)
    const range = XLSX.utils.decode_range(ws["!ref"] ?? "A1");
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddr = XLSX.utils.encode_cell({ r: 0, c: col });
      if (!ws[cellAddr]) continue;
      ws[cellAddr].s = {
        font: { bold: true },
        fill: { fgColor: { rgb: "E2E8F0" } },
      };
    }

    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data");

    // Download
    XLSX.writeFile(
      wb,
      `${filename}_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  } catch (err) {
    console.error("Export failed:", err);
    throw new Error("Gagal mengexport data. Pastikan library xlsx terinstall.");
  }
}

// ─── Pre-defined export configs per page ──────────────────────────────────────

export const EXPORT_CONFIG = {
  suratMasuk: [
    { key: "id", header: "Kode Agenda", width: 14 },
    { key: "nomor", header: "Nomor Surat", width: 28 },
    { key: "asal", header: "Asal Surat", width: 30 },
    { key: "perihal", header: "Perihal", width: 40 },
    { key: "tanggal", header: "Tanggal Terima", width: 16 },
    { key: "status", header: "Status", width: 12 },
    { key: "prioritas", header: "Prioritas", width: 10 },
  ] as ExportColumn[],

  suratKeluar: [
    { key: "id", header: "Kode Agenda", width: 14 },
    { key: "nomor", header: "Nomor Surat", width: 28 },
    { key: "perihal", header: "Perihal", width: 40 },
    { key: "tujuan", header: "Tujuan", width: 30 },
    { key: "tanggal", header: "Tanggal", width: 14 },
    { key: "status", header: "Status", width: 24 },
  ] as ExportColumn[],

  kepegawaian: [
    { key: "nama", header: "Nama Pegawai", width: 32 },
    { key: "nip", header: "NIP/NUPTK", width: 22 },
    { key: "jabatan", header: "Jabatan", width: 24 },
    { key: "status", header: "Status", width: 10 },
    { key: "golongan", header: "Golongan", width: 10 },
    { key: "tmt", header: "TMT", width: 12 },
    { key: "mapel", header: "Mata Pelajaran", width: 20 },
    { key: "kelengkapan", header: "Kelengkapan (%)", width: 14 },
  ] as ExportColumn[],

  sppd: [
    { key: "id", header: "ID SPPD", width: 10 },
    { key: "nama", header: "Pegawai", width: 30 },
    { key: "tujuan", header: "Tujuan", width: 35 },
    { key: "tanggal", header: "Tanggal", width: 14 },
    { key: "nominal", header: "Nominal (Rp)", width: 14 },
    { key: "status", header: "Status", width: 10 },
  ] as ExportColumn[],
} as const;
