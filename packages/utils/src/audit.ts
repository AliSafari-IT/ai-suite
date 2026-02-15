import { getSupabaseAdmin } from "./supabase";

export interface AuditLogEntry {
  action: string;
  user_id?: string;
  resource_type: string;
  resource_id?: string;
  metadata?: Record<string, unknown>;
}

export async function createAuditLog(entry: AuditLogEntry): Promise<void> {
  try {
    const supabase = getSupabaseAdmin();
    await supabase.from("audit_logs").insert({
      action: entry.action,
      user_id: entry.user_id,
      resource_type: entry.resource_type,
      resource_id: entry.resource_id,
      metadata: entry.metadata || {},
      created_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Audit log failed:", error);
  }
}
