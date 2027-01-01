import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const orderId = String(body?.orderId || '').trim();

    if (!orderId || !/^order_[A-Za-z0-9]+$/.test(orderId)) {
      return NextResponse.json(
        { paid: false, error: 'Invalid orderId' },
        { status: 400 }
      );
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { paid: false, error: 'Payment verification is not configured.' },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.fetch(orderId);
    const payments = await razorpay.orders.fetchPayments(orderId);

    const capturedPayment = payments.items?.find(
      (payment: any) =>
        payment.status === 'captured' &&
        String(payment.order_id) === orderId &&
        Number(payment.amount) === Number(order.amount) &&
        payment.currency === order.currency
    );

    if (!capturedPayment) {
      return NextResponse.json({ paid: false, orderId });
    }

    return NextResponse.json({
      paid: true,
      paymentId: capturedPayment.id,
      orderId,
      amount: capturedPayment.amount,
      currency: capturedPayment.currency,
      status: capturedPayment.status,
    });
  } catch (err) {
    console.error('Razorpay check-order error:', err);

    return NextResponse.json(
      { paid: false, error: 'Unable to verify payment.' },
      { status: 500 }
    );
  }
}