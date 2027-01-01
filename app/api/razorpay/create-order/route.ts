import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { AIRAVAT_ALL_20_SERVICES } from '../../../servicesdata';

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const serviceId = String(body?.serviceId || '').trim();
    const gender = String(body?.gender || '').trim().toLowerCase();
    const category = String(body?.category || '').trim().toLowerCase();

    if (!serviceId) {
      return NextResponse.json(
        { error: 'Service is required.' },
        { status: 400 }
      );
    }

    const service = AIRAVAT_ALL_20_SERVICES.find(
      (item: any) => String(item.id) === serviceId
    );

    if (!service) {
      return NextResponse.json(
        { error: 'Invalid service selected.' },
        { status: 400 }
      );
    }

    const isDemoMode =
      process.env.NEXT_PUBLIC_DEMO_MODE === 'true' ||
      Boolean((service as any).isDemo);

    const serviceFee = isDemoMode
      ? 0
      : Number(service.airavatFee ?? service.ourFee ?? 50);

    const govtFee = isDemoMode
      ? 0
      : service.hasDynamicFee && typeof service.calcGovtFee === 'function'
        ? Number(service.calcGovtFee(gender, category))
        : Number(service.baseGovtFee ?? service.govtFee ?? 0);

    const totalFee = govtFee + serviceFee;

    if (
      !Number.isFinite(serviceFee) ||
      !Number.isFinite(govtFee) ||
      !Number.isFinite(totalFee)
    ) {
      return NextResponse.json(
        { error: 'Invalid service fee configuration.' },
        { status: 400 }
      );
    }

    if (totalFee <= 0) {
      if (!isDemoMode) {
        return NextResponse.json(
          { error: 'Invalid service fee configuration.' },
          { status: 400 }
        );
      }

      const demoOrderId = `demo_${Date.now()}`;

      return NextResponse.json({
        success: true,
        demo: true,
        id: demoOrderId,
        orderId: demoOrderId,
        order_id: demoOrderId,
        amount: 0,
        currency: 'INR',
        govtFee: 0,
        serviceFee: 0,
        totalFee: 0,
      });
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      console.error('Razorpay environment variables are missing.');

      return NextResponse.json(
        { error: 'Payment gateway is not configured.' },
        { status: 500 }
      );
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: Math.round(totalFee * 100),
      currency: 'INR',
      receipt: `ARV_${Date.now()}`,
    });

    return NextResponse.json({
      success: true,
      id: order.id,
      orderId: order.id,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      govtFee,
      serviceFee,
      totalFee,
    });
  } catch (error: any) {
    console.error('Razorpay Order Error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error?.message || 'Failed to create Razorpay order.',
      },
      { status: 500 }
    );
  }
}