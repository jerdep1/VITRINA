import { BRAND_CONFIG } from "@/config/brand";
import { formatUsd } from "@/lib/bcv";
import type { Product, Store } from "@/types/database";

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length !== 6) return [6, 95, 70];
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if ([r, g, b].some((n) => Number.isNaN(n))) return [6, 95, 70];
  return [r, g, b];
}

function mixWithWhite(
  [r, g, b]: [number, number, number],
  ratio = 0.9
): [number, number, number] {
  return [
    Math.round(r + (255 - r) * ratio),
    Math.round(g + (255 - g) * ratio),
    Math.round(b + (255 - b) * ratio),
  ];
}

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

    const maxSide = 220;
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

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    return canvas.toDataURL("image/jpeg", 0.8);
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

  const brandRgb = hexToRgb(store.primary_color);
  const softTint = mixWithWhite(brandRgb, 0.92);
  const headerStyle = store.header_style ?? "clean";

  const availableProducts = products.filter((p) => p.is_available);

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

  const today = new Date().toLocaleDateString("es-VE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // Cabecera personalizada según el estilo elegido por la tienda
  let y = 16;
  if (headerStyle === "gradient") {
    doc.setFillColor(...brandRgb);
    doc.rect(0, 0, pageWidth, 36, "F");
  } else if (headerStyle === "tinted") {
    doc.setFillColor(...softTint);
    doc.rect(0, 0, pageWidth, 36, "F");
    doc.setFillColor(...brandRgb);
    doc.rect(0, 35.2, pageWidth, 0.8, "F");
  } else {
    doc.setFillColor(...brandRgb);
    doc.rect(0, 0, pageWidth, 2.5, "F");
  }

  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, "JPEG", margin, 9, 18, 18);
    } catch {
      // Ignorar si falla inserción del logo
    }
  }

  const titleX = logoDataUrl ? margin + 22 : margin;
  const isDarkHeader = headerStyle === "gradient";

  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  if (isDarkHeader) {
    doc.setTextColor(255, 255, 255);
  } else {
    doc.setTextColor(...brandRgb);
  }
  doc.text(store.name, titleX, y);

  y += 5.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  if (isDarkHeader) {
    doc.setTextColor(235, 245, 240);
  } else {
    doc.setTextColor(80, 90, 100);
  }
  doc.text(`${store.category} · Lista del ${today}`, titleX, y);

  y += 4.5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.text("Precios en USD · Pago en Bs a la tasa BCV del día", titleX, y);

  if (store.banner_text?.trim()) {
    y += 4.5;
    doc.setFont("helvetica", "italic");
    doc.setFontSize(8);
    doc.text(store.banner_text.trim().slice(0, 95), titleX, y);
  }

  y = 43;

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

    // Encabezado de categoría con acento de color de marca
    doc.setFillColor(...brandRgb);
    doc.rect(margin, y - 3.8, 2.2, 5, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(25, 30, 40);
    doc.text(category.toUpperCase(), margin + 4.5, y);
    y += 6;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);

    items.forEach((item, idx) => {
      const thumb = productImages.get(item.id) ?? null;
      const thumbSize = 12;
      const textX = thumb ? margin + thumbSize + 4 : margin + 2;
      const maxLeftWidth = pageWidth - textX - margin - 26;

      const attrParts = Object.entries(item.attributes ?? {})
        .slice(0, 3)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" · ");
      const skuText = item.sku ? `[${item.sku}] ` : "";
      const leftText = `${skuText}${item.name}${attrParts ? ` (${attrParts})` : ""}`;
      const wrapped = doc.splitTextToSize(leftText, maxLeftWidth) as string[];

      const rowHeight = thumb
        ? Math.max(thumbSize + 4, wrapped.length * 4.5 + 4)
        : Math.max(7, wrapped.length * 4.5 + 2.5);

      if (y + rowHeight > pageHeight - 15) {
        doc.addPage();
        y = 16;
      }

      if (idx % 2 === 0) {
        doc.setFillColor(248, 250, 252);
        doc.roundedRect(margin, y - 4.5, pageWidth - margin * 2, rowHeight - 1, 1.5, 1.5, "F");
      }

      if (thumb) {
        try {
          doc.addImage(thumb, "JPEG", margin + 1.5, y - 3.5, thumbSize, thumbSize);
        } catch {
          // Ignorar miniatura si falla
        }
      }

      const priceText = `$${formatUsd(Number(item.price_usd))}`;

      doc.setTextColor(30, 41, 59);
      doc.setFont("helvetica", "normal");
      doc.text(wrapped, textX, y);

      doc.setFont("helvetica", "bold");
      doc.setTextColor(...brandRgb);
      doc.text(priceText, pageWidth - margin - 2, y, { align: "right" });

      y += rowHeight;
    });

    y += 4;
  }

  if (!store.hide_branding) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(140);
    doc.text(
      `Catálogo generado con ${BRAND_CONFIG.name}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: "center" }
    );
  }

  const isoDate = new Date().toISOString().slice(0, 10);
  doc.save(`lista-${store.slug}-${isoDate}.pdf`);
}
