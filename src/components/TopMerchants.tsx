"use client";

import type { MerchantTotal } from "@/types";

interface TopMerchantsProps {
  merchants: MerchantTotal[];
}

function formatUYU(amount: number): string {
  return `$${Math.round(amount).toLocaleString("es-UY")}`;
}

export function TopMerchants({ merchants }: TopMerchantsProps) {
  if (merchants.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-zinc-500">
        No hay datos de comercios para mostrar.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-zinc-200 text-xs uppercase tracking-wider text-zinc-500 dark:border-zinc-800">
            <th className="pb-2 pr-4">#</th>
            <th className="pb-2 pr-4">Comercio</th>
            <th className="pb-2 pr-4 text-right">Monto</th>
            <th className="pb-2 text-right">Txns</th>
          </tr>
        </thead>
        <tbody>
          {merchants.map((m, i) => (
            <tr
              key={m.description}
              className="border-b border-zinc-100 dark:border-zinc-900"
            >
              <td className="py-2 pr-4 text-zinc-400">{i + 1}</td>
              <td className="py-2 pr-4">{m.description}</td>
              <td className="py-2 pr-4 text-right font-medium">
                {formatUYU(m.totalUYU)}
              </td>
              <td className="py-2 text-right text-zinc-500">
                {m.transactionCount}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
