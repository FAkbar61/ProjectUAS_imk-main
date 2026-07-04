import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import type { Book } from "@/types";

export interface Favorite {
  id: string;
  userId: string;
  bookId: string;
  createdAt: string;
  book: Book;
}

export function useFavorites() {
  const token = localStorage.getItem("labconnect_token");
  return useQuery<Favorite[]>({
    queryKey: ["favorites"],
    queryFn: async () => {
      const { data } = await api.get<Favorite[]>("/favorites");
      return data;
    },
    staleTime: 30_000,
    retry: false,
    enabled: !!token,
    initialData: undefined,
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  const addMutation = useMutation({
    mutationFn: async (bookId: string) => {
      const { data } = await api.post<Favorite>(`/favorites/${bookId}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success("Buku ditambahkan ke favorit ❤️");
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ??
        "Gagal menambahkan ke favorit";
      toast.error(msg);
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (bookId: string) => {
      await api.delete(`/favorites/${bookId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["favorites"] });
      toast.success("Buku dihapus dari favorit");
    },
    onError: () => {
      toast.error("Gagal menghapus dari favorit");
    },
  });

  const toggle = (bookId: string, isFavorited: boolean) => {
    if (isFavorited) {
      removeMutation.mutate(bookId);
    } else {
      addMutation.mutate(bookId);
    }
  };

  return {
    toggle,
    isLoading: addMutation.isPending || removeMutation.isPending,
  };
}
