import { parseJsonArray } from './auth';

export function mapOrderRow(
  row: Record<string, unknown>,
  includeToken = false
): Record<string, unknown> {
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
