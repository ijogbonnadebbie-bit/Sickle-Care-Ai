import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Recipe,
  PlannedMeal,
  WeeklyMealPlan,
  GroceryItem,
  DayOfWeek,
  NutritionFoodItem,
  NutritionMealLog,
  NutritionMealPlan,
  NutritionMealPlanItem,
  NutritionProfile,
  NutritionReminder,
} from '../types';
import {
  Utensils,
  Droplets,
  Plus,
  Sparkles,
  Check,
  ShoppingBag,
  Flame,
  Apple,
  Zap,
  Calendar,
  Clock,
  Trash2,
  RefreshCw,
  Printer,
  ChevronRight,
  Info,
  AlertTriangle,
  HeartPulse,
  Coffee,
  CheckCircle2,
  ListPlus,
  Filter,
  CheckSquare,
  Square,
  Volume2,
  Bell,
  Thermometer,
} from 'lucide-react';
import { HydrationSmartCentre } from './HydrationSmartCentre';
import {
  fetchFoodDatabaseFromSupabase,
  fetchMealLogsFromSupabase,
  fetchMealPlansFromSupabase,
  fetchNutritionProfileFromSupabase,
  fetchNutritionRemindersFromSupabase,
  saveMealLogToSupabase,
  saveMealPlanToSupabase,
  saveNutritionProfileToSupabase,
  saveNutritionRemindersToSupabase,
} from '../lib/supabaseService';

const DAYS_OF_WEEK: DayOfWeek[] = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const INITIAL_GROCERY_ITEMS: GroceryItem[] = [
  { id: 'g-1', name: '2 Bunches Fresh Ugwu (Fluted Pumpkin) Leaves', category: 'Fresh Produce & Leafy Greens', checked: false, recipeSource: 'Efo Riro & Plantain Porridge' },
  { id: 'g-2', name: 'Fresh Waterleaf & Spinach', category: 'Fresh Produce & Leafy Greens', checked: false, recipeSource: 'Soup Base' },
  { id: 'g-3', name: '3 Unripe Green Plantains', category: 'Grains, Tubers & Swallows', checked: false, recipeSource: 'Plantain Porridge' },
  { id: 'g-4', name: 'Fresh Mackerel / Croaker Fish', category: 'Proteins & Fish', checked: false, recipeSource: 'Efo Riro' },
  { id: 'g-5', name: 'Tiger Nuts (Aya) & Dates', category: 'Beverages & Hydration', checked: false, recipeSource: 'Kunu Aya' },
  { id: 'g-6', name: 'Organic Dried Moringa Leaf Tea', category: 'Beverages & Hydration', checked: true, recipeSource: 'Morning Infusion' },
  { id: 'g-7', name: 'Unpolished Ofada Rice', category: 'Grains, Tubers & Swallows', checked: false, recipeSource: 'Lunch Swallows' },
  { id: 'g-8', name: 'Oral Rehydration Salts (ORS) Sachets', category: 'Beverages & Hydration', checked: true, recipeSource: 'Emergency Hydration' },
];

const INITIAL_NUTRITION_PROFILE: NutritionProfile = {
  age: 26,
  gender: 'Prefer not to say',
  heightCm: 160,
  weightKg: 60,
  bmi: 23,
  activityLevel: 'Moderate',
  foodAllergies: [],
  foodIntolerances: [],
  dietPreferences: ['High folate', 'Low sodium', 'Gentle digestion'],
  vegetarian: false,
  vegan: false,
  halal: true,
  lowSalt: true,
  diabeticDiet: false,
  pregnancyStatus: false,
  breastfeeding: false,
  budgetRange: 'Moderate',
  favouriteFoods: ['Ugwu leaves', 'Mackerel', 'Papaya', 'Oatmeal'],
  foodsToAvoid: ['Excess refined sugar', 'Very salty foods'],
  cookingSkills: 'Intermediate',
  kitchenEquipment: ['Stove', 'Blender', 'Pot'],
  mealsPerDay: 3,
};

const INITIAL_NUTRITION_REMINDERS: NutritionReminder[] = [
  { id: 'rem-breakfast', label: 'Breakfast with folate-rich foods', time: '07:30', enabled: true, category: 'Breakfast' },
  { id: 'rem-lunch', label: 'Lunch and hydration break', time: '13:00', enabled: true, category: 'Lunch' },
  { id: 'rem-dinner', label: 'Dinner with gentle protein', time: '19:00', enabled: true, category: 'Dinner' },
  { id: 'rem-hydration', label: 'Hydration-supporting snack', time: '16:00', enabled: true, category: 'Hydration' },
];

