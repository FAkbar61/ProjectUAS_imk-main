import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import type { Loan, CreateLoanPayload } from "@/types";

export function useLoans(filters?: { status?: string; bookId?: string }) {
  const params = new URLSearchParams();
  if (filters?.status) params.set("status", filters.status);
  if (filters?.bookId) params.set("bookId", filters.bookId);

  return useQuery<Loan[]>({
    queryKey: ["loans", filters],
    queryFn: async () => {
      const { data } = await api.get(`/loans?${params.toString()}`);
      return data;
    },
  });
}

export function useCreateLoan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateLoanPayload) => {
      const { data } = await api.post<Loan>("/loans", payload);
      return data;
    },
    onSuccess: () => {
      toast.success("Peminjaman buku berhasil diajukan! Menunggu persetujuan pustakawan.");
      qc.invalidateQueries({ queryKey: ["loans"] });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Gagal mengajukan peminjaman";
      toast.error(msg);
    },
  });
}

export function useApproveLoan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/loans/${id}/approve`);
      return data;
    },
    onSuccess: () => {
      toast.success("Peminjaman buku berhasil disetujui");
      qc.invalidateQueries({ queryKey: ["loans"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Gagal menyetujui peminjaman";
      toast.error(msg);
    },
  });
}

export function useRejectLoan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, reason }: { id: string; reason?: string }) => {
      const { data } = await api.patch(`/loans/${id}/reject`, { reason });
      return data;
    },
    onSuccess: () => {
      toast.success("Peminjaman buku telah ditolak");
      qc.invalidateQueries({ queryKey: ["loans"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Gagal menolak peminjaman";
      toast.error(msg);
    },
  });
}

export function useReturnLoan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.patch(`/loans/${id}/return`);
      return data;
    },
    onSuccess: () => {
      toast.success("Buku berhasil ditandai sebagai dikembalikan");
      qc.invalidateQueries({ queryKey: ["loans"] });
      qc.invalidateQueries({ queryKey: ["books"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Gagal memproses pengembalian";
      toast.error(msg);
    },
  });
}

export function useCancelLoan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete(`/loans/${id}`);
      return data;
    },
    onSuccess: () => {
      toast.success("Peminjaman berhasil dibatalkan");
      qc.invalidateQueries({ queryKey: ["loans"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Gagal membatalkan peminjaman";
      toast.error(msg);
    },
  });
}
