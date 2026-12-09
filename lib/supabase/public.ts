import "server-only"

import { createMockSupabaseClient } from "./mock-client"

export function createAnonymousSupabaseClient() {
  return createMockSupabaseClient()
}
