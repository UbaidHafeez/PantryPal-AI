// --- PantryPal AI Chef - Free Recipe APIs Integration ---

// ==========================================
// 🆓 FREE APIS CONFIGURATION
// ==========================================

// 1️⃣ TheMealDB API - Completely FREE, no key required for dev
const THEMEALDB_API_KEY = '1'; // Free tier key
const THEMEALDB_BASE = 'https://www.themealdb.com/api/json/v1/1';

// 2️⃣ FoodFacts API - FREE with signup (optional)
// Sign up at: https://foodfacts.api (if available)
const FOODFACTS_API_KEY = ''; // Leave empty to skip this API
const FOODFACTS_BASE = 'https://foodfacts.api'; // Base URL

// 3️⃣ Gemini API - Optional fallback (requires valid key)
const GEMINI_API_KEY = 'AIzaSyBEgIpm4UBBk7L7l-rsOccZoEoQ-7ebdP8';
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

// ==========================================
// 🍳 MAIN AI CHEF FUNCTION
// ==========================================

window.callGeminiAPI = async function (userText) {
    console.log("🍳 PantryPal AI Chef processing:", userText);

    const inventory = window.inventoryData || [];

    // Try to detect intent from user message
    const lowerText = userText.toLowerCase();

    // Intent 1: Recipe suggestion from inventory
    if (lowerText.includes('recipe') || lowerText.includes('cook') ||
        lowerText.includes('make') || lowerText.includes('suggest') ||
        lowerText.includes('dinner') || lowerText.includes('lunch') ||
        lowerText.includes('breakfast') || lowerText.includes('meal')) {

        // Try TheMealDB first (always free)
        const result = await fetchFromTheMealDB(inventory);
        if (result) return result;
    }

    // Intent 2: Search for specific dish
    if (lowerText.includes('search') || lowerText.includes('find') || lowerText.includes('look for')) {
        const searchTerm = userText.replace(/search|find|look for|for|a|an|the|can|i|how|to|make/gi, '').trim();
        if (searchTerm) {
            const result = await searchTheMealDB(searchTerm);
            if (result) return result;
        }
    }

    // Intent 3: Random recipe suggestion
    if (lowerText.includes('random') || lowerText.includes('surprise') || lowerText.includes('anything')) {
        const result = await getRandomMeal();
        if (result) return result;
    }

    // Fallback: Try Gemini AI if available
    if (GEMINI_API_KEY && GEMINI_API_KEY.length > 10) {
        try {
            return await callGeminiDirect(userText, inventory);
        } catch (error) {
            console.log("⚠️ Gemini failed, using fallback response");
        }
    }

    // Ultimate fallback - helpful response
    return createFallbackResponse(userText, inventory);
};

// ==========================================
// 📡 THE MEALDB API INTEGRATION (FREE)
// ==========================================

async function fetchFromTheMealDB(inventory) {
    try {
        console.log("🔍 Searching TheMealDB for recipes...");

        // Extract ingredient names from inventory
        const ingredients = inventory.map(item => item.name.toLowerCase());

        // Try to find recipes matching our ingredients
        let bestMeal = null;
        let bestMatchCount = 0;

        // Try filtering by each ingredient
        for (const ingredient of ingredients.slice(0, 5)) { // Limit to 5 ingredients
            try {
                const response = await fetch(`${THEMEALDB_BASE}/filter.php?i=${ingredient.replace(/\s+/g, '_')}`);
                const data = await response.json();

                if (data.meals && data.meals.length > 0) {
                    // Check if any meal uses multiple ingredients from our inventory
                    for (const meal of data.meals.slice(0, 3)) {
                        const fullMeal = await getFullMealDetails(meal.idMeal);
                        if (fullMeal) {
                            const matchCount = countIngredientMatches(fullMeal, ingredients);
                            if (matchCount > bestMatchCount) {
                                bestMatchCount = matchCount;
                                bestMeal = fullMeal;
                            }
                        }
                    }
                }
            } catch (err) {
                console.log(`⚠️ Could not filter by "${ingredient}"`);
            }
        }

        // If no good match, get a random meal
        if (!bestMeal) {
            console.log("🎲 No ingredient match found, getting random meal...");
            bestMeal = await getRandomMeal();
        }

        if (bestMeal) {
            return formatTheMealDBRecipe(bestMeal, bestMatchCount, ingredients);
        }
    } catch (error) {
        console.error("❌ TheMealDB Error:", error);
    }
    return null;
}

