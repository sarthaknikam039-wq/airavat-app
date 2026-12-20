import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';

export async function POST(req: Request) {
  try {
    const { orderId } = await req.json();
    if (!orderId) {
      return NextResponse.json({ paid: false, error: 'No orderId' }, { status: 400 });
    }

    const razorpay = new Razorpay({
      key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
      key_secret: process.env.RAZORPAY_KEY_SECRET || '',
    });

    const payments = await razorpay.orders.fetchPayments(orderId);
    const successPayment = payments.items?.find(
      (p: any) => p.status === 'captured' || p.status === 'authorized'
    );

    if (successPayment) {
      return NextResponse.json({
        paid: true,
        paymentId: successPayment.id,
        orderId,
      });
    }

    return NextResponse.json({ paid: false });
  } catch (err: any) {
    return NextResponse.json({ paid: false, error: err.message }, { status: 500 });
  }
}