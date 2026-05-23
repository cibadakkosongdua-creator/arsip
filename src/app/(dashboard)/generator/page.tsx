"use client";

import { useState } from "react";
import { BlurFade } from "@/components/ui/blur-fade";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Printer, Settings2, CheckCircle2, Loader2 } from "lucide-react";
import { KopSurat } from "@/components/shared/kop-surat";
import { useSekolahAssets } from "@/hooks/use-sekolah-assets";
import { KATEGORI_SURAT_GENERATOR } from "@/lib/constants";
import { SignaturePad } from "@/components/shared/signature-pad";

import TppkTemplate from "./templates/TppkTemplate";
import PanggilanTemplate from "./templates/PanggilanTemplate";
import AktifTemplate from "./templates/AktifTemplate";
import MutasiTemplate from "./templates/MutasiTemplate";
import AktifMengajarTemplate from "./templates/AktifMengajarTemplate";
import TugasDinasTemplate from "./templates/TugasDinasTemplate";
import SuratTugasKolektifTemplate from "./templates/SuratTugasKolektifTemplate";
import UndanganRapatTemplate from "./templates/UndanganRapatTemplate";
import SuratPengantarTemplate from "./templates/SuratPengantarTemplate";
import BeritaAcaraTemplate from "./templates/BeritaAcaraTemplate";
import SklTemplate from "./templates/SklTemplate";
import KuasaPipTemplate from "./templates/KuasaPipTemplate";

