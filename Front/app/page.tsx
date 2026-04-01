'use client'

import React, { useState, useMemo } from 'react'
import { toast } from 'sonner'
import { Ticket, Priority, Status, CreateTicketRequest } from '@/types/ticket'
import {
  useTickets,
  useCreateTicket,
  useUpdateTicket,
  useDeleteTicket,
  usePrioritizeTicket,
  usePrioritizeAndSaveTicket,
  useConsensusAndSaveTicket,
} from '@/services/ticketsApi'
import { Header } from '@/components/Header'
import { ErrorBanner } from '@/components/ErrorBanner'
import { FiltersBar } from '@/components/FiltersBar'
import { TicketTable } from '@/components/TicketTable'
import { TicketFormDialog } from '@/components/TicketFormDialog'
import { AiResultPanel } from '@/components/AiResultPanel'
import { Button } from '@/components/ui/button'
import { Plus } from 'lucide-react'

type AiResult = any

export default function Dashboard() {
  // State management
  const [searchQuery, setSearchQuery] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'ALL'>('ALL')
  const [statusFilter, setStatusFilter] = useState<Status | 'ALL'>('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [aiResult, setAiResult] = useState<AiResult | null>(null)
  const [aiResultType, setAiResultType] = useState<'prioritize' | 'prioritize-and-save' | 'consensus'>()
  const [loadingActions, setLoadingActions] = useState<Record<string, boolean>>({})

  // React Query hooks
  const { data: tickets = [], isLoading, error } = useTickets()
  const createMutation = useCreateTicket()
  const updateMutation = useUpdateTicket()
  const deleteMutation = useDeleteTicket()
  const prioritizeMutation = usePrioritizeTicket()
  const prioritizeAndSaveMutation = usePrioritizeAndSaveTicket()
  const consensusAndSaveMutation = useConsensusAndSaveTicket()

  // Filter and search tickets
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const matchesSearch =
        ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        ticket.description.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesPriority =
        priorityFilter === 'ALL' || ticket.priority === priorityFilter

      const matchesStatus =
        statusFilter === 'ALL' || ticket.status === statusFilter

      return matchesSearch && matchesPriority && matchesStatus
    })
  }, [tickets, searchQuery, priorityFilter, statusFilter])

  // Error handling
  React.useEffect(() => {
    if (error) {
      const errorMessage = (error as any).message || 'Failed to load tickets'
      setApiError(errorMessage)
    }
  }, [error])

  // Form handlers
  const handleCreateClick = () => {
    setEditingTicket(null)
    setFormOpen(true)
  }

  const handleEditClick = (ticket: Ticket) => {
    setEditingTicket(ticket)
    setFormOpen(true)
  }

  const handleFormSubmit = async (data: CreateTicketRequest) => {
    try {
      if (editingTicket) {
        await updateMutation.mutateAsync({
          id: editingTicket.id,
          data: {
            title: data.title,
            description: data.description,
            priority: data.priority,
            status: data.status,
            assignee: data.assignee,
          },
        })
        toast.success('Ticket updated successfully')
      } else {
        await createMutation.mutateAsync(data)
        toast.success('Ticket created successfully')
      }
      setFormOpen(false)
    } catch (err) {
      const errorMessage = (err as any).message || 'Operation failed'
      toast.error(errorMessage)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      setLoadingActions((prev) => ({ ...prev, [`delete-${id}`]: true }))
      await deleteMutation.mutateAsync(id)
      toast.success('Ticket deleted successfully')
    } catch (err) {
      const errorMessage = (err as any).message || 'Delete failed'
      toast.error(errorMessage)
    } finally {
      setLoadingActions((prev) => ({ ...prev, [`delete-${id}`]: false }))
    }
  }

  // AI action handlers
  const handlePrioritize = async (id: string) => {
    try {
      setLoadingActions((prev) => ({ ...prev, [`prioritize-${id}`]: true }))
      const result = await prioritizeMutation.mutateAsync(id)
      setAiResult(result)
      setAiResultType('prioritize')
      toast.success('Priority analysis complete')
    } catch (err) {
      const errorMessage = (err as any).message || 'Prioritization failed'
      toast.error(errorMessage)
    } finally {
      setLoadingActions((prev) => ({ ...prev, [`prioritize-${id}`]: false }))
    }
  }

  const handlePrioritizeAndSave = async (id: string) => {
    try {
      setLoadingActions((prev) => ({
        ...prev,
        [`prioritize-save-${id}`]: true,
      }))
      const result = await prioritizeAndSaveMutation.mutateAsync(id)
      setAiResult(result)
      setAiResultType('prioritize-and-save')
      toast.success('Ticket priority updated')
    } catch (err) {
      const errorMessage = (err as any).message || 'Operation failed'
      toast.error(errorMessage)
    } finally {
      setLoadingActions((prev) => ({
        ...prev,
        [`prioritize-save-${id}`]: false,
      }))
    }
  }

  const handleConsensusAndSave = async (id: string) => {
    try {
      setLoadingActions((prev) => ({
        ...prev,
        [`consensus-save-${id}`]: true,
      }))
      const result = await consensusAndSaveMutation.mutateAsync(id)
      setAiResult(result)
      setAiResultType('consensus')
      toast.success('Consensus analysis complete')
    } catch (err) {
      const errorMessage = (err as any).message || 'Operation failed'
      toast.error(errorMessage)
    } finally {
      setLoadingActions((prev) => ({
        ...prev,
        [`consensus-save-${id}`]: false,
      }))
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {apiError && (
        <ErrorBanner
          message={apiError}
          onDismiss={() => setApiError(null)}
        />
      )}

      <div className="flex-1">
        <FiltersBar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          priorityFilter={priorityFilter}
          onPriorityChange={setPriorityFilter}
          statusFilter={statusFilter}
          onStatusChange={setStatusFilter}
        />

        <div className="px-6 py-6">
          <div className="space-y-6">
            {/* AI Result Panel */}
            {aiResult && (
              <AiResultPanel
                result={aiResult}
                type={aiResultType}
                onClose={() => {
                  setAiResult(null)
                  setAiResultType(undefined)
                }}
              />
            )}

            {/* Tickets Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-foreground">
                    Tickets
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    {filteredTickets.length} of {tickets.length} ticket
                    {tickets.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <Button onClick={handleCreateClick} className="gap-2">
                  <Plus className="w-4 h-4" />
                  New Ticket
                </Button>
              </div>

              <TicketTable
                tickets={filteredTickets}
                isLoading={isLoading}
                onEdit={handleEditClick}
                onDelete={handleDelete}
                onPrioritize={handlePrioritize}
                onPrioritizeAndSave={handlePrioritizeAndSave}
                onConsensusAndSave={handleConsensusAndSave}
                loadingActions={loadingActions}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Form Dialog */}
      <TicketFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        ticket={editingTicket}
        onSubmit={handleFormSubmit}
        isLoading={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  )
}
