"use client"

import React, { createContext, useContext, useState } from "react"
import { useRouter } from "next/navigation"

export interface DemoUser {
  id: string
  fullName: string
  firstName: string
  lastName: string
  primaryEmailAddress: { emailAddress: string }
  imageUrl: string
}

export interface DemoOrganization {
  id: string
  name: string
  slug: string
  imageUrl: string
}

interface DemoAuthContextValue {
  isLoaded: boolean
  isSignedIn: boolean
  user: DemoUser
  organization: DemoOrganization
  signInDemo: (redirectTo?: string) => void
  signOut: (opts?: { redirectUrl?: string }) => Promise<void>
}

const DEFAULT_DEMO_USER: DemoUser = {
  id: "demo_user_01",
  fullName: "Rafael Amaral",
  firstName: "Rafael",
  lastName: "Amaral",
  primaryEmailAddress: { emailAddress: "gerente@casanoma.com.br" },
  imageUrl: "",
}

const DEFAULT_DEMO_ORG: DemoOrganization = {
  id: "demo_org_01",
  name: "Casa Noma",
  slug: "casa-noma",
  imageUrl: "",
}

const DemoAuthContext = createContext<DemoAuthContextValue>({
  isLoaded: true,
  isSignedIn: true,
  user: DEFAULT_DEMO_USER,
  organization: DEFAULT_DEMO_ORG,
  signInDemo: () => {},
  signOut: async () => {},
})

export function DemoAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [isSignedIn, setIsSignedIn] = useState(true)

  const signInDemo = (redirectTo = "/dashboard") => {
    setIsSignedIn(true)
    try {
      document.cookie = "deliplus_demo_session=1; path=/; max-age=86400"
      localStorage.setItem("deliplus_demo_session", "1")
    } catch {
      // ignore storage errors
    }
    router.push(redirectTo)
  }

  const signOut = async (opts?: { redirectUrl?: string }) => {
    setIsSignedIn(false)
    try {
      document.cookie = "deliplus_demo_session=0; path=/; max-age=0"
      localStorage.removeItem("deliplus_demo_session")
    } catch {
      // ignore storage errors
    }
    router.push(opts?.redirectUrl || "/sign-in")
  }

  return (
    <DemoAuthContext.Provider
      value={{
        isLoaded: true,
        isSignedIn,
        user: DEFAULT_DEMO_USER,
        organization: DEFAULT_DEMO_ORG,
        signInDemo,
        signOut,
      }}
    >
      {children}
    </DemoAuthContext.Provider>
  )
}

export function useDemoAuth() {
  return useContext(DemoAuthContext)
}

export function useUser() {
  const ctx = useContext(DemoAuthContext)
  return {
    isLoaded: ctx.isLoaded,
    isSignedIn: ctx.isSignedIn,
    user: ctx.user,
  }
}

export function useOrganization() {
  const ctx = useContext(DemoAuthContext)
  return {
    isLoaded: ctx.isLoaded,
    organization: ctx.organization,
    membership: { role: "org:admin" },
  }
}

export function useClerk() {
  const ctx = useContext(DemoAuthContext)
  return {
    signOut: ctx.signOut,
    openUserProfile: () => {},
    openOrganizationProfile: () => {},
  }
}
