import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Activity,
  ArrowLeft,
  Bot,
  ChevronRight,
  Dumbbell,
  Flame,
  Mic,
  MicOff,
  Salad,
  Scale,
  Send,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import type { DietPlan, WorkoutCategory } from "./backend.d";
import {
  useGetAllDietPlans,
  useGetAllWorkouts,
  useGetFitnessAdvice,
} from "./hooks/useQueries";

const queryClient = new QueryClient();

type Screen =
  | "home"
  | "exercises"
  | "exercise-detail"
  | "bmi"
  | "diet"
  | "ai"
  | "voice";

const WORKOUT_ICONS: Record<string, string> = {
  Chest: "💪",
  Back: "🔙",
  Shoulder: "🏋️",
  Bicep: "💪",
  Tricep: "🦾",
  Leg: "🦵",
  Abs: "🔥",
};

const WORKOUT_COLORS: Record<string, string> = {
  Chest: "from-rose-900/60 to-rose-800/20",
  Back: "from-blue-900/60 to-blue-800/20",
  Shoulder: "from-violet-900/60 to-violet-800/20",
  Bicep: "from-amber-900/60 to-amber-800/20",
  Tricep: "from-emerald-900/60 to-emerald-800/20",
  Leg: "from-sky-900/60 to-sky-800/20",
  Abs: "from-orange-900/60 to-orange-800/20",
};

const FALLBACK_WORKOUTS: WorkoutCategory[] = [
  {
    category: "Chest",
    exercises: [
      {
        name: "Bench Press",
        description:
          "Lie on a flat bench and press the barbell up from chest level. Targets the pectorals, front deltoids, and triceps.",
      },
      {
        name: "Push-Up",
        description:
          "Classic bodyweight movement. Keep core tight and lower chest to the floor for full range of motion.",
      },
      {
        name: "Incline Dumbbell Press",
        description:
          "Set bench to 30-45°. Press dumbbells up and slightly inward to emphasize the upper chest.",
      },
      {
        name: "Cable Fly",
        description:
          "Use cables for constant tension throughout the movement. Great finishing exercise for chest fullness.",
      },
    ],
  },
  {
    category: "Back",
    exercises: [
      {
        name: "Pull-Up",
        description:
          "Hang from bar with overhand grip. Pull until chin clears the bar. Builds width and thickness.",
      },
      {
        name: "Deadlift",
        description:
          "Hip-hinge movement lifting barbell from floor. Engages entire posterior chain including lats, traps, and spinal erectors.",
      },
      {
        name: "Barbell Row",
        description:
          "Hinge at hips and pull bar to lower chest. One of the best mass builders for the back.",
      },
      {
        name: "Lat Pulldown",
        description:
          "Machine exercise mimicking pull-up. Great for beginners building lat strength and width.",
      },
    ],
  },
  {
    category: "Shoulder",
    exercises: [
      {
        name: "Overhead Press",
        description:
          "Press barbell or dumbbells from shoulder height overhead. The king of shoulder exercises.",
      },
      {
        name: "Lateral Raise",
        description:
          "Raise dumbbells to side until parallel with floor. Isolates the medial deltoid for wider shoulders.",
      },
      {
        name: "Front Raise",
        description: "Raise weight to front. Targets the anterior deltoid.",
      },
      {
        name: "Face Pull",
        description:
          "Pull cable rope to face level. Excellent for rear delt health and shoulder stability.",
      },
    ],
  },
  {
    category: "Bicep",
    exercises: [
      {
        name: "Barbell Curl",
        description:
          "The gold standard for bicep size. Stand tall and curl barbell from hip to shoulder.",
      },
      {
        name: "Hammer Curl",
        description:
          "Neutral grip targets the brachialis and brachioradialis for arm thickness.",
      },
      {
        name: "Incline Dumbbell Curl",
        description:
          "Incline stretches the long head for a peak bicep contraction.",
      },
      {
        name: "Concentration Curl",
        description:
          "Rest elbow on thigh for isolated contraction. Great for mind-muscle connection.",
      },
    ],
  },
  {
    category: "Tricep",
    exercises: [
      {
        name: "Skull Crusher",
        description:
          "Lying tricep extension with barbell or EZ-bar. Excellent for long head development.",
      },
      {
        name: "Tricep Pushdown",
        description:
          "Cable pushdown keeps constant tension on triceps. Use rope for better contraction.",
      },
      {
        name: "Close-Grip Bench",
        description:
          "Bench press with narrow grip shifts work to triceps. Heavy compound movement.",
      },
      {
        name: "Overhead Extension",
        description:
          "Press weight overhead to stretch long head of tricep. Critical for full development.",
      },
    ],
  },
  {
    category: "Leg",
    exercises: [
      {
        name: "Squat",
        description:
          "King of all exercises. Barbell squat builds total lower body mass and releases anabolic hormones.",
      },
      {
        name: "Romanian Deadlift",
        description:
          "Hip hinge movement stretching hamstrings under load. Best exercise for hamstring development.",
      },
      {
        name: "Leg Press",
        description:
          "Machine squat alternative. Safe way to load quads heavily with reduced spinal stress.",
      },
      {
        name: "Calf Raise",
        description:
          "Stand on edge and raise heels. Essential for complete leg development.",
      },
    ],
  },
  {
    category: "Abs",
    exercises: [
      {
        name: "Plank",
        description:
          "Isometric core hold. Build endurance in the transverse abdominis and stabilizer muscles.",
      },
      {
        name: "Crunch",
        description:
          "Classic ab movement. Focus on slow controlled contraction rather than reps.",
      },
      {
        name: "Hanging Leg Raise",
        description:
          "Hang from bar and raise legs to hip height. Targets lower abs and hip flexors.",
      },
      {
        name: "Cable Woodchop",
        description:
          "Rotational movement building oblique strength and core stability.",
      },
    ],
  },
];

