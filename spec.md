# FitLife - Android Fitness App

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Home screen with vertical feature list and icons
- Exercise section with 7 workout categories (Chest, Back, Shoulder, Bicep, Tricep, Leg, Abs)
- Each workout category page lists exercises with short descriptions
- BMI Calculator with height/weight input and health status output
- Diet section with 3 diet plans (Fat Loss, Muscle Gain, General Fitness)
- AI Fitness Assistant chat interface
- Voice command navigation (saying "0010" opens Exercise section)

### Modify
N/A

### Remove
N/A

## Implementation Plan
- Backend: Store workout exercises per category, diet plans, handle AI assistant responses (rule-based fitness suggestions based on keywords)
- Frontend: Mobile-optimized single-page app with React Router-style navigation, bottom nav or back navigation
- Home screen: vertical card list with icons for each feature
- Exercise pages: category list → exercises list with name + description
- BMI calculator: form with height/weight inputs, BMI result display with status label
- Diet section: tab or card selection for 3 plans, each showing meals/guidelines
- AI Assistant: chat UI with text input, rule-based responses for common fitness topics
- Voice command: Web Speech API listening for "0010" keyword to navigate to exercises
