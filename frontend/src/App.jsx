import { useEffect, useMemo, useState } from 'react'

const API_BASE = 'http://localhost:8080/api'

const DEFAULT_TEMPLATES = {
  products: { name: '', description: '', price: 0, quantity: 0 },
  users: { name: '', email: '', password: '', role: 'CUSTOMER' },
  orders: { userId: 1, productId: 1, quantity: 1, totalPrice: 0, status: 'CREATED' },
  payments: { orderId: 1, amount: 0, paymentMethod: 'UPI', status: 'SUCCESS' },
}

const TAB_META = [
  {
    id: 'products',
    label: 'Products',
    addLabel: 'Add Product',
    gradient: 'from-violet-600/25 to-indigo-600/10 border-violet-500/30',
    bar: 'bg-violet-500',
    text: 'text-violet-300',
    icon: '📦',
  },
  {
    id: 'users',
    label: 'Users',
    addLabel: 'Register User',
    gradient: 'from-sky-600/25 to-cyan-600/10 border-sky-500/30',
    bar: 'bg-sky-500',
    text: 'text-sky-300',
    icon: '👤',
  },
  {
    id: 'orders',
    label: 'Orders',
    addLabel: 'Place Order',
    gradient: 'from-amber-600/25 to-orange-600/10 border-amber-500/30',
    bar: 'bg-amber-500',
    text: 'text-amber-300',
    icon: '🛒',
  },
  {
    id: 'payments',
    label: 'Payments',
    addLabel: 'Process Payment',
    gradient: 'from-emerald-600/25 to-teal-600/10 border-emerald-500/30',
    bar: 'bg-emerald-500',
    text: 'text-emerald-300',
    icon: '💳',
  },
]

const formatINR = (val) => {
  const num = Number(val)
  if (Number.isNaN(num)) return String(val)
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(num)
}

const statusStyle = (status = '') => {
  const s = String(status).toUpperCase()
  if (s.includes('SUCCESS') || s.includes('PAID') || s.includes('COMPLETE') || s.includes('DELIVER')) {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
  }
  if (s.includes('FAIL') || s.includes('CANCEL')) {
    return 'bg-rose-500/15 text-rose-300 border-rose-500/30'
  }
  return 'bg-amber-500/15 text-amber-300 border-amber-500/30'
}

