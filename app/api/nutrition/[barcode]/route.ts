import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

interface OpenFoodFactsProduct {
  product_name?: string;
  product_name_en?: string;
  product_name_de?: string;
  product_name_fr?: string;
  product_name_it?: string;
  brands?: string;
  serving_size?: string;
  quantity?: string;
  countries_tags?: string[];
  nutriments?: {
    "energy-kcal_100g"?: number;
    "proteins_100g"?: number;
    "carbohydrates_100g"?: number;
    "fat_100g"?: number;
    "fiber_100g"?: number;
    "energy-kcal_serving"?: number;
    "proteins_serving"?: number;
    "carbohydrates_serving"?: number;
    "fat_serving"?: number;
    "fiber_serving"?: number;
  };
}

interface OpenFoodFactsResponse {
  status: number;
  status_verbose: string;
  product?: OpenFoodFactsProduct;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ barcode: string }> }
) {
  try {
    // Verify user is authenticated with Clerk
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized - Authentication required" },
        { status: 401 }
      );
    }

    // Get barcode from params
    const { barcode } = await params;

    if (!barcode) {
      return NextResponse.json(
        { error: "Barcode parameter is required" },
        { status: 400 }
      );
    }

    // Validate barcode format (basic validation)
    if (!/^\d+$/.test(barcode)) {
      return NextResponse.json(
        { error: "Invalid barcode format - must contain only digits" },
        { status: 400 }
      );
    }

    // Get user preferences from query params (optional)
    const searchParams = request.nextUrl.searchParams;
    const userCountry = searchParams.get("cc") || "ch"; // Default to Switzerland
    const userLanguage = searchParams.get("lc") || "de"; // Default to German
    
    // Fetch from OpenFoodFacts API with country-specific endpoint
    // Using world subdomain with fields parameter for better performance
    const openFoodFactsUrl = `https://world.openfoodfacts.org/api/v2/product/${barcode}`;
    
    const requestUrl = new URL(openFoodFactsUrl);
    // Request specific fields to reduce payload size and improve performance
    requestUrl.searchParams.set("fields", [
      "product_name",
      "product_name_en",
      "product_name_de", 
      "product_name_fr",
      "product_name_it",
      "brands",
      "serving_size",
      "quantity",
      "countries_tags",
      "nutriments"
    ].join(","));
    
    const response = await fetch(requestUrl.toString(), {
      headers: {
        "User-Agent": "CalTrack-App/1.0 (contact@caltrack.app)",
        "Accept": "application/json",
        "Accept-Language": `${userLanguage},en;q=0.9`, // Prefer user language, fallback to English
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Failed to fetch product data from OpenFoodFacts" },
        { status: 502 }
      );
    }

    const data: OpenFoodFactsResponse = await response.json();

    // Check if product was found
    if (data.status === 0 || !data.product) {
      return NextResponse.json(
        { 
          error: "Product not found in database",
          barcode: barcode,
          found: false 
        },
        { status: 404 }
      );
    }

    const product = data.product;
    const nutriments = product.nutriments || {};

    // Get the best product name based on user language preference
    const getLocalizedProductName = (product: OpenFoodFactsProduct, lang: string): string => {
      const nameMap: Record<string, string | undefined> = {
        de: product.product_name_de,
        fr: product.product_name_fr,
        it: product.product_name_it,
        en: product.product_name_en,
      };
      
      // Try user's preferred language, then English, then generic product_name
      return nameMap[lang] || product.product_name_en || product.product_name || "";
    };

    const productName = getLocalizedProductName(product, userLanguage);
    const fullName = [productName, product.brands]
      .filter(Boolean)
      .join(" - ") || "Unknown Product";

    // Prefer serving-based values, fall back to 100g values
    const servingSize = product.serving_size || product.quantity || "100g";
    const useServingValues = nutriments["energy-kcal_serving"] !== undefined;

    // Extract and normalize nutrition data
    const nutritionData = {
      productName: fullName,
      barcode: barcode,
      servingSize: servingSize,
      calories: Math.round(
        useServingValues
          ? nutriments["energy-kcal_serving"] || 0
          : nutriments["energy-kcal_100g"] || 0
      ),
      protein: Math.round(
        useServingValues
          ? nutriments["proteins_serving"] || 0
          : nutriments["proteins_100g"] || 0
      ),
      carbs: Math.round(
        useServingValues
          ? nutriments["carbohydrates_serving"] || 0
          : nutriments["carbohydrates_100g"] || 0
      ),
      fat: Math.round(
        useServingValues
          ? nutriments["fat_serving"] || 0
          : nutriments["fat_100g"] || 0
      ),
      fiber: Math.round(
        useServingValues
          ? nutriments["fiber_serving"] || 0
          : nutriments["fiber_100g"] || 0
      ),
      timestamp: Date.now(),
      found: true,
      countryTags: product.countries_tags || [],
      language: userLanguage,
    };

    // Return the normalized nutrition data
    return NextResponse.json(nutritionData, { status: 200 });
  } catch (error) {
    console.error("Error in nutrition API:", error);
    return NextResponse.json(
      { 
        error: "Internal server error",
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
