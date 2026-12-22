// BMI routing is only a consultation queue, not a clinical recommendation.
export const goalTypes=['weight_gain','weight_loss','maintain_weight'];
export const bmiBands=Object.freeze({
  underweight:{range:'<18.5',routingSuggestion:'weight_gain'},
  healthy_weight:{range:'18.5–<25',routingSuggestion:'maintain_weight'},
  overweight:{range:'25–<30',routingSuggestion:'weight_loss'},
  obesity_class_1:{range:'30–<35',routingSuggestion:'weight_loss'},
  obesity_class_2:{range:'35–<40',routingSuggestion:'weight_loss'},
  obesity_class_3:{range:'≥40',routingSuggestion:'weight_loss'}
});
export const intakeDefaults=Object.freeze({
  dietPattern:'not_specified',
  foodAllergyStatus:'not_answered',
  healthScreenStatus:'not_answered',
  activityExperience:'not_specified'
});
export function bmiRouting(category){
  const value=bmiBands[category];
  if(!value)throw new RangeError('Unknown adult BMI category');
  return {...value,requiresConfirmation:true,purpose:'consultation_routing_only'};
}
export function normalizeIntake(intake={}){
  return {...intakeDefaults,...(intake?.toObject?intake.toObject():intake)};
}
