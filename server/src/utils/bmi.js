// CDC adult BMI categories (20+). Classify the unrounded value.
export function classifyBMI(bmi) {
  if (!Number.isFinite(bmi) || bmi <= 0) throw new RangeError('Invalid BMI');
  if (bmi < 18.5) return 'underweight';
  if (bmi < 25) return 'healthy_weight';
  if (bmi < 30) return 'overweight';
  if (bmi < 35) return 'obesity_class_1';
  if (bmi < 40) return 'obesity_class_2';
  return 'obesity_class_3';
}
export function calculateBMI(weightKg, heightCm) {
  if (!Number.isFinite(weightKg) || !Number.isFinite(heightCm) || weightKg<=0 || heightCm<=0) throw new RangeError('Invalid measurements');
  const raw=weightKg/(heightCm/100)**2;
  const category=classifyBMI(raw);
  return {bmi:raw,category,assessmentStatus:category==='healthy_weight'?'review_goal':'individual_assessment_required'};
}
export function adultAge(dob, now=new Date()) {
  const d=new Date(dob);
  if (!Number.isFinite(d.valueOf())) return NaN;
  let age=now.getUTCFullYear()-d.getUTCFullYear();
  if (now.getUTCMonth()<d.getUTCMonth() || (now.getUTCMonth()===d.getUTCMonth() && now.getUTCDate()<d.getUTCDate())) age--;
  return age;
}
export function summarizeMeasurements(records) {
  const first=records[0]??null,last=records.at(-1)??null,previous=records.at(-2)??null;
  return {
    initial:first,current:last,previous,
    bmiChange:first&&last?Number((last.bmi-first.bmi).toFixed(2)):null,
    weightChangeKg:first&&last?Number((last.weightKg-first.weightKg).toFixed(2)):null
  };
}

// Reported age is a snapshot, not an inferred date of birth.
export function clientAge(client,now=new Date()){
  return client.dateOfBirth?adultAge(client.dateOfBirth,now):client.reportedAge??null;
}
