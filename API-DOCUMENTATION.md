# PantryPal AI Chef - Free APIs Documentation

## ✅ Integrated Free APIs

### 1. TheMealDB API (PRIMARY - Completely FREE)
- **Status**: ✅ Active and working
- **Cost**: 100% FREE for development/education
- **API Key**: `1` (free tier)
- **Base URL**: `https://www.themealdb.com/api/json/v1/1`

#### Features:
- ✅ Search recipes by ingredient
- ✅ Search recipes by name
- ✅ Get random recipes
- ✅ Filter by category (Beef, Chicken, Dessert, etc.)
- ✅ Filter by cuisine (Italian, Mexican, Indian, etc.)
- ✅ Full recipe details with ingredients and instructions
- ✅ Recipe images included

#### Endpoints Used:
```
/search.php?s={name}          - Search by recipe name
/filter.php?i={ingredient}    - Filter by ingredient
/filter.php?c={category}      - Filter by category
/filter.php?a={area}          - Filter by cuisine
/random.php                   - Random recipe
/lookup.php?i={id}            - Get full recipe details
/categories.php               - List all categories
```

#### Rate Limits:
- Unlimited for free tier (development/education)
- No registration required

---

### 2. Gemini AI API (OPTIONAL FALLBACK)
- **Status**: ⚠️ Requires valid API key
- **Cost**: Free tier available (15 requests/min)
- **Current Key**: Configured in `.env` and `ai-chef.js`
- **Base URL**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent`

#### Features:
- ✅ AI-powered conversational assistant
- ✅ Custom recipe generation
- ✅ Natural language understanding
- ✅ Context-aware responses

#### Note:
The app works perfectly WITHOUT Gemini AI. It's only used as an optional fallback for advanced queries.

---

## 🎯 How AI Chef Works

### Smart Intent Detection:
1. **Recipe Suggestion**: Detects keywords like "recipe", "cook", "make", "dinner"
2. **Recipe Search**: Detects "search", "find", "look for" + dish name
3. **Random Recipe**: Detects "random", "surprise me", "anything"
4. **General Chat**: Fallback to helpful responses

### API Priority:
1. **First**: TheMealDB API (always free, always works)
2. **Second**: Gemini AI (if API key is valid)
3. **Fallback**: Smart offline responses

---

## 🚀 Usage Examples

### Ask the Chef:
- "Suggest a recipe for dinner"
- "What can I cook with my ingredients?"
- "Search for pasta dishes"
- "Show me something random"
- "I want to make chicken curry"
- "Find me a dessert recipe"
- "What's a good breakfast idea?"

### How It Works:
1. Chef analyzes your inventory
2. Searches TheMealDB for matching recipes
3. Returns recipe with ingredients you have
4. Shows full recipe with images and steps

---

## 🔧 Configuration

### In `ai-chef.js`:

```javascript
// TheMealDB - Always FREE
const THEMEALDB_API_KEY = '1';
const THEMEALDB_BASE = 'https://www.themealdb.com/api/json/v1/1';

// Gemini AI - Optional (leave empty to disable)
const GEMINI_API_KEY = 'your-key-here';
```

---

## 📊 API Response Format

All recipe responses include:
```json
{
  "text": "Conversational message from Chef",
  "recipe": {
    "title": "Recipe Name",
    "time": "30 min",
    "calories": "Varies",
    "difficulty": "Easy/Medium/Hard",
    "ingredients": ["Ingredient 1", "Ingredient 2"],
    "steps": ["Step 1", "Step 2"],
    "img": "Image URL",
    "category": "Category",
    "area": "Cuisine Type"
  },
  "recipeId": "unique-id"
}
```

---

## ✨ Benefits of This Setup

✅ **100% FREE** - TheMealDB costs nothing
✅ **No Registration** - Works out of the box
✅ **No Rate Limits** - Unlimited usage
✅ **Offline Fallback** - Always responds
✅ **Smart Matching** - Finds recipes with your ingredients
✅ **Rich Data** - 20+ ingredients per recipe, full instructions
✅ **Image Support** - Recipe thumbnails included

---

## 🔮 Future Enhancements (Optional)

You can add these free APIs later:

1. **FoodFacts API** - Recipe generation from ingredients
   - Sign up: Free
   - Rate limit: 15 req/min
   - Endpoint: `/recipes/from-ingredients`

2. **Open Food Facts** - Nutrition data
   - Completely free
   - No API key required
   - Food product information

3. **Edamam Nutrition Analysis** - Free tier
   - 10,000 calls/month
   - Nutrition analysis
   - Recipe search

---

## 🐛 Troubleshooting

### Chef not responding?
- Check browser console for errors
- Verify internet connection
- TheMealDB should always work (no key needed)

### Recipes not showing?
- Check if inventory has items
- Try "suggest a recipe" first
- Look at browser console for API errors

### Images not loading?
- TheMealDB provides image URLs
- Check if URLs are accessible
- Fallback image is used if missing

---

## 📝 Notes

- TheMealDB has 2,000+ recipes in database
- Recipes are crowd-sourced and verified
- Covers cuisines from around the world
- All data is free for personal/educational use

---

**Last Updated**: April 2026
**Status**: ✅ All systems operational
