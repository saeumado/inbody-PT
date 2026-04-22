import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export function useNutrition() {
  return useQuery({
    queryKey: ["nutrition"],
    queryFn: async () => {
      const { data } = await api.get<{ nutrition: unknown }>("/nutrition");
      return data;
    }
  });
}
