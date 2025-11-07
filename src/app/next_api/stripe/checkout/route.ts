
import { stripe } from '@zoerai/integration';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { planId } = body;

    let amount = 0;
    let productName = '';

    if (planId === 'supporter') {
      amount = 100;
      productName = '開発者を応援プラン';
    } else if (planId === 'premium') {
      amount = 980;
      productName = 'プレミアムプラン';
    } else {
      return Response.json(
        { success: false, error: 'Invalid plan ID' },
        { status: 400 }
      );
    }

    const result = await stripe.createCheckoutSession({
      stripeKey: process.env.STRIPE_SECRET_KEY!,
      request: {
        mode: 'subscription',
        lineItems: [
          {
            priceData: {
              currency: 'jpy',
              unitAmount: amount,
              productData: {
                name: productName,
                description: `${productName}の月額サブスクリプション`,
              },
              recurring: {
                interval: 'month',
              },
            },
            quantity: 1,
          },
        ],
        successUrl: `${process.env.NEXT_PUBLIC_APP_URL}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/subscription/cancel`,
        metadata: {
          planId: planId,
        },
      },
    });

    if (!result.success || !result.data) {
      return Response.json(
        { success: false, error: result.error || 'Failed to create checkout session' },
        { status: 500 }
      );
    }

    return Response.json({
      success: true,
      sessionId: result.data.id,
      url: result.data.url,
    });
  } catch (error: any) {
    console.error('Checkout error:', error);
    return Response.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
