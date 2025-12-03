# Nutrition API Documentation

## Overview
The Nutrition API provides secure, authenticated access to product nutrition data from the OpenFoodFacts database.

## Authentication
All API endpoints require Clerk authentication. Users must be signed in to access the API.

## Endpoints

### GET `/api/nutrition/[barcode]`

Fetches nutrition information for a product by barcode.

#### Authentication
- **Required**: Yes (Clerk session)
- **Protection**: Enforced via middleware

#### Parameters
- `barcode` (path parameter) - The product barcode (numeric string)

#### Query Parameters (Optional)
- `cc` - Country code (ISO 3166-1 alpha-2). Default: `ch` (Switzerland)
  - Examples: `ch` (Switzerland), `de` (Germany), `fr` (France), `us` (USA)
- `lc` - Language code (ISO 639-1). Default: `de` (German)
  - Examples: `de` (German), `fr` (French), `it` (Italian), `en` (English)

#### Success Response (200 OK)
```json
{
  "productName": "Bio Banane - Chiquita",
  "barcode": "8901234567890",
  "servingSize": "100g",
  "calories": 89,
  "protein": 1,
  "carbs": 23,
  "fat": 0,
  "fiber": 3,
  "timestamp": 1701648000000,
  "found": true,
  "countryTags": ["en:switzerland", "en:germany"],
  "language": "de"
}
```

#### Error Responses

**401 Unauthorized**
```json
{
  "error": "Unauthorized - Authentication required"
}
```

**400 Bad Request**
```json
{
  "error": "Barcode parameter is required"
}
```
or
```json
{
  "error": "Invalid barcode format - must contain only digits"
}
```

**404 Not Found**
```json
{
  "error": "Product not found in database",
  "barcode": "1234567890",
  "found": false
}
```

**502 Bad Gateway**
```json
{
  "error": "Failed to fetch product data from OpenFoodFacts"
}
```

**500 Internal Server Error**
```json
{
  "error": "Internal server error",
  "message": "Error details"
}
```

## Data Source
- **Provider**: OpenFoodFacts (world.openfoodfacts.org)
- **Database**: Open collaborative database with 3M+ products
- **Caching**: API responses cached for 1 hour
- **User-Agent**: CalTrack-App/1.0

## Features
- ✅ Clerk authentication middleware
- ✅ Barcode validation
- ✅ OpenFoodFacts integration
- ✅ Automatic serving size detection
- ✅ Fallback to 100g values
- ✅ Error handling with detailed messages
- ✅ Request caching (1 hour)
- ✅ Type-safe responses

## Usage Example

```typescript
// Client-side fetch
async function fetchNutritionData(barcode: string) {
  try {
    const response = await fetch(`/api/nutrition/${barcode}`);
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error fetching nutrition data:", error);
    throw error;
  }
}
```

## Rate Limiting
- OpenFoodFacts does not enforce strict rate limits
- Please be respectful and cache responses appropriately
- Current implementation: 1-hour cache per barcode

## Security
- All requests validated through Clerk middleware
- User ID extracted from session
- No API keys required (OpenFoodFacts is open)
- Path traversal protection via Next.js routing
- Input validation on barcode format
