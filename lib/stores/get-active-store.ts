import "server-only"
import { resolveOnboardingState } from "@/lib/onboarding/resolve-onboarding-state"
import { createServerSupabaseClient } from "@/lib/supabase/server"

export async function getActiveStoreId() {
  const supabase = createServerSupabaseClient()
  const state = await resolveOnboardingState()

  if (state.status === "organization_provisioned") {
    const { data } = await supabase
      .from("stores")
      .select("id")
      .eq("organization_id", state.organizationId)
      .eq("status", "active")
      .limit(1)
      .maybeSingle()

    if (data?.id) return data.id
  }

  // Fallback for standalone demo mode when running in production without cookies
  const { data: fallbackStore } = await supabase
    .from("stores")
    .select("id")
    .limit(1)
    .maybeSingle()

  return fallbackStore?.id || "casa-noma-id"
}
