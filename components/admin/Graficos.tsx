"use client";

// Gráficos del panel con Recharts (22) y reglas de 17: sin grilla, sin 3D, label directo, color con significado,
// animación de entrada. Los colores salen de los tokens (var(--…)), nunca hex sueltos.
import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import { useReducedMotion } from "motion/react";

function Vacio({ texto }: { texto: string }) {
  return <p className="rounded-[var(--radius-button)] bg-[var(--bg)] p-4 text-sm text-[var(--text-secondary)]">{texto}</p>;
}

const dinero = (minor: number) => `$${(minor / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

export function BarrasMeses({ datos }: { datos: { mes: string; etiqueta: string; netoUSD: number }[] }) {
  const reduce = useReducedMotion();
  const ultimo = datos.length - 1;
  if (datos.every((d) => d.netoUSD === 0)) return <Vacio texto="Sin cobros todavía. Cuando Hotmart cobre la primera venta, aquí verás cómo crece mes a mes." />;
  return (
    <div className="h-56 w-full" role="img" aria-label={`Ingresos de los últimos ${datos.length} meses: ${datos.map((d) => `${d.etiqueta} ${dinero(d.netoUSD)}`).join(", ")}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={datos} margin={{ top: 24, right: 4, bottom: 0, left: 4 }}>
          <XAxis dataKey="etiqueta" tickLine={false} axisLine={false} tick={{ fill: "var(--text-secondary)", fontSize: 12 }} />
          <Tooltip cursor={{ fill: "var(--surface-2)" }} formatter={(v) => [dinero(Number(v)), "Ingresos"]} contentStyle={{ borderRadius: 12, border: "none", boxShadow: "var(--shadow-2)", background: "var(--surface)" }} />
          <Bar dataKey="netoUSD" radius={[8, 8, 0, 0]} isAnimationActive={!reduce} animationDuration={700}>
            {datos.map((d, i) => (
              <Cell key={d.mes} fill={i === ultimo ? "var(--accent)" : "var(--accent-soft)"} />
            ))}
            <LabelList dataKey="netoUSD" position="top" formatter={(v) => dinero(Number(v))} style={{ fill: "var(--text-primary)", fontSize: 12, fontWeight: 600 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function BarrasDias({ datos }: { datos: { dia: string; pausas: number }[] }) {
  const reduce = useReducedMotion();
  const total = datos.reduce((s, d) => s + d.pausas, 0);
  if (total === 0) return <Vacio texto="Sin pausas completadas en los últimos 30 días." />;
  return (
    <div className="h-40 w-full" role="img" aria-label={`Pausas completadas en los últimos ${datos.length} días: ${total} en total`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={datos} margin={{ top: 8, right: 0, bottom: 0, left: 0 }}>
          <XAxis
            dataKey="dia"
            tickLine={false}
            axisLine={false}
            interval={6}
            tick={{ fill: "var(--text-secondary)", fontSize: 11 }}
            tickFormatter={(d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "short" })}
          />
          <Tooltip
            cursor={{ fill: "var(--surface-2)" }}
            labelFormatter={(d) => new Date(`${String(d)}T12:00:00`).toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })}
            formatter={(v) => [String(v), "Pausas"]}
            contentStyle={{ borderRadius: 12, border: "none", boxShadow: "var(--shadow-2)", background: "var(--surface)" }}
          />
          <Bar dataKey="pausas" fill="var(--accent-2)" radius={[4, 4, 0, 0]} isAnimationActive={!reduce} animationDuration={700} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
