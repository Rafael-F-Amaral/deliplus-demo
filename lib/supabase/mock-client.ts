import { getMockDatabase, type MockDatabase, type MockRow } from "./mock-db"

type FilterFn = (row: MockRow) => boolean

class MockQueryBuilder implements PromiseLike<{ data: any; error: any; count?: number | null }> {
  private table: string
  private op: "select" | "insert" | "update" | "upsert" | "delete" = "select"
  private payload: any = null
  private filters: FilterFn[] = []
  private orders: { column: string; ascending: boolean }[] = []
  private limitVal: number | null = null
  private rangeVal: [number, number] | null = null
  private singleMode: "none" | "single" | "maybeSingle" = "none"
  private wantCount = false
  private headOnly = false

  constructor(table: string) {
    this.table = table
  }

  select(_columns?: string, options?: { count?: "exact" | "planned" | "estimated"; head?: boolean }) {
    if (this.op === "select") {
      this.wantCount = Boolean(options?.count)
      this.headOnly = Boolean(options?.head)
    }
    return this
  }

  insert(rows: MockRow | MockRow[]) {
    this.op = "insert"
    this.payload = Array.isArray(rows) ? rows : [rows]
    return this
  }

  update(values: MockRow) {
    this.op = "update"
    this.payload = values
    return this
  }

  upsert(rows: MockRow | MockRow[], _opts?: any) {
    this.op = "upsert"
    this.payload = Array.isArray(rows) ? rows : [rows]
    return this
  }

  delete() {
    this.op = "delete"
    return this
  }

  eq(col: string, val: any) {
    this.filters.push((row) => row[col] === val)
    return this
  }

  neq(col: string, val: any) {
    this.filters.push((row) => row[col] !== val)
    return this
  }

  in(col: string, vals: any[]) {
    this.filters.push((row) => Array.isArray(vals) && vals.includes(row[col]))
    return this
  }

  is(col: string, val: any) {
    this.filters.push((row) => (val === null ? row[col] == null : row[col] === val))
    return this
  }

  gt(col: string, val: any) {
    this.filters.push((row) => row[col] > val)
    return this
  }

  gte(col: string, val: any) {
    this.filters.push((row) => row[col] >= val)
    return this
  }

  lt(col: string, val: any) {
    this.filters.push((row) => row[col] < val)
    return this
  }

  lte(col: string, val: any) {
    this.filters.push((row) => row[col] <= val)
    return this
  }

  ilike(col: string, pattern: string) {
    const clean = pattern.replace(/%/g, "").toLowerCase()
    this.filters.push((row) => String(row[col] ?? "").toLowerCase().includes(clean))
    return this
  }

  or(_expr: string) {
    return this
  }

  order(column: string, opts?: { ascending?: boolean }) {
    this.orders.push({ column, ascending: opts?.ascending !== false })
    return this
  }

  limit(n: number) {
    this.limitVal = n
    return this
  }

  range(from: number, to: number) {
    this.rangeVal = [from, to]
    return this
  }

  single() {
    this.singleMode = "single"
    return this
  }

  maybeSingle() {
    this.singleMode = "maybeSingle"
    return this
  }

  private getTableRows(db: MockDatabase): MockRow[] {
    const key = this.table as keyof MockDatabase
    if (!db[key]) {
      ;(db as any)[key] = []
    }
    return db[key]
  }

