import axios, { AxiosInstance } from "axios";
import {
  useQuery,
  useMutation,
  useQueryClient,
  QueryClient,
} from "@tanstack/react-query";
import {
  Ticket,
  CreateTicketRequest,
  UpdateTicketRequest,
  PriorizeResponse,
  PriorizeAndSaveResponse,
  ConsensusResponse,
  ConsensusAndSaveResponse,
  ApiError,
} from "@/types/ticket";

const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8888";

const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Error handling interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const errorData: ApiError = {
      message: error.response?.data?.message || error.message || "API Error",
      code: error.response?.status?.toString(),
    };
    return Promise.reject(errorData);
  }
);

// ============ API Functions ============

export const getTickets = async (): Promise<Ticket[]> => {
  const response = await apiClient.get("/tickets");
  return response.data;
};

export const getTicketById = async (id: string): Promise<Ticket> => {
  const response = await apiClient.get(`/tickets/${id}`);
  return response.data;
};

export const createTicket = async (
  data: CreateTicketRequest
): Promise<Ticket> => {
  const response = await apiClient.post("/tickets", data);
  return response.data;
};

export const updateTicket = async (
  id: string,
  data: UpdateTicketRequest
): Promise<Ticket> => {
  const response = await apiClient.put(`/tickets/${id}`, data);
  return response.data;
};

export const deleteTicket = async (id: string): Promise<void> => {
  await apiClient.delete(`/tickets/${id}`);
};

// AI Endpoints
export const prioritizeTicket = async (
  ticketId: string
): Promise<PriorizeResponse> => {
  const response = await apiClient.post(`/tickets/${ticketId}/prioritize`);
  return response.data;
};

export const prioritizeAndSaveTicket = async (
  ticketId: string
): Promise<PriorizeAndSaveResponse> => {
  const response = await apiClient.post(
    `/tickets/${ticketId}/prioritize-and-save`
  );
  return response.data;
};

export const consensusAndSaveTicket = async (
  ticketId: string
): Promise<ConsensusAndSaveResponse> => {
  const response = await apiClient.post(
    `/tickets/${ticketId}/consensus-and-save`
  );
  return response.data;
};

// ============ React Query Hooks ============

export const useTickets = () => {
  return useQuery({
    queryKey: ["tickets"],
    queryFn: getTickets,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
  });
};

export const useTicket = (id: string | null) => {
  return useQuery({
    queryKey: ["tickets", id],
    queryFn: () => (id ? getTicketById(id) : null),
    enabled: !!id,
    staleTime: 1000 * 60 * 5,
    gcTime: 1000 * 60 * 10,
  });
};

export const useCreateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

export const useUpdateTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateTicketRequest }) =>
      updateTicket(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

export const useDeleteTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

export const usePrioritizeTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: prioritizeTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

export const usePrioritizeAndSaveTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: prioritizeAndSaveTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

export const useConsensusAndSaveTicket = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: consensusAndSaveTicket,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    },
  });
};

// Query client instance for server-side rendering
export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 1000 * 60 * 5,
        gcTime: 1000 * 60 * 10,
      },
    },
  });
};
