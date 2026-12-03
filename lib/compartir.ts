// "Compartir versículo" (crecimiento orgánico): arma una imagen vertical con el versículo y la marca discreta "Yo Soy"
// y la comparte con el menú del celular (WhatsApp, Instagram…). Si el celular no comparte imágenes, comparte el texto;
// si tampoco, lo copia. Todo pasa en el celular: no se envía nada a ningún servidor.
// Los colores van escritos porque un lienzo (canvas) no lee las variables de la marca: son los de la FICHA-ARTE.

export type ResultadoCompartir = "compartido" | "copiado" | "cancelado" | "fallo";

const ANCHO = 1080;
const ALTO = 1350;

function partirEnLineas(ctx: CanvasRenderingContext2D, texto: string, maximo: number): string[] {
  const lineas: string[] = [];
  let actual = "";
  for (const palabra of texto.split(/\s+/)) {
    const prueba = actual ? `${actual} ${palabra}` : palabra;
    if (ctx.measureText(prueba).width > maximo && actual) {
      lineas.push(actual);
      actual = palabra;
    } else actual = prueba;
  }
  if (actual) lineas.push(actual);
  return lineas;
}

function fuenteDe(variable: string, respaldo: string): string {
  const v = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
  return v ? `${v}, ${respaldo}` : respaldo;
}

async function imagenDelVersiculo(cita: string, texto: string): Promise<Blob | null> {
  await document.fonts.ready;
  const lienzo = document.createElement("canvas");
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  const ctx = lienzo.getContext("2d");
  if (!ctx) return null;

  // Fondo: noche cálida con un amanecer dorado arriba (la paleta de la app).
  const fondo = ctx.createLinearGradient(0, 0, 0, ALTO);
  fondo.addColorStop(0, "#3a2618");
  fondo.addColorStop(1, "#231a14");
  ctx.fillStyle = fondo;
  ctx.fillRect(0, 0, ANCHO, ALTO);
  const brillo = ctx.createRadialGradient(ANCHO * 0.8, 0, 0, ANCHO * 0.8, 0, ANCHO * 0.9);
  brillo.addColorStop(0, "rgba(245, 158, 11, 0.45)");
  brillo.addColorStop(1, "rgba(245, 158, 11, 0)");
  ctx.fillStyle = brillo;
  ctx.fillRect(0, 0, ANCHO, ALTO);

  const serif = fuenteDe("--font-fraunces", "Georgia, serif");
  const sans = fuenteDe("--font-figtree", "Arial, sans-serif");

  // Versículo: tamaño según el largo, centrado en el alto.
  const tam = texto.length > 220 ? 52 : texto.length > 140 ? 60 : 70;
  ctx.font = `600 ${tam}px ${serif}`;
  const lineas = partirEnLineas(ctx, `«${texto}»`, ANCHO - 200);
  const alto = lineas.length * tam * 1.32;
  let y = (ALTO - alto) / 2 - 40;
  ctx.fillStyle = "#fffaf2";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  for (const l of lineas) {
    ctx.fillText(l, ANCHO / 2, y);
    y += tam * 1.32;
  }
  ctx.font = `700 36px ${sans}`;
  ctx.fillStyle = "#f3c887";
  ctx.fillText(`${cita.toUpperCase()} · REINA-VALERA 1909`, ANCHO / 2, y + 36);

  // Marca discreta abajo.
  ctx.font = `600 34px ${serif}`;
  ctx.fillStyle = "rgba(255, 250, 242, 0.85)";
  ctx.fillText("Yo Soy", ANCHO / 2, ALTO - 150);
  ctx.font = `500 26px ${sans}`;
  ctx.fillStyle = "rgba(255, 250, 242, 0.6)";
  ctx.fillText("yosoycondios.com", ANCHO / 2, ALTO - 104);

  return new Promise((resolver) => lienzo.toBlob((b) => resolver(b), "image/png"));
}

export async function compartirVersiculo(cita: string, texto: string): Promise<ResultadoCompartir> {
  const comoTexto = `«${texto}» ${cita} (Reina-Valera 1909) — desde Yo Soy · yosoycondios.com`;
  try {
    const imagen = await imagenDelVersiculo(cita, texto);
    if (imagen && navigator.canShare) {
      const archivo = new File([imagen], "versiculo-yo-soy.png", { type: "image/png" });
      if (navigator.canShare({ files: [archivo] })) {
        await navigator.share({ files: [archivo], text: comoTexto });
        return "compartido";
      }
    }
    if (navigator.share) {
      await navigator.share({ text: comoTexto });
      return "compartido";
    }
    await navigator.clipboard.writeText(comoTexto);
    return "copiado";
  } catch (e) {
    if (e instanceof DOMException && e.name === "AbortError") return "cancelado";
    console.warn("[compartir] no se pudo compartir el versículo", e);
    return "fallo";
  }
}
