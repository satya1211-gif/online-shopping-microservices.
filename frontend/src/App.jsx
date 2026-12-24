cat << 'EOF' > src/App.jsx
import { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:8080/api'

const DEFAULT_TEMPLATES = {
  products: { name: '', description: '', price: 0, quantity: 0 },
  users: { name: '', email: '', password: '' },
  orders: { userId: 1, productId: 1, quantity: 1, totalPrice: 0, status: 'CREATED' },
  payments: { orderId: 1, amount: 0, paymentMethod: 'UPI', status: 'SUCCESS' },
}

export default function App() {
  const [data, setData] = useState({ products: [], users: [], orders: [], payments: [] })
  const [tab, setTab] = useState('products')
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

  // Build form fields from an existing record so field names match your Spring Boot entity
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
      if (!res.ok) {
        throw new Error(`POST /api/${tab} failed with status ${res.status}`)
      }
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
      if (!res.ok) {
        throw new Error(`DELETE /api/${tab}/${id} failed with status ${res.status}`)
      }
      setSuccess(`Deleted record #${id} from ${tab}.`)
      await loadAll()
    } catch (err) {
      setError(err.message)
    }
  }

  const tabs = [
    { id: 'products', label: `Products (${data.products.length})`, addLabel: 'Add Product' },
    { id: 'users', label: `Users (${data.users.length})`, addLabel: 'Register User' },
    { id: 'orders', label: `Orders (${data.orders.length})`, addLabel: 'Place Order' },
    { id: 'payments', label: `Payments (${data.payments.length})`, addLabel: 'Process Payment' },
  ]

  const currentTabMeta = tabs.find((t) => t.id === tab)
  const currentData = data[tab] || []
  const sampleRecord = data[tab]?.[0] || DEFAULT_TEMPLATES[tab]

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Online Shopping Store</h1>
            <p className="text-sm text-slate-400">
              Connected to API Gateway at <code className="text-emerald-400">{API_BASE}</code>
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={openForm}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-sm font-medium cursor-pointer"
            >
              + {currentTabMeta?.addLabel}
            </button>
            <button
              onClick={loadAll}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-sm font-medium cursor-pointer"
            >
              Refresh Data
            </button>
          </div>
        </header>

        <nav className="flex gap-2 mb-6 flex-wrap">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => handleTabChange(t.id)}
              className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer ${
                tab === t.id
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        {error && (
          <div className="p-3 mb-5 rounded-lg bg-red-900/40 border border-red-700 text-red-200 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="p-3 mb-5 rounded-lg bg-emerald-900/40 border border-emerald-700 text-emerald-200 text-sm">
            {success}
          </div>
        )}

        {showForm && (
          <form
            onSubmit={handleCreate}
            className="mb-6 p-5 rounded-xl bg-slate-900 border border-indigo-700/60 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white">{currentTabMeta?.addLabel}</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-sm text-slate-400 hover:text-white cursor-pointer"
              >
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
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, [key]: e.target.value }))
                      }
                      className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-slate-100 focus:outline-none focus:border-indigo-500"
                    />
                  </label>
                )
              })}
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium cursor-pointer"
            >
              {submitting ? 'Saving...' : 'Submit'}
            </button>
          </form>
        )}

        {loading ? (
          <p className="text-slate-400">Loading data from microservices...</p>
        ) : currentData.length === 0 ? (
          <p className="text-slate-400">No records found in {tab}.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {currentData.map((item, idx) => (
              <div
                key={item.id ?? idx}
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex flex-col justify-between gap-3 text-sm"
              >
                <div className="space-y-1">
                  {Object.entries(item).map(([key, value]) => (
                    <div key={key} className="flex justify-between gap-2">
                      <span className="text-slate-400 capitalize">{key}</span>
                      <span className="text-slate-100 font-medium text-right break-all">
                        {String(value)}
                      </span>
                    </div>
                  ))}
                </div>
                {item.id !== undefined && (
                  <button
                    onClick={() => handleDelete(item.id)}
                    className="self-end px-3 py-1 rounded-md bg-red-900/50 hover:bg-red-800 text-red-200 text-xs font-medium cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
EOF
