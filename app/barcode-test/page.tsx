"use client";

import { useState } from "react";
import BarcodeScanner from "../components/BarcodeScanner";

interface ProductData {
  product_name?: string;
  brands?: string;
  quantity?: string;
  categories?: string;
  ingredients_text?: string;
  image_url?: string;
  nutriscore_grade?: string;
  nova_group?: string;
  ecoscore_grade?: string;
  nutriments?: {
    energy_100g?: number;
    fat_100g?: number;
    carbohydrates_100g?: number;
    proteins_100g?: number;
    salt_100g?: number;
  };
}

export default function BarcodeScannerTest() {
  const [scannedBarcode, setScannedBarcode] = useState<string>("");
  const [productData, setProductData] = useState<ProductData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const fetchProductData = async (barcode: string) => {
    setLoading(true);
    setError("");
    
    try {
      // Open Food Facts API endpoint
      const response = await fetch(
        `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`
      );
      
      const data = await response.json();
      
      if (data.status === 1 && data.product) {
        setProductData(data.product);
        setError("");
      } else {
        setError("Product not found in Open Food Facts database");
        setProductData(null);
      }
    } catch (err) {
      console.error("Error fetching product:", err);
      setError("Failed to fetch product data");
      setProductData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleScan = (barcode: string) => {
    console.log("Scanned barcode:", barcode);
    setScannedBarcode(barcode);
    fetchProductData(barcode);
  };

  const [manualBarcode, setManualBarcode] = useState("");

  const handleManualSubmit = () => {
    if (manualBarcode.trim()) {
      handleScan(manualBarcode.trim());
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-2 text-center">
          Barcode Scanner Test
        </h1>
        <p className="text-gray-600 mb-8 text-center">
          Scan a product barcode to get nutritional information from Open Food Facts
        </p>

        {/* Manual Input for Testing */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Manual Barcode Entry (for testing)</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
              placeholder="Enter barcode (e.g., 3017620422003)"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            />
            <button
              onClick={handleManualSubmit}
              className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              Test
            </button>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Try: 3017620422003 (Nutella) or 5449000000996 (Coca-Cola)
          </p>
        </div>

        {/* Scanner */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <h2 className="text-xl font-semibold mb-4">Camera Scanner</h2>
          <BarcodeScanner onScan={handleScan} />
        </div>

        {/* Scanned Barcode Display */}
        {scannedBarcode && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h3 className="text-lg font-semibold mb-2">Scanned Barcode:</h3>
            <p className="text-2xl font-mono text-blue-600">{scannedBarcode}</p>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="bg-white p-6 rounded-lg shadow-md mb-6 text-center">
            <p className="text-gray-600">Loading product data...</p>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-6 rounded-lg shadow-md mb-6">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {/* Product Data Display */}
        {productData && (
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold mb-4">Product Information</h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Product Image */}
              {productData.image_url && (
                <div className="flex justify-center items-start">
                  <img
                    src={productData.image_url}
                    alt={productData.product_name}
                    className="max-w-full h-auto rounded-lg shadow"
                  />
                </div>
              )}

              {/* Product Details */}
              <div className="space-y-4">
                {productData.product_name && (
                  <div>
                    <h3 className="font-semibold text-gray-700">Product Name:</h3>
                    <p className="text-lg">{productData.product_name}</p>
                  </div>
                )}

                {productData.brands && (
                  <div>
                    <h3 className="font-semibold text-gray-700">Brand:</h3>
                    <p>{productData.brands}</p>
                  </div>
                )}

                {productData.quantity && (
                  <div>
                    <h3 className="font-semibold text-gray-700">Quantity:</h3>
                    <p>{productData.quantity}</p>
                  </div>
                )}

                {productData.categories && (
                  <div>
                    <h3 className="font-semibold text-gray-700">Categories:</h3>
                    <p>{productData.categories}</p>
                  </div>
                )}

                {/* Scores */}
                <div className="flex gap-4 pt-2">
                  {productData.nutriscore_grade && (
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Nutri-Score</p>
                      <div className={`text-2xl font-bold uppercase px-3 py-1 rounded ${
                        productData.nutriscore_grade === 'a' ? 'bg-green-500' :
                        productData.nutriscore_grade === 'b' ? 'bg-lime-500' :
                        productData.nutriscore_grade === 'c' ? 'bg-yellow-500' :
                        productData.nutriscore_grade === 'd' ? 'bg-orange-500' :
                        'bg-red-500'
                      } text-white`}>
                        {productData.nutriscore_grade}
                      </div>
                    </div>
                  )}
                  
                  {productData.nova_group && (
                    <div className="text-center">
                      <p className="text-sm text-gray-600">NOVA Group</p>
                      <div className="text-2xl font-bold bg-blue-500 text-white px-3 py-1 rounded">
                        {productData.nova_group}
                      </div>
                    </div>
                  )}

                  {productData.ecoscore_grade && (
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Eco-Score</p>
                      <div className={`text-2xl font-bold uppercase px-3 py-1 rounded ${
                        productData.ecoscore_grade === 'a' ? 'bg-green-500' :
                        productData.ecoscore_grade === 'b' ? 'bg-lime-500' :
                        productData.ecoscore_grade === 'c' ? 'bg-yellow-500' :
                        productData.ecoscore_grade === 'd' ? 'bg-orange-500' :
                        'bg-red-500'
                      } text-white`}>
                        {productData.ecoscore_grade}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Nutrition Facts */}
            {productData.nutriments && (
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold text-lg mb-3">Nutrition Facts (per 100g)</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {productData.nutriments.energy_100g !== undefined && (
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Energy</p>
                      <p className="font-semibold">{productData.nutriments.energy_100g} kJ</p>
                    </div>
                  )}
                  {productData.nutriments.fat_100g !== undefined && (
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Fat</p>
                      <p className="font-semibold">{productData.nutriments.fat_100g} g</p>
                    </div>
                  )}
                  {productData.nutriments.carbohydrates_100g !== undefined && (
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Carbs</p>
                      <p className="font-semibold">{productData.nutriments.carbohydrates_100g} g</p>
                    </div>
                  )}
                  {productData.nutriments.proteins_100g !== undefined && (
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Protein</p>
                      <p className="font-semibold">{productData.nutriments.proteins_100g} g</p>
                    </div>
                  )}
                  {productData.nutriments.salt_100g !== undefined && (
                    <div className="bg-gray-50 p-3 rounded">
                      <p className="text-sm text-gray-600">Salt</p>
                      <p className="font-semibold">{productData.nutriments.salt_100g} g</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Ingredients */}
            {productData.ingredients_text && (
              <div className="mt-6 pt-6 border-t">
                <h3 className="font-semibold text-lg mb-2">Ingredients:</h3>
                <p className="text-gray-700 text-sm">{productData.ingredients_text}</p>
              </div>
            )}

            {/* Raw Data */}
            <details className="mt-6 pt-6 border-t">
              <summary className="cursor-pointer font-semibold text-gray-700 hover:text-black">
                View Raw JSON Data
              </summary>
              <pre className="mt-4 p-4 bg-gray-100 rounded overflow-x-auto text-xs">
                {JSON.stringify(productData, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </div>
    </div>
  );
}
