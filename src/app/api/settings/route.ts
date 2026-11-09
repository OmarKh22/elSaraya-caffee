import { db } from "@/lib/db";
import { ok } from "@/lib/api-helpers";

/** الإعدادات العامة للموقع — يقرأها الموقع ويعدلها صاحب المتجر */
export async function GET() {
  const rows = await db.setting.findMany();
  const settings: Record<string, unknown> = {};
  for (const row of rows) {
    try {
      settings[row.key] = JSON.parse(row.value);
    } catch {
      settings[row.key] = row.value;
    }
  }
  return ok({ settings });
}
