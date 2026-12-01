// Registro del consentimiento en el servidor, ligado a la identidad ya verificada (61 Gate 4). Idempotente por versión.
import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { FINALIDADES, VERSION_LEGAL } from "@/lib/legal";

export async function registrarConsentimiento(userId: string, origen: "codigo" | "enlace"): Promise<boolean> {
  const admin = supabaseAdmin();
  if (!admin) return false;
  const { data: ya } = await admin.from("consentimientos").select("id").eq("user_id", userId).eq("version", VERSION_LEGAL).is("retirado", null).limit(1);
  if (ya?.length) return true;
  const { error } = await admin.from("consentimientos").insert({ user_id: userId, version: VERSION_LEGAL, finalidades: [...FINALIDADES], origen });
  if (error) console.error("[consentimiento] no se pudo registrar", error.code);
  return !error;
}