const INITIAL_FOOD_DATABASE: NutritionFoodItem[] = [
  {
    id: 'food-ugwu',
    name: 'Ugwu leaves',
    region: 'South-East',
    category: 'Leafy greens',
    servingSize: '1 cup',
    caloriesKcal: 45,
    proteinGrams: 3.5,
    carbohydratesGrams: 7,
    healthyFatGrams: 0.5,
    fibreGrams: 3,
    folateMcg: 110,
    ironMg: 2.4,
    calciumMg: 80,
    vitaminCmg: 15,
    vitaminDmcg: 0,
    potassiumMg: 190,
    sodiumMg: 20,
    hydrationValueMl: 120,
    costEstimateNaira: 250,
    availability: 'Common',
    notes: 'Excellent folate source for blood building',
  },
  {
    id: 'food-mackerel',
    name: 'Mackerel',
    region: 'Coastal Nigeria',
    category: 'Protein',
    servingSize: '1 fillet',
    caloriesKcal: 220,
    proteinGrams: 24,
    carbohydratesGrams: 0,
    healthyFatGrams: 12,
    fibreGrams: 0,
    folateMcg: 20,
    ironMg: 1.6,
    calciumMg: 20,
    vitaminCmg: 0,
    vitaminDmcg: 12,
    potassiumMg: 330,
    sodiumMg: 80,
    hydrationValueMl: 70,
    costEstimateNaira: 800,
    availability: 'Common',
    notes: 'Supports muscle maintenance and omega-3 intake',
  },
  {
    id: 'food-papaya',
    name: 'Papaya',
    region: 'National',
    category: 'Fruit',
    servingSize: '1 cup',
    caloriesKcal: 60,
    proteinGrams: 1,
    carbohydratesGrams: 15,
    healthyFatGrams: 0,
    fibreGrams: 2.5,
    folateMcg: 60,
    ironMg: 0.4,
    calciumMg: 38,
    vitaminCmg: 88,
    vitaminDmcg: 0,
    potassiumMg: 250,
    sodiumMg: 10,
    hydrationValueMl: 160,
    costEstimateNaira: 220,
    availability: 'Common',
    notes: 'Gentle fruit for hydration and digestive support',
  },
  {
    id: 'food-oatmeal',
    name: 'Oatmeal',
    region: 'National',
    category: 'Whole grain',
    servingSize: '1 bowl',
    caloriesKcal: 150,
    proteinGrams: 5,
    carbohydratesGrams: 27,
    healthyFatGrams: 3,
    fibreGrams: 4,
    folateMcg: 30,
    ironMg: 1.8,
    calciumMg: 20,
    vitaminCmg: 0,
    vitaminDmcg: 0,
    potassiumMg: 160,
    sodiumMg: 10,
    hydrationValueMl: 110,
    costEstimateNaira: 180,
    availability: 'Common',
    notes: 'Comforting, steady-energy breakfast staple',
  },
];

const INITIAL_WEEKLY_PLAN: WeeklyMealPlan = {
  Monday: {
    Breakfast: {
      id: 'pm-m1',
      title: 'Warm Ginger-Moringa Infusion & Boiled Eggs',
      category: 'Breakfast',
      caloriesKcal: 280,
      folateMcg: 120,
      proteinGrams: 14,
      ingredients: ['1 Moringa Tea Bag', '1 inch Ginger', '2 Boiled Eggs'],
      scdBenefits: ['Antioxidant boost', 'Cellular repair'],
    },
    Lunch: {
      id: 'pm-m2',
      title: 'Efo Riro with Ugwu Leaf & Mackerel Fish',
      category: 'Lunch',
      caloriesKcal: 420,
      folateMcg: 180,
      proteinGrams: 32,
      ingredients: ['Fresh Ugwu', 'Grilled Mackerel', 'Tatashe Pepper', 'Locust Beans'],
      scdBenefits: ['High Folate for RBCs', 'Omega-3 anti-inflammatory'],
    },
    Dinner: {
      id: 'pm-m3',
      title: 'Unripe Plantain Porridge with Fish & Ugwu',
      category: 'Dinner',
      caloriesKcal: 480,
      folateMcg: 140,
      proteinGrams: 28,
      ingredients: ['Unripe Green Plantains', 'Smoked Fish', 'Shredded Ugwu', 'Garlic & Ginger'],
      scdBenefits: ['Complex carbs', 'Magnesium for muscle cramps'],
    },
    Snack: {
      id: 'pm-m4',
      title: 'Fresh Tiger Nut Milk (Kunu Aya) & Papaya',
      category: 'Snack',
      caloriesKcal: 180,
      folateMcg: 50,
      proteinGrams: 4,
      ingredients: ['Tiger nuts', 'Dates', 'Fresh Papaya slices'],
      scdBenefits: ['Natural electrolyte hydration', 'Digestive enzymes'],
    },
  },
  Tuesday: {
    Breakfast: {
      id: 'pm-t1',
      title: 'Oatmeal Porridge with Chia Seeds & Bananas',
      category: 'Breakfast',
      caloriesKcal: 350,
      folateMcg: 90,
      proteinGrams: 10,
      ingredients: ['Whole grain oats', 'Chia seeds', 'Sliced banana', 'Honey'],
      scdBenefits: ['Sustained energy', 'Soluble fiber'],
    },
    Lunch: {
      id: 'pm-t2',
      title: 'Unpolished Ofada Rice with Vegetable Sauce',
      category: 'Lunch',
      caloriesKcal: 510,
      folateMcg: 160,
      proteinGrams: 22,
      ingredients: ['Ofada rice', 'Bell peppers', 'Boiled beef tenderloin', 'Spinach'],
      scdBenefits: ['B-Complex vitamins', 'Bioavailable iron'],
    },
    Dinner: {
      id: 'pm-t3',
      title: 'Fresh Pepper Soup with Catfish & Warm Water',
      category: 'Dinner',
      caloriesKcal: 390,
      folateMcg: 110,
      proteinGrams: 35,
      ingredients: ['Fresh Catfish', 'Efinrin (African Basil)', 'Scent leaves', 'Peppersoup spices'],
      scdBenefits: ['Efinrin essential oils boost immunity', 'Light easy digestion'],
    },
  },
};

