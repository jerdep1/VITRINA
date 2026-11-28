import { BRAND_CONFIG } from "@/config/brand";
import { formatUsd } from "@/lib/bcv";
import type { Product, Store } from "@/types/database";

/**
 * Descarga una imagen con CORS y la convierte a JPEG DataURL para compatibilidad total con jsPDF.
 */
async function loadImageAsJpegDataUrl(url: string): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const res = await fetch(url, { mode: "cors", signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return null;
    const blob = await res.blob();
    const bitmap = await createImageBitmap(blob);

    const maxSide = 200;
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bitmap.close();
      return null;
    }

    // Fondo blanco para imágenes transparentes
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    return canvas.toDataURL("image/jpeg", 0.78);
  } catch {
    return null;
  }
}

export async function generateDailyCatalogPdf({
  store,
  products,
}: {
  store: Store;
  products: Product[];
}) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  let y = 16;

  const availableProducts = products.filter((p) => p.is_available);

  // Precargar logo y fotos de productos en paralelo
  const [logoDataUrl, productImageEntries] = await Promise.all([
    store.logo_url ? loadImageAsJpegDataUrl(store.logo_url) : Promise.resolve(null),
    Promise.all(
      availableProducts.map(async (p) => {
        if (!p.image_url) return [p.id, null] as const;
        const dataUrl = await loadImageAsJpegDataUrl(p.image_url);
        return [p.id, dataUrl] as const;
      })
    ),
  ]);

  const productImages = new Map<string, string | null>(productImageEntries);

  // Logo del comercio
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, "JPEG", margin, 12, 16, 16);
    } catch {
      // Ignorar si falla inserción del logo
    }
  }

  const titleX = logoDataUrl ? margin + 20 : margin;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text(store.name, titleX, y);

  y += 6;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  const today = new Date().toLocaleDateString("es-VE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
  const rateText = "Precios en USD · Pago en Bs a la tasa BCV del día";
  doc.text(`${store.category} · Fecha: ${today}`, titleX, y);
  y += 4.5;
  doc.setFont("helvetica", "bold");
  doc.text(rateText, titleX, y);
  doc.setFont("helvetica", "normal");

  y = Math.max(y + 8, 32);
  doc.setDrawColor(220);
  doc.line(margin, y, pageWidth - margin, y);
  y += 7;

  const grouped = new Map<string, Product[]>();
  for (const p of availableProducts) {
    const cat = p.category || "General";
    const list = grouped.get(cat) ?? [];
    list.push(p);
    grouped.set(cat, list);
  }

  for (const [category, items] of grouped.entries()) {
    if (y > pageHeight - 28) {
      doc.addPage();
      y = 16;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(20);
    doc.text(category.toUpperCase(), margin, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    for (const item of items) {
      const thumb = productImages.get(item.id) ?? null;
      const thumbSize = 12;
      const textX = thumb ? margin + thumbSize + 3 : margin;
      const maxLeftWidth = pageWidth - textX - margin - 26;

      const attrParts = Object.entries(item.attributes ?? {})
        .slice(0, 3)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" · ");
      const skuText = item.sku ? `[${item.sku}] ` : "";
      const leftText = `${skuText}${item.name}${attrParts ? ` (${attrParts})` : ""}`;
      const wrapped = doc.splitTextToSize(leftText, maxLeftWidth) as string[];

      const rowHeight = thumb
        ? Math.max(thumbSize + 3, wrapped.length * 4.5 + 3)
        : Math.max(6, wrapped.length * 4.5 + 2);

      if (y + rowHeight > pageHeight - 14) {
        doc.addPage();
        y = 16;
      }

      if (thumb) {
        try {
          doc.addImage(thumb, "JPEG", margin, y - 3.5, thumbSize, thumbSize);
        } catch {
          // Ignorar miniatura si falla
        }
      }

      const priceText = `$${formatUsd(Number(item.price_usd))}`;

      doc.setTextColor(30);
      doc.text(wrapped, textX, y);
      doc.setFont("helvetica", "bold");
      doc.text(priceText, pageWidth - margin, y, { align: "right" });
      doc.setFont("helvetica", "normal");

      y += rowHeight;
    }

    y += 3;
  }

  if (!store.hide_branding) {
    doc.setFontSize(8);
    doc.setTextColor(130);
    doc.text(
      `Lista generada con ${BRAND_CONFIG.name}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: "center" }
    );
  }

  const isoDate = new Date().toISOString().slice(0, 10);
  doc.save(`lista-${store.slug}-${isoDate}.pdf`);
}
