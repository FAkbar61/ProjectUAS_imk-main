import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import type { Book } from "@/types";

export function useBooks() {
  return useQuery<Book[]>({
    queryKey: ["books"],
    queryFn: async () => {
      const { data } = await api.get("/books");
      return data;
    },
  });
}

export function useBook(id: string) {
  return useQuery<Book>({
    queryKey: ["books", id],
    queryFn: async () => {
      const { data } = await api.get(`/books/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Partial<Book>) => {
      const { data } = await api.post<Book>("/books", payload);
      return data;
    },
    onSuccess: () => {
      toast.success("Buku berhasil ditambahkan");
      qc.invalidateQueries({ queryKey: ["books"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Gagal menambahkan buku";
      toast.error(msg);
    },
  });
}

export function useUpdateBook() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<Book> & { id: string }) => {
      const { data } = await api.put<Book>(`/books/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      toast.success("Data buku berhasil diperbarui");
      qc.invalidateQueries({ queryKey: ["books"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Gagal memperbarui buku";
      toast.error(msg);
    },
  });
}
