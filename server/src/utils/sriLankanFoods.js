// Verified food composition reference per 100g (or 100ml for liquids)
// Used to compute deterministic nutrient totals from approved serving quantities.
export const SRI_LANKAN_FOODS = Object.freeze({
  rice: {
    name: 'White rice',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 130, carbsG: 28.2, proteinG: 2.7, fatG: 0.3, fibreG: 0.4 },
    vitaminsAndMinerals: 'B vitamins (thiamine, niacin), manganese',
    alternatives: ['Red rice', 'String hoppers']
  },
  red_rice: {
    name: 'Red rice',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 111, carbsG: 23.0, proteinG: 2.6, fatG: 0.9, fibreG: 1.8 },
    vitaminsAndMinerals: 'Iron, magnesium, zinc, B vitamins',
    alternatives: ['White rice', 'Oats']
  },
  string_hoppers: {
    name: 'String hoppers (Idiyappam)',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 153, carbsG: 33.0, proteinG: 3.2, fatG: 0.6, fibreG: 1.4 },
    vitaminsAndMinerals: 'B vitamins, iron (when red-rice flour is used)',
    alternatives: ['Red rice', 'Oats']
  },
  oats: {
    name: 'Oats',
    unit: 'g',
    measurementState: 'raw',
    per100: { calories: 389, carbsG: 66.3, proteinG: 16.9, fatG: 6.9, fibreG: 10.6 },
    vitaminsAndMinerals: 'Beta-glucan fibre, iron, magnesium, zinc',
    alternatives: ['String hoppers', 'Red rice']
  },
  eggs: {
    name: 'Eggs (boiled)',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 155, carbsG: 1.1, proteinG: 12.6, fatG: 10.6, fibreG: 0 },
    vitaminsAndMinerals: 'Vitamin B12, vitamin D, choline, selenium',
    alternatives: ['Chickpeas', 'Dhal']
  },
  chicken: {
    name: 'Chicken breast',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 165, carbsG: 0, proteinG: 31.0, fatG: 3.6, fibreG: 0 },
    vitaminsAndMinerals: 'Niacin (B3), vitamin B6, phosphorus, selenium',
    alternatives: ['Fish', 'Dhal']
  },
  fish: {
    name: 'Fish (tuna/seer/mackerel)',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 144, carbsG: 0, proteinG: 23.3, fatG: 4.9, fibreG: 0 },
    vitaminsAndMinerals: 'Omega-3 fatty acids, vitamin B12, iodine, selenium',
    alternatives: ['Chicken breast', 'Dhal']
  },
  dhal: {
    name: 'Dhal (red lentils)',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 116, carbsG: 20.1, proteinG: 9.0, fatG: 0.4, fibreG: 7.9 },
    vitaminsAndMinerals: 'Folate, iron, potassium, magnesium',
    alternatives: ['Chickpeas', 'Eggs']
  },
  chickpeas: {
    name: 'Chickpeas (kadala)',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 164, carbsG: 27.4, proteinG: 8.9, fatG: 2.6, fibreG: 7.6 },
    vitaminsAndMinerals: 'Folate, iron, manganese, phosphorus',
    alternatives: ['Dhal', 'Eggs']
  },
  milk: {
    name: 'Milk',
    unit: 'ml',
    measurementState: 'raw',
    per100: { calories: 61, carbsG: 4.8, proteinG: 3.2, fatG: 3.3, fibreG: 0 },
    vitaminsAndMinerals: 'Calcium, vitamin B12, riboflavin (B2), phosphorus',
    alternatives: ['Yoghurt', 'Curd']
  },
  yoghurt: {
    name: 'Yoghurt (plain)',
    unit: 'g',
    measurementState: 'raw',
    per100: { calories: 61, carbsG: 4.7, proteinG: 3.5, fatG: 3.3, fibreG: 0 },
    vitaminsAndMinerals: 'Calcium, probiotics, vitamin B12, riboflavin',
    alternatives: ['Curd', 'Milk']
  },
  curd: {
    name: 'Curd',
    unit: 'g',
    measurementState: 'raw',
    per100: { calories: 98, carbsG: 3.4, proteinG: 4.5, fatG: 7.0, fibreG: 0 },
    vitaminsAndMinerals: 'Calcium, phosphorus, vitamin B12, probiotics',
    alternatives: ['Yoghurt', 'Milk']
  },
  vegetables: {
    name: 'Mixed vegetables (beans/carrot/cabbage)',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 35, carbsG: 7.2, proteinG: 1.8, fatG: 0.2, fibreG: 2.8 },
    vitaminsAndMinerals: 'Vitamin A, vitamin C, potassium, folate',
    alternatives: ['Green leafy vegetables']
  },
  green_leafy_vegetables: {
    name: 'Green leafy vegetables (gotukola/mukunuwenna/kankun)',
    unit: 'g',
    measurementState: 'cooked',
    per100: { calories: 28, carbsG: 4.2, proteinG: 2.6, fatG: 0.4, fibreG: 2.5 },
    vitaminsAndMinerals: 'Vitamin K, vitamin A, folate, iron, calcium',
    alternatives: ['Mixed vegetables']
  },
  fruits: {
    name: 'Local fruits (banana/papaya)',
    unit: 'g',
    measurementState: 'raw',
    per100: { calories: 65, carbsG: 16.0, proteinG: 0.8, fatG: 0.2, fibreG: 2.2 },
    vitaminsAndMinerals: 'Vitamin C, potassium, vitamin A, vitamin B6',
    alternatives: ['Papaya', 'Banana']
  },
  nuts_and_seeds: {
    name: 'Nuts and seeds (peanuts/cashews/sesame)',
    unit: 'g',
    measurementState: 'raw',
    per100: { calories: 567, carbsG: 16.1, proteinG: 25.8, fatG: 49.2, fibreG: 8.5 },
    vitaminsAndMinerals: 'Vitamin E, magnesium, zinc, healthy unsaturated fats',
    alternatives: ['Chickpeas']
  }
});

