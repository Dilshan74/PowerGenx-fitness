# Power GenX Fitness 2.0 — gym assessment, diet & exercise drafts, automatic instructor assignments

A Node.js / Express / MongoDB REST backend for a single gym, with Admin, Client, and Instructor roles. This ZIP is a complete updated backend; no frontend or API key is needed for the rule-based drafts.

## What changed in V2

- Registration accepts client name, gender, age **or** date of birth, weight in kg and height in cm.
- One registration request creates initial BMI, category, BMI range, provisional fitness routing category, an instructor assignment (or pending status), and a versioned fitness plan containing diet and exercise drafts.
- Optional intake screening generates more specific illustrative meal ideas and activity schedules. With unknown or reported health/allergy concerns, specific prescriptions are withheld and review status is returned instead.
- An explicit agreed goal can be supplied during registration or confirmed later. A BMI routing suggestion is not a determination that the person must lose/gain weight. The three queues (weight_gain / weight_loss / maintain_weight) are for instructor consultation.
- New measurements update BMI and generate a new plan revision. Provisional routes may be recalculated and reassigned; a confirmed goal is not silently replaced.
- Instructor selection filters by specialization, active/available status, capacity, then sorts by assignedCount / capacity. A manual admin retry/reassignment is available. Pending clients are not overbooked.
- All plan drafts and measurement/goal/assignment history are stored in MongoDB. Existing Admin and Client dashboards provide profile/plan/history data.

## 1. Setup

Requirements: Node.js 20+, npm, MongoDB 7+ **replica set** or Atlas. Transactions protect consistency; default standalone MongoDB is not sufficient.

The application was renamed to Power GenX Fitness. For existing installations, the MongoDB database name (fittrack) and JWT issuer (fittrack) are intentionally unchanged so existing data and tokens remain compatible. Existing seeded admin accounts retain their saved names.

Extract, open the power-genx-fitness-backend folder in Antigravity/VS Code, then in PowerShell:

