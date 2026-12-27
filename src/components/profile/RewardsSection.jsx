import { useState } from 'react'
import { Award, Copy, Check, Gift, Sparkles } from 'lucide-react'
import { DEALS_AND_COUPONS } from '../../data/mockData'
import { ProfileSectionHeader } from './ProfileSectionHeader'

export function RewardsSection({ profile, bookingsCount, dataSource, pushToast }) {
  const [copiedId, setCopiedId] = useState(null)
  const points = Number(profile?.rewardPoints || 0)
  const nextTierTarget = 5000
  const progressPct = Math.min(100, Math.round((points / nextTierTarget) * 100))

  const copyCode = async (deal) => {
    try {
      await navigator.clipboard.writeText(deal.code)
    } catch {
      // ignore clipboard errors
    }
    setCopiedId(deal.id)
    pushToast?.(`Copied coupon ${deal.code}.`, 'success')
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-rose-600 p-6 sm:p-7 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
              <Award className="h-3.5 w-3.5" /> TravelEase Rewards · {profile?.membershipTier || 'Explorer'}
            </span>
            <p className="mt-3 font-display text-4xl font-extrabold tabular-nums">
              {points.toLocaleString('en-IN')} <span className="text-lg font-semibold text-white/85">pts</span>
            </p>
            <p className="text-xs text-white/85 mt-1">
              Based on {bookingsCount} recorded trip(s)
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 border border-white/20 p-4 text-xs min-w-[210px]">
            <div className="flex items-center justify-between font-bold mb-1.5">
              <span>Next: Gold Voyager</span>
              <span>{progressPct}%</span>
            </div>
            <div className="h-2 rounded-full bg-black/20 overflow-hidden">
              <div className="h-full rounded-full bg-white" style={{ width: `${progressPct}%` }} />
            </div>
            <p className="mt-1.5 text-[11px] text-white/85">
              {Math.max(0, nextTierTarget - points).toLocaleString('en-IN')} pts away from priority perks
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <ProfileSectionHeader
          icon={Gift}
          title="Available Coupons & Offers"
          subtitle="Apply these codes at checkout across flights, trains, buses, and hotels."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {DEALS_AND_COUPONS.map((deal) => (
            <div key={deal.id} className="rounded-2xl border border-slate-200 p-4 flex flex-col justify-between gap-3 hover:border-blue-300 transition-colors">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[10.5px] font-bold text-blue-700 uppercase">
                    {deal.mode}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                    <Sparkles className="h-3 w-3" /> {deal.discount}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-base font-extrabold text-slate-900">{deal.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{deal.subtitle}</p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-[11px] text-slate-500">Min spend: <strong>{deal.minSpend}</strong></span>
                <button
                  type="button"
                  onClick={() => copyCode(deal)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-blue-400 bg-blue-50 px-3 py-1.5 font-mono text-xs font-bold text-blue-800 hover:bg-blue-100 cursor-pointer"
                >
                  {copiedId === deal.id ? <><Check className="h-3.5 w-3.5 text-emerald-600" /> Copied</> : <><Copy className="h-3.5 w-3.5" /> {deal.code}</>}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