async function searchTheMealDB(searchTerm) {
    try {
        console.log("🔎 Searching TheMealDB for:", searchTerm);

        const response = await fetch(`${THEMEALDB_BASE}/search.php?s=${encodeURIComponent(searchTerm)}`);
        const data = await response.json();

        if (data.meals && data.meals.length > 0) {
            const meal = data.meals[0];
            const fullMeal = await getFullMealDetails(meal.idMeal);
            if (fullMeal) {
                return formatTheMealDBRecipe(fullMeal, 0, []);
            }
        }
    } catch (error) {
        console.error("❌ TheMealDB Search Error:", error);
    }
    return null;
}

async function getRandomMeal() {
    try {
        const response = await fetch(`${THEMEALDB_BASE}/random.php`);
        const data = await response.json();

        if (data.meals && data.meals.length > 0) {
            return data.meals[0];
        }
    } catch (error) {
        console.error("❌ Random Meal Error:", error);
    }
    return null;
}

async function getFullMealDetails(mealId) {
    try {
        const response = await fetch(`${THEMEALDB_BASE}/lookup.php?i=${mealId}`);
        const data = await response.json();

        if (data.meals && data.meals.length > 0) {
            return data.meals[0];
        }
    } catch (error) {
        console.error("❌ Meal Details Error:", error);
    }
    return null;
}

function countIngredientMatches(meal, inventoryIngredients) {
    let matchCount = 0;

    // Extract ingredients from meal (strIngredient1, strIngredient2, etc.)
    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        if (ingredient && ingredient.trim()) {
            const ingredientLower = ingredient.toLowerCase();
            // Check if any inventory ingredient matches
            if (inventoryIngredients.some(inv => ingredientLower.includes(inv) || inv.includes(ingredientLower))) {
                matchCount++;
            }
        }
    }

    return matchCount;
}

function formatTheMealDBRecipe(meal, matchCount, inventoryIngredients) {
    // Extract ingredients and measures
    const ingredients = [];
    const measures = [];

    for (let i = 1; i <= 20; i++) {
        const ingredient = meal[`strIngredient${i}`];
        const measure = meal[`strMeasure${i}`];

        if (ingredient && ingredient.trim()) {
            ingredients.push(ingredient.trim());
            if (measure && measure.trim()) {
                measures.push(`${measure.trim()} ${ingredient.trim()}`);
            } else {
                measures.push(ingredient.trim());
            }
        }
    }

    // Create recipe ID and store it
    const recipeId = 'meal-' + (meal.idMeal || Date.now());
    const recipeData = {
        title: meal.strMeal,
        time: estimateCookingTime(meal.strInstructions),
        calories: 'Varies',
        difficulty: estimateDifficulty(meal.strInstructions),
        ingredients: measures,
        steps: parseInstructions(meal.strInstructions),
        img: meal.strMealThumb ? meal.strMealThumb.replace('/medium/', '/large/') :
            'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800',
        category: meal.strCategory || 'General',
        area: meal.strArea || 'International'
    };

    window.recipeData = window.recipeData || {};
    window.recipeData[recipeId] = recipeData;

    // Build response text
    let responseText = `I found a delicious recipe for you! 🍽️`;

    if (matchCount > 0) {
        responseText += ` This recipe uses ${matchCount} ingredient${matchCount > 1 ? 's' : ''} from your pantry.`;
    }

    if (meal.strArea && meal.strCategory) {
        responseText += `\n\nThis is a classic ${meal.strArea} ${meal.strCategory.toLowerCase()} dish.`;
    }

    return {
        text: responseText,
        recipe: recipeData,
        recipeId: recipeId
    };
}

function parseInstructions(instructions) {
    if (!instructions) return ['Follow standard cooking procedures.'];

    // Split by common instruction separators
    return instructions
        .split(/\r\n|\n\r|\n|\r/)
        .map(step => step.trim())
        .filter(step => step.length > 10)
        .map((step, index) => `${index + 1}. ${step}`);
}

function estimateCookingTime(instructions) {
    if (!instructions) return '30 min';

    const wordCount = instructions.split(/\s+/).length;
    const minutes = Math.max(10, Math.round(wordCount / 10) * 5); // Rough estimate
    return `${minutes} min`;
}

function estimateDifficulty(instructions) {
    if (!instructions) return 'Easy';

    const stepCount = instructions.split(/\r\n|\n/).filter(s => s.trim().length > 10).length;

    if (stepCount <= 5) return 'Easy';
    if (stepCount <= 10) return 'Medium';
    return 'Hard';
}

// ==========================================
// 🤖 GEMINI AI FALLBACK (Optional)
// ==========================================

