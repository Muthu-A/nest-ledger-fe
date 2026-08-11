import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getBugReports, closeBug, type BugReport, type BugReportsResponse } from '../../services/adminService'
import dayjs from 'dayjs'
import { RefreshCcw } from 'lucide-react'

function formatReporter(r: any) {
  if (!r) return '-'
  if (typeof r === 'string') return r
  return r.name ?? r.email ?? '-'
}

export default function AdminDashboardPage() {
  const [filterType, setFilterType] = React.useState<'all'|'bug'|'feedback'>('all')
  const [page, setPage] = React.useState(1)

  const { data, isLoading, isError, refetch } = useQuery<BugReportsResponse, Error>({
    queryKey: ['admin', 'bugReports', page],
    queryFn: () => getBugReports(page),
    staleTime: 1000 * 60, // 1 minute
  })

  const queryClient = useQueryClient()
  const [closingId, setClosingId] = React.useState<string | null>(null)
  const closeMutation = useMutation<BugReport, Error, string>({
    mutationFn: (id: string) => closeBug(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin','bugReports', page] })
  })

  const reports: BugReport[] = data?.reports ?? []
  const filtered = filterType === 'all' ? reports : reports.filter((r) => (r.type ?? '').toLowerCase() === filterType)

  return (
    <div className="mx-auto px-5 py-10">
        <div className="page-header">
        <div>
          <p style={{ color: "var(--text)" }}>Admin Dashboard</p>
          <h1 style={{ color: "var(--text)" }}>Administrator overview and controls.</h1>
        </div>
        <div className="month-selector">
            <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-2 rounded-md border border-border px-3 py-2 text-sm hover:bg-secondary/40"
          >
            <RefreshCcw className="h-4 w-4" />
            Refresh
          </button>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center gap-2 mb-4">
          <button
            onClick={() => setFilterType('all')}
            className={`rounded-md px-3 py-1 text-sm ${filterType === 'all' ? 'bg-secondary/40 font-semibold' : 'bg-transparent'} cursor-pointer`}>
            All
          </button>
          <button
            onClick={() => setFilterType('bug')}
            className={`rounded-md px-3 py-1 text-sm ${filterType === 'bug' ? 'bg-secondary/40 font-semibold' : 'bg-transparent'} cursor-pointer`}>
            Bugs
          </button>
          <button
            onClick={() => setFilterType('feedback')}
            className={`rounded-md px-3 py-1 text-sm ${filterType === 'feedback' ? 'bg-secondary/40 font-semibold' : 'bg-transparent'} cursor-pointer`}>
            Feedback
          </button>
        </div>
        {isLoading && (
          <div className="py-12 text-center text-muted-foreground">Loading bug reports…</div>
        )}

        {isError && (
          <div className="py-8 text-center text-destructive">Failed to load bug reports.</div>
        )}

        {!isLoading && reports.length === 0 && (
          <div className="py-8 text-center text-muted-foreground">No bug reports found.</div>
        )}

        {/* Responsive table */}
        {!isLoading && filtered.length > 0 && (
          <div className="report-table-wrapper rounded-lg border border-border bg-card">
            <table className="report-table">
              <thead>
                <tr className="text-left text-sm text-muted-foreground">
                  <th className="px-4 py-3 w-24">ID</th>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3 w-48">Reporter Name</th>
                  <th className="px-4 py-3 w-48">Reporter Email</th>
                  <th className="px-4 py-3 w-32">Type</th>
                  <th className="px-4 py-3 w-32">Status</th>
                  <th className="px-4 py-3 w-28">Actions</th>
                  <th className="px-4 py-3 w-40">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((r) => (
                  <tr key={r.id ?? r._id} className="align-top">
                    <td className="px-4 py-3 text-sm text-secondary-foreground">{String(r.id ?? r._id ?? '').slice(0, 8)}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-semibold">{r.title}</div>
                      {r.description && (
                        <div className="mt-1 text-xs text-muted-foreground line-clamp-2" style={{ fontWeight: 'bold', fontSize: '14px' }}>
                          {r.description}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm">{r.userName ?? formatReporter(r.reporter)}</td>
                    <td className="px-4 py-3 text-sm">{r.userEmail ?? formatReporter(r.reporter)}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${r.type === 'bug' ? 'bg-red-100 text-red-700' : 'bg-sky-100 text-sky-700'}`}>
                        {r.type ?? '-'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${r.status === 'open' ? 'bg-emerald-100 text-emerald-700' : r.status === 'closed' ? 'bg-gray-100 text-gray-700' : 'bg-amber-100 text-amber-700'}`}>
                        {r.status ?? 'unknown'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      {r.type === 'bug' && (
                        <button
                          onClick={() => {
                            const id = String(r.id ?? r._id)
                            setClosingId(id)
                            closeMutation.mutate(id, { onSettled: () => setClosingId(null) })
                          }}
                          disabled={r.status === 'closed' || closingId === String(r.id ?? r._id)}
                          className="rounded-md bg-red-600 px-2 py-1 text-xs text-white disabled:opacity-50 cursor-pointer"
                        >
                          Close
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{r.createdAt ? dayjs(r.createdAt).format('DD MMM YYYY, HH:mm') : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {data?.pagination && data.pagination.totalPages > 1 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            <div>
              Page {data.pagination.page} of {data.pagination.totalPages} • {data.pagination.total} total
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={data.pagination.page <= 1}
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                className="rounded-md border border-border bg-background px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              {[...Array(data.pagination.totalPages)].map((_, index) => {
                const pageIndex = index + 1
                return (
                  <button
                    key={pageIndex}
                    type="button"
                    onClick={() => setPage(pageIndex)}
                    className={`rounded-md px-3 py-1 text-sm ${data.pagination.page === pageIndex ? 'bg-secondary/40 font-semibold' : 'bg-transparent'} cursor-pointer`}
                  >
                    {pageIndex}
                  </button>
                )
              })}
              <button
                type="button"
                disabled={data.pagination.page >= data.pagination.totalPages}
                onClick={() => setPage((prev) => Math.min(prev + 1, data.pagination.totalPages))}
                className="rounded-md border border-border bg-background px-3 py-1 text-sm disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