export default function GeneratorSuratPage() {
  const [jenisSurat, setJenisSurat] = useState("tppk");
  const [useTtd, setUseTtd] = useState(true);
  const [useStempel, setUseStempel] = useState(true);
  const {
    kopUrl,
    ttdUrl,
    stempelUrl,
    isLoading: assetsLoading,
  } = useSekolahAssets();

  const [liveTtdUrl, setLiveTtdUrl] = useState<string | null>(null);

  const activeTtdUrl = liveTtdUrl || ttdUrl;
  const finalTtdUrl = useTtd ? activeTtdUrl : null;
  const finalStempelUrl = useStempel ? stempelUrl : null;

  const handlePrint = () => {
    window.print();
  };

  const renderLayout = (
    formNode: React.ReactNode,
    previewNode: React.ReactNode,
  ) => {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print:block print:w-full print:gap-0 disable-transform-on-print">
        {/* Left Form Panel */}
        <BlurFade delay={0.2} inView className="lg:col-span-4 w-full print:hidden">
          <Card className="border-slate-200/50 dark:border-zinc-800/50 shadow-xl bg-white/80 dark:bg-zinc-900/80 backdrop-blur-2xl sticky top-6">
            <CardHeader className="border-b border-slate-100 dark:border-zinc-800/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Settings2 className="text-indigo-500 h-5 w-5" /> Konfigurasi
                Surat
              </CardTitle>
              <CardDescription>
                Isi data di bawah, preview akan otomatis terupdate.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  Jenis Surat / SK
                  {assetsLoading && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                  )}
                </label>
                <select
                  className="w-full flex h-10 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-slate-100 dark:focus-visible:ring-indigo-500 transition-colors cursor-pointer"
                  value={jenisSurat}
                  onChange={(e) => setJenisSurat(e.target.value)}
                >
                  {KATEGORI_SURAT_GENERATOR.map((cat) => (
                    <optgroup key={cat.id} label={cat.label} className="font-bold bg-slate-100 dark:bg-zinc-900 text-indigo-700 dark:text-indigo-400">
                      {cat.items.map((j) => (
                        <option key={j.value} value={j.value} className="font-normal text-slate-800 dark:text-slate-200">
                          {j.label}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                {assetsLoading && (
                  <p className="text-xs text-indigo-500 dark:text-indigo-400 flex items-center gap-1.5">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Memuat aset TTD &amp; stempel sekolah…
                  </p>
                )}
              </div>

              {/* Dynamic Form Injected Here */}
              {formNode}

              <div className="space-y-2 mt-4 pt-4 border-t border-slate-100 dark:border-zinc-800/50">
                <div className="flex items-center justify-between mb-4">
                  <div className="space-y-0.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Gunakan TTD</label>
                    <p className="text-[11px] text-muted-foreground">Tampilkan TTD digital di dokumen</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={useTtd} onChange={(e) => setUseTtd(e.target.checked)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500 rounded-full peer dark:bg-zinc-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
                
                <div className="flex items-center justify-between mb-6">
                  <div className="space-y-0.5">
                    <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Gunakan Stempel</label>
                    <p className="text-[11px] text-muted-foreground">Tampilkan stempel sekolah</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" checked={useStempel} onChange={(e) => setUseStempel(e.target.checked)} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-indigo-500 rounded-full peer dark:bg-zinc-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                  Tanda Tangan Elektronik (TTE) Live
                </label>
                <p className="text-xs text-muted-foreground mb-2">
                  Tanda tangani di sini jika Kepala Sekolah ingin melakukan approval langsung tanpa TTE default.
                </p>
                {useTtd ? (
                  <SignaturePad 
                    onSave={(dataUrl) => setLiveTtdUrl(dataUrl)} 
                    onCancel={() => setLiveTtdUrl(null)} 
                  />
                ) : (
                  <div className="p-4 border border-dashed rounded-lg bg-slate-50 dark:bg-zinc-900/50 text-center">
                    <p className="text-xs text-slate-400">Mode TTD sedang dinonaktifkan.</p>
                  </div>
                )}
              </div>

              <div className="mt-6 p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-sm text-indigo-800 dark:text-indigo-300 leading-relaxed">
                  Gunakan tombol Cetak PDF. Sidebar dan panel ini akan
                  disembunyikan otomatis saat dicetak.
                </p>
              </div>
            </CardContent>
          </Card>
        </BlurFade>

        {/* Right Preview Panel (A4 Format) */}
        <BlurFade
          delay={0.3}
          inView
          className="lg:col-span-8 flex justify-center overflow-x-auto w-full pb-8 print:block print:p-0 print:overflow-visible print:w-full custom-scrollbar disable-transform-on-print"
        >
          <div
            id="print-area"
            className="bg-white w-[210mm] min-h-[297mm] shadow-2xl rounded-sm text-black relative shrink-0 print:w-[210mm] print:h-auto print:shadow-none print:rounded-none print:overflow-visible"
            style={{ padding: "10mm 15mm" }}
          >
            {/* Kop Surat — pakai PNG nyata jika sudah diupload di Pengaturan */}
            <KopSurat kopUrl={kopUrl} isLoading={assetsLoading} />

            {/* Dynamic Preview Injected Here */}
            {previewNode}
          </div>
        </BlurFade>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10 print-block-wrapper">
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @media print {
          @page { size: auto; margin: 0; }
          
          /* Reset core body and layout to allow infinite scrolling pages */
          html, body, main { 
            height: auto !important; 
            min-height: auto !important;
            overflow: visible !important; 
            position: static !important;
            background: white !important;
          }

          /* Force all immediate children of body/main to expand fully */
          body > div, main > div, #__next, .print-block-wrapper {
            height: auto !important;
            min-height: auto !important;
            overflow: visible !important;
            display: block !important;
            position: static !important;
          }

          /* Disable transforms on the BlurFade wrappers which breaks browser pagination */
          .print-block-wrapper, .print-block-wrapper * {
             /* We only disable transform on the wrappers, not everything, but to be safe let's just reset the specific wrappers */
          }
          .disable-transform-on-print {
             transform: none !important;
          }

          header, nav, aside, [data-sidebar="sidebar"] { display: none !important; }
          
          #print-area {
            width: 100% !important; 
            height: auto !important;
            margin: 0 !important; 
            padding: 10mm 15mm !important;
            box-shadow: none !important; 
            background-color: white !important;
            overflow: visible !important;
            position: static !important;
          }
        }
      `,
        }}
      />

      <BlurFade delay={0.1} inView className="print:hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-4xl font-bold tracking-tight">
              Generator Surat
            </h1>
            <p className="text-lg text-muted-foreground">
              Buat surat dan Surat Keputusan (SK) resmi sekolah secara instan.
            </p>
          </div>
          <Button
            onClick={handlePrint}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl h-11 px-6 shadow-lg shadow-indigo-500/20 transition-all"
          >
            <Printer className="mr-2 h-5 w-5" />
            Cetak PDF
          </Button>
        </div>
      </BlurFade>

      {jenisSurat === "tppk" && (
        <TppkTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "panggilan" && (
        <PanggilanTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "aktif" && (
        <AktifTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "mutasi" && (
        <MutasiTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "aktif_mengajar" && (
        <AktifMengajarTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "tugas_dinas" && (
        <TugasDinasTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "tugas_kolektif" && (
        <SuratTugasKolektifTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "undangan_rapat" && (
        <UndanganRapatTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "surat_pengantar" && (
        <SuratPengantarTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "berita_acara" && (
        <BeritaAcaraTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "skl" && (
        <SklTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
      {jenisSurat === "kuasa_pip" && (
        <KuasaPipTemplate
          renderLayout={renderLayout}
          ttdUrl={finalTtdUrl}
          stempelUrl={finalStempelUrl}
        />
      )}
    </div>
  );
}
