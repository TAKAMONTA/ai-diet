
import { stripe } from '@zoerai/integration';
import { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const signature = request.headers.get('stripe-signature');
    if (!signature) {
      return new Response('Missing stripe-signature header', { status: 400 });
    }

    const payload = await request.text();

    const result = await stripe.verifyWebhook({
      webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
      request: {
        payload,
        signature,
        webhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
      },
    });

    if (!result.success) {
      console.error('Webhook verification failed:', result.error);
      return new Response('Webhook verification failed', { status: 400 });
    }

    const event = result.data;

    if (!event) {
      console.error('Event data is missing');
      return new Response('Event data is missing', { status: 400 });
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const planId = session.metadata?.planId;

        console.log(`✅ Checkout completed for plan: ${planId}`);
        console.log(`Customer ID: ${session.customer}`);
        console.log(`Subscription ID: ${session.subscription}`);

        break;
      }

      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        console.log(`🔄 Subscription updated: ${subscription.id}`);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        console.log(`❌ Subscription canceled: ${subscription.id}`);
        break;
      }

      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        console.log(`💰 Payment succeeded for invoice: ${invoice.id}`);
        break;
      }

      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        console.log(`⚠️ Payment failed for invoice: ${invoice.id}`);
        break;
      }
    }

    return new Response('OK', { status: 200 });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return new Response(`Webhook error: ${error.message}`, { status: 500 });
  }
}
