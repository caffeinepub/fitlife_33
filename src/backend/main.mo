import Map "mo:core/Map";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";

actor {
  // Types
  type Exercise = {
    name : Text;
    description : Text;
  };

  type WorkoutCategory = {
    category : Text;
    exercises : [Exercise];
  };

  type DietPlan = {
    name : Text;
    description : Text;
    meals : [Text];
    tips : [Text];
  };

  // Workout Data
  let workoutCategories = Map.empty<Text, [Exercise]>();

  // Diet Plans
  let dietPlans = List.empty<DietPlan>();

  // Initialize Data
  public shared ({ caller }) func init() : async () {
    // Initialize workout data
    workoutCategories.add(
      "Chest",
      [
        { name = "Bench Press"; description = "A compound exercise for chest strength." },
        { name = "Push-ups"; description = "Bodyweight exercise for the chest." },
        { name = "Chest Flyes"; description = "Isolation exercise for the chest." },
      ],
    );

    workoutCategories.add(
      "Back",
      [
        { name = "Pull-ups"; description = "Compound back exercise." },
        { name = "Bent Over Rows"; description = "Strengthens the entire back." },
        { name = "Lat Pulldowns"; description = "Targets the lat muscles." },
      ],
    );

    workoutCategories.add(
      "Shoulders",
      [
        { name = "Shoulder Press"; description = "Builds shoulder strength." },
        { name = "Lateral Raises"; description = "Isolates the shoulder muscles." },
        { name = "Face Pulls"; description = "Strengthens rear delts and rotator cuff." },
      ],
    );

    workoutCategories.add(
      "Biceps",
      [
        { name = "Bicep Curls"; description = "Primary exercise for biceps." },
        { name = "Hammer Curls"; description = "Targets biceps and forearms." },
        { name = "Chin-ups"; description = "Works biceps and back." },
      ],
    );

    workoutCategories.add(
      "Triceps",
      [
        { name = "Tricep Extensions"; description = "Isolates the triceps." },
        { name = "Close Grip Bench Press"; description = "Targets triceps and chest." },
        { name = "Dips"; description = "Bodyweight exercise for triceps." },
      ],
    );

    workoutCategories.add(
      "Legs",
      [
        { name = "Squats"; description = "Primary leg exercise." },
        { name = "Lunges"; description = "Works quads and glutes." },
        { name = "Leg Press"; description = "Machine exercise for legs." },
      ],
    );

    workoutCategories.add(
      "Abs",
      [
        { name = "Planks"; description = "Core stability exercise." },
        { name = "Crunches"; description = "Isolates abdominal muscles." },
        { name = "Leg Raises"; description = "Targets lower abs." },
      ],
    );

    // Initialize diet plans
    dietPlans.clear();
    dietPlans.add({
      name = "Fat Loss";
      description = "A diet plan focused on burning fat and cutting calories.";
      meals = [
        "Grilled chicken with vegetables",
        "Oatmeal with berries",
        "Egg white omelette",
      ];
      tips = [
        "Eat smaller, frequent meals.",
        "Limit processed carbs.",
        "Increase protein intake.",
      ];
    });

    dietPlans.add({
      name = "Muscle Gain";
      description = "A diet plan for building muscle mass.";
      meals = [
        "Steak with brown rice",
        "Protein smoothies",
        "Chicken pasta",
      ];
      tips = [
        "Eat a surplus of calories.",
        "Balance protein, carbs, and healthy fats.",
        "Stay hydrated.",
      ];
    });

    dietPlans.add({
      name = "General Fitness";
      description = "A balanced diet for overall health and fitness.";
      meals = [
        "Salmon with sweet potatoes",
        "Veggie stir-fry",
        "Turkey sandwiches",
      ];
      tips = [
        "Practice portion control.",
        "Eat different food groups.",
        "Stay consistent.",
      ];
    });
  };

  // Workout Queries
  public query ({ caller }) func getAllWorkouts() : async [WorkoutCategory] {
    let workoutIter = workoutCategories.entries();
    let mappedEntries = workoutIter.map(
      func((category, exercises)) {
        { category; exercises };
      }
    );
    mappedEntries.toArray();
  };

  public query ({ caller }) func getExercisesByCategory(category : Text) : async [Exercise] {
    switch (workoutCategories.get(category)) {
      case (?exercises) { exercises };
      case (null) { Runtime.trap("Category not found: " # category) };
    };
  };

  // Diet Plan Query
  public query ({ caller }) func getAllDietPlans() : async [DietPlan] {
    dietPlans.toArray();
  };

  // AI Fitness Assistant (Rule-based)
  public shared ({ caller }) func getFitnessAdvice(message : Text) : async Text {
    let lowerMsg = message.toLower();

    // Workout advice
    if (lowerMsg.contains(#text "workout") or lowerMsg.contains(#text "exercise")) {
      return "Include both strength and cardio exercises in your routine. Aim for at least 3 workouts per week.";
    };

    if (lowerMsg.contains(#text "weight loss") or lowerMsg.contains(#text "fat loss")) {
      return "Focus on a calorie deficit, increased activity, and a balance of cardio and weight training.";
    };

    if (lowerMsg.contains(#text "muscle") or lowerMsg.contains(#text "bulking")) {
      return "Increase your protein intake, use progressive overload, and maintain a caloric surplus to gain muscle.";
    };

    if (lowerMsg.contains(#text "recovery")) {
      return "Prioritize rest days, stretching, and hydration for better recovery.";
    };

    if (lowerMsg.contains(#text "diet") or lowerMsg.contains(#text "nutrition")) {
      return "Maintain a balanced diet, limit processed foods, and stick to meal prep. Consistency is key!";
    };

    if (lowerMsg.contains(#text "healthy")) {
      return "Stay persistent. Health is a long-term goal. Limit sugar, starch, and processed foods. Get at least 30 minutes of exercise per day and drink more water. Take 3 deep breaths every 30 minutes.";
    };

    if (lowerMsg.contains(#text "plan")) {
      return "Save your meal plans. Practice portion control and do monthly checkups to track progress.";
    };

    if (lowerMsg.contains(#text "food")) {
      return "Eat more fruits and vegetables. Limit red meat and highly processed foods.";
    };

    if (lowerMsg.contains(#text "sleep")) {
      return "Aim for 7-9 hours of sleep per night. Maintain a consistent sleep schedule for your circadian rhythm.";
    };

    // Default response
    "Maintain a balanced diet, stay hydrated, and get regular exercise. For specific advice, please provide more information!";
  };
};
