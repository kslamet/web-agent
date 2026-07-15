import { NextResponse } from "next/server";
import Stripe from "stripe";

export const dynamic = "force-dynamic";

// CONFIG — set in Vercel environment variables, get from Stripe dashboard test mode
function getStripe() {
  return new Stripe(process.env.STRIPE_SECRET_KEY!, {
    apiVersion: "2025-02-24.acacia",
  });
}

const PRODUCTS: Record<string, { name: string; price: number }> = {
  prod_wireless_headphones: { name: "Wireless Headphones Pro", price: 7999 },
  prod_smart_watch: { name: "Smart Watch Ultra", price: 19999 },
  prod_portable_speaker: { name: "Portable Speaker Mini", price: 4999 },
  prod_phone_case: { name: "Premium Phone Case", price: 2999 },
};

export async function POST(req: Request) {
  try {
    const { productId, variant } = await req.json();

    const product = PRODUCTS[productId];
    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 400 }
      );
    }

    const stripe = getStripe();
    const paymentIntent = await stripe.paymentIntents.create({
      amount: product.price,
      currency: "usd",
      automatic_payment_methods: { enabled: true },
      metadata: {
        product_id: productId,
        product_name: product.name,
        variant: variant || "default",
      },
    });

    return NextResponse.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    const message =
      err instanceof Stripe.errors.StripeError
        ? err.message
        : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