```powershell
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Set JWT_SECRET to this generated value. Set ADMIN_EMAIL and a unique ADMIN_PASSWORD (minimum 12 characters). Configure MONGODB_URI and CORS_ORIGIN for your frontend. Never share .env.

### Option A: Atlas

Create a cluster, a database user with read/write access to fittrack, and add your IP to Network Access. Use its copied Drivers URI, with the database name and URL-encoded database password:

```dotenv
MONGODB_URI=mongodb+srv://YOUR_DB_USER:YOUR_ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/fittrack?retryWrites=true&w=majority
```

This is a placeholder. Atlas SRV DNS must be working.

### Option B: Local MongoDB with Docker Desktop

```powershell
docker compose up -d
docker compose ps
docker compose exec mongo mongosh --quiet --eval "rs.status().members.map(m => m.stateStr)"
```

Wait for PRIMARY. Set the URI:

```dotenv
MONGODB_URI=mongodb://localhost:27017/fittrack?replicaSet=rs0
```

The bundled Compose file is development-only (localhost binding, no database authentication). Do not expose it to the internet or use it in production.

If running MongoDB Community without Docker, configure a separate local instance with --replSet rs0 --bind_ip 127.0.0.1 and run rs.initiate({_id:"rs0",members:[{_id:0,host:"localhost:27017"}]}) in mongosh, using a dedicated development data directory. Do not run two instances on the same port.

### Initialize and run

```powershell
npm run db:init
npm run seed:admin
npm run dev
```

Open http://localhost:5000/api/health; response should be {"status":"ok"}. db:init creates the nine collections and indexes. seed:admin never changes an existing admin password.

## 2. Existing V1 database

Backup the database first. V2 adds fields and a fitnessplans collection; it does not delete old data. Stop the V1 server, install V2, point .env at the existing replica-set database and run npm run db:init. Old fitness goals are considered confirmed (the default). Existing BMI documents can lack bmiRange/routingSuggestion; a detail request derives routing from their category. Generate V2 plans for each existing active client with POST /api/clients/:id/plans/regenerate (admin or that client). Old measurement history is retained and no mass reclassification is performed. Do not run old and new backend versions simultaneously. A measurement POST response is now an object containing measurement, goal, routing, assignedInstructor and plan, rather than the bare BMI record; update frontend code accordingly.

## 3. Automatic workflow and API usage

Import Power_GenX_Fitness.postman_collection.json. Set the collection adminEmail/adminPassword to your actual seeded admin credentials. The collected test passwords are examples only. Each authenticated call needs Authorization: Bearer YOUR_JWT_TOKEN.

### Step A — admin login

POST /api/auth/login

```json
{"email":"admin@example.com","password":"your actual configured password"}
```

The result contains token and user.role. The user.profileId is the Client or Instructor document ID, not the User ID.

### Step B — add instructors (admin)

POST /api/instructors

```json
{"name":"Nimal Perera","email":"nimal@example.test","password":"Replace-For-Test-123!","specializations":["weight_gain","maintain_weight"],"capacity":30,"available":true}
```

Create other instructors with specializations from weight_gain, weight_loss, maintain_weight. An instructor may specialize in several groups. Capacity is total active assignments, not per group.

### Step C — register a client (admin)

POST /api/clients

```json
{
  "name":"Kasun Silva",
  "email":"kasun@example.test",
  "password":"Replace-For-Test-456!",
  "gender":"male",
  "age":24,
  "heightCm":175,
  "weightKg":80
}
```

Use age (integer, 20–120) OR dateOfBirth ("YYYY-MM-DD"), not both. Age supplied directly is stored as a reported snapshot with ageReportedAt, never converted to a fabricated birthday. A valid DOB enables computed current age. The response has measurement (raw BMI, category and range), routing, goal (provisional), assignment/assignedInstructor, assignmentStatus, plan (diet and exercise drafts), age and ageSource.

Registration **immediately** calculates BMI, determines a provisional consultation route, assigns a matching instructor if available, and stores a fitness plan. A missing instructor returns pending, not an exception. A missing health/allergy intake returns educational plan content and review prompts, not personalized meal portions/exercise prescriptions.

Optional registration fields to provide screening and an already agreed goal (omit goalConfirmation to auto-route):

```json
{
  "intake":{
    "dietPattern":"vegetarian",
    "foodAllergyStatus":"none_reported",
    "healthScreenStatus":"no_reported_concerns",
    "activityExperience":"beginner"
  },
  "goalConfirmation":{"type":"maintain_weight","confirmed":true,"note":"Goal agreed with the client"}
}
```

These are optional fields to merge into the full registration body. Screening answers are self-report, not medical clearance. Health screening should ask whether there are current symptoms, injury, pregnancy, chronic conditions, eating-disorder concerns, medicines or other reasons needing individualized guidance; store the summary requires_review if any apply. Answer reported for food allergies/intolerance. Do not prefill the absence of concerns/allergies or submit without client consent.

### Step D — update intake and confirm appropriate goal

PATCH /api/clients/:id/intake (client or admin) — accepts a partial intake object (the four keys above). Values:
- dietPattern: not_specified, omnivore, vegetarian, vegan
- foodAllergyStatus: not_answered, none_reported, reported
- healthScreenStatus: not_answered, no_reported_concerns, requires_review
- activityExperience: not_specified, beginner, regular

PUT /api/clients/:id/goal (client or admin)

```json
{"type":"weight_loss","confirmed":true,"note":"Client agreed after assessment"}
```

These goal values are routing categories, not medical advice. Different goal changes close previous goal and assignment. A same-type provisional goal becomes confirmed without consuming a second slot. Plan is regenerated each time. If no instructor is available, the administrator can retry POST /api/clients/:id/assignments with {}, or manually select {"instructorId":"OBJECT_ID"}.

### Step E — add measurement (admin, assigned instructor, client)

POST /api/clients/:id/measurements

```json
{"weightKg":75,"heightCm":175}
```

Response: {measurement, routing, goal, assignment, assignedInstructor, assignmentStatus, plan}. Each record remains in historical storage; previous current plan is superseded. Confirmed goals remain unchanged when BMI category changes; a provisional consultation route can change automatically.

### Step F — fetch plans / progress

GET /api/clients/:id/plans/current — plan has dietPlan.nutrientGroups, dietPlan.meals, dietPlan.weeklyMenu, exercisePlan.activityCategories, exercisePlan.weeklySchedule, reviewStatus, reviewReasons and exerciseReview.

GET /api/clients/:id/plans — paginated history; status=current/superseded/closed.

GET /api/clients/:id/progress — initial/current/previous BMI and signed changes plus chart-ready last 100 measurements. Signed BMI change is not a health improvement score.

PATCH /api/clients/:id/plans/exercise-review — assigned instructor only, body {"note":"Technique and suitability discussed with client"}. Records instructor feedback for an existing activity draft; never clears medical concerns or approves a diet.
POST /api/clients/:id/plans/regenerate — client or admin, useful for V1 records or retrying current draft.

## 4. API reference

All paths start with /api. A=admin; C=client (own records); I=instructor (assigned clients for client endpoints). GET /health and login are public.

| Method | Path | Access |
|---|---|---|
| GET | /health | Public |
| POST | /auth/login | Public |
| POST | /auth/register | Public, disabled by default; client only |
| GET | /auth/me | A,C,I |
| PATCH | /auth/me | A,C,I (name, phone) |
| PATCH | /auth/password | A,C,I (currentPassword, newPassword) |
| GET | /clients | A,I |
| POST | /clients | A |
| GET | /clients/:id | A,C,I |
| PATCH | /clients/:id | A (name, phone, age/DOB, gender) |
| PATCH | /clients/:id/status | A ({active:boolean}) |
| GET | /clients/:id/measurements | A,C,I |
| POST | /clients/:id/measurements | A,C,I |
| GET | /clients/:id/progress | A,C,I |
| GET | /clients/:id/goals | A,C,I |
| PUT | /clients/:id/goal | A,C |
| GET | /clients/:id/assignments | A,C,I |
| POST | /clients/:id/assignments | A |
| GET | /clients/:id/feedback | A,C,I |
| POST | /clients/:id/feedback | I ({message}) |
| PATCH | /clients/:id/intake | A,C |
| GET | /clients/:id/plans/current | A,C,I |
| GET | /clients/:id/plans | A,C,I |
| POST | /clients/:id/plans/regenerate | A,C |
| PATCH | /clients/:id/plans/exercise-review | I |
| GET | /instructors | A |
| POST | /instructors | A |
| GET | /instructors/:id | A,I own |
| PATCH | /instructors/:id | A |
| PATCH | /instructors/:id/status | A |
| GET | /dashboard/admin | A |
| GET | /dashboard/client | C |
| GET | /dashboard/instructor | I |
| GET | /reports/summary | A |
| GET | /reports/clients.csv | A |
| GET | /notifications | A,C,I |
| PATCH | /notifications/:id/read | A,C,I |
| PATCH | /notifications/read-all | A,C,I |

List endpoints support page, limit (maximum 100). Client list supports search, active and assignmentStatus; instructor list supports specialization, active, available. Role and record access are verified server-side. JWTs are revoked on password change or account deactivation.

## 5. BMI and Plan safety

Adult BMI formula: weightKg / (heightCm/100)^2. Categories use unrounded BMI, then UI formats 2 decimal places.

| Category | BMI range | Consultation routing label |
|---|---|---|
| Underweight | Below 18.5 | weight_gain |
| Healthy weight range | 18.5 to below 25 | maintain_weight |
| Overweight | 25 to below 30 | weight_loss |
| Obesity class 1 | 30 to below 35 | weight_loss |
| Obesity class 2 | 35 to below 40 | weight_loss |
| Obesity class 3 | 40 or higher | weight_loss |

These routing labels are provisional administrative categories, not required changes in body weight. BMI is a screening measure, not a diagnosis. This adult implementation is not for minors.

The diet generator provides balanced food-group descriptions (carbohydrates, protein, fats, vitamins including examples, minerals, fiber and hydration) plus illustrative Sri Lankan-friendly meal examples for clients with completed intake and no reported concerns/allergy. It supports vegetarian/vegan/omnivore preferences and a seven-day sample menu; not a clinically personalized nutrition program. No calories, macros in grams, restriction targets, weight-change deadlines, or individual portion plans are generated solely from biodata or BMI. A qualified nutrition professional must individualize needs. When intake is incomplete or concerns are reported, educational content and review prompts are returned, without concrete menus or activity schedules.

Exercise drafts include seven-day sample schedules with comfortable movement, strength technique and recovery for clients reporting no concerns and activity experience. Instructor feedback does not constitute medical clearance. No automatic prescribed intensity, durations, training loads or injury-specific exercises. New plan versions clear prior exercise review, including after manual reassignment.

References:
- CDC Adult BMI Categories: https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html
- WHO Healthy Diet: https://www.who.int/news-room/fact-sheets/detail/healthy-diet
- CDC activity and chronic conditions/disabilities: https://www.cdc.gov/physical-activity-basics/guidelines/chronic-health-conditions-and-disabilities.html

## 6. Database and architecture

See WORKFLOW.md for the diagram and all nine collections. The plan has separate nested dietPlan and exercisePlan documents (not separate Mongo collections), which ensures the same assessment version and atomic revision. Server generates plan and assignment within a MongoDB transaction; current goal, assignment and plan have unique active/current indexes.

## 7. Tests

```powershell
npm test
$env:TEST_MONGODB_URI="mongodb://localhost:27017/?replicaSet=rs0"
npm run test:integration
```

Integration test creates/drops only an isolated, uniquely named temporary DB. Don't run on production. See TEST_RESULTS.md.

## 8. Production notes

Requires HTTPS, database authentication/least privileges, secret management, backups, trust-proxy/rate-limit configuration, privacy and health-data consent/retention controls, secure recovery/verification, qualified review procedures, and production security testing. This is a developer baseline, not a production medical or nutrition system. No frontend, AI model, online appointments, SMS/email delivery, payments, attendance or PDF reports. CSV export is implemented.
