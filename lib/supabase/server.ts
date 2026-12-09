import "server-only"

import { createMockSupabaseClient } from "./mock-client"

export function createServerSupabaseClient() {
  return createMockSupabaseClient()
}
