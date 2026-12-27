import { useState } from 'react'
import { Bell, CheckCheck, Trash2, Tag, Briefcase, ShieldCheck, TrendingDown } from 'lucide-react'
import { EmptyState } from '../StateViews'
import { ProfileSectionHeader } from './ProfileSectionHeader'

const CATEGORY_META = {
  Bookings: { icon: Briefcase, cls: 'bg-blue-50 text-blue-600' },
  Offers: { icon: Tag, cls: 'bg-amber-50 text-amber-600' },
  'Price Alerts': { icon: TrendingDown, cls: 'bg-emerald-50 text-emerald-600' },
  Security: { icon: ShieldCheck, cls: 'bg-rose-50 text-rose-600' },
}

export function NotificationsSection({ notifications, dataSource, onMarkRead, onMarkAllRead, onDelete }) {
  const [filter, setFilter] = useState('All')
  const [channels, setChannels] = useState({ email: true, priceDrops: true, sms: false })

  const unread = notifications.filter((n) => !n.read).length
  const list = notifications.filter((n) => filter === 'All' || (filter === 'Unread' ? !n.read : n.category === filter))

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
      <ProfileSectionHeader
        icon={Bell}
        title="Notification Centre"
        subtitle={`${unread} unread update${unread === 1 ? '' : 's'} across bookings, fare alerts, offers, and security.`}
        dataSource={dataSource}
        actions={
          unread > 0 && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          )
        }
      />

      <div className="flex flex-wrap gap-2">
        {['All', 'Unread', 'Bookings', 'Price Alerts', 'Offers', 'Security'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${
              filter === cat ? 'bg-blue-600 text-white border-blue-600' : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <EmptyState
          title="All caught up!"
          description="No notifications match the selected filter right now."
        />
      ) : (
        <div className="space-y-2.5">
          {list.map((n) => {
            const meta = CATEGORY_META[n.category] || CATEGORY_META.Bookings
            const Icon = meta.icon
            return (
              <div
                key={n.id}
                className={`rounded-2xl border p-4 flex items-start justify-between gap-3 transition-colors ${
                  n.read ? 'border-slate-200 bg-white' : 'border-blue-200 bg-blue-50/40'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.cls}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10.5px] font-bold uppercase text-slate-500">{n.category}</span>
                      {!n.read && <span className="h-2 w-2 rounded-full bg-blue-600" aria-label="Unread" />}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">{n.title}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                    <p className="text-[10.5px] text-slate-400 mt-1">
                      {n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Recently'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {!n.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(n.id)}
                      className="rounded-lg px-2 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 cursor-pointer"
                    >
                      Read
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onDelete(n.id)}
                    aria-label="Dismiss notification"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Channel Preferences */}
      <div className="border-t border-slate-100 pt-5">
        <h3 className="text-sm font-extrabold text-slate-900 mb-3">Notification Channels</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          {[
            { key: 'email', label: 'Booking Email Alerts', desc: 'Confirmations & gate updates' },
            { key: 'priceDrops', label: 'Fare Drop Alerts', desc: 'Saved wishlist routes' },
            { key: 'sms', label: 'SMS Reminders', desc: 'Day-of-travel check-in pings' },
          ].map((ch) => (
            <label key={ch.key} className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 p-3 cursor-pointer">
              <div>
                <p className="font-bold text-slate-900">{ch.label}</p>
                <p className="text-slate-500 text-[11px]">{ch.desc}</p>
              </div>
              <input
                type="checkbox"
                checked={channels[ch.key]}
                onChange={(e) => setChannels((prev) => ({ ...prev, [ch.key]: e.target.checked }))}
                className="mt-1 h-4 w-4 accent-blue-600"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  )
}

