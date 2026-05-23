"use client";
import { useState, useCallback } from "react";

/**
 * usePrint — eliminates the print boilerplate from every page.
 *
 * PROBLEM being solved: every page had:
 *   const [isPrinting, setIsPrinting] = useState(false)
 *   const handlePrint = () => { setIsPrinting(true); setTimeout(() => { window.print(); ... }) }
 *   <div className={isPrinting ? "block" : "hidden"}>
 *
 * NOW: const { isPrinting, handlePrint } = usePrint()
 */

export function usePrint(delay = 100) {
  const [isPrinting, setIsPrinting] = useState(false);

  const handlePrint = useCallback(() => {
    setIsPrinting(true);
    setTimeout(() => {
      window.print();
      // Wait for print dialog to close before hiding the element
      setTimeout(() => setIsPrinting(false), 1200);
    }, delay);
  }, [delay]);

  // CSS class for print-only elements (hidden on screen, visible when printing)
  const printClass = isPrinting ? "block" : "hidden";

  return { isPrinting, handlePrint, printClass };
}

/**
 * getPrintCSS — returns a standard print CSS style string.
 * The elementId is the id of the div that should be visible when printing.
 * Everything else on the page is hidden.
 *
 * Usage: <style dangerouslySetInnerHTML={{ __html: getPrintCSS("my-print-area") }} />
 */
export function getPrintCSS(elementId: string, pageSize: "A4" | "A4 landscape" = "A4") {
  return `
    @media print {
      body * { visibility: hidden; }
      #${elementId}, #${elementId} * { visibility: visible; }
      #${elementId} {
        position: fixed;
        left: 0; top: 0;
        width: 100%; height: auto;
        margin: 0; padding: 10mm;
        background: white;
        z-index: 9999;
      }
      @page { size: ${pageSize}; margin: 10mm; }
      header, nav, aside, [data-sidebar], [data-sidebar-inset] { display: none !important; }
    }
  `;
}
