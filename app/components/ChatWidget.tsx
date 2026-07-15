"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useChat } from "ai/react";
import { CheckoutForm } from "./CheckoutForm";
import type { DemoConfig, Product } from "../config";

type ChatWidgetProps = {
  config: DemoConfig;
};

export function ChatWidget({ config }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isRunningDemo, setIsRunningDemo] = useState(false);
  const [checkoutState, setCheckoutState] = useState<{
    clientSecret: string;
    product: Product;
    variant: string;
  } | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const systemPrompt = config.systemPrompt.replace(
    "{{PRODUCT_INVENTORY}}",
    JSON.stringify(config.products, null, 2)
  );

  const { messages, setMessages, input, setInput, handleSubmit, isLoading, append } =
    useChat({
      api: "/api/chat",
      body: { systemPrompt },
      initialMessages: [
        {
          id: "opening",
          role: "assistant",
          content: config.openingMessage,
        },
      ],
      onFinish: (message) => {
        if (message.content.includes("[CHECKOUT_READY]")) {
          handleCheckoutReady();
        }
      },
    });

  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, checkoutState, scrollToBottom]);

  async function handleCheckoutReady() {
    const lastProduct = config.products[0];
    const lastVariant = lastProduct.variants[0];

    try {
      const res = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: lastProduct.id,
          variant: lastVariant,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to create payment");
      }

      const { clientSecret } = await res.json();
      setCheckoutState({ clientSecret, product: lastProduct, variant: lastVariant });
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          content: `Sorry, I couldn't set up checkout: ${err instanceof Error ? err.message : "Unknown error"}. Please try again.`,
        },
      ]);
    }
  }

  async function runDemo() {
    if (isRunningDemo) return;
    setIsRunningDemo(true);
    setCheckoutState(null);
    setPaymentSuccess(false);
    setMessages([
      { id: "opening", role: "assistant", content: config.openingMessage },
    ]);

    for (const turn of config.demoScript) {
      await new Promise((r) => setTimeout(r, 1000));

      if (turn.role === "user") {
        setMessages((prev) => [
          ...prev,
          { id: `demo-${Date.now()}`, role: "user", content: turn.content },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { id: `demo-${Date.now()}`, role: "assistant", content: turn.content },
        ]);

        if (turn.content.includes("[CHECKOUT_READY]")) {
          await new Promise((r) => setTimeout(r, 500));
          await handleCheckoutReady();
        }
      }
    }

    setIsRunningDemo(false);
  }

  function handlePaymentSuccess() {
    setPaymentSuccess(true);
    setCheckoutState(null);
  }

  function renderMessageContent(content: string) {
    return content.replace("[CHECKOUT_READY]", "").trim();
  }

  return (
    <>
      {/* Collapsed button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-[#0A0F1E] text-white shadow-lg hover:shadow-xl transition-all hover:scale-105 flex items-center justify-center"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
            <path d="M5 19l1 3 1-3 3-1-3-1-1-3-1 3-3 1 3 1z" />
          </svg>
          <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse-dot" />
        </button>
      )}

      {/* Expanded widget */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[360px] max-sm:w-[calc(100vw-16px)] max-sm:right-2 max-sm:bottom-0 max-sm:max-h-[70vh] h-[480px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/80">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-[#0A0F1E] flex items-center justify-center">
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                >
                  <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-gray-900">
                AI Assistant
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={runDemo}
                disabled={isRunningDemo}
                className="px-2.5 py-1 text-xs font-medium text-gray-600 bg-white border border-gray-200 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors"
              >
                ▶ Run Demo
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6L6 18M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-3 space-y-3"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-[#0A0F1E] text-white rounded-br-sm"
                      : "bg-gray-100 text-gray-800 rounded-bl-sm"
                  }`}
                >
                  {renderMessageContent(msg.content)}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-gray-100 px-4 py-3 rounded-xl rounded-bl-sm flex gap-1">
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot" />
                  <span className="w-1.5 h-1.5 bg-gray-400 rounded-full typing-dot" />
                </div>
              </div>
            )}

            {/* Checkout form */}
            {checkoutState && !paymentSuccess && (
              <div className="mt-2">
                <CheckoutForm
                  clientSecret={checkoutState.clientSecret}
                  product={checkoutState.product}
                  variant={checkoutState.variant}
                  onSuccess={handlePaymentSuccess}
                />
              </div>
            )}

            {/* Payment success */}
            {paymentSuccess && (
              <div className="flex justify-start">
                <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-xl space-y-1">
                  <div className="flex items-center gap-2">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      className="text-green-600"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="2"
                      />
                      <path
                        d="M8 12l2.5 2.5L16 9"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="text-sm font-semibold text-green-800">
                      Payment confirmed
                    </span>
                  </div>
                  <p className="text-xs text-gray-500">
                    You&apos;ll receive a confirmation shortly.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Input bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!input.trim() || isLoading || isRunningDemo) return;
              handleSubmit(e);
            }}
            className="px-4 py-3 border-t border-gray-100 bg-white"
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about our products..."
                disabled={isLoading || isRunningDemo}
                className="flex-1 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent disabled:opacity-50 placeholder:text-gray-400"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading || isRunningDemo}
                className="p-2 bg-[#0A0F1E] text-white rounded-lg disabled:opacity-30 hover:bg-gray-800 transition-colors"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