const FALLBACK_DIET_PLANS: DietPlan[] = [
  {
    name: "Fat Loss",
    description:
      "Calorie deficit protocol with high protein to preserve muscle while burning fat efficiently.",
    meals: [
      "Breakfast: 3-egg omelette with spinach + green tea",
      "Snack: 150g Greek yogurt + handful of almonds",
      "Lunch: Grilled chicken breast + steamed broccoli + brown rice (small)",
      "Snack: Apple + 2 tbsp almond butter",
      "Dinner: Baked salmon + roasted vegetables + leafy salad",
    ],
    tips: [
      "Target 500 calorie daily deficit for 0.5kg/week loss",
      "Prioritize 2g protein per kg bodyweight",
      "Drink 3L water daily — hunger is often thirst",
      "Avoid liquid calories (juice, soda, alcohol)",
      "Eat slowly and stop at 80% full",
    ],
  },
  {
    name: "Muscle Gain",
    description:
      "Calorie surplus plan with strategic nutrient timing to maximize hypertrophy and strength gains.",
    meals: [
      "Breakfast: Oatmeal + 4 eggs + banana + whole milk",
      "Pre-workout: Rice cakes + peanut butter + whey protein shake",
      "Lunch: 200g lean beef + white rice + mixed vegetables",
      "Post-workout: Whey protein + dextrose + creatine",
      "Dinner: Chicken thighs + pasta + olive oil + cottage cheese before bed",
    ],
    tips: [
      "Eat 250-500 calories above maintenance",
      "Consume 2.2g protein per kg bodyweight",
      "Time carbs around workouts for best results",
      "Sleep 8 hours — most muscle is built at night",
      "Progressive overload every week for continued gains",
    ],
  },
  {
    name: "General Fitness",
    description:
      "Balanced whole-food approach for sustainable energy, health, and body composition maintenance.",
    meals: [
      "Breakfast: Whole grain toast + avocado + poached eggs",
      "Snack: Mixed fruit + a handful of mixed nuts",
      "Lunch: Turkey wrap with vegetables + light dressing",
      "Snack: Hummus + carrot and celery sticks",
      "Dinner: Grilled fish or chicken + quinoa + steamed greens",
    ],
    tips: [
      "Eat 5-6 small meals throughout the day",
      "Follow 80/20 rule — healthy 80% of the time",
      "Include all macronutrients in every meal",
      "Meal prep Sunday to stay consistent all week",
      "Focus on whole, minimally processed foods",
    ],
  },
];

