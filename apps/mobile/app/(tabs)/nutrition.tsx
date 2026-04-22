import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import type { MealSlot, NutritionMeal } from "@fitcore/types";
import { colors, spacing } from "../../constants/theme";
import { useActivePlan } from "../../hooks/useActivePlan";
import { usePlanStore } from "../../store/planStore";

const mealOrder: MealSlot[] = ["breakfast", "lunch", "snack", "post_workout", "dinner"];

function sortMeals(meals: NutritionMeal[]) {
  return [...meals].sort((left, right) => mealOrder.indexOf(left.slot) - mealOrder.indexOf(right.slot));
}

export default function NutritionScreen() {
  const { isLoading } = useActivePlan();
  const activePlanData = usePlanStore((state) => state.activePlanData);

  const meals = useMemo(() => {
    if (!activePlanData?.nutrition.meals) {
      return [];
    }

    return sortMeals(activePlanData.nutrition.meals);
  }, [activePlanData]);

  if (isLoading && !activePlanData) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Nutrition</Text>
        <Text style={{ color: colors.muted, marginTop: spacing.md }}>Loading active plan...</Text>
      </ScrollView>
    );
  }

  if (!activePlanData) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={{ padding: spacing.lg }}>
        <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Nutrition</Text>
        <Text style={{ color: colors.muted, marginTop: spacing.md }}>
          No active nutrition plan yet. Upload a scan to generate your 5-meal plan.
        </Text>
      </ScrollView>
    );
  }

  const { nutrition } = activePlanData;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
    >
      <Text style={{ color: colors.text, fontSize: 32, fontWeight: "800" }}>Nutrition</Text>

      <View style={{ backgroundColor: colors.card, borderRadius: 18, padding: spacing.md, gap: 10 }}>
        <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>Daily Targets</Text>
        <Text style={{ color: colors.muted }}>
          {nutrition.dailyCalories} kcal | Protein {nutrition.macros.protein}g | Carbs {nutrition.macros.carbs}g | Fats{" "}
          {nutrition.macros.fats}g
        </Text>
        <Text style={{ color: colors.muted }}>
          Phase: {nutrition.phase} | Hydration: {nutrition.hydrationLitres}L
        </Text>
        {nutrition.supplements.length ? (
          <Text style={{ color: colors.muted }}>Supplements: {nutrition.supplements.join(", ")}</Text>
        ) : null}
      </View>

      {meals.map((meal) => (
        <View
          key={meal.slot}
          style={{ backgroundColor: colors.cardAlt, borderRadius: 18, padding: spacing.md, gap: 12 }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              gap: spacing.sm
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: "700" }}>{meal.name}</Text>
              <Text style={{ color: colors.muted, marginTop: 4 }}>{meal.targetCalories} kcal target</Text>
            </View>
            {meal.isCritical ? (
              <View
                style={{
                  backgroundColor: colors.warning,
                  borderRadius: 999,
                  paddingHorizontal: 10,
                  paddingVertical: 6
                }}
              >
                <Text style={{ color: "#1d1403", fontSize: 12, fontWeight: "700" }}>Critical</Text>
              </View>
            ) : null}
          </View>

          {meal.foods.map((food, index) => (
            <View
              key={`${meal.slot}-${food.item}-${index}`}
              style={{ backgroundColor: colors.card, borderRadius: 14, padding: spacing.sm, gap: 8 }}
            >
              <Text style={{ color: colors.text, fontWeight: "700" }}>{food.item}</Text>
              <Text style={{ color: colors.muted }}>
                {food.amount} | {food.calories} kcal | {food.proteinG}g protein
              </Text>
              {food.note ? <Text style={{ color: colors.muted }}>{food.note}</Text> : null}

              {food.swapOptions.length ? (
                <View style={{ gap: 6 }}>
                  <Text style={{ color: colors.accent, fontSize: 12, fontWeight: "700" }}>Swap options</Text>
                  {food.swapOptions.map((swap, swapIndex) => (
                    <Text
                      key={`${food.item}-swap-${swap.item}-${swapIndex}`}
                      style={{ color: colors.muted, fontSize: 13 }}
                    >
                      {swap.item} ({swap.amount}) | {swap.calories} kcal | {swap.proteinG}g protein
                    </Text>
                  ))}
                </View>
              ) : null}
            </View>
          ))}
        </View>
      ))}
    </ScrollView>
  );
}
