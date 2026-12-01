// Versión publicada (61 Gate 9): permite comprobar que producción, evidencia y auditoría usan el mismo commit.
// Solo datos no sensibles que Vercel ya expone en el despliegue.
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    git_sha: process.env.VERCEL_GIT_COMMIT_SHA ?? "local",
    deployment_id: process.env.VERCEL_DEPLOYMENT_ID ?? "local",
    entorno: process.env.VERCEL_ENV ?? "local",
  });
}
