const products = [
  { slug: 'claude-api', name: 'Claude API keys', stock: 1834, status: 'live' },
  { slug: 'codex-api', name: 'Codex API keys', stock: 412, status: 'live' },
  { slug: 'vps', name: 'VPS credits', stock: 0, status: 'coming_soon' }
]

const endpointChecks = [
  { provider: 'primary-router', ok: true, latencyMs: 184 },
  { provider: 'fallback-router', ok: true, latencyMs: 241 },
  { provider: 'legacy-upstream', ok: false, latencyMs: null }
]

function summarizeInventory(items) {
  const live = items.filter((item) => item.status === 'live')
  const totalStock = live.reduce((sum, item) => sum + item.stock, 0)

  return {
    liveProducts: live.length,
    totalStock,
    lowestStock: live.reduce((lowest, item) => {
      if (!lowest || item.stock < lowest.stock) return item
      return lowest
    }, null)
  }
}

function summarizeHealth(checks) {
  const healthy = checks.filter((check) => check.ok)
  const averageLatency = Math.round(
    healthy.reduce((sum, check) => sum + check.latencyMs, 0) / healthy.length
  )

  return {
    healthyProviders: healthy.length,
    totalProviders: checks.length,
    averageLatencyMs: averageLatency,
    degraded: checks.some((check) => !check.ok)
  }
}

function buildSupportReply(inventory, health) {
  if (health.degraded) {
    return 'We found one degraded upstream, but the primary route is healthy. Orders can still be fulfilled normally.'
  }

  if (inventory.totalStock < 100) {
    return 'Stock is running low. New orders should stay open, but restock needs priority.'
  }

  return 'Systems are healthy and stock is available. No customer-facing action needed.'
}

const inventory = summarizeInventory(products)
const health = summarizeHealth(endpointChecks)
const supportReply = buildSupportReply(inventory, health)

console.log(JSON.stringify({ inventory, health, supportReply }, null, 2))
