import { createMockSupabaseClient } from "./mock-client"

let browserClient: ReturnType<typeof createMockSupabaseClient> | null = null

export function createBrowserSupabaseClient() {
  if (browserClient) return browserClient
  browserClient = createMockSupabaseClient()
  return browserClient
}
