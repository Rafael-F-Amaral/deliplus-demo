import "server-only"

import { createMockSupabaseClient } from "./mock-client"

export function createAdminSupabaseClient() {
  return createMockSupabaseClient()
}
