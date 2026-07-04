import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import api from "@/lib/api";
import type { Lab } from "@/types";

export function useLabs() {
  return useQuery<Lab[]>({
    queryKey: ["labs"],
    queryFn: async () => {
      const { data } = await api.get("/labs");
      return data;
    },
  });
}

export function useLab(id: string) {
  return useQuery<Lab>({
    queryKey: ["labs", id],
    queryFn: async () => {
      const { data } = await api.get(`/labs/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useUpdateLab() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...payload }: Partial<Lab> & { id: string }) => {
      const { data } = await api.put<Lab>(`/labs/${id}`, payload);
      return data;
    },
    onSuccess: () => {
      toast.success("Data laboratorium berhasil diperbarui");
      qc.invalidateQueries({ queryKey: ["labs"] });
    },
    onError: (err: unknown) => {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
        "Gagal memperbarui laboratorium";
      toast.error(msg);
    },
  });
}

export function useAvailability(labId: string, date: string) {
  return useQuery({
    queryKey: ["availability", labId, date],
    queryFn: async () => {
      const { data } = await api.get(
        `/availability?labId=${labId}&date=${date}`
      );
      return data;
    },
    enabled: !!labId && !!date,
  });
}