async function callGeminiDirect(userText, inventory) {
    const inventoryString = inventory.length > 0
        ? inventory.map(i => `${i.name} (${i.qty}, ${i.expiry} days until expiry)`).join(', ')
        : "No items in inventory";

    const prompt = `
You are PantryPal AI, a culinary assistant.

Current Inventory:
${inventoryString}

User Query:
"${userText}"

IMPORTANT RULES:
- Respond ONLY with valid JSON
- Do NOT use markdown
- Do NOT add explanations

JSON FORMAT:
{
  "text": "Conversational response",
  "recipe": {
    "title": "Title",
    "time": "15 min",
    "calories": "500 kcal",
    "difficulty": "Easy",
    "ingredients": ["Item 1", "Item 2"],
    "steps": ["Step 1", "Step 2"]
  }
}
If no recipe is needed, set "recipe" to null.
`;

    const payload = {
        contents: [
            {
                role: "user",
                parts: [{ text: prompt }]
            }
        ],
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
            responseMimeType: "application/json"
        }
    };

    const response = await fetch(GEMINI_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!text) throw new Error("Empty response from AI");

    const firstBracket = text.indexOf('{');
    const lastBracket = text.lastIndexOf('}');

    if (firstBracket === -1 || lastBracket === -1) {
        throw new Error("AI response did not contain a valid JSON object");
    }

    const clean = text.substring(firstBracket, lastBracket + 1);
    const result = JSON.parse(clean);

    // Image + storage logic
    if (result.recipe) {
        const id = "ai-" + Date.now();
        const t = result.recipe.title.toLowerCase();

        let img = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=800";

        if (t.includes("fish") || t.includes("salmon"))
            img = "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?q=80&w=800";
        else if (t.includes("salad"))
            img = "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=800";
        else if (t.includes("pasta"))
            img = "https://images.unsplash.com/photo-1551183053-bf91a1d81141?q=80&w=800";
        else if (t.includes("stir") || t.includes("fry"))
            img = "https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=800";

        result.recipe.img = img;

        window.recipeData = window.recipeData || {};
        window.recipeData[id] = result.recipe;
        result.recipeId = id;
    }

    return result;
}

// ==========================================
// 🔄 FALLBACK RESPONSE (When all APIs fail)
// ==========================================

function createFallbackResponse(userText, inventory) {
    const lowerText = userText.toLowerCase();

    // Smart responses based on context
    if (lowerText.includes('hello') || lowerText.includes('hi') || lowerText.includes('hey')) {
        return {
            text: `Hello! 👋 I'm your PantryPal AI Chef. I can suggest recipes based on your current inventory. What would you like to cook today?`,
            recipe: null
        };
    }

    if (inventory.length > 0) {
        const randomItem = inventory[Math.floor(Math.random() * inventory.length)];
        return {
            text: `I'd love to help you cook something delicious! You have ${inventory.length} items in your pantry, including ${randomItem.name}. Let me find a perfect recipe for you! Try asking "suggest a recipe" or "what can I cook?"`,
            recipe: null
        };
    }

    return {
        text: `I'm here to help! Add some ingredients to your inventory, and I'll suggest amazing recipes you can make right now. 🍳`,
        recipe: null
    };
}

// ==========================================
// 🆕 ADDITIONAL HELPER FUNCTIONS
// ==========================================

// Search recipes by category
window.searchRecipesByCategory = async function (category) {
    try {
        const response = await fetch(`${THEMEALDB_BASE}/filter.php?c=${category.toLowerCase()}`);
        const data = await response.json();

        if (data.meals) {
            return data.meals.slice(0, 10).map(meal => ({
                id: meal.idMeal,
                name: meal.strMeal,
                thumbnail: meal.strMealThumb
            }));
        }
    } catch (error) {
        console.error("Category search error:", error);
    }
    return [];
};

// Search recipes by cuisine/area
window.searchRecipesByArea = async function (area) {
    try {
        const response = await fetch(`${THEMEALDB_BASE}/filter.php?a=${area.toLowerCase()}`);
        const data = await response.json();

        if (data.meals) {
            return data.meals.slice(0, 10).map(meal => ({
                id: meal.idMeal,
                name: meal.strMeal,
                thumbnail: meal.strMealThumb
            }));
        }
    } catch (error) {
        console.error("Area search error:", error);
    }
    return [];
};

// Get all available categories
window.getMealCategories = async function () {
    try {
        const response = await fetch(`${THEMEALDB_BASE}/categories.php`);
        const data = await response.json();

        if (data.categories) {
            return data.categories;
        }
    } catch (error) {
        console.error("Get categories error:", error);
    }
    return [];
};

console.log("✅ PantryPal AI Chef loaded with FREE APIs!");
console.log("📚 TheMealDB: Available (no key required)");
if (GEMINI_API_KEY && GEMINI_API_KEY.length > 10) {
    console.log("🤖 Gemini AI: Available as fallback");
} else {
    console.log("⚠️ Gemini AI: Not configured (optional)");
}
