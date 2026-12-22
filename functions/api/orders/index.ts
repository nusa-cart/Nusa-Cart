import {
  generateRandomHex,
  jsonResponse,
  parseJsonArray,
  requireAdmin,
  verifyFirebaseBearerToken,
} from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

export function mapOrderRow(row: Record<string, unknown>, includeToken = false) {
  const base: Record<string, unknown> = {
    id: String(row.id ?? ''),
    orderCode: String(row.order_code ?? ''),
    userId: String(row.user_id ?? 'guest'),
    productId: String(row.product_id ?? ''),
    productName: String(row.product_name ?? ''),
    carBrand: String(row.car_brand ?? ''),
    carModel: String(row.car_model ?? ''),
    carYear: String(row.car_year ?? ''),
    material: String(row.material ?? 'Polyester Standar'),
    color: String(row.color ?? ''),
    addOns: parseJsonArray<string>(row.add_ons_json),
    items: parseJsonArray<Record<string, unknown>>(row.items_json),
    quantity: Number(row.quantity ?? 1),
    subtotal: Number(row.subtotal ?? 0),
    shippingProvince: String(row.shipping_province ?? ''),
    shippingCity: String(row.shipping_city ?? ''),
    shippingDistrict: String(row.shipping_district ?? ''),
    shippingPostalCode: String(row.shipping_postal_code ?? ''),
    shippingZone: String(row.shipping_zone ?? ''),
    shippingCourier: String(row.shipping_courier ?? 'J&T'),
    shippingWeightKg: Number(row.shipping_weight_kg ?? 0),
    shippingCost: Number(row.shipping_cost ?? 0),
    totalPrice: Number(row.total_price ?? 0),
    customerName: String(row.customer_name ?? ''),
    customerPhone: String(row.customer_phone ?? ''),
    shippingAddress: String(row.shipping_address ?? ''),
    notes: String(row.notes ?? ''),
    paymentMethod: String(row.payment_method ?? 'unselected'),
    paymentProofUrl: String(row.payment_proof_url ?? ''),
    paymentProofName: String(row.payment_proof_name ?? ''),
    paymentSubmittedAt: String(row.payment_submitted_at ?? ''),
    paymentDeadlineIso: String(row.payment_deadline_iso ?? ''),
    trackingNumber: String(row.tracking_number ?? ''),
    rejectionReason: String(row.rejection_reason ?? ''),
    status: String(row.status ?? 'Menunggu Pembayaran'),
    createdAtIso: String(row.created_at ?? ''),
    updatedAtIso: String(row.updated_at ?? ''),
  };
  if (includeToken) {
    base.accessToken = String(row.access_token ?? '');
  }
  return base;
}

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return jsonResponse({ error: 'Akses ditolak. Khusus admin.' }, 401, request);
  }

  try {
    const { results } = await env.DB.prepare(
      'SELECT * FROM orders ORDER BY created_at DESC LIMIT 250'
    ).all<Record<string, unknown>>();
    return jsonResponse(
      { orders: results.map((r) => mapOrderRow(r, false)) },
      200,
      request
    );
  } catch {
    return jsonResponse({ error: 'Gagal memuat daftar pesanan.' }, 500, request);
  }
}

export async function onRequestPost(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Payload JSON tidak valid.' }, 400, request);
  }

  const customerName = String(body.customerName ?? '').trim().slice(0, 100);
  const customerPhone = String(body.customerPhone ?? '').trim().slice(0, 30);
  const shippingAddress = String(body.shippingAddress ?? '').trim().slice(0, 400);
  const productName = String(body.productName ?? '').trim().slice(0, 180);

  if (customerName.length < 2 || customerPhone.length < 8 || shippingAddress.length < 5 || !productName) {
    return jsonResponse(
      { error: 'Nama, nomor WhatsApp, alamat pengiriman, dan produk wajib diisi.' },
      400,
      request
    );
  }

  const quantity = Math.max(1, Math.min(50, Math.round(Number(body.quantity ?? 1) || 1)));
  const subtotal = Math.max(0, Math.min(200000000, Math.round(Number(body.subtotal ?? 0) || 0)));
  const shippingCost = Math.max(0, Math.min(20000000, Math.round(Number(body.shippingCost ?? 0) || 0)));
  const totalPrice = subtotal > 0 ? subtotal + shippingCost : Math.max(0, Math.round(Number(body.totalPrice ?? 0) || 0));
  const courier = body.shippingCourier === 'JNE' ? 'JNE' : 'J&T';

  const authUser = await verifyFirebaseBearerToken(request, env);
  const userId = authUser?.uid || 'guest';

  const year = new Date().getFullYear();
  const suffix = generateRandomHex(3).toUpperCase();
  const orderCode = `NSC-${year}-${suffix}`;
  const orderId = `${orderCode}_${generateRandomHex(6)}`;
  const accessToken = generateRandomHex(24);
  const nowIso = new Date().toISOString();
  const deadlineIso = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

  const items = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
  const addOns = Array.isArray(body.addOns)
    ? body.addOns.map((a) => String(a ?? '').trim().slice(0, 60)).filter(Boolean).slice(0, 10)
    : [];

  try {
    await env.DB.prepare(
      `INSERT INTO orders (
        id, order_code, user_id, access_token,
        product_id, product_name, car_brand, car_model, car_year,
        material, color, add_ons_json, items_json, quantity,
        subtotal, shipping_province, shipping_city, shipping_district,
        shipping_postal_code, shipping_zone, shipping_courier,
        shipping_weight_kg, shipping_cost, total_price,
        customer_name, customer_phone, shipping_address, notes,
        payment_method, payment_deadline_iso, status, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'unselected', ?, 'Menunggu Pembayaran', ?, ?
      )`
    )
      .bind(
        orderId,
        orderCode,
        userId,
        accessToken,
        String(body.productId ?? '').trim().slice(0, 80),
        productName,
        String(body.carBrand ?? '').trim().slice(0, 50),
        String(body.carModel ?? '').trim().slice(0, 80),
        String(body.carYear ?? '').trim().slice(0, 20),
        String(body.material ?? 'Polyester Standar').trim().slice(0, 40),
        String(body.color ?? '').trim().slice(0, 80),
        JSON.stringify(addOns),
        JSON.stringify(items),
        quantity,
        subtotal,
        String(body.shippingProvince ?? '').trim().slice(0, 80),
        String(body.shippingCity ?? '').trim().slice(0, 80),
        String(body.shippingDistrict ?? '').trim().slice(0, 80),
        String(body.shippingPostalCode ?? '').trim().slice(0, 12),
        String(body.shippingZone ?? '').trim().slice(0, 60),
        courier,
        Math.max(0, Math.min(200, Number(body.shippingWeightKg ?? 0) || 0)),
        shippingCost,
        totalPrice,
        customerName,
        customerPhone,
        shippingAddress,
        String(body.notes ?? '').trim().slice(0, 400),
        deadlineIso,
        nowIso,
        nowIso
      )
      .run();

    const saved = await env.DB.prepare('SELECT * FROM orders WHERE id = ? LIMIT 1')
      .bind(orderId)
      .first<Record<string, unknown>>();
    return jsonResponse(
      { order: saved ? mapOrderRow(saved, true) : null },
      201,
      request
    );
  } catch {
    return jsonResponse({ error: 'Gagal membuat pesanan baru.' }, 500, request);
  }
}
