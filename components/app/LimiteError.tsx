"use client";

// Si una sección falla (p. ej. sin internet al cargar la lista de libros), solo esa sección muestra el aviso con
// "Volver a intentar"; el resto de la pantalla sigue viva. Nunca pantalla en blanco.
import { Component, type ReactNode } from "react";

interface Props {
  titulo: string;
  children: ReactNode;
}

export class LimiteError extends Component<Props, { fallo: boolean; intento: number }> {
  state = { fallo: false, intento: 0 };

  static getDerivedStateFromError() {
    return { fallo: true };
  }

  componentDidCatch(error: unknown) {
    console.warn(`[sección] ${this.props.titulo}`, error);
  }

  render() {
    if (this.state.fallo) {
      return (
        <div role="alert" className="mt-4 rounded-[var(--radius-card)] bg-[var(--surface)] p-4 shadow-[var(--shadow-1)]">
          <p className="font-semibold">{this.props.titulo}</p>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">Revisa tu conexión a internet e inténtalo otra vez.</p>
          <button
            type="button"
            onClick={() => this.setState((s) => ({ fallo: false, intento: s.intento + 1 }))}
            className="mt-3 min-h-11 rounded-[var(--radius-button)] bg-[var(--surface-2)] px-4 text-sm font-semibold active:scale-[0.97]"
          >
            Volver a intentar
          </button>
        </div>
      );
    }
    return <div key={this.state.intento}>{this.props.children}</div>;
  }
}
