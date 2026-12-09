import "server-only"

import { isPlanCode, type PlanCode } from "./plans"
import { getMockDatabase } from "@/lib/supabase/mock-db"

const PLAN_LIMITS: Record<string, number> = {
  essential: 1,
  multi_2: 2,
  multi_3: 3,
  pro: 5,
}

export async function createSubscriptionCheckoutSession(planCode: PlanCode) {
  if (!isPlanCode(planCode)) {
    return { status: "invalid_plan" as const }
  }
  const db = getMockDatabase()
  if (db.billing_subscriptions[0]) {
    db.billing_subscriptions[0].plan_code = planCode
    db.billing_subscriptions[0].status = "active"
    db.billing_subscriptions[0].store_limit = PLAN_LIMITS[planCode] || 3
  }
  return {
    status: "checkout_ready" as const,
    checkoutUrl: `/dashboard/billing/success?demo=1&plan=${encodeURIComponent(planCode)}`,
  }
}

export {
  StripeCheckoutError,
  type StripeCheckoutResult,
} from "./subscription-checkout.internal"
