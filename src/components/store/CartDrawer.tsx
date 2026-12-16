"use client";

import { useState } from "react";
import {
  Check,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Store as StoreIcon,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { formatBs, formatUsd } from "@/lib/bcv";
import {
  buildWhatsAppOrderUrl,
  calculateOrderTotals,
  getConfiguredPaymentMethods,
  getEffectiveUnitPrice,
  PAYMENT_METHODS,
  type CartItem,
  type DeliveryMethod,
  type PaymentMethod,
} from "@/lib/utils/whatsapp";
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
  const [customerName, setCustomerName] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return localStorage.getItem("vitrina_buyer_name") ?? "";
    } catch {
      return "";
    }
  });
  const configuredMethods = getConfiguredPaymentMethods(store.payment_methods);
  const availablePaymentOptions =
    configuredMethods.length > 0 ? configuredMethods : PAYMENT_METHODS;

  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("pickup");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    () => availablePaymentOptions[0]?.id ?? "pago_movil"
  );
  const [customerNote, setCustomerNote] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function handleCopyPaymentDetails(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 2000);
    } catch {
      // Ignorar si el portapapeles no está disponible
    }
  }

  function handleNameChange(val: string) {
    setCustomerName(val);
    try {
      localStorage.setItem("vitrina_buyer_name", val);
    } catch {
      // Ignorar errores de almacenamiento local
    }
  }

  const fxDiscount = Number(store.fx_discount_percent ?? 0);
  const totals = calculateOrderTotals({
    items,
    fxDiscountPercent: fxDiscount,
    paymentMethod,
  });

  const whatsappUrl = buildWhatsAppOrderUrl({
    store,
    items,
    effectiveRate,
    customerName,
    deliveryMethod,
    deliveryAddress,
    paymentMethod,
    customerNote,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-md flex-col rounded-t-2xl bg-white shadow-xl sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Finalizar pedido
            </h2>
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

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {/* Productos del carrito */}
          <div className="space-y-2">
            {items.map(({ product, quantity }) => {
              const { unitPrice, isWholesale } = getEffectiveUnitPrice(
                product,
                quantity
              );
              return (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-xs font-bold text-slate-900 sm:text-sm">
                        {product.name}
                      </p>
                      {isWholesale && (
                        <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                          Mayor
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 tabular-nums">
                      ${formatUsd(unitPrice)} c/u
                      {effectiveRate &&
                        ` · Bs. ${formatBs(unitPrice, effectiveRate)}`}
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
                    <span className="w-6 text-center text-xs font-bold tabular-nums">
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
              );
            })}
          </div>

          {/* Mini-checkout de 10 segundos */}
          <div className="space-y-3 border-t border-slate-100 pt-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                1. Tu nombre
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ej. María Gómez"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700">
                2. Modalidad de entrega
              </span>
              <div className="mt-1.5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("pickup")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                    deliveryMethod === "pickup"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <StoreIcon className="h-3.5 w-3.5" />
                  <span>Retiro en tienda</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("delivery")}
                  className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold transition-colors ${
                    deliveryMethod === "delivery"
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <Truck className="h-3.5 w-3.5" />
                  <span>Delivery</span>
                </button>
              </div>

              {deliveryMethod === "delivery" && (
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Zona o dirección de entrega..."
                  className="mt-2 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-slate-500 focus:outline-none"
                />
              )}
            </div>

            <div>
              <div className="flex items-center justify-between">
                <span className="block text-xs font-semibold text-slate-700">
                  {configuredMethods.length > 0
                    ? "3. ¿Cómo vas a pagar?"
                    : "3. Método de pago"}
                </span>
                {fxDiscount > 0 && (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    -{fxDiscount}% en divisas
                  </span>
                )}
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {availablePaymentOptions.map((pm) => {
                  const active = paymentMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setPaymentMethod(pm.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "border-slate-900 bg-slate-900 text-white"
                          : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {pm.label}
                    </button>
                  );
                })}
              </div>

              {configuredMethods.length > 0 && store.payment_methods && (
                <div className="mt-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-700 space-y-2">
                  {paymentMethod === "pago_movil" &&
                    store.payment_methods.pago_movil?.enabled && (
                      <>
                        <div className="space-y-0.5 tabular-nums">
                          {store.payment_methods.pago_movil.bank && (
                            <p>
                              <strong className="text-slate-900">Banco:</strong>{" "}
                              {store.payment_methods.pago_movil.bank}
                            </p>
                          )}
                          {store.payment_methods.pago_movil.id_number && (
                            <p>
                              <strong className="text-slate-900">Cédula/RIF:</strong>{" "}
                              {store.payment_methods.pago_movil.id_number}
                            </p>
                          )}
                          {store.payment_methods.pago_movil.phone && (
                            <p>
                              <strong className="text-slate-900">Teléfono:</strong>{" "}
                              {store.payment_methods.pago_movil.phone}
                            </p>
                          )}
                          {effectiveRate && (
                            <p className="pt-0.5 font-bold text-emerald-700">
                              Monto exacto: Bs. {formatBs(totals.finalUsd, effectiveRate)}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const amountLine = effectiveRate
                              ? `Monto: Bs. ${formatBs(totals.finalUsd, effectiveRate)}`
                              : `Monto: $${formatUsd(totals.finalUsd)}`;
                            const copyText = [
                              "Pago Móvil",
                              store.payment_methods?.pago_movil?.bank
                                ? `Banco: ${store.payment_methods.pago_movil.bank}`
                                : null,
                              store.payment_methods?.pago_movil?.id_number
                                ? `Cédula/RIF: ${store.payment_methods.pago_movil.id_number}`
                                : null,
                              store.payment_methods?.pago_movil?.phone
                                ? `Teléfono: ${store.payment_methods.pago_movil.phone}`
                                : null,
                              amountLine,
                            ]
                              .filter(Boolean)
                              .join("\n");
                            handleCopyPaymentDetails("pago_movil", copyText);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100"
                        >
                          {copiedKey === "pago_movil" ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-emerald-700">¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar datos de Pago Móvil</span>
                            </>
                          )}
                        </button>
                      </>
                    )}

                  {paymentMethod === "zelle" &&
                    store.payment_methods.zelle?.enabled && (
                      <>
                        <div className="space-y-0.5 tabular-nums">
                          {store.payment_methods.zelle.contact && (
                            <p>
                              <strong className="text-slate-900">Zelle:</strong>{" "}
                              {store.payment_methods.zelle.contact}
                            </p>
                          )}
                          {store.payment_methods.zelle.holder_name && (
                            <p>
                              <strong className="text-slate-900">Titular:</strong>{" "}
                              {store.payment_methods.zelle.holder_name}
                            </p>
                          )}
                          <p className="pt-0.5 font-bold text-emerald-700">
                            Monto exacto: ${formatUsd(totals.finalUsd)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const copyText = [
                              "Zelle",
                              store.payment_methods?.zelle?.contact
                                ? `Dato: ${store.payment_methods.zelle.contact}`
                                : null,
                              store.payment_methods?.zelle?.holder_name
                                ? `Titular: ${store.payment_methods.zelle.holder_name}`
                                : null,
                              `Monto: $${formatUsd(totals.finalUsd)}`,
                            ]
                              .filter(Boolean)
                              .join("\n");
                            handleCopyPaymentDetails("zelle", copyText);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100"
                        >
                          {copiedKey === "zelle" ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-emerald-700">¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar datos de Zelle</span>
                            </>
                          )}
                        </button>
                      </>
                    )}

                  {paymentMethod === "usdt" &&
                    store.payment_methods.binance?.enabled && (
                      <>
                        <div className="space-y-0.5 tabular-nums">
                          {store.payment_methods.binance.pay_id && (
                            <p>
                              <strong className="text-slate-900">Binance Pay:</strong>{" "}
                              {store.payment_methods.binance.pay_id}
                            </p>
                          )}
                          <p className="pt-0.5 font-bold text-emerald-700">
                            Monto exacto: ${formatUsd(totals.finalUsd)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const copyText = [
                              "Binance Pay",
                              store.payment_methods?.binance?.pay_id
                                ? `Pay ID / Correo: ${store.payment_methods.binance.pay_id}`
                                : null,
                              `Monto: $${formatUsd(totals.finalUsd)}`,
                            ]
                              .filter(Boolean)
                              .join("\n");
                            handleCopyPaymentDetails("usdt", copyText);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-800 hover:bg-slate-100"
                        >
                          {copiedKey === "usdt" ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                              <span className="text-emerald-700">¡Copiado!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copiar datos de Binance</span>
                            </>
                          )}
                        </button>
                      </>
                    )}

                  {paymentMethod === "efectivo_usd" &&
                    store.payment_methods.cash_usd?.enabled && (
                      <div className="space-y-0.5 tabular-nums">
                        <p className="font-bold text-emerald-700">
                          Monto exacto: ${formatUsd(totals.finalUsd)}
                        </p>
                        {store.payment_methods.cash_usd.note && (
                          <p className="text-slate-600">
                            {store.payment_methods.cash_usd.note}
                          </p>
                        )}
                      </div>
                    )}
                </div>
              )}
            </div>

            <div>
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Nota adicional opcional..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-slate-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-5 pt-3.5 pb-5 space-y-2.5 rounded-b-2xl">
          {totals.discountUsd > 0 && (
            <div className="flex items-center justify-between text-xs text-emerald-700 font-semibold">
              <span>Descuento pago en divisas (-{totals.discountPercent}%)</span>
              <span className="tabular-nums">-${formatUsd(totals.discountUsd)}</span>
            </div>
          )}

          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-600">Total a pagar</span>
            <span className="text-lg font-extrabold text-slate-900 tabular-nums">
              ${formatUsd(totals.finalUsd)}
            </span>
          </div>

          {effectiveRate && !totals.isFxPayment && (
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Monto exacto en Bs (Tasa {effectiveRate.toFixed(2)})</span>
              <span className="font-bold text-slate-800 tabular-nums">
                Bs. {formatBs(totals.finalUsd, effectiveRate)}
              </span>
            </div>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              fetch("/api/metrics", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  storeId: store.id,
                  type: "whatsapp_click",
                }),
                keepalive: true,
              }).catch(() => {});
            }}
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