interface ChatMessage {
  role: "user" | "ai";
  text: string;
}

const DIET_PLAN_ICONS = ["🔥", "💪", "⚖️"];
const DIET_PLAN_COLORS = [
  "from-orange-900/50 to-red-900/30",
  "from-emerald-900/50 to-green-900/30",
  "from-blue-900/50 to-cyan-900/30",
];

function HomeScreen({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  const features = [
    {
      id: "exercises",
      icon: <Dumbbell className="w-7 h-7" />,
      title: "Exercises",
      subtitle: "7 muscle groups",
      color: "text-primary",
      bg: "bg-primary/10",
      ocid: "home.exercises.button",
    },
    {
      id: "bmi",
      icon: <Scale className="w-7 h-7" />,
      title: "BMI Calculator",
      subtitle: "Check your health status",
      color: "text-sky-400",
      bg: "bg-sky-400/10",
      ocid: "home.bmi.button",
    },
    {
      id: "diet",
      icon: <Salad className="w-7 h-7" />,
      title: "Diet Plans",
      subtitle: "Personalized nutrition",
      color: "text-orange-400",
      bg: "bg-orange-400/10",
      ocid: "home.diet.button",
    },
    {
      id: "ai",
      icon: <Bot className="w-7 h-7" />,
      title: "AI Assistant",
      subtitle: "Get fitness advice",
      color: "text-violet-400",
      bg: "bg-violet-400/10",
      ocid: "home.ai.button",
    },
    {
      id: "voice",
      icon: <Mic className="w-7 h-7" />,
      title: "Voice Command",
      subtitle: "Hands-free navigation",
      color: "text-rose-400",
      bg: "bg-rose-400/10",
      ocid: "home.voice.button",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="px-5 pt-12 pb-8 bg-gradient-to-b from-background to-transparent">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-3 mb-2"
        >
          <div className="w-11 h-11 rounded-2xl bg-primary/20 flex items-center justify-center">
            <Flame className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground leading-none">
              FitLife
            </h1>
            <p className="text-muted-foreground text-xs tracking-wider uppercase mt-0.5">
              Your fitness companion
            </p>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="mt-4 p-4 rounded-2xl bg-primary/10 border border-primary/20">
            <p className="text-sm text-muted-foreground">Today's motto</p>
            <p className="font-display text-lg font-semibold text-primary mt-0.5">
              "Push harder than yesterday"
            </p>
          </div>
        </motion.div>
      </header>

      {/* Feature List */}
      <main className="flex-1 px-5 pb-8 space-y-3">
        {features.map((f, i) => (
          <motion.button
            key={f.id}
            data-ocid={f.ocid}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 * i + 0.4, duration: 0.4 }}
            onClick={() => onNavigate(f.id as Screen)}
            className="w-full flex items-center gap-4 p-4 rounded-2xl bg-card border border-border hover:border-primary/40 active:scale-98 transition-all duration-200 text-left group"
          >
            <div
              className={`w-14 h-14 rounded-xl ${f.bg} flex items-center justify-center ${f.color} flex-shrink-0`}
            >
              {f.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold text-lg text-foreground">
                {f.title}
              </p>
              <p className="text-muted-foreground text-sm">{f.subtitle}</p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
          </motion.button>
        ))}
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-muted-foreground text-xs">
        © {new Date().getFullYear()}. Built with ❤️ using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}

function ExerciseScreen({ onBack }: { onBack: () => void }) {
  const { data: workouts, isLoading } = useGetAllWorkouts();
  const [selectedCategory, setSelectedCategory] =
    useState<WorkoutCategory | null>(null);

  const displayWorkouts =
    workouts && workouts.length > 0 ? workouts : FALLBACK_WORKOUTS;

  if (selectedCategory) {
    return (
      <div className="flex flex-col min-h-screen">
        <header className="sticky top-0 z-10 px-5 pt-10 pb-4 bg-background/90 backdrop-blur-sm border-b border-border">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSelectedCategory(null)}
            className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
            data-ocid="exercise.back_button"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-2">
            <span>{WORKOUT_ICONS[selectedCategory.category] || "💪"}</span>
            {selectedCategory.category} Workout
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            {selectedCategory.exercises.length} exercises
          </p>
        </header>
        <main className="flex-1 px-5 py-4 space-y-3">
          {selectedCategory.exercises.map((ex, i) => (
            <motion.div
              key={ex.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="p-4 rounded-2xl bg-card border border-border"
            >
              <div className="flex items-center gap-2 mb-1">
                <Badge
                  variant="outline"
                  className="text-primary border-primary/30 text-xs"
                >
                  {i + 1}
                </Badge>
                <p className="font-display font-semibold text-foreground">
                  {ex.name}
                </p>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {ex.description}
              </p>
            </motion.div>
          ))}
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 px-5 pt-10 pb-4 bg-background/90 backdrop-blur-sm border-b border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
          data-ocid="exercise.back_button"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Home
        </Button>
        <h2 className="font-display text-2xl font-bold text-foreground">
          Workout Library
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Select a muscle group to get started
        </p>
      </header>
      <main className="flex-1 px-5 py-4 grid grid-cols-2 gap-3">
        {isLoading
          ? ["a", "b", "c", "d", "e", "f", "g"].map((k) => (
              <Skeleton
                key={k}
                className="h-32 rounded-2xl"
                data-ocid="exercise.loading_state"
              />
            ))
          : displayWorkouts.map((cat, i) => (
              <motion.button
                key={cat.category}
                data-ocid={`exercise.category.item.${i + 1}`}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.07 }}
                onClick={() => setSelectedCategory(cat)}
                className={`relative overflow-hidden p-4 rounded-2xl bg-gradient-to-br ${WORKOUT_COLORS[cat.category] || "from-card to-card"} border border-border hover:border-primary/40 active:scale-95 transition-all text-left`}
              >
                <div className="text-3xl mb-2">
                  {WORKOUT_ICONS[cat.category] || "💪"}
                </div>
                <p className="font-display font-bold text-foreground">
                  {cat.category}
                </p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  {cat.exercises.length} exercises
                </p>
              </motion.button>
            ))}
      </main>
    </div>
  );
}

function BMIScreen({ onBack }: { onBack: () => void }) {
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bmi, setBmi] = useState<number | null>(null);

  const calcBMI = () => {
    const h = Number.parseFloat(height) / 100;
    const w = Number.parseFloat(weight);
    if (!h || !w || h <= 0 || w <= 0) {
      toast.error("Please enter valid height and weight");
      return;
    }
    setBmi(Math.round((w / (h * h)) * 10) / 10);
  };

  const getBmiInfo = (b: number) => {
    if (b < 18.5)
      return {
        label: "Underweight",
        color: "text-sky-400",
        bg: "bg-sky-400/10",
        tip: "Focus on calorie-dense whole foods and strength training to build healthy mass.",
        ring: "ring-sky-400/40",
      };
    if (b < 25)
      return {
        label: "Normal",
        color: "text-primary",
        bg: "bg-primary/10",
        tip: "Great job! Maintain your balance of cardio and strength training.",
        ring: "ring-primary/40",
      };
    if (b < 30)
      return {
        label: "Overweight",
        color: "text-amber-400",
        bg: "bg-amber-400/10",
        tip: "Aim for a moderate calorie deficit and 150 minutes of cardio per week.",
        ring: "ring-amber-400/40",
      };
    return {
      label: "Obese",
      color: "text-rose-400",
      bg: "bg-rose-400/10",
      tip: "Consult a healthcare provider. Start with low-impact exercise and a structured diet plan.",
      ring: "ring-rose-400/40",
    };
  };

  const info = bmi !== null ? getBmiInfo(bmi) : null;

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 px-5 pt-10 pb-4 bg-background/90 backdrop-blur-sm border-b border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Home
        </Button>
        <h2 className="font-display text-2xl font-bold text-foreground">
          BMI Calculator
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Know your health status
        </p>
      </header>
      <main className="flex-1 px-5 py-6 space-y-5">
        <div className="p-5 rounded-2xl bg-card border border-border space-y-4">
          <div className="space-y-2">
            <label
              htmlFor="bmi-height"
              className="text-sm font-medium text-foreground"
            >
              Height (cm)
            </label>
            <Input
              id="bmi-height"
              data-ocid="bmi.height_input"
              type="number"
              placeholder="e.g. 175"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
              className="bg-secondary/50 border-border text-foreground h-12 text-lg"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="bmi-weight"
              className="text-sm font-medium text-foreground"
            >
              Weight (kg)
            </label>
            <Input
              id="bmi-weight"
              data-ocid="bmi.weight_input"
              type="number"
              placeholder="e.g. 70"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="bg-secondary/50 border-border text-foreground h-12 text-lg"
            />
          </div>
          <Button
            data-ocid="bmi.submit_button"
            onClick={calcBMI}
            className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 font-display font-semibold text-base rounded-xl"
          >
            Calculate BMI
          </Button>
        </div>

        <AnimatePresence>
          {bmi !== null && info && (
            <motion.div
              data-ocid="bmi.success_state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`p-6 rounded-2xl ${info.bg} border border-border ring-1 ${info.ring}`}
            >
              <div className="text-center mb-4">
                <p className={`font-display text-6xl font-black ${info.color}`}>
                  {bmi}
                </p>
                <p
                  className={`font-display text-2xl font-bold mt-1 ${info.color}`}
                >
                  {info.label}
                </p>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${info.color === "text-sky-400" ? "bg-sky-400" : info.color === "text-primary" ? "bg-primary" : info.color === "text-amber-400" ? "bg-amber-400" : "bg-rose-400"}`}
                  style={{ width: `${Math.min(100, (bmi / 40) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mb-4">
                <span>Underweight</span>
                <span>Normal</span>
                <span>Overweight</span>
                <span>Obese</span>
              </div>
              <p className="text-sm text-foreground/80 leading-relaxed text-center">
                {info.tip}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reference table */}
        <div className="p-4 rounded-2xl bg-card border border-border">
          <p className="font-display font-semibold text-foreground mb-3 text-sm">
            BMI Reference
          </p>
          <div className="space-y-2">
            {[
              { range: "< 18.5", label: "Underweight", color: "text-sky-400" },
              { range: "18.5 – 24.9", label: "Normal", color: "text-primary" },
              {
                range: "25 – 29.9",
                label: "Overweight",
                color: "text-amber-400",
              },
              { range: "≥ 30", label: "Obese", color: "text-rose-400" },
            ].map((r) => (
              <div key={r.label} className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{r.range}</span>
                <span className={`text-sm font-medium ${r.color}`}>
                  {r.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

function DietScreen({ onBack }: { onBack: () => void }) {
  const { data: plans, isLoading } = useGetAllDietPlans();
  const [expanded, setExpanded] = useState<number | null>(null);

  const displayPlans = plans && plans.length > 0 ? plans : FALLBACK_DIET_PLANS;

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 px-5 pt-10 pb-4 bg-background/90 backdrop-blur-sm border-b border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Home
        </Button>
        <h2 className="font-display text-2xl font-bold text-foreground">
          Diet Plans
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Choose your nutrition strategy
        </p>
      </header>
      <main className="flex-1 px-5 py-4 space-y-4">
        {isLoading
          ? ["dl1", "dl2", "dl3"].map((k) => (
              <Skeleton key={k} className="h-24 rounded-2xl" />
            ))
          : displayPlans.map((plan, i) => (
              <motion.div
                key={plan.name}
                data-ocid={`diet.plan.item.${i + 1}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === i ? null : i)}
                  className={`w-full p-4 rounded-2xl bg-gradient-to-br ${DIET_PLAN_COLORS[i] || "from-card to-card"} border border-border hover:border-primary/40 text-left transition-all duration-200`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{DIET_PLAN_ICONS[i]}</span>
                    <div className="flex-1">
                      <p className="font-display font-bold text-lg text-foreground">
                        {plan.name}
                      </p>
                      <p className="text-muted-foreground text-sm line-clamp-1">
                        {plan.description}
                      </p>
                    </div>
                    <ChevronRight
                      className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${expanded === i ? "rotate-90" : ""}`}
                    />
                  </div>
                </button>

                <AnimatePresence>
                  {expanded === i && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 p-4 rounded-2xl bg-card border border-border space-y-4">
                        <div>
                          <p className="font-display font-semibold text-foreground mb-2 text-sm uppercase tracking-wide">
                            Daily Meals
                          </p>
                          <div className="space-y-2">
                            {plan.meals.map((meal) => (
                              <div key={meal} className="flex gap-2 text-sm">
                                <span className="text-primary font-bold mt-0.5">
                                  •
                                </span>
                                <span className="text-foreground/80">
                                  {meal}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="font-display font-semibold text-foreground mb-2 text-sm uppercase tracking-wide">
                            Pro Tips
                          </p>
                          <div className="space-y-2">
                            {plan.tips.map((tip) => (
                              <div key={tip} className="flex gap-2 text-sm">
                                <span className="text-amber-400 font-bold mt-0.5">
                                  ✓
                                </span>
                                <span className="text-foreground/80">
                                  {tip}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
      </main>
    </div>
  );
}

function AIScreen({ onBack }: { onBack: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "ai",
      text: "Hey! I'm your AI fitness coach 💪 Tell me about your fitness goals or any health concerns, and I'll give you personalized advice.",
    },
  ]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const { mutate, isPending } = useGetFitnessAdvice();

  // Scroll to bottom when messages change
  const scrollToBottom = () =>
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll trigger
  useEffect(scrollToBottom);

  const sendMessage = () => {
    const text = input.trim();
    if (!text) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    mutate(text, {
      onSuccess: (response) => {
        setMessages((prev) => [...prev, { role: "ai", text: response }]);
      },
      onError: () => {
        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            text: "I'm having trouble connecting right now. Please try again in a moment!",
          },
        ]);
      },
    });
  };

  return (
    <div className="flex flex-col h-screen">
      <header className="sticky top-0 z-10 px-5 pt-10 pb-4 bg-background/90 backdrop-blur-sm border-b border-border flex-shrink-0">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Home
        </Button>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-violet-400/10 flex items-center justify-center">
            <Bot className="w-5 h-5 text-violet-400" />
          </div>
          <div>
            <h2 className="font-display text-lg font-bold text-foreground">
              AI Fitness Coach
            </h2>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs text-muted-foreground">Online</span>
            </div>
          </div>
        </div>
      </header>

      {/* Chat messages */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 chat-scroll">
        {messages.map((msg, i) => (
          <motion.div
            key={msg.role + msg.text.slice(0, 15) + String(i)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "ai" && (
              <div className="w-7 h-7 rounded-full bg-violet-400/10 flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                <Bot className="w-3.5 h-3.5 text-violet-400" />
              </div>
            )}
            <div
              className={`max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-br-sm"
                  : "bg-card border border-border text-foreground rounded-bl-sm"
              }`}
            >
              {msg.text}
            </div>
          </motion.div>
        ))}
        {isPending && (
          <motion.div
            data-ocid="ai.loading_state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <div className="w-7 h-7 rounded-full bg-violet-400/10 flex items-center justify-center">
              <Bot className="w-3.5 h-3.5 text-violet-400" />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-card border border-border">
              <div className="flex gap-1">
                {[0, 1, 2].map((j) => (
                  <motion.div
                    key={`dot-${j}`}
                    className="w-2 h-2 rounded-full bg-muted-foreground"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{
                      duration: 1,
                      repeat: Number.POSITIVE_INFINITY,
                      delay: j * 0.2,
                    }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div className="flex-shrink-0 px-4 py-4 border-t border-border bg-background">
        <div className="flex gap-2 items-end">
          <Textarea
            data-ocid="ai.textarea"
            placeholder="Describe your problem or goal..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            rows={1}
            className="flex-1 bg-secondary/50 border-border text-foreground resize-none min-h-10 max-h-32"
          />
          <Button
            data-ocid="ai.submit_button"
            onClick={sendMessage}
            disabled={isPending || !input.trim()}
            size="icon"
            className="h-10 w-10 rounded-xl bg-primary text-primary-foreground flex-shrink-0 hover:bg-primary/90"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function VoiceScreen({
  onBack,
  onNavigate,
}: { onBack: () => void; onNavigate: (s: Screen) => void }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  // biome-ignore lint: dynamic API
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const startListening = () => {
    // biome-ignore lint: Web Speech API
    const w = window as any;
    const SpeechRecognitionAPI =
      w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      toast.error("Voice recognition not supported in this browser");
      return;
    }
    const recognition = new SpeechRecognitionAPI();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: any) => {
      let full = "";
      for (let i = 0; i < event.results.length; i++) {
        full += event.results[i][0].transcript;
      }
      setTranscript(full);
      if (full.replace(/\s/g, "").includes("0010")) {
        recognition.stop();
        setIsListening(false);
        toast.success("Voice command recognized! Opening Exercises...");
        setTimeout(() => onNavigate("exercises"), 800);
      }
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
    recognitionRef.current = recognition;
    setIsListening(true);
    setTranscript("");
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 px-5 pt-10 pb-4 bg-background/90 backdrop-blur-sm border-b border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-2 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-1" /> Home
        </Button>
        <h2 className="font-display text-2xl font-bold text-foreground">
          Voice Command
        </h2>
        <p className="text-muted-foreground text-sm mt-1">
          Hands-free navigation
        </p>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-5 py-8 space-y-8">
        {/* Mic button */}
        <div className="relative flex items-center justify-center">
          {isListening && (
            <>
              <motion.div
                className="absolute rounded-full bg-rose-400/20"
                animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
                transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
                style={{ width: 160, height: 160 }}
              />
              <motion.div
                className="absolute rounded-full bg-rose-400/15"
                animate={{ scale: [1, 2, 1], opacity: [0.4, 0, 0.4] }}
                transition={{
                  duration: 1.5,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: 0.3,
                }}
                style={{ width: 160, height: 160 }}
              />
            </>
          )}
          <button
            type="button"
            data-ocid="voice.button"
            onClick={isListening ? stopListening : startListening}
            className={`relative z-10 w-28 h-28 rounded-full flex items-center justify-center transition-all duration-300 ${
              isListening
                ? "bg-rose-400 shadow-lg shadow-rose-400/40"
                : "bg-card border-2 border-border hover:border-rose-400/40"
            }`}
          >
            {isListening ? (
              <Mic className="w-10 h-10 text-white" />
            ) : (
              <MicOff className="w-10 h-10 text-muted-foreground" />
            )}
          </button>
        </div>

        <div className="text-center space-y-1">
          <p className="font-display text-lg font-semibold text-foreground">
            {isListening ? "Listening..." : "Tap to start"}
          </p>
          <p className="text-sm text-muted-foreground">
            {isListening
              ? 'Say "0010" to open Exercises'
              : "Press the mic button to begin"}
          </p>
        </div>

        {transcript && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full p-4 rounded-2xl bg-card border border-border"
          >
            <p className="text-xs text-muted-foreground mb-1 uppercase tracking-wide">
              Heard:
            </p>
            <p className="text-foreground">{transcript}</p>
          </motion.div>
        )}

        {/* Commands reference */}
        <div className="w-full p-4 rounded-2xl bg-card border border-border">
          <p className="font-display font-semibold text-foreground mb-3">
            Voice Commands
          </p>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <Badge className="bg-primary text-primary-foreground font-mono">
                "0010"
              </Badge>
              <span className="text-sm text-muted-foreground">
                Open Exercise section
              </span>
            </div>
            <p className="text-xs text-muted-foreground/60">
              More commands coming soon...
            </p>
          </div>
        </div>

        <Button
          data-ocid="voice.toggle"
          onClick={isListening ? stopListening : startListening}
          variant={isListening ? "destructive" : "outline"}
          className="w-full h-12 rounded-xl font-display font-semibold"
        >
          {isListening ? "Stop Listening" : "Start Voice Recognition"}
        </Button>
      </main>
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState<Screen>("home");

  const navigate = (s: Screen) => setScreen(s);
  const goHome = () => setScreen("home");

  return (
    <QueryClientProvider client={queryClient}>
      <div className="min-h-screen bg-background flex justify-center">
        <div className="w-full max-w-[430px] relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0, x: screen === "home" ? -30 : 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: screen === "home" ? 30 : -30 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
            >
              {screen === "home" && <HomeScreen onNavigate={navigate} />}
              {screen === "exercises" && <ExerciseScreen onBack={goHome} />}
              {screen === "bmi" && <BMIScreen onBack={goHome} />}
              {screen === "diet" && <DietScreen onBack={goHome} />}
              {screen === "ai" && <AIScreen onBack={goHome} />}
              {screen === "voice" && (
                <VoiceScreen onBack={goHome} onNavigate={navigate} />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Nav bar */}
          {screen !== "home" && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
            >
              <div className="flex items-center gap-1 px-3 py-2 rounded-full bg-card/90 backdrop-blur-sm border border-border shadow-xl">
                {[
                  {
                    id: "exercises",
                    icon: <Dumbbell className="w-4 h-4" />,
                    label: "Exercises",
                    ocid: "nav.exercises.link",
                  },
                  {
                    id: "bmi",
                    icon: <Scale className="w-4 h-4" />,
                    label: "BMI",
                    ocid: "nav.bmi.link",
                  },
                  {
                    id: "diet",
                    icon: <Salad className="w-4 h-4" />,
                    label: "Diet",
                    ocid: "nav.diet.link",
                  },
                  {
                    id: "ai",
                    icon: <Bot className="w-4 h-4" />,
                    label: "AI",
                    ocid: "nav.ai.link",
                  },
                  {
                    id: "voice",
                    icon: <Mic className="w-4 h-4" />,
                    label: "Voice",
                    ocid: "nav.voice.link",
                  },
                ].map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    data-ocid={item.ocid}
                    onClick={() => navigate(item.id as Screen)}
                    className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-full transition-all ${
                      screen === item.id
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.icon}
                    <span className="text-[10px]">{item.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
      <Toaster position="top-center" richColors />
    </QueryClientProvider>
  );
}

export default App;
