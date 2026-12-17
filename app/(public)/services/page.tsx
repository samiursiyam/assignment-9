import Link from "next/link"
import { Search, SlidersHorizontal } from "lucide-react"

import { AutoSuggest } from "@/components/auto-suggest"
import { ServiceCard } from "@/components/public/service-card"
import { api } from "@/lib/api"
import { CATEGORIES, type ServiceQuery } from "@/types"

type Params = Record<string, string | string[] | undefined>

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Params>
}) {
  const params = await searchParams
  const search = first(params.search) ?? ""
  const category = first(params.category) ?? ""
  const mode = first(params.mode) ?? ""
  const sort = first(params.sort) ?? "newest"
  const page = Math.max(1, Number(first(params.page) ?? 1) || 1)

  const data = await api.services
    .list({
      search,
      category,
      mode,
      sort: sort as ServiceQuery["sort"],
      page,
      limit: 9,
    })
    .catch(() => ({ items: [], total: 0, page: 1, limit: 9, totalPages: 1 }))

  const allServices = await api.services.list({ limit: 100 }).catch(() => null)
  const suggestions = Array.from(
    new Set([
      ...(allServices?.items ?? []).map((service) => service.title),
      ...CATEGORIES,
    ]),
  )

  function servicesHref(next: { category?: string; page?: number }) {
    const query = new URLSearchParams()
    if (search) query.set("search", search)
    const nextCategory = next.category === undefined ? category : next.category
    if (nextCategory) query.set("category", nextCategory)
    if (mode) query.set("mode", mode)
    if (sort && sort !== "newest") query.set("sort", sort)
    const target = next.page ?? 1
    if (target > 1) query.set("page", String(target))
    const qs = query.toString()
    return `/services${qs ? `?${qs}` : ""}`
  }

  function pageHref(target: number) {
    return servicesHref({ page: target })
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          Browse Repair Services
        </h1>
        <p className="mt-2 text-muted-foreground">
          Search approved services from verified technicians and request a
          repair in minutes.
        </p>
      </div>

      <form
        action="/services"
        method="get"
        className="mt-8 rounded-2xl border border-border bg-card p-4 shadow-sm"
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <SlidersHorizontal className="size-4 text-teal-600" />
          Search & filters
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-[2fr_1fr_1fr_1fr_auto]">
          <AutoSuggest
            key={search}
            name="search"
            defaultValue={search}
            items={suggestions}
            placeholder="Search by title or category"
            className="max-w-none"
          />
          <select
            name="category"
            defaultValue={category}
            aria-label="Category"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">All categories</option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select
            name="mode"
            defaultValue={mode}
            aria-label="Service mode"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="">Any mode</option>
            <option value="Home Visit">Home Visit</option>
            <option value="Shop Drop-off">Shop Drop-off</option>
          </select>
          <select
            name="sort"
            defaultValue={sort}
            aria-label="Sort by"
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
          <button
            type="submit"
            className="h-10 rounded-lg bg-teal-600 px-5 font-semibold text-white hover:bg-teal-700"
          >
            Apply
          </button>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          href={servicesHref({ category: "" })}
          className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
            !category
              ? "border-teal-600 bg-teal-600 text-white"
              : "border-border hover:border-teal-400"
          }`}
        >
          All
        </Link>
        {CATEGORIES.map((item) => (
          <Link
            key={item}
            href={servicesHref({ category: item })}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
              category === item
                ? "border-teal-600 bg-teal-600 text-white"
                : "border-border hover:border-teal-400"
            }`}
          >
            {item}
          </Link>
        ))}
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        Showing {data.items.length} of {data.total} service
        {data.total === 1 ? "" : "s"}
      </p>

      {data.items.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-border p-14 text-center">
          <Search className="mx-auto size-10 text-muted-foreground" />
          <p className="mt-3 font-medium">No services match your search.</p>
          <p className="mt-1 text-sm text-muted-foreground">
            Try a different keyword or clear the filters.
          </p>
          <Link
            href="/services"
            className="mt-5 inline-block rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            Clear filters
          </Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      )}

      {data.totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
          {Array.from({ length: data.totalPages }, (_, index) => index + 1).map(
            (number) => (
              <Link
                key={number}
                href={pageHref(number)}
                aria-current={number === data.page ? "page" : undefined}
                className={`flex size-9 items-center justify-center rounded-lg text-sm font-medium ${
                  number === data.page
                    ? "bg-teal-600 text-white"
                    : "border border-border hover:bg-muted"
                }`}
              >
                {number}
              </Link>
            ),
          )}
        </nav>
      )}
    </div>
  )
}