export const NutritionModule: React.FC = () => {
  const { recipes, addNotification } = useApp();

  // Active Tab View: 'hydration' | 'mealplanner' | 'recipes' | 'grocery'
  const [activeSubTab, setActiveSubTab] = useState<'hydration' | 'mealplanner' | 'recipes' | 'grocery'>('hydration');
  const [nutritionProfile, setNutritionProfile] = useState<NutritionProfile>(() => {
    const saved = localStorage.getItem('sicklecare_nutrition_profile');
    return saved ? JSON.parse(saved) : INITIAL_NUTRITION_PROFILE;
  });
  const [mealLogs, setMealLogs] = useState<NutritionMealLog[]>(() => {
    const saved = localStorage.getItem('sicklecare_nutrition_logs');
    return saved ? JSON.parse(saved) : [];
  });
  const [foodDatabase, setFoodDatabase] = useState<NutritionFoodItem[]>(() => {
    const saved = localStorage.getItem('sicklecare_food_database');
    return saved ? JSON.parse(saved) : INITIAL_FOOD_DATABASE;
  });
  const [nutritionReminders, setNutritionReminders] = useState<NutritionReminder[]>(() => {
    const saved = localStorage.getItem('sicklecare_nutrition_reminders');
    return saved ? JSON.parse(saved) : INITIAL_NUTRITION_REMINDERS;
  });
  const [mealLogForm, setMealLogForm] = useState({
    mealType: 'Breakfast',
    title: '',
    caloriesKcal: '250',
    proteinGrams: '12',
    folateMcg: '80',
    ironMg: '3',
    notes: '',
  });
  const [isNutritionSyncing, setIsNutritionSyncing] = useState(false);

  // --- MEAL PLANNER STATE ---
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Monday');
  const [weeklyPlan, setWeeklyPlan] = useState<WeeklyMealPlan>(() => {
    const saved = localStorage.getItem('sicklecare_weekly_plan');
    return saved ? JSON.parse(saved) : INITIAL_WEEKLY_PLAN;
  });
  const [aiGoal, setAiGoal] = useState<string>('High Folate & Blood Building, Easy Swallow Digest');
  const [loadingAiMeal, setLoadingAiMeal] = useState<boolean>(false);
  const [showAddMealModal, setShowAddMealModal] = useState<boolean>(false);
  const [modalSlot, setModalSlot] = useState<'Breakfast' | 'Lunch' | 'Dinner' | 'Snack'>('Breakfast');
  const [customMealTitle, setCustomMealTitle] = useState('');
  const [customFolate, setCustomFolate] = useState('120');

  // --- GROCERY LIST STATE ---
  const [groceryItems, setGroceryItems] = useState<GroceryItem[]>(() => {
    const saved = localStorage.getItem('sicklecare_grocery_list');
    return saved ? JSON.parse(saved) : INITIAL_GROCERY_ITEMS;
  });
  const [newGroceryName, setNewGroceryName] = useState('');
  const [newGroceryCat, setNewGroceryCat] = useState<GroceryItem['category']>('Fresh Produce & Leafy Greens');

  // --- PERSISTENCE EFFECTS ---
  useEffect(() => {
    localStorage.setItem('sicklecare_weekly_plan', JSON.stringify(weeklyPlan));
  }, [weeklyPlan]);

  useEffect(() => {
    localStorage.setItem('sicklecare_grocery_list', JSON.stringify(groceryItems));
  }, [groceryItems]);

  useEffect(() => {
    localStorage.setItem('sicklecare_nutrition_profile', JSON.stringify(nutritionProfile));
    void saveNutritionProfileToSupabase(nutritionProfile);
  }, [nutritionProfile]);

  useEffect(() => {
    localStorage.setItem('sicklecare_nutrition_logs', JSON.stringify(mealLogs));
  }, [mealLogs]);

  useEffect(() => {
    localStorage.setItem('sicklecare_food_database', JSON.stringify(foodDatabase));
  }, [foodDatabase]);

  useEffect(() => {
    localStorage.setItem('sicklecare_nutrition_reminders', JSON.stringify(nutritionReminders));
    void saveNutritionRemindersToSupabase(nutritionReminders);
  }, [nutritionReminders]);

  useEffect(() => {
    const hydrateNutritionModules = async () => {
      setIsNutritionSyncing(true);
      const [remoteProfile, remotePlans, remoteLogs, remoteFood, remoteReminders] = await Promise.all([
        fetchNutritionProfileFromSupabase(),
        fetchMealPlansFromSupabase(),
        fetchMealLogsFromSupabase(),
        fetchFoodDatabaseFromSupabase(),
        fetchNutritionRemindersFromSupabase(),
      ]);

      if (remoteProfile) {
        setNutritionProfile(remoteProfile);
      }
      if (Array.isArray(remoteLogs) && remoteLogs.length > 0) {
        setMealLogs(remoteLogs.slice(0, 8));
      }
      if (Array.isArray(remoteFood) && remoteFood.length > 0) {
        setFoodDatabase(remoteFood);
      }
      if (Array.isArray(remoteReminders) && remoteReminders.length > 0) {
        setNutritionReminders(remoteReminders);
      }
      if (Array.isArray(remotePlans) && remotePlans.length > 0) {
        const latestPlan = remotePlans[0];
        const restoredPlan = latestPlan.items.reduce((acc: WeeklyMealPlan, item: NutritionMealPlanItem) => {
          const slot = item.mealType as keyof WeeklyMealPlan[string];
          acc[selectedDay] = acc[selectedDay] || {} as any;
          acc[selectedDay][slot as any] = {
            id: item.id,
            title: item.title,
            category: slot as any,
            caloriesKcal: item.caloriesKcal,
            folateMcg: item.folateMcg,
            proteinGrams: item.proteinGrams,
            ingredients: [item.description],
            scdBenefits: item.tags || [],
          } as any;
          return acc;
        }, { ...weeklyPlan } as WeeklyMealPlan);
        setWeeklyPlan(restoredPlan);
      }
      setIsNutritionSyncing(false);
    };

    hydrateNutritionModules();
  }, []);

  // Meal Planner Calculations
  const currentDayPlan = weeklyPlan[selectedDay] || {};
  const dayMeals = Object.values(currentDayPlan).filter(Boolean) as PlannedMeal[];

  const totalDayCalories = dayMeals.reduce((acc, m) => acc + (m.caloriesKcal || 0), 0);
  const totalDayFolate = dayMeals.reduce((acc, m) => acc + (m.folateMcg || 0), 0);
  const totalDayProtein = dayMeals.reduce((acc, m) => acc + (m.proteinGrams || 0), 0);

  const folateProgress = Math.min(100, Math.round((totalDayFolate / 400) * 100)); // Recommended 400mcg baseline

  const tailoredFoodSuggestions = useMemo(() => {
    const sorted = [...foodDatabase]
      .filter((item) => {
        if (nutritionProfile.diabeticDiet) {
          return item.carbohydratesGrams <= 30 && item.sodiumMg <= 250;
        }
        return true;
      })
      .sort((a, b) => (b.folateMcg + b.ironMg * 10) - (a.folateMcg + a.ironMg * 10));
    return sorted.slice(0, 4);
  }, [foodDatabase, nutritionProfile.diabeticDiet]);

  const mealLogSummary = useMemo(() => {
    const recentCalories = mealLogs.reduce((sum, log) => sum + (log.caloriesKcal || 0), 0);
    const recentProtein = mealLogs.reduce((sum, log) => sum + (log.proteinGrams || 0), 0);
    const recentFolate = mealLogs.reduce((sum, log) => sum + (log.folateMcg || 0), 0);
    return { recentCalories, recentProtein, recentFolate };
  }, [mealLogs]);

  const handleAddMealToSlot = (recipe?: Recipe) => {
    const newMeal: PlannedMeal = recipe
      ? {
          id: `pm-${Date.now()}`,
          recipeId: recipe.id,
          title: recipe.title,
          category: modalSlot,
          caloriesKcal: recipe.caloriesKcal,
          folateMcg: recipe.folateMcg,
          proteinGrams: recipe.proteinGrams,
          ingredients: recipe.ingredients,
          scdBenefits: recipe.scdBenefits,
        }
      : {
          id: `pm-${Date.now()}`,
          title: customMealTitle || `${modalSlot} Dish`,
          category: modalSlot,
          caloriesKcal: 350,
          folateMcg: parseInt(customFolate) || 100,
          proteinGrams: 20,
          ingredients: ['Nigerian herbs', 'Vegetables', 'Protein base'],
          scdBenefits: ['Blood building folate', 'Nourishing energy'],
        };

    setWeeklyPlan((prev) => ({
      ...prev,
      [selectedDay]: {
        ...prev[selectedDay],
        [modalSlot]: newMeal,
      },
    }));

    setShowAddMealModal(false);
    setCustomMealTitle('');
    addNotification(`Added "${newMeal.title}" to ${selectedDay} ${modalSlot}`);
  };

  const handleRemoveMealFromSlot = (day: DayOfWeek, slot: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack') => {
    setWeeklyPlan((prev) => {
      const updatedDay = { ...prev[day] };
      delete updatedDay[slot];
      return { ...prev, [day]: updatedDay };
    });
  };

  const handleGenerateAiMealPlan = async () => {
    setLoadingAiMeal(true);
    try {
      let mp: Record<string, string> | null = null;
      try {
        const res = await fetch('/api/ai/meal-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ goal: aiGoal, day: selectedDay, profile: nutritionProfile }),
        });
        const data = await res.json();
        if (data.mealPlan) mp = data.mealPlan;
      } catch {
        mp = null;
      }

      const fallbackPlan = {
        breakfast: nutritionProfile.diabeticDiet ? 'Oatmeal with banana and chia' : 'Moringa infusion & boiled eggs',
        lunch: nutritionProfile.vegetarian ? 'Vegetable stew with beans and spinach' : 'Efo Riro with fresh Ugwu & mackerel',
        dinner: nutritionProfile.lowSalt ? 'Gentle pepper soup with catfish and herbs' : 'Unripe plantain porridge with smoked fish',
        snack: nutritionProfile.diabeticDiet ? 'Papaya and unsweetened yoghurt' : 'Tiger nut milk (Kunu Aya)',
      };

      const generated = mp || fallbackPlan;
      setWeeklyPlan((prev) => ({
        ...prev,
        [selectedDay]: {
          Breakfast: {
            id: `pm-ai-b-${Date.now()}`,
            title: generated.breakfast || fallbackPlan.breakfast,
            category: 'Breakfast',
            caloriesKcal: nutritionProfile.diabeticDiet ? 300 : 320,
            folateMcg: nutritionProfile.diabeticDiet ? 120 : 130,
            proteinGrams: nutritionProfile.diabeticDiet ? 12 : 16,
            ingredients: ['Leafy greens', 'Protein source', 'Whole grains'],
            scdBenefits: ['Blood-building folate', 'Gentle energy'],
          },
          Lunch: {
            id: `pm-ai-l-${Date.now()}`,
            title: generated.lunch || fallbackPlan.lunch,
            category: 'Lunch',
            caloriesKcal: nutritionProfile.lowSalt ? 430 : 450,
            folateMcg: 180,
            proteinGrams: nutritionProfile.vegetarian ? 24 : 34,
            ingredients: ['Ugwu leaves', 'Protein', 'Garden vegetables'],
            scdBenefits: ['Iron support', 'Anti-inflammatory pantry'],
          },
          Dinner: {
            id: `pm-ai-d-${Date.now()}`,
            title: generated.dinner || fallbackPlan.dinner,
            category: 'Dinner',
            caloriesKcal: 450,
            folateMcg: 150,
            proteinGrams: 28,
            ingredients: ['Gentle herbs', 'Fish or beans', 'Vegetables'],
            scdBenefits: ['Steady energy', 'Hydration support'],
          },
          Snack: {
            id: `pm-ai-s-${Date.now()}`,
            title: generated.snack || fallbackPlan.snack,
            category: 'Snack',
            caloriesKcal: 160,
            folateMcg: 50,
            proteinGrams: 4,
            ingredients: ['Fruit', 'Light protein'],
            scdBenefits: ['Nutrient support', 'Easy digestion'],
          },
        },
      }));

      const planPayload: NutritionMealPlan = {
        title: `${selectedDay} nutrition plan`,
        planType: 'Daily',
        items: [
          { id: `plan-${selectedDay}-breakfast`, mealType: 'Breakfast', title: generated.breakfast || fallbackPlan.breakfast, description: 'Auto-generated from nutrition profile', caloriesKcal: nutritionProfile.diabeticDiet ? 300 : 320, proteinGrams: nutritionProfile.diabeticDiet ? 12 : 16, folateMcg: nutritionProfile.diabeticDiet ? 120 : 130, ironMg: 3, vitaminCmg: 12, budgetNaira: 700, tags: ['Folate', 'Gentle energy'] },
          { id: `plan-${selectedDay}-lunch`, mealType: 'Lunch', title: generated.lunch || fallbackPlan.lunch, description: 'Balanced mid-day meal', caloriesKcal: nutritionProfile.lowSalt ? 430 : 450, proteinGrams: nutritionProfile.vegetarian ? 24 : 34, folateMcg: 180, ironMg: 4, vitaminCmg: 16, budgetNaira: 900, tags: ['Iron', 'Hydration'] },
          { id: `plan-${selectedDay}-dinner`, mealType: 'Dinner', title: generated.dinner || fallbackPlan.dinner, description: 'Comforting evening meal', caloriesKcal: 450, proteinGrams: 28, folateMcg: 150, ironMg: 3, vitaminCmg: 14, budgetNaira: 1000, tags: ['Protein', 'Recovery'] },
          { id: `plan-${selectedDay}-snack`, mealType: 'Snack', title: generated.snack || fallbackPlan.snack, description: 'Light nutrient support', caloriesKcal: 160, proteinGrams: 4, folateMcg: 50, ironMg: 2, vitaminCmg: 12, budgetNaira: 300, tags: ['Hydration', 'Easy digestion'] },
        ],
        generatedAt: new Date().toISOString(),
      };
      await saveMealPlanToSupabase(planPayload);
      addNotification(`Updated ${selectedDay} nutrition plan using your profile.`);
    } catch (err) {
      console.error(err);
      addNotification('Generated a fallback Nigerian SCD meal plan.');
    } finally {
      setLoadingAiMeal(false);
    }
  };

  // Grocery Actions
  const handleToggleGrocery = (id: string) => {
    setGroceryItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const handleAddGroceryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroceryName.trim()) return;
    const newItem: GroceryItem = {
      id: `g-${Date.now()}`,
      name: newGroceryName.trim(),
      category: newGroceryCat,
      checked: false,
    };
    setGroceryItems((prev) => [newItem, ...prev]);
    setNewGroceryName('');
    addNotification(`Added "${newItem.name}" to shopping list.`);
  };

  const handleDeleteGroceryItem = (id: string) => {
    setGroceryItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCheckedGrocery = () => {
    setGroceryItems((prev) => prev.filter((item) => !item.checked));
    addNotification('Cleared completed items from grocery list.');
  };

  const handleLogMeal = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!mealLogForm.title.trim()) return;
    const entry: NutritionMealLog = {
      id: `meal-${Date.now()}`,
      mealType: mealLogForm.mealType,
      title: mealLogForm.title.trim(),
      caloriesKcal: Number(mealLogForm.caloriesKcal) || 0,
      proteinGrams: Number(mealLogForm.proteinGrams) || 0,
      folateMcg: Number(mealLogForm.folateMcg) || 0,
      ironMg: Number(mealLogForm.ironMg) || 0,
      loggedAt: new Date().toISOString(),
      notes: mealLogForm.notes.trim(),
    };
    const nextLogs = [entry, ...mealLogs].slice(0, 8);
    setMealLogs(nextLogs);
    setMealLogForm({ mealType: mealLogForm.mealType, title: '', caloriesKcal: '250', proteinGrams: '12', folateMcg: '80', ironMg: '3', notes: '' });
    await saveMealLogToSupabase(entry);
    addNotification(`Logged ${entry.title} for ${entry.mealType}.`);
  };

  const toggleNutritionReminder = (id: string) => {
    setNutritionReminders((prev) => prev.map((item) => (item.id === id ? { ...item, enabled: !item.enabled } : item)));
  };

  return (
    <div className="space-y-6 pb-12 animate-in fade-in duration-300">
      {/* Top Banner & Module Navigation Header */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-teal-900 via-slate-900 to-sky-950 text-white shadow-md border border-teal-800/60">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-extrabold bg-teal-500/20 text-teal-300 uppercase tracking-wider border border-teal-500/30 flex items-center gap-1">
                <Utensils className="w-3 h-3 text-teal-400" /> SCD Blood & Vaso-Occlusion Care
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                Daily Goal: 3.5L Fluid • 400+ mcg Folate
              </span>
            </div>
            <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2">
              Hydration & Nigerian Nutrition Companion
            </h2>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Maintain optimal blood fluidity, prevent red blood cell sickling, and build haemoglobin with curated West African folate-rich meal plans and real-time fluid tracking.
            </p>
          </div>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 shadow-xs transition-colors cursor-pointer flex items-center gap-2 shrink-0"
          >
            <Printer className="w-3.5 h-3.5" /> Print / Export Plan
          </button>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex flex-wrap gap-2 mt-5 pt-3 border-t border-slate-700/80">
          <button
            onClick={() => setActiveSubTab('hydration')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'hydration'
                ? 'bg-sky-500 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Droplets className="w-4 h-4 text-sky-200" /> Smart Hydration Centre
          </button>

          <button
            onClick={() => setActiveSubTab('mealplanner')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'mealplanner'
                ? 'bg-teal-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-4 h-4 text-teal-200" /> 7-Day Meal Planner
          </button>

          <button
            onClick={() => setActiveSubTab('grocery')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'grocery'
                ? 'bg-amber-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-amber-200" /> Grocery Market List ({groceryItems.filter(i => !i.checked).length} items)
          </button>

          <button
            onClick={() => setActiveSubTab('recipes')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-2 ${
              activeSubTab === 'recipes'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Apple className="w-4 h-4 text-emerald-200" /> SCD Nigerian Recipe Library
          </button>
        </div>
      </div>

      {/* ========================================================= */}
      {/* 1. HYDRATION TRACKER VIEW                                  */}
      {/* ========================================================= */}
      {activeSubTab === 'hydration' && (
        <HydrationSmartCentre />
      )}

      {/* ========================================================= */}
      {/* 2. 7-DAY MEAL PLANNER VIEW                                */}
      {/* ========================================================= */}
      {activeSubTab === 'mealplanner' && (
        <div className="space-y-6 animate-in fade-in">
          {/* Day Selector Bar */}
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
            {DAYS_OF_WEEK.map((day) => {
              const dayMealsCount = Object.keys(weeklyPlan[day] || {}).length;
              const isSelected = selectedDay === day;
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`flex-1 min-w-[100px] p-3 rounded-2xl text-center border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-teal-700 text-white border-teal-800 shadow-md ring-2 ring-teal-500/30'
                      : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                  }`}
                >
                  <p className="text-xs font-extrabold">{day}</p>
                  <p className={`text-[10px] mt-0.5 font-medium ${isSelected ? 'text-teal-200' : 'text-slate-400'}`}>
                    {dayMealsCount > 0 ? `${dayMealsCount} Meals Planned` : 'Empty'}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Gemini AI Meal Generator Bar */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-900 to-slate-900 text-white shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <div>
                  <h3 className="text-xs font-extrabold text-white">Gemini SCD Meal Recommendation Engine</h3>
                  <p className="text-[11px] text-slate-300">Generate a balanced Nigerian SCD meal plan for {selectedDay}</p>
                </div>
              </div>

              <div className="flex gap-2 w-full sm:w-auto">
                <input
                  type="text"
                  value={aiGoal}
                  onChange={(e) => setAiGoal(e.target.value)}
                  placeholder="E.g. High Folate, Recovering from Crisis"
                  className="px-3 py-1.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white flex-1 sm:w-64 focus:outline-none"
                />
                <button
                  onClick={handleGenerateAiMealPlan}
                  disabled={loadingAiMeal}
                  className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-xs transition-colors cursor-pointer shrink-0 disabled:opacity-50 flex items-center gap-1.5"
                >
                  {loadingAiMeal ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  {loadingAiMeal ? 'Generating...' : `Generate ${selectedDay}`}
                </button>
              </div>
            </div>
          </div>

          {/* Daily Folate & Nutrient Summary Widget */}
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Day Focus</p>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">{selectedDay} Plan</h4>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                <span>Folate (B9) Target:</span>
                <span className="text-emerald-600 dark:text-emerald-400">{totalDayFolate} / 400 mcg</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-emerald-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${folateProgress}%` }}
                />
              </div>
              <p className="text-[10px] text-slate-400">Essential for bone marrow erythropoiesis.</p>
            </div>

            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Protein</p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{totalDayProtein}g</p>
              <p className="text-[10px] text-slate-400">Protects lean muscle tissue.</p>
            </div>

            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Estimated Energy</p>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">{totalDayCalories} Kcal</p>
              <p className="text-[10px] text-slate-400">Caloric sustenance for metabolism.</p>
            </div>
          </div>

          <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-800/70 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Nutrition Profile Snapshot</p>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Tailored to your SCD nutrition goals</h4>
              </div>
              <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                {isNutritionSyncing ? 'Syncing…' : 'Live'}
              </span>
            </div>

            <div className="grid gap-3 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  <span className="rounded-full bg-sky-100 px-2 py-1 dark:bg-sky-950 dark:text-sky-300">{nutritionProfile.mealsPerDay} meals/day</span>
                  <span className="rounded-full bg-amber-100 px-2 py-1 dark:bg-amber-950 dark:text-amber-300">{nutritionProfile.budgetRange} budget</span>
                  {nutritionProfile.diabeticDiet && <span className="rounded-full bg-emerald-100 px-2 py-1 dark:bg-emerald-950 dark:text-emerald-300">Diabetic-friendly</span>}
                  {nutritionProfile.lowSalt && <span className="rounded-full bg-violet-100 px-2 py-1 dark:bg-violet-950 dark:text-violet-300">Low salt</span>}
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                  Focus on folate-rich vegetables, gentle protein and steady hydration so your daily nutrition supports blood cell health and recovery.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Recent intake</p>
                <div className="mt-2 space-y-2 text-sm text-slate-700 dark:text-slate-200">
                  <div className="flex justify-between"><span>Calories</span><span className="font-bold">{mealLogSummary.recentCalories}</span></div>
                  <div className="flex justify-between"><span>Protein</span><span className="font-bold">{mealLogSummary.recentProtein}g</span></div>
                  <div className="flex justify-between"><span>Folate</span><span className="font-bold">{mealLogSummary.recentFolate}mcg</span></div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Log a meal</p>
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Capture today’s nutrition</h4>
                </div>
                <span className="rounded-full bg-teal-100 px-2.5 py-1 text-[10px] font-bold text-teal-700 dark:bg-teal-950 dark:text-teal-300">Quick entry</span>
              </div>

              <form onSubmit={handleLogMeal} className="mt-3 space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input value={mealLogForm.title} onChange={(e) => setMealLogForm((prev) => ({ ...prev, title: e.target.value }))} placeholder="Meal title" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700" />
                  <select value={mealLogForm.mealType} onChange={(e) => setMealLogForm((prev) => ({ ...prev, mealType: e.target.value }))} className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700">
                    {['Breakfast', 'Lunch', 'Dinner', 'Snack'].map((mealType) => <option key={mealType} value={mealType}>{mealType}</option>)}
                  </select>
                </div>
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                  <input type="number" value={mealLogForm.caloriesKcal} onChange={(e) => setMealLogForm((prev) => ({ ...prev, caloriesKcal: e.target.value }))} placeholder="Calories" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700" />
                  <input type="number" value={mealLogForm.proteinGrams} onChange={(e) => setMealLogForm((prev) => ({ ...prev, proteinGrams: e.target.value }))} placeholder="Protein" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700" />
                  <input type="number" value={mealLogForm.folateMcg} onChange={(e) => setMealLogForm((prev) => ({ ...prev, folateMcg: e.target.value }))} placeholder="Folate" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700" />
                  <input type="number" value={mealLogForm.ironMg} onChange={(e) => setMealLogForm((prev) => ({ ...prev, ironMg: e.target.value }))} placeholder="Iron" className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700" />
                </div>
                <textarea value={mealLogForm.notes} onChange={(e) => setMealLogForm((prev) => ({ ...prev, notes: e.target.value }))} rows={2} placeholder="Notes, symptoms or appetite context" className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-700" />
                <button type="submit" className="w-full rounded-xl bg-teal-700 px-3 py-2 text-sm font-bold text-white">Save meal log</button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Food database</p>
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Suggested staples for your profile</h4>
                </div>
                <span className="text-[10px] font-semibold text-slate-500">{foodDatabase.length} foods</span>
              </div>
              <div className="mt-3 space-y-2">
                {tailoredFoodSuggestions.map((item) => (
                  <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">{item.name}</span>
                      <span className="text-[11px] font-semibold text-emerald-600">{item.folateMcg}mcg folate</span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">{item.notes}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 shadow-xs">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">Meal reminders</p>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">Keep nutrition routine steady</h4>
              </div>
              <span className="text-[10px] font-semibold text-slate-500">{nutritionReminders.filter((item) => item.enabled).length} active</span>
            </div>
            <div className="mt-3 space-y-2">
              {nutritionReminders.map((reminder) => (
                <button key={reminder.id} onClick={() => toggleNutritionReminder(reminder.id)} className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-sm ${reminder.enabled ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300' : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'}`}>
                  <span>{reminder.label} • {reminder.time}</span>
                  <span className="text-[11px] font-bold">{reminder.enabled ? 'On' : 'Off'}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const).map((slot) => {
              const meal = currentDayPlan[slot];
              return (
                <div
                  key={slot}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-col justify-between space-y-3 min-h-[220px]"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 pb-2">
                      <span className="text-xs font-extrabold uppercase text-slate-500 tracking-wider flex items-center gap-1.5">
                        <Utensils className="w-3.5 h-3.5 text-teal-600" /> {slot}
                      </span>
                      {meal && (
                        <button
                          onClick={() => handleRemoveMealFromSlot(selectedDay, slot)}
                          className="text-slate-400 hover:text-rose-600 text-xs cursor-pointer"
                          title="Remove Meal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {meal ? (
                      <div className="mt-3 space-y-2">
                        <h4 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                          {meal.title}
                        </h4>

                        <div className="flex flex-wrap gap-1">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 text-[10px] font-extrabold">
                            Folate: {meal.folateMcg} mcg
                          </span>
                          <span className="px-2 py-0.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-800 dark:text-sky-300 text-[10px] font-bold">
                            Protein: {meal.proteinGrams}g
                          </span>
                          <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-[10px]">
                            {meal.caloriesKcal} kcal
                          </span>
                        </div>

                        {meal.ingredients && meal.ingredients.length > 0 && (
                          <div className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="font-bold text-slate-600 dark:text-slate-300">Key Ingredients: </span>
                            {meal.ingredients.join(', ')}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="my-6 text-center text-slate-400 space-y-1">
                        <p className="text-xs font-semibold">No meal assigned</p>
                        <p className="text-[10px]">Add an SCD meal for {slot}</p>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => {
                      setModalSlot(slot);
                      setShowAddMealModal(true);
                    }}
                    className={`w-full py-2 rounded-xl text-xs font-bold border cursor-pointer transition-colors flex items-center justify-center gap-1 ${
                      meal
                        ? 'bg-slate-50 hover:bg-slate-100 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600'
                        : 'bg-teal-50 hover:bg-teal-100 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800'
                    }`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {meal ? 'Change Meal' : `Add ${slot}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 3. GROCERY MARKET SHOPPING LIST VIEW                      */}
      {/* ========================================================= */}
      {activeSubTab === 'grocery' && (
        <div className="space-y-5 animate-in fade-in">
          {/* Add Grocery Item Form */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-3">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-amber-600" /> SCD Local Nigerian Market Shopping List
            </h3>

            <form onSubmit={handleAddGroceryItem} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={newGroceryName}
                onChange={(e) => setNewGroceryName(e.target.value)}
                placeholder="e.g. Fresh Ugwu leaves from Mile 12 Market"
                className="flex-1 p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white font-medium focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />

              <select
                value={newGroceryCat}
                onChange={(e) => setNewGroceryCat(e.target.value as GroceryItem['category'])}
                className="p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white font-bold focus:ring-2 focus:ring-amber-500 focus:outline-none"
              >
                <option value="Fresh Produce & Leafy Greens">Fresh Produce & Leafy Greens</option>
                <option value="Proteins & Fish">Proteins & Fish</option>
                <option value="Grains, Tubers & Swallows">Grains, Tubers & Swallows</option>
                <option value="Beverages & Hydration">Beverages & Hydration</option>
                <option value="Pantry & Spices">Pantry & Spices</option>
              </select>

              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-xs shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1 shrink-0"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </form>

            <div className="flex justify-between items-center pt-2 text-xs">
              <span className="text-slate-500 font-medium">
                {groceryItems.filter((i) => i.checked).length} of {groceryItems.length} items purchased
              </span>
              {groceryItems.some((i) => i.checked) && (
                <button
                  onClick={handleClearCheckedGrocery}
                  className="text-rose-600 dark:text-rose-400 hover:underline text-xs font-bold cursor-pointer"
                >
                  Clear Completed Items
                </button>
              )}
            </div>
          </div>

          {/* Grocery Checklist grouped by categories */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              'Fresh Produce & Leafy Greens',
              'Proteins & Fish',
              'Grains, Tubers & Swallows',
              'Beverages & Hydration',
              'Pantry & Spices',
            ].map((catName) => {
              const catItems = groceryItems.filter((item) => item.category === catName);
              if (catItems.length === 0) return null;

              return (
                <div
                  key={catName}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs space-y-2.5"
                >
                  <h4 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider border-b border-slate-100 dark:border-slate-700 pb-2">
                    {catName} ({catItems.length})
                  </h4>

                  <div className="space-y-1.5">
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                          item.checked
                            ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60 text-slate-400 line-through'
                            : 'bg-slate-50 dark:bg-slate-700/40 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        <button
                          onClick={() => handleToggleGrocery(item.id)}
                          className="flex items-center gap-2.5 flex-1 text-left cursor-pointer"
                        >
                          {item.checked ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className="font-semibold">{item.name}</span>
                        </button>

                        <button
                          onClick={() => handleDeleteGroceryItem(item.id)}
                          className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* 4. RECIPE LIBRARY VIEW                                    */}
      {/* ========================================================= */}
      {activeSubTab === 'recipes' && (
        <div className="space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Apple className="w-4 h-4 text-emerald-600" /> Curated SCD Nigerian Recipe Collection
            </h3>
            <span className="text-xs font-bold text-slate-500">{recipes.length} Verified Recipes</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recipes.map((rec) => (
              <div
                key={rec.id}
                className="p-5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                      {rec.category} • {rec.prepTimeMinutes} mins
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">{rec.caloriesKcal} kcal</span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 dark:text-white mt-2">{rec.title}</h4>

                  <div className="mt-2 space-y-1">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">SCD Benefits:</p>
                    <ul className="text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                      {rec.scdBenefits.map((ben, i) => (
                        <li key={i} className="flex items-center gap-1">
                          <Check className="w-3 h-3 text-emerald-600 shrink-0" /> {ben}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between text-xs text-slate-500">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">Folate: {rec.folateMcg} mcg</span>
                  <span>Protein: {rec.proteinGrams}g</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: ADD MEAL TO PLANNER SLOT                            */}
      {/* ========================================================= */}
      {showAddMealModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white dark:bg-slate-800 rounded-2xl max-w-lg w-full p-5 space-y-4 border border-slate-200 dark:border-slate-700 shadow-xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-3">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Add {modalSlot} to {selectedDay} Plan
                </h3>
                <p className="text-xs text-slate-500">Select from recipe collection or type custom dish</p>
              </div>
              <button
                onClick={() => setShowAddMealModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-xs"
              >
                ✕ Close
              </button>
            </div>

            {/* Option 1: Pick from Recipes */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-700 dark:text-slate-300">
                Select from Curated SCD Recipes:
              </p>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {recipes.map((rec) => (
                  <button
                    key={rec.id}
                    onClick={() => handleAddMealToSlot(rec)}
                    className="w-full p-3 rounded-xl bg-slate-50 hover:bg-teal-50 dark:bg-slate-700 dark:hover:bg-slate-600 border border-slate-200 dark:border-slate-600 text-left transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-white">{rec.title}</p>
                      <p className="text-[10px] text-slate-500">{rec.caloriesKcal} kcal • {rec.folateMcg}mcg Folate</p>
                    </div>
                    <span className="text-xs font-bold text-teal-600 dark:text-teal-400">+ Add</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative border-t border-slate-200 dark:border-slate-700 pt-3">
              <p className="text-xs font-extrabold text-slate-700 dark:text-slate-300 mb-2">
                Or Create Custom Dish Entry:
              </p>

              <div className="space-y-2.5">
                <input
                  type="text"
                  value={customMealTitle}
                  onChange={(e) => setCustomMealTitle(e.target.value)}
                  placeholder="e.g. Waterleaf & Dried Fish Soup with Oatmeal swallow"
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white font-medium"
                />

                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-500 mb-1">Folate (mcg)</label>
                    <input
                      type="number"
                      value={customFolate}
                      onChange={(e) => setCustomFolate(e.target.value)}
                      className="w-full p-2 text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-900 dark:text-white font-bold"
                    />
                  </div>
                </div>

                <button
                  onClick={() => handleAddMealToSlot()}
                  disabled={!customMealTitle.trim()}
                  className="w-full py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  Add Custom Dish
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
