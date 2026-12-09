import "server-only"

export interface DemoServerAuth {
  userId: string
  orgId: string
  orgRole: string
  orgSlug: string
  sessionId: string
  getToken: (opts?: unknown) => Promise<string>
  has: (params?: { role?: string; permission?: string }) => boolean
}

export async function auth(): Promise<DemoServerAuth> {
  return {
    userId: "demo_user_01",
    orgId: "demo_org_01",
    orgRole: "org:admin",
    orgSlug: "casa-noma",
    sessionId: "demo_session_01",
    getToken: async () => "demo-jwt-token",
    has: () => true,
  }
}

export async function clerkClient() {
  return {
    organizations: {
      getOrganization: async ({ organizationId }: { organizationId: string }) => ({
        id: organizationId || "demo_org_01",
        name: "Casa Noma",
        slug: "casa-noma",
      }),
    },
    users: {
      getUser: async (userId: string) => ({
        id: userId || "demo_user_01",
        firstName: "Rafael",
        lastName: "Amaral",
        emailAddresses: [{ emailAddress: "gerente@casanoma.com.br" }],
      }),
    },
  }
}