  private execute(): { data: any; error: any; count?: number | null } {
    const db = getMockDatabase()
    const rows = this.getTableRows(db)

    if (this.op === "select") {
      let matched = rows.filter((r) => this.filters.every((fn) => fn(r)))

      for (let i = this.orders.length - 1; i >= 0; i--) {
        const { column, ascending } = this.orders[i]
        matched = [...matched].sort((a, b) => {
          const av = a[column]
          const bv = b[column]
          if (av === bv) return 0
          if (av == null) return 1
          if (bv == null) return -1
          return (av < bv ? -1 : 1) * (ascending ? 1 : -1)
        })
      }

      const totalCount = matched.length

      if (this.rangeVal) {
        matched = matched.slice(this.rangeVal[0], this.rangeVal[1] + 1)
      }
      if (this.limitVal !== null) {
        matched = matched.slice(0, this.limitVal)
      }

      if (this.headOnly) {
        return { data: null, error: null, count: totalCount }
      }

      if (this.singleMode === "single") {
        if (matched.length === 0) {
          return { data: null, error: { message: "Row not found", code: "PGRST116" } }
        }
        return { data: matched[0], error: null, count: this.wantCount ? totalCount : undefined }
      }

      if (this.singleMode === "maybeSingle") {
        return { data: matched[0] ?? null, error: null, count: this.wantCount ? totalCount : undefined }
      }

      return { data: matched, error: null, count: this.wantCount ? totalCount : undefined }
    }

    if (this.op === "insert") {
      const inserted = (this.payload as MockRow[]).map((item) => {
        const record: MockRow = {
          id: item.id || `${this.table}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          created_at: item.created_at || new Date().toISOString(),
          ...item,
        }
        rows.push(record)
        return record
      })
      if (this.singleMode === "single" || this.singleMode === "maybeSingle") {
        return { data: inserted[0] ?? null, error: null }
      }
      return { data: inserted, error: null }
    }

    if (this.op === "update") {
      const updated: MockRow[] = []
      for (let i = 0; i < rows.length; i++) {
        if (this.filters.every((fn) => fn(rows[i]))) {
          rows[i] = { ...rows[i], ...this.payload, updated_at: new Date().toISOString() }
          updated.push(rows[i])
        }
      }
      if (this.singleMode === "single" || this.singleMode === "maybeSingle") {
        return { data: updated[0] ?? null, error: null }
      }
      return { data: updated, error: null }
    }

    if (this.op === "upsert") {
      const upserted: MockRow[] = []
      for (const item of this.payload as MockRow[]) {
        const idx = rows.findIndex(
          (r) =>
            (item.id && r.id === item.id) ||
            (item.store_id && r.store_id === item.store_id && this.table === "store_delivery_settings")
        )
        if (idx >= 0) {
          rows[idx] = { ...rows[idx], ...item, updated_at: new Date().toISOString() }
          upserted.push(rows[idx])
        } else {
          const record: MockRow = {
            id: item.id || `${this.table}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            created_at: item.created_at || new Date().toISOString(),
            ...item,
          }
          rows.push(record)
          upserted.push(record)
        }
      }
      if (this.singleMode === "single" || this.singleMode === "maybeSingle") {
        return { data: upserted[0] ?? null, error: null }
      }
      return { data: upserted, error: null }
    }

    if (this.op === "delete") {
      const kept: MockRow[] = []
      const removed: MockRow[] = []
      for (const r of rows) {
        if (this.filters.every((fn) => fn(r))) {
          removed.push(r)
        } else {
          kept.push(r)
        }
      }
      ;(db as any)[this.table] = kept
      return { data: removed, error: null }
    }

    return { data: null, error: null }
  }

  then<TResult1 = { data: any; error: any; count?: number | null }, TResult2 = never>(
    onfulfilled?: ((value: { data: any; error: any; count?: number | null }) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: any) => TResult2 | PromiseLike<TResult2>) | null
  ): Promise<TResult1 | TResult2> {
    try {
      const res = this.execute()
      return Promise.resolve(res).then(onfulfilled, onrejected)
    } catch (err) {
      return Promise.reject(err).then(onfulfilled, onrejected)
    }
  }
}

