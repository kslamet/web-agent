"use client";

import { useState, useEffect } from "react";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import type { Product } from "../config";
import confetti from "canvas-confetti";

// CONFIG — set in Vercel environment variables, get from Stripe dashboard test mode
const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

type CheckoutFormProps = {
  clientSecret: string;
  product: Product;
  variant: string;
  onSuccess: () => void;
};

function PaymentForm({ product, variant, onSuccess }: Omit<CheckoutFormProps, "clientSecret">) {
  const stripe = useStripe();
  const elements = useElements();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!stripe || !elements) return;

    setIsProcessing(true);
    setError(null);

    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message || "Payment failed");
      setIsProcessing(false);
      return;
    }

    const { error: confirmError } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.href,
      },
      redirect: "if_required",
    });

    if (confirmError) {
      setError(confirmError.message || "Payment failed");
      setIsProcessing(false);
    } else {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { x: 0.85, y: 0.85 },
        colors: ["#10b981", "#059669", "#34d399", "#6ee7b7"],
      });
      onSuccess();
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Order summary */}
      <div className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg">
        <div className="text-xs">
          <span className="font-medium text-gray-900">{product.name}</span>
          <span className="text-gray-500"> · {variant}</span>
        </div>
        <span className="text-sm font-semibold text-gray-900">
          ${(product.price / 100).toFixed(2)}
        </span>
      </div>

      {/* Stripe PaymentElement */}
      <PaymentElement
        options={{
          layout: "tabs",
        }}
      />

      {/* Error */}
      {error && (
        <div className="px-3 py-2 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-xs text-red-700">{error}</p>
        </div>
      )}

      {/* Pay button */}
      <button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full py-2.5 bg-[#0A0F1E] text-white text-sm font-medium rounded-lg hover:bg-[#1a1f3e] disabled:opacity-50 transition-colors"
      >
        {isProcessing
          ? "Processing..."
          : `Pay $${(product.price / 100).toFixed(2)}`}
      </button>
    </form>
  );
}

export function CheckoutForm({
  clientSecret,
  product,
  variant,
  onSuccess,
}: CheckoutFormProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) return null;

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-3 shadow-sm">
      <Elements
        stripe={stripePromise}
        options={{
          clientSecret,
          appearance: {
            theme: "stripe",
            variables: {
              colorPrimary: "#0A0F1E",
              borderRadius: "8px",
              fontFamily: "system-ui, sans-serif",
              fontSizeBase: "13px",
              spacingUnit: "3px",
            },
          },
        }}
      >
        <PaymentForm
          product={product}
          variant={variant}
          onSuccess={onSuccess}
        />
      </Elements>
    </div>
  );
}
