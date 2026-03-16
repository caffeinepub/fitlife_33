import { useMutation, useQuery } from "@tanstack/react-query";
import type { DietPlan, Exercise, WorkoutCategory } from "../backend.d";
import { useActor } from "./useActor";

export function useGetAllWorkouts() {
  const { actor, isFetching } = useActor();
  return useQuery<WorkoutCategory[]>({
    queryKey: ["workouts"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWorkouts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetExercisesByCategory(category: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Exercise[]>({
    queryKey: ["exercises", category],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getExercisesByCategory(category);
    },
    enabled: !!actor && !isFetching && !!category,
  });
}

export function useGetAllDietPlans() {
  const { actor, isFetching } = useActor();
  return useQuery<DietPlan[]>({
    queryKey: ["dietPlans"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDietPlans();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetFitnessAdvice() {
  const { actor } = useActor();
  return useMutation<string, Error, string>({
    mutationFn: async (message: string) => {
      if (!actor) throw new Error("Not connected");
      return actor.getFitnessAdvice(message);
    },
  });
}
