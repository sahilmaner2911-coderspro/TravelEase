import { useState } from 'react'
import { OfferCard } from './OfferCard'
import { useToast } from './ToastProvider'

export function DealsStrip({ deals = [] }) {
  const [copiedId, setCopiedId] = useState(null)
  const { pushToast } = useToast()

  const handleCopy = async (deal) => {
    try {
      await navigator.clipboard.writeText(deal.code)
    } catch {
      // clipboard fallback
    }
    setCopiedId(deal.id)
    pushToast(`Copied coupon ${deal.code} — apply at checkout.`, 'success')
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {deals.map((deal) => (
        <OfferCard
          key={deal.id}
          deal={deal}
          isCopied={copiedId === deal.id}
          onCopy={handleCopy}
        />
      ))}
    </div>
  )
}
