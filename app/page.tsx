"use client";

import { useState } from "react";
import { ChatWidget } from "./components/ChatWidget";
import { DEMO_CONFIG } from "./config";

export default function Home() {
  const { products } = DEMO_CONFIG;
  const featured = products[0];
  const [selectedVariant, setSelectedVariant] = useState(featured.variants[0]);

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="text-xl font-bold text-gray-900">Brand</div>
            <div className="hidden sm:flex items-center gap-8">
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                Products
              </a>
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                About
              </a>
              <a href="#" className="text-sm text-gray-600 hover:text-gray-900">
                Support
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero — Featured Product */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div
            className="aspect-square rounded-2xl"
            style={{
              background: `linear-gradient(135deg, ${featured.imageColor}, ${featured.imageColor}88, #e5e7eb)`,
            }}
          />
          <div className="space-y-6">
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900">
              {featured.name}
            </h1>
            <p className="text-2xl font-semibold text-gray-900">
              ${(featured.price / 100).toFixed(2)}
            </p>
            <p className="text-gray-600 text-lg leading-relaxed">
              {featured.description}
            </p>
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700">
                Variant
              </label>
              <div className="flex flex-wrap gap-2">
                {featured.variants.map((variant) => (
                  <button
                    key={variant}
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                      selectedVariant === variant
                        ? "border-gray-900 bg-gray-900 text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
            <button className="px-8 py-3 bg-gray-900 text-white font-medium rounded-lg hover:bg-gray-800 transition-colors">
              Add to Cart
            </button>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">All Products</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div
                className="aspect-square"
                style={{
                  background: `linear-gradient(135deg, ${product.imageColor}, ${product.imageColor}88, #e5e7eb)`,
                }}
              />
              <div className="p-4 space-y-2">
                <h3 className="font-semibold text-gray-900">{product.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">
                  {product.description}
                </p>
                <p className="font-semibold text-gray-900">
                  ${(product.price / 100).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Chat Widget */}
      <ChatWidget config={DEMO_CONFIG} />
    </div>
  );
}