const round1 = (n) => Math.round(n * 10) / 10;

export function computeFoodItemNutrients({ foodKey, portionAmount, unit, measurementState, alternatives }) {
  const ref = SRI_LANKAN_FOODS[foodKey];
  if (!ref) throw new Error(`Unknown Sri Lankan food key: ${foodKey}`);
  const ratio = Number(portionAmount) / 100;
  return {
    foodKey,
    foodName: ref.name,
    portionAmount: Number(portionAmount),
    unit: unit || ref.unit,
    measurementState: measurementState || ref.measurementState,
    calories: Math.round(ref.per100.calories * ratio),
    carbsG: round1(ref.per100.carbsG * ratio),
    proteinG: round1(ref.per100.proteinG * ratio),
    fatG: round1(ref.per100.fatG * ratio),
    fibreG: round1(ref.per100.fibreG * ratio),
    vitaminsAndMinerals: ref.vitaminsAndMinerals,
    alternatives: alternatives?.length ? alternatives : ref.alternatives
  };
}

export function computeDailyNutritionSummary(mealSchedule = []) {
  const totals = {
    totalFoodGrams: 0,
    totalLiquidMl: 0,
    totalCalories: 0,
    totalCarbsG: 0,
    totalProteinG: 0,
    totalFatG: 0,
    totalFibreG: 0
  };
  for (const slot of mealSchedule) {
    for (const item of slot.items || []) {
      if (item.unit === 'ml') totals.totalLiquidMl += Number(item.portionAmount || 0);
      else totals.totalFoodGrams += Number(item.portionAmount || 0);
      totals.totalCalories += Number(item.calories || 0);
      totals.totalCarbsG += Number(item.carbsG || 0);
      totals.totalProteinG += Number(item.proteinG || 0);
      totals.totalFatG += Number(item.fatG || 0);
      totals.totalFibreG += Number(item.fibreG || 0);
    }
  }
  return {
    totalFoodGrams: Math.round(totals.totalFoodGrams),
    totalLiquidMl: Math.round(totals.totalLiquidMl),
    totalCalories: Math.round(totals.totalCalories),
    totalCarbsG: round1(totals.totalCarbsG),
    totalProteinG: round1(totals.totalProteinG),
    totalFatG: round1(totals.totalFatG),
    totalFibreG: round1(totals.totalFibreG)
  };
}
