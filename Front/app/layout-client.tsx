'use client'

import { QueryClientProvider } from '@tanstack/react-query'
import { createQueryClient } from '@/services/ticketsApi'

const queryClient = createQueryClient()

export function RootLayoutClient({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  )
}