function handleMockRpc(fnName: string, params: Record<string, any> = {}) {
  const db = getMockDatabase()

  switch (fnName) {
    case "create_public_order": {
      const nextNum =
        db.orders_live.reduce((max, o) => Math.max(max, Number(o.order_number) || 1000), 1042) + 1
      const id = `ord-${nextNum}`
      const store =
        db.stores.find((s) => s.slug === params.p_store_slug || s.id === params.p_store_id) ||
        db.stores[0]
      const newOrder: MockRow = {
        id,
        store_id: store.id,
        order_number: nextNum,
        display_id: `#${nextNum}`,
        customer_name: params.p_customer_name || "Cliente Demo",
        customer_phone: params.p_customer_phone || "(11) 99999-0000",
        delivery_type: params.p_delivery_type === "pickup" ? "Retirada" : "Delivery",
        delivery_address: params.p_delivery_address || null,
        payment_method: params.p_payment_method || "Pix",
        change_for_cents: params.p_change_for_cents || null,
        total_amount_cents: Number(params.p_total_amount_cents) || 0,
        status: "Novo",
        notes: params.p_notes || "",
        is_urgent: false,
        created_at: new Date().toISOString(),
        items_count: Array.isArray(params.p_items) ? params.p_items.length : 1,
        items_detail: params.p_items || [],
      }
      db.orders_live.unshift(newOrder)
      return {
        data: {
          order_id: id,
          order_number: nextNum,
          display_id: `#${nextNum}`,
        },
        error: null,
      }
    }

    case "get_public_order_tracking": {
      const targetId = params.p_order_id || params.order_id
      const order =
        db.orders_live.find((o) => o.id === targetId || String(o.order_number) === String(targetId)) ||
        db.orders_live[0]
      if (!order) return { data: null, error: { message: "Pedido não encontrado" } }
      const store = db.stores.find((s) => s.id === order.store_id) || db.stores[0]
      return {
        data: {
          ...order,
          store_name: store.name,
          store_slug: store.slug,
        },
        error: null,
      }
    }

    case "resolve_active_organization_billing_state": {
      const sub = db.billing_subscriptions[0]
      return {
        data: {
          plan_code: sub?.plan_code || "multi_3",
          status: sub?.status || "active",
          current_period_end: sub?.current_period_end || new Date(Date.now() + 24 * 86400_000).toISOString(),
          cancel_at_period_end: Boolean(sub?.cancel_at_period_end),
          collection_paused: false,
          pending_plan_code: null,
          pending_effective_at: null,
          plan_change_in_progress: false,
        },
        error: null,
      }
    }

    case "resolve_active_organization_entitlement_facts": {
      const sub = db.billing_subscriptions[0]
      return {
        data: {
          trial_plan_code: null,
          trial_valid_until: null,
          subscription_plan_code: sub?.plan_code || "multi_3",
          subscription_status: sub?.status || "active",
          subscription_collection_paused: false,
        },
        error: null,
      }
    }

    case "ensure_organization_projection": {
      return { data: db.organizations[0], error: null }
    }

    case "create_store_draft": {
      const id = `store-${Date.now()}`
      const store = {
        id,
        organization_id: "demo_org_01",
        name: params.p_name || "Nova Loja Demo",
        slug: params.p_slug || `nova-loja-${Date.now().toString().slice(-4)}`,
        status: "active",
        setup_completed: true,
        is_active: true,
        created_at: new Date().toISOString(),
      }
      db.stores.push(store)
      return { data: store, error: null }
    }

    case "update_store_setup":
    case "mark_store_ready":
    case "activate_first_store_with_initial_trial":
    case "activate_store_within_entitlement": {
      const target = db.stores.find((s) => s.id === params.p_store_id) || db.stores[0]
      if (target) {
        target.status = "active"
        target.setup_completed = true
        target.is_active = true
      }
      return { data: target, error: null }
    }

    case "deactivate_store": {
      const target = db.stores.find((s) => s.id === params.p_store_id)
      if (target) {
        target.status = "inactive"
        target.is_active = false
      }
      return { data: target, error: null }
    }

    default:
      return { data: { ok: true }, error: null }
  }
}

export function createMockSupabaseClient() {
  return {
    from(table: string) {
      return new MockQueryBuilder(table)
    },
    rpc(fnName: string, params?: Record<string, any>) {
      const execute = () => Promise.resolve(handleMockRpc(fnName, params))
      return {
        single: () => execute(),
        maybeSingle: () => execute(),
        then: (
          onfulfilled?: ((value: { data: any; error: any }) => any) | null,
          onrejected?: ((reason: any) => any) | null
        ) => execute().then(onfulfilled, onrejected),
      }
    },
    storage: {
      from(_bucket: string) {
        return {
          upload: async (path: string, _file: any) => ({
            data: { path },
            error: null,
          }),
          getPublicUrl: (path: string) => ({
            data: {
              publicUrl: `https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&h=450&q=80&demo=${encodeURIComponent(path)}`,
            },
          }),
        }
      },
    },
    channel(_name: string) {
      const ch: any = {
        on: () => ch,
        subscribe: () => ch,
        unsubscribe: async () => "ok",
      }
      return ch
    },
    removeChannel: async (_ch: any) => "ok",
  } as any
}
