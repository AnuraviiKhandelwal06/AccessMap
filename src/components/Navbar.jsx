import { Menu, MapPinned, X } from 'lucide-react'
import { useState } from 'react'

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore Map' },
  { id: 'report', label: 'Report Issue' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'admin', label: 'Admin' },
]

export default function Navbar({ page, onNavigate }) {
  const [open, setOpen] = useState(false)

  function go(id) {
    onNavigate(id)
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => go('home')}
          className="flex items-center gap-2 rounded-lg text-left"
          aria-label="AccessMap home"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <MapPinned className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-sm font-bold text-slate-900">AccessMap</span>
            <span className="hidden text-xs text-slate-500 sm:block">
              Making Every Street Accessible
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
          {LINKS.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => go(link.id)}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                page === link.id
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              aria-current={page === link.id ? 'page' : undefined}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          className="border-t border-slate-200 bg-white px-4 py-3 md:hidden"
          aria-label="Mobile"
        >
          <div className="flex flex-col gap-1">
            {LINKS.map((link) => (
              <button
                key={link.id}
                type="button"
                onClick={() => go(link.id)}
                className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium ${
                  page === link.id
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {link.label}
              </button>
            ))}
          </div>
        </nav>
      )}
    </header>
  )
}
