"use client";

import { useState } from "react";
import { MessageCircle, Minus, Plus, Trash2, X } from "lucide-react";
import { formatBs, formatUsd } from "@/lib/bcv";
import { buildWhatsAppOrderUrl, type CartItem } from "@/lib/utils/whatsapp";
import type { Store } from "@/types/database";

interface CartDrawerProps {
  store: Store;
  items: CartItem[];
  effectiveRate: number | null;
  onUpdateQty: (productId: string, delta: number) => void;
  onClear: () => void;
  onClose: () => void;
}

export function CartDrawer({
  store,
  items,
  effectiveRate,
  onUpdateQty,
  onClear,
  onClose,
}: CartDrawerProps) {
  const [customerNote, setCustomerNote] = useState("");

  const totalUsd = items.reduce(
    (acc, item) => acc + Number(item.product.price_usd) * item.quantity,
    0
  );

  const whatsappUrl = buildWhatsAppOrderUrl({
    store,
    items,
    effectiveRate,
    customerNote,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4">
      <div className="flex max-h-[90vh] w-full max-w-md flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">Tu pedido</h2>
            <p className="text-xs text-slate-500">{store.name}</p>
          </div>
          <div className="flex items-center gap-2">
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Vaciar</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-slate-900">
                  {product.name}
                </p>
                <p className="text-xs text-slate-500">
                  ${formatUsd(Number(product.price_usd))} c/u
                  {effectiveRate &&
                    ` · Bs. ${formatBs(Number(product.price_usd), effectiveRate)}`}
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateQty(product.id, -1)}
                  aria-label="Restar cantidad"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center text-xs font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(product.id, 1)}
                  aria-label="Sumar cantidad"
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          <div>
            <label className="block text-xs font-medium text-slate-700">
              Nota para la tienda (opcional)
            </label>
            <textarea
              rows={2}
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Ej. Retiro en tienda / Pago móvil / Delivery en..."
              className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-5 pt-4 pb-14 sm:pb-5 space-y-3 rounded-b-2xl">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-600">Total USD</span>
            <span className="text-lg font-extrabold text-slate-900 tabular-nums">
              ${formatUsd(totalUsd)}
            </span>
          </div>
          {effectiveRate && (
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Total Bs (Tasa {effectiveRate.toFixed(2)})</span>
              <span className="font-bold text-slate-800 tabular-nums">
                Bs. {formatBs(totalUsd, effectiveRate)}
              </span>
            </div>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white shadow-sm hover:opacity-95"
            style={{ backgroundColor: store.primary_color }}
          >
            <MessageCircle className="h-4 w-4" />
            <span>Enviar pedido por WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
