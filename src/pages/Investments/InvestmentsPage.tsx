import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useIncome } from '../../hooks/useIncome'
import InvestmentFilters from '../../components/investments/InvestmentFilters'
import InvestmentTable from '../../components/investments/InvestmentTable'
import InvestmentForm, { normalizeInvestmentCategory } from '../../components/investments/InvestmentForm'
import InvestmentDetailsDrawer from '../../components/investments/InvestmentDetailsDrawer'
import ConfirmModal from '../../components/common/ConfirmModal'
import { investmentService } from '../../services/investmentService'
import { useInvestmentHistory, useInvestments } from '../../hooks/useInvestments'
import type { Investment } from '../../types/investment'
import './investments.css'

export default function InvestmentsPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [platform, setPlatform] = useState('')
  const [frequency, setFrequency] = useState('')
  const [page, setPage] = useState(1)
  const [sortKey, setSortKey] = useState<'name' | 'amountInvested' | 'currentValue' | 'purchaseDate'>('purchaseDate')
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
  const [formOpen, setFormOpen] = useState(false)
  const [editInvestment, setEditInvestment] = useState<Investment | null>(null)
  const [selectedInvestmentId, setSelectedInvestmentId] = useState<string | null>(null)
  const [deleteInvestment, setDeleteInvestment] = useState<Investment | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const queryClient = useQueryClient()
  const { backendIncome, loading: incomeLoading } = useIncome()

  const handleOpenInvestmentForm = () => {
    if (incomeLoading) return

    if (backendIncome.length === 0) {
      setActionError(
        'Please add income for this month before creating an investment.',
      )
      return
    }

    setActionError(null)
    setFormOpen(true)
  }

  const investmentsQuery = useInvestments()
  const investmentList = Array.isArray(investmentsQuery.data)
    ? investmentsQuery.data
    : ((investmentsQuery.data as any)?.investments ?? [])
  const selectedInvestmentQuery = useInvestmentHistory(selectedInvestmentId ?? undefined)
  const selectedInvestment = selectedInvestmentQuery.data ?? null

  const filteredInvestments = useMemo(() => {
    return investmentList
      .filter((item) =>
        item.investmentName.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.platform?.toLowerCase().includes(search.toLowerCase()) ||
        item.status.toLowerCase().includes(search.toLowerCase()),
      )
      .filter((item) => (category ? item.category === category : true))
      .filter((item) => (platform ? item.platform?.toLowerCase().includes(platform.toLowerCase()) : true))
      .filter((item) => (frequency ? item.frequency === frequency : true))
      .sort((a, b) => {
        const modifier = sortDirection === 'asc' ? 1 : -1
        if (sortKey === 'name') {
          return a.investmentName.localeCompare(b.investmentName) * modifier
        }
        if (sortKey === 'amountInvested') {
          return (a.amountInvested - b.amountInvested) * modifier
        }
        if (sortKey === 'currentValue') {
          return (a.currentValue - b.currentValue) * modifier
        }
        return (new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime()) * modifier
      })
  }, [investmentList, search, category, platform, frequency, sortKey, sortDirection])

  const pageSize = 8
  const pageCount = Math.max(1, Math.ceil(filteredInvestments.length / pageSize))
  const pagedInvestments = filteredInvestments.slice((page - 1) * pageSize, page * pageSize)

  const createInvestmentMutation = useMutation({
    mutationFn: (data: Partial<Investment>) => investmentService.createInvestment(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] })
      setFormOpen(false)
    },
  })

  const updateInvestmentMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Investment> }) =>
      investmentService.updateInvestment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] })
      setFormOpen(false)
      setEditInvestment(null)
    },
  })

  const deleteInvestmentMutation = useMutation({
    mutationFn: (id: string) => investmentService.deleteInvestment(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['investments'] })
      setDeleteInvestment(null)
    },
  })

  const duplicateInvestmentMutation = useMutation({
    mutationFn: (id: string) => investmentService.duplicateInvestment(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['investments'] }),
  })

  const handleSubmitInvestment = (formData: any) => {
    const payload: Partial<Investment> = {
      investmentName: formData.investmentName,
      category: formData.category,
      amountInvested: Number(formData.amountInvested),
      currentValue: Number(formData.currentValue),
      platform: formData.platform,
      purchaseDate: formData.purchaseDate,
      frequency: formData.frequency,
      reminderEnabled: formData.reminderEnabled,
      reminderDate: formData.reminderDate,
      notes: formData.notes,
    }

    if (editInvestment) {
      updateInvestmentMutation.mutate({ id: editInvestment._id, data: payload })
      return
    }

    if (formData.actionMode === 'existing') {
      const matchingInvestment = investmentList.find(
        (investment: Investment) =>
          normalizeInvestmentCategory(investment.category) ===
          normalizeInvestmentCategory(formData.category),
      )

      if (matchingInvestment?._id) {
        updateInvestmentMutation.mutate({ id: matchingInvestment._id, data: payload })
        return
      }
    }

    createInvestmentMutation.mutate(payload)
  }

  return (
    <div className="investments-page investments-list-page">
      <div className="investments-hero-banner">
        <div>
          <h1>Investment list</h1>
          <p>Manage all portfolio entries, sort, filter, and review performance.</p>
        </div>
        <div className="actions-row">
          <Link to="/investments/dashboard" className="button outline">
            Dashboard
          </Link>
          <button type="button" className="button primary" onClick={handleOpenInvestmentForm}>
            <Plus size={16} /> Add Investment
          </button>
        </div>
      </div>

      {actionError && (
        <div
          style={{
            margin: "18px 0",
            padding: "12px 16px",
            borderRadius: 12,
            background: "#fef2f2",
            color: "#b91c1c",
          }}
        >
          {actionError}
        </div>
      )}

      <div className="investments-list-card panel investments-list-card">
        <InvestmentFilters
          search={search}
          category={category}
          platform={platform}
          frequency={frequency}
          onSearchChange={setSearch}
          onCategoryChange={setCategory}
          onPlatformChange={setPlatform}
          onFrequencyChange={setFrequency}
        />

        <div className="table-controls investment-list-controls">
          <div className="sort-panel">
            <span>Sort by</span>
            <select value={sortKey} onChange={(event) => setSortKey(event.target.value as any)}>
              <option value="purchaseDate">Purchase Date</option>
              <option value="name">Investment</option>
              <option value="amountInvested">Amount</option>
              <option value="currentValue">Current Value</option>
            </select>
            <select value={sortDirection} onChange={(event) => setSortDirection(event.target.value as 'asc' | 'desc')}>
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        <div className="pagination-info">
          <span>{filteredInvestments.length} results</span>
          <button
            type="button"
            className="button ghost"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Prev
          </button>
          <button
            type="button"
            className="button ghost"
            disabled={page >= pageCount}
            onClick={() => setPage((current) => Math.min(pageCount, current + 1))}
          >
            Next
          </button>
        </div>
      </div>

      </div>

      <InvestmentTable
        investments={pagedInvestments}
        onView={(investment) => setSelectedInvestmentId(investment._id ?? null)}
        onEdit={(investment) => {
          setEditInvestment(investment)
          setFormOpen(true)
        }}
        onDelete={(investment) => setDeleteInvestment(investment)}
        onDuplicate={(investment) => duplicateInvestmentMutation.mutate(investment._id)}
        onDeactivate={() => {}}
        onActivate={() => {}}
      />

      <div className="pagination-bar">
        {Array.from({ length: pageCount }, (_, index) => (
          <button
            key={index}
            type="button"
            className={page === index + 1 ? 'chip chip-active' : 'chip'}
            onClick={() => setPage(index + 1)}
          >
            {index + 1}
          </button>
        ))}
      </div>

      <InvestmentForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditInvestment(null)
        }}
        onSubmit={handleSubmitInvestment}
        initialValues={editInvestment ?? undefined}
        existingInvestments={investmentList}
      />

      <ConfirmModal
        open={Boolean(deleteInvestment)}
        title="Delete investment"
        message={`Are you sure you want to delete ${deleteInvestment?.investmentName}?`}
        onCancel={() => setDeleteInvestment(null)}
        onConfirm={() => deleteInvestment && deleteInvestmentMutation.mutate(deleteInvestment._id)}
      />

      <InvestmentDetailsDrawer
        open={Boolean(selectedInvestmentId)}
        loading={selectedInvestmentQuery.isLoading}
        onClose={() => setSelectedInvestmentId(null)}
        investment={selectedInvestment}
      />
    </div>
  )
}
