import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Exercise {
    name: string;
    description: string;
}
export interface WorkoutCategory {
    exercises: Array<Exercise>;
    category: string;
}
export interface DietPlan {
    meals: Array<string>;
    name: string;
    tips: Array<string>;
    description: string;
}
export interface backendInterface {
    getAllDietPlans(): Promise<Array<DietPlan>>;
    getAllWorkouts(): Promise<Array<WorkoutCategory>>;
    getExercisesByCategory(category: string): Promise<Array<Exercise>>;
    getFitnessAdvice(message: string): Promise<string>;
    init(): Promise<void>;
}
