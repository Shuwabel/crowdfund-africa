'use client'

import { Suspense, useMemo, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search } from 'lucide-react'
import { useStore } from '@/lib/store'
import { CATEGORIES, searchCampaigns } from '@/lib/logic'
import type { Category } from '@/lib/types'
import { CampaignRow, Empty, PageTitle } from '@/components/ui'
import { cn } from '@/lib/utils'

const SORTS = ['new', 'funded', 'closing'] as const
type Sort = (typeof SORTS)[number]

export default function ExplorePage() {
  // search, cause and sort live in the address, so Back brings them with it
  return (
    <Suspense fallback={<Explore from={new URLSearchParams()} />}>
      <FromAddress />
    </Suspense>
  )
}

function FromAddress() {
  return <Explore from={useSearchParams()} />
}

function Explore({ from }: { from: Pick<URLSearchParams, 'get'> }) {
  const campaigns = useStore((s) => s.campaigns)
  const donations = useStore((s) => s.donations)
  const [q, setQ] = useState(() => from.get('q') ?? '')
  const [category, setCategory] = useState<Category | 'all'>(() => CATEGORIES.find((c) => c.id === from.get('cause'))?.id ?? 'all')
  const [sort, setSort] = useState<Sort>(() => SORTS.find((s) => s === from.get('sort')) ?? 'new')

  function keep(next: { q?: string; category?: Category | 'all'; sort?: Sort }) {
    const now = { q, category, sort, ...next }
    setQ(now.q)
    setCategory(now.category)
    setSort(now.sort)
    const params = new URLSearchParams()
    if (now.q) params.set('q', now.q)
    if (now.category !== 'all') params.set('cause', now.category)
    if (now.sort !== 'new') params.set('sort', now.sort)
    const query = params.toString()
    window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname)
  }

  const results = useMemo(() => {
    const raised: Record<string, number> = {}
    for (const d of donations) raised[d.campaignId] = (raised[d.campaignId] ?? 0) + d.amount
    return searchCampaigns(campaigns, { q, category, sort }, raised)
  }, [campaigns, donations, q, category, sort])

  return (
    <div>
      <PageTitle title="Explore campaigns" lede="Each one shows its full budget. Pick a cause, or search by town or country." />

      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <div className="relative">
          <label htmlFor="q" className="sr-only">Search campaigns</label>
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" aria-hidden />
          <input id="q" type="search" className="field !pl-10" placeholder="Search by place, cause or title" value={q} onChange={(e) => keep({ q: e.target.value })} />
        </div>
        <div>
          <label htmlFor="sort" className="sr-only">Sort</label>
          <select id="sort" className="field" value={sort} onChange={(e) => keep({ sort: e.target.value as Sort })}>
            <option value="new">Newest first</option>
            <option value="funded">Most funded</option>
            <option value="closing">Closing soonest</option>
          </select>
        </div>
      </div>

      <div role="group" aria-label="Filter by cause" className="-mx-4 mt-3 flex gap-5 overflow-x-auto px-4 py-1 sm:-ml-3 sm:mr-0 sm:flex-wrap sm:pl-3 sm:pr-0">
        {[{ id: 'all' as const, label: 'All' }, ...CATEGORIES].map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={category === c.id}
            onClick={() => keep({ category: c.id })}
            className={cn(
              'min-w-11 shrink-0 border-b-2 py-2 text-[0.95rem] font-medium first:-ml-3',
              category === c.id ? 'border-brand text-ink' : 'border-transparent text-ink-3 hover:text-ink'
            )}
          >
            {c.label}
          </button>
        ))}
      </div>

      <p className="mt-4 text-sm text-ink-3" aria-live="polite">{results.length} {results.length === 1 ? 'campaign' : 'campaigns'}</p>

      {results.length === 0 ? (
        <Empty title="Nothing matches yet" body="Try a different cause or clear the search. Or start the campaign this place is missing." href="/create" cta="Start a campaign" />
      ) : (
        <div className="mt-1 divide-y divide-line border-y border-line">
          {results.map((c) => <CampaignRow key={c.id} campaign={c} />)}
        </div>
      )}
    </div>
  )
}
