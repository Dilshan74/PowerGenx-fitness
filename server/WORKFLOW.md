# Power GenX Fitness 2.0 — System workflow & database

## One-Request Registration Flow

```mermaid
flowchart TD
    A[Admin enters client bio-data and measurements] --> B[Validate adult age, height, weight and account]
    B --> C[Create User and Client]
    C --> D[Calculate and save BMI Record and BMI band]
    D --> E[Determine BMI-based provisional consultation route]
    E --> F{Already agreed and confirmed goal supplied?}
    F -->|Yes| G[Save confirmed FitnessGoal]
    F -->|No| H[Save provisional FitnessGoal routing record]
    G --> I[Filter instructors by specialization, availability, capacity]
    H --> I
    I --> J{Matching instructor available?}
    J -->|Yes| K[Select lowest utilization and store assignment]
    J -->|No| L[Pending assignment and admin notification]
    K --> M[Generate plan revision]
    L --> M
    M --> N{Intake complete, no reported concerns?}
    N -->|Yes| O[Draft meal examples and activity schedule]
    N -->|No| P[Education and screening or professional review]
    O --> Q[Save versioned FitnessPlan and return dashboard data]
    P --> Q
```

All creation steps execute inside one MongoDB transaction. The routing categories do not automatically prescribe weight change. The active client can confirm a goal or update intake later.

## Ongoing Workflow

```mermaid
flowchart TD
  A[New measurement or intake update] --> B[Load latest measurement and current goal]
  B --> C[Recalculate BMI only for new measurements]
  C --> D{Current goal confirmed?}
  D -->|Yes| E[Keep agreed goal and instructor if eligible assignment exists]
  D -->|No| F[Recalculate provisional route, reassign if changed]
  F --> G[Version and save plan]
  E --> G
  G --> H[Client dashboard: current plan, history and instructor]
```

## Collections (Mongoose pluralized lowercase names)

| Collection | Purpose / relationships |
|---|---|
| users | Credentials (hash only), roles, name, email, phone, active, token version |
| clients | User reference, age/DOB, gender, intake, pointers to latest BMI / current goal / current assignment / current plan |
| instructors | User reference, specializations, capacity, assignedCount, availability, active |
| bmirecords | Client ref, measurement date, weightKg, heightCm, raw BMI, category, bmiRange, routingSuggestion, recordedBy |
| fitnessgoals | Client ref, route/goal type, provisional/confirmed, basis, confirmation fields, active/replaced/closed |
| instructorassignments | Client, Instructor, FitnessGoal references, automatic/manual, assigned date and end/status |
| fitnessplans | Client, BMIRecord, FitnessGoal references, version, goal and intake snapshot, plan status, dietPlan, exercisePlan, exerciseReview |
| feedbacks | Client and Instructor references, message, timestamp |
| notifications | User ref, type, message, read timestamp |

Diet plan embedded fields: nutrientGroups (carbohydrates/protein/fats/vitamins/minerals/fiber/hydration), meals, weeklyMenu, status, note. Exercise plan embedded fields: focus, activityCategories, weeklySchedule, status, note. Review reasons and status make the draft limitations explicit.

```mermaid
erDiagram
    USERS ||--o| CLIENTS : profile
    USERS ||--o| INSTRUCTORS : profile
    CLIENTS ||--o{ BMI_RECORDS : measures
    CLIENTS ||--o{ FITNESS_GOALS : routes_or_confirms
    CLIENTS ||--o{ ASSIGNMENTS : receives
    INSTRUCTORS ||--o{ ASSIGNMENTS : handles
    FITNESS_GOALS ||--o{ ASSIGNMENTS : specialization
    CLIENTS ||--o{ FITNESS_PLANS : revisions
    BMI_RECORDS ||--o{ FITNESS_PLANS : assessment
    FITNESS_GOALS ||--o{ FITNESS_PLANS : context
    CLIENTS ||--o{ FEEDBACKS : receives
    INSTRUCTORS ||--o{ FEEDBACKS : provides
    USERS ||--o{ NOTIFICATIONS : receives
```

## Example dashboard response

A client registering with age, height and weight gets a raw BMI value and standardized range. The route, assignment details and plan review status are returned immediately. The client dashboard returns currentPlan under profile, history under progress, currentGoal and currentAssignment. Admin summary separates provisionalRouting counts from confirmed fitnessGoals. Display these as distinct data, and do not describe negative or positive BMI changes as guaranteed health improvement.