export default function App() {
  const [data, setData] = useState({ products: [], users: [], orders: [], payments: [] })
  const [tab, setTab] = useState('products')
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [formValues, setFormValues] = useState({})

  const loadAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [pRes, uRes, oRes, payRes] = await Promise.all([
        fetch(`${API_BASE}/products`),
        fetch(`${API_BASE}/users`),
        fetch(`${API_BASE}/orders`),
        fetch(`${API_BASE}/payments`),
      ])
      if (!pRes.ok || !uRes.ok || !oRes.ok || !payRes.ok) {
        throw new Error('One or more microservices returned an error.')
      }
      setData({
        products: await pRes.json(),
        users: await uRes.json(),
        orders: await oRes.json(),
        payments: await payRes.json(),
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const getTemplate = (activeTab) => {
    const sample = data[activeTab]?.[0]
    if (!sample) return DEFAULT_TEMPLATES[activeTab]
    const template = {}
    Object.entries(sample).forEach(([key, val]) => {
      if (key.toLowerCase() === 'id') return
      template[key] = typeof val === 'number' ? val : ''
    })
    return template
  }

  const openForm = () => {
    setError('')
    setSuccess('')
    setFormValues(getTemplate(tab))
    setShowForm(true)
  }

  const handleTabChange = (nextTab) => {
    setTab(nextTab)
    setQuery('')
    setShowForm(false)
    setError('')
    setSuccess('')
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setError('')
    setSuccess('')
    const sample = data[tab]?.[0] || DEFAULT_TEMPLATES[tab]
    const payload = {}
    Object.entries(formValues).forEach(([key, val]) => {
      payload[key] = typeof sample[key] === 'number' ? Number(val) : val
    })
    try {
      const res = await fetch(`${API_BASE}/${tab}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      if (!res.ok) throw new Error(`POST /api/${tab} failed with status ${res.status}`)
      setSuccess(`Created new record in ${tab}!`)
      setShowForm(false)
      await loadAll()
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    if (id === undefined || id === null) return
    setError('')
    setSuccess('')
    try {
      const res = await fetch(`${API_BASE}/${tab}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error(`DELETE /api/${tab}/${id} failed with status ${res.status}`)
      setSuccess(`Deleted record #${id} from ${tab}.`)
      await loadAll()
    } catch (err) {
      setError(err.message)
    }
  }

  const totalInventoryValue = useMemo(
    () => data.products.reduce((sum, p) => sum + (Number(p.price) || 0) * (Number(p.quantity) || 0), 0),
    [data.products]
  )
  const totalPaymentsAmount = useMemo(
    () => data.payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0),
    [data.payments]
  )
  const maxCount = Math.max(1, ...TAB_META.map((t) => data[t.id].length))

  const currentTabMeta = TAB_META.find((t) => t.id === tab)
  const sampleRecord = data[tab]?.[0] || DEFAULT_TEMPLATES[tab]
  const filteredData = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return data[tab] || []
    return (data[tab] || []).filter((item) => JSON.stringify(item).toLowerCase().includes(q))
  }, [data, tab, query])

  const renderCard = (item, idx) => {
    if (tab === 'products') {
      const qty = Number(item.quantity) || 0
      const stockPct = Math.min(100, Math.round((qty / 20) * 100))
      return (
        <div key={item.id ?? idx} className="group rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-violet-500/50 transition overflow-hidden flex flex-col">
          <div className="h-24 bg-gradient-to-br from-violet-600/30 via-indigo-600/20 to-slate-900 p-4 flex items-start justify-between">
            <span className="text-4xl drop-shadow">💻</span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-950/70 text-violet-300 border border-violet-500/30">
              #{item.id}
            </span>
          </div>
          <div className="p-5 flex-1 flex flex-col gap-3">
            <div>
              <h3 className="text-lg font-bold text-white">{item.name || 'Product'}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{item.description || 'No description provided'}</p>
            </div>
            <div className="flex items-end justify-between mt-auto pt-2">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-slate-500">Price</p>
                <p className="text-xl font-bold text-emerald-400">{formatINR(item.price)}</p>
              </div>
              <div className="text-right w-28">
                <p className="text-[11px] text-slate-400 mb-1">Stock: <span className="text-white font-semibold">{qty}</span></p>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div className={`h-full rounded-full ${qty > 5 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${stockPct}%` }} />
                </div>
              </div>
            </div>
            <button onClick={() => handleDelete(item.id)} className="mt-2 self-end px-3 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium cursor-pointer">
              Delete
            </button>
          </div>
        </div>
      )
    }

    if (tab === 'users') {
      const initial = (item.name || item.email || 'U').charAt(0).toUpperCase()
      return (
        <div key={item.id ?? idx} className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-sky-500/50 transition p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 flex items-center justify-center text-lg font-bold text-white shadow-lg shadow-sky-900/40">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-white truncate">{item.name || 'User'}</h3>
              <p className="text-xs text-slate-400 truncate">{item.email}</p>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-sky-500/15 text-sky-300 border border-sky-500/30">
              {item.role || 'USER'}
            </span>
          </div>
          <div className="rounded-xl bg-slate-950/60 border border-slate-800/80 p-3 flex justify-between text-xs">
            <span className="text-slate-400">User ID <strong className="text-white">#{item.id}</strong></span>
            <span className="text-slate-500">Password: ••••••••</span>
          </div>
          <button onClick={() => handleDelete(item.id)} className="self-end px-3 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium cursor-pointer">
            Delete
          </button>
        </div>
      )
    }

    if (tab === 'orders') {
      return (
        <div key={item.id ?? idx} className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-amber-500/50 transition p-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white">Order #{item.id}</span>
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase border ${statusStyle(item.status)}`}>
              ● {item.status || 'CREATED'}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
            {Object.entries(item).filter(([k]) => !['id', 'status'].includes(k.toLowerCase())).map(([key, val]) => (
              <div key={key}>
                <p className="text-slate-500 capitalize">{key}</p>
                <p className="text-slate-100 font-semibold break-all">
                  {key.toLowerCase().includes('price') || key.toLowerCase().includes('amount') ? formatINR(val) : String(val)}
                </p>
              </div>
            ))}
          </div>
          <button onClick={() => handleDelete(item.id)} className="self-end px-3 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium cursor-pointer">
            Delete
          </button>
        </div>
      )
    }

    return (
      <div key={item.id ?? idx} className="rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-emerald-500/50 transition p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xl">💳</span>
            <span className="text-sm font-bold text-white">Payment #{item.id}</span>
          </div>
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase border ${statusStyle(item.status)}`}>
            ● {item.status || 'PAID'}
          </span>
        </div>
        {item.amount !== undefined && (
          <p className="text-2xl font-bold text-emerald-400">{formatINR(item.amount)}</p>
        )}
        <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950/60 p-3 rounded-xl border border-slate-800/80">
          {Object.entries(item).filter(([k]) => !['id', 'status', 'amount'].includes(k.toLowerCase())).map(([key, val]) => (
            <div key={key}>
              <p className="text-slate-500 capitalize">{key}</p>
              <p className="text-slate-100 font-semibold break-all">{String(val)}</p>
            </div>
          ))}
        </div>
        <button onClick={() => handleDelete(item.id)} className="self-end px-3 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-medium cursor-pointer">
          Delete
        </button>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-black text-slate-100 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="rounded-2xl bg-slate-900/70 backdrop-blur border border-slate-800 p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-500 flex items-center justify-center text-xl shadow-lg shadow-indigo-900/40">
              🛍️
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Online Shopping Store</h1>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live Gateway: <code className="text-emerald-400">{API_BASE}</code>
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={openForm} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-sm font-semibold shadow-lg shadow-indigo-900/40 cursor-pointer">
              + {currentTabMeta?.addLabel}
            </button>
            <button onClick={loadAll} className="px-4 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-500 text-sm font-semibold cursor-pointer">
              ↻ Refresh
            </button>
          </div>
        </header>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TAB_META.map((t) => {
            const count = data[t.id].length
            const sub =
              t.id === 'products'
                ? `Inventory: ${formatINR(totalInventoryValue)}`
                : t.id === 'payments'
                ? `Volume: ${formatINR(totalPaymentsAmount)}`
                : `Active ${t.label.toLowerCase()}`
            return (
              <button
                key={t.id}
                onClick={() => handleTabChange(t.id)}
                className={`text-left rounded-2xl p-4 bg-gradient-to-br border transition cursor-pointer ${t.gradient} ${
                  tab === t.id ? 'ring-2 ring-white/30 scale-[1.01]' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{t.icon}</span>
                  <span className={`text-xs font-semibold uppercase tracking-wider ${t.text}`}>{t.label}</span>
                </div>
                <p className="text-3xl font-bold text-white mt-3">{count}</p>
                <p className="text-xs text-slate-300/80 mt-1">{sub}</p>
              </button>
            )
          })}
        </section>

        <section className="rounded-2xl bg-slate-900/70 border border-slate-800 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-sm font-semibold text-slate-200">Microservice Records Distribution</h2>
            <span className="text-xs text-slate-400">Synced across ports 8081–8084 via Eureka</span>
          </div>
          <div className="space-y-3">
            {TAB_META.map((t) => {
              const count = data[t.id].length
              const widthPct = Math.max(4, Math.round((count / maxCount) * 100))
              return (
                <div key={t.id} className="grid grid-cols-[90px_1fr_36px] items-center gap-3 text-xs">
                  <span className="text-slate-300 font-medium">{t.icon} {t.label}</span>
                  <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                    <div className={`h-full rounded-full transition-all duration-500 ${t.bar}`} style={{ width: `${widthPct}%` }} />
                  </div>
                  <span className="text-right font-bold text-white">{count}</span>
                </div>
              )
            })}
          </div>
        </section>

        {error && <div className="p-3 rounded-xl bg-rose-900/40 border border-rose-700 text-rose-200 text-sm">{error}</div>}
        {success && <div className="p-3 rounded-xl bg-emerald-900/40 border border-emerald-700 text-emerald-200 text-sm">{success}</div>}

        {showForm && (
          <form onSubmit={handleCreate} className="p-5 rounded-2xl bg-slate-900 border border-indigo-500/50 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">{currentTabMeta?.addLabel}</h2>
              <button type="button" onClick={() => setShowForm(false)} className="text-sm text-slate-400 hover:text-white cursor-pointer">
                Cancel
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {Object.keys(formValues).map((key) => {
                const isNumber = typeof sampleRecord[key] === 'number'
                return (
                  <label key={key} className="block space-y-1 text-sm">
                    <span className="text-slate-300 capitalize">{key}</span>
                    <input
                      type={isNumber ? 'number' : 'text'}
                      step={isNumber ? 'any' : undefined}
                      required
                      value={formValues[key]}
                      onChange={(e) => setFormValues((prev) => ({ ...prev, [key]: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </label>
                )
              })}
            </div>
            <button type="submit" disabled={submitting} className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-semibold cursor-pointer">
              {submitting ? 'Saving...' : 'Submit'}
            </button>
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <span>{currentTabMeta?.icon}</span> {currentTabMeta?.label} ({filteredData.length})
          </h2>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${tab}...`}
            className="w-full sm:w-64 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {loading ? (
          <p className="text-slate-400">Loading data from microservices...</p>
        ) : filteredData.length === 0 ? (
          <div className="rounded-2xl bg-slate-900/50 border border-dashed border-slate-700 p-10 text-center text-slate-400 text-sm">
            No records match in {tab}.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredData.map((item, idx) => renderCard(item, idx))}
          </div>
        )}
      </div>
    </div>
  )
}
