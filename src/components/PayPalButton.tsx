'use client';

import { useEffect, useRef, useState } from 'react';

// PayPal Sandbox Client ID（测试用，上线时替换为正式 ID）
const PAYPAL_CLIENT_ID = 'sb';

interface PayPalButtonProps {
  amount: string;
  onSuccess: () => void;
  onError: (err: string) => void;
}

declare global {
  interface Window {
    paypal?: {
      Buttons: (config: {
        style?: Record<string, string>;
        createOrder: (_data: unknown, actions: { order: { create: (order: { purchase_units: { amount: { value: string; currency_code: string } }[] }) => Promise<string> } }) => Promise<string>;
        onApprove: (_data: unknown, actions: { order: { capture: () => Promise<{ status: string }> } }) => Promise<void>;
        onError: (err: Error) => void;
      }) => { render: (el: HTMLElement) => Promise<void> };
    };
  }
}

export default function PayPalButton({ amount, onSuccess, onError }: PayPalButtonProps) {
  const paypalRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  // 加载 PayPal JS SDK
  useEffect(() => {
    if (document.querySelector('script[data-paypal-sdk]')) {
      setLoaded(true);
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&currency=USD`;
    script.setAttribute('data-paypal-sdk', 'true');
    script.onload = () => setLoaded(true);
    script.onerror = () => onError('Failed to load PayPal SDK');
    document.body.appendChild(script);
  }, [onError]);

  // SDK 加载完后渲染按钮
  useEffect(() => {
    if (!loaded || !paypalRef.current || !window.paypal) return;

    // 清空之前的按钮（防止重复渲染）
    paypalRef.current.innerHTML = '';

    window.paypal.Buttons({
      style: {
        layout: 'vertical',
        color: 'gold',
        shape: 'rect',
        label: 'pay',
      },
      createOrder: (_data: unknown, actions: { order: { create: (order: { purchase_units: { amount: { value: string; currency_code: string } }[] }) => Promise<string> } }) => {
        return actions.order.create({
          purchase_units: [{
            amount: {
              value: amount,
              currency_code: 'USD',
            },
          }],
        });
      },
      onApprove: async (_data: unknown, actions: { order: { capture: () => Promise<{ status: string }> } }) => {
        const order = await actions.order.capture();
        if (order.status === 'COMPLETED') {
          onSuccess();
        } else {
          onError('Payment was not completed');
        }
      },
      onError: (err: Error) => {
        onError(err.message || 'Payment failed');
      },
    }).render(paypalRef.current);
  }, [loaded, amount, onSuccess, onError]);

  return (
    <div>
      <div ref={paypalRef} className="min-h-[50px]" />
      {!loaded && (
        <div className="flex items-center justify-center py-4 text-sm text-zinc-400">
          Loading payment options...
        </div>
      )}
    </div>
  );
}
