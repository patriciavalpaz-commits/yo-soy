import { expect, test } from "@playwright/test";

// El camino de una compradora, de la página de ventas a los planes, y las puertas cerradas del servidor.

// Estas pruebas corren contra producción en cada cambio: sin esto, cada corrida se contaba como visitas reales
// en el panel (landing_vista/paywall_visto) y le mentía al analista de ventas. Se responde 204 sin guardar nada.
test.beforeEach(async ({ context }) => {
  await context.route(/\/api\/(eventos|errores)(\?|$)/, (r) => r.fulfill({ status: 204, body: "" }));
});

test("la página de ventas muestra la oferta real con sus regalos y lleva al recorrido", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("3 minutos con Dios");
  const oferta = page.locator("#oferta");
  await oferta.scrollIntoViewIfNeeded();
  await expect(oferta).toContainText("$24.99");
  await expect(oferta).toContainText("$3.99");
  await expect(oferta).toContainText("Garantía de Paz");
  // 4 regalos de cualquier plan + la Agenda 2027 dentro de la tarjeta anual.
  await expect(oferta.getByRole("img", { name: /Portada de/ })).toHaveCount(5);
  await expect(oferta).toContainText("Llévate tu Agenda 2027 de regalo");
  await expect(oferta.getByRole("link", { name: "Empezar mis 7 días gratis" })).toHaveAttribute("href", "/onboarding?plan=anual");
});

test("los planes dicen precio, fecha de cobro y garantía antes del botón, y la X cierra", async ({ page }) => {
  await page.goto("/");
  await page.goto("/planes");
  await expect(page.getByText("$24.99 al año")).toBeVisible();
  await expect(page.getByText(/primer cobro de US\$24\.99/)).toBeVisible();
  await expect(page.getByText(/Garantía de Paz/)).toBeVisible();
  await expect(page.getByText(/De regalo con el anual:/)).toBeVisible();
  await expect(page.getByText(/Agenda 2027 Yo Soy/)).toBeVisible();
  // El botón principal va directo a la página de pago de Hotmart (o a entrar, si no hay enlace de pago configurado)
  await expect(page.getByRole("link", { name: "Empezar mis 7 días gratis" })).toHaveAttribute("href", /pay\.hotmart\.com|\/entrar\?plan=anual/);
  await expect(page.getByText("Sin tarjeta")).toHaveCount(0);
  await page.getByRole("button", { name: "Cerrar y volver" }).click();
  await expect(page).not.toHaveURL(/\/planes/);
});

test("la app pide cuenta: sin sesión /app lleva a entrar", async ({ page, baseURL }) => {
  test.skip(baseURL?.startsWith("http://localhost") ?? false, "en desarrollo existe la revisión local de pantallas");
  await page.goto("/app");
  await expect(page).toHaveURL(/\/entrar/);
});

test("las puertas del servidor no se abren sin permiso", async ({ request }) => {
  expect((await request.get("/api/regalos/cuaderno")).status()).toBe(401);
  expect((await request.get("/api/regalos/no-existe")).status()).toBe(404);
  // Fondo de regalo: sin sesión no se consulta ni se reclama; un versículo raro se rechaza antes de mirar la sesión.
  expect((await request.get("/api/fondos/prueba")).status()).toBe(401);
  expect((await request.post("/api/fondos/prueba", { data: { versiculo: "PHP-4-6" } })).status()).toBe(401);
  expect((await request.post("/api/fondos/prueba", { data: { versiculo: "<script>" } })).status()).toBe(400);
  const acceso = await request.get("/api/acceso");
  expect(acceso.ok()).toBe(true);
  expect((await acceso.json()).acceso).toBe("sin_sesion");
  const webhook = await request.post("/api/webhooks/hotmart", { data: { event: "PURCHASE_APPROVED" } });
  expect([401, 503]).toContain(webhook.status());
  expect((await request.get("/api/recordatorio/baja?u=x&f=y")).status()).toBe(400);
});

test("las páginas legales existen y la privacidad no se contradice sobre la IA", async ({ page }) => {
  for (const ruta of ["/terminos", "/reembolsos", "/aviso-ia"]) {
    expect((await page.goto(ruta))?.status()).toBe(200);
  }
  await page.goto("/privacidad");
  await expect(page.getByText("Anthropic").first()).toBeVisible();
  await expect(page.getByText("no se envían a ninguna inteligencia artificial")).toHaveCount(0);
});

test("sin internet la página de ventas avisa en vez de romperse", async ({ page, context }) => {
  await page.goto("/");
  await context.setOffline(true);
  await page.locator("#oferta").getByRole("link", { name: "Empezar con el mensual" }).click();
  await expect(page.getByText(/conexión|internet/i).first()).toBeVisible();
  await context.setOffline(false);
});
