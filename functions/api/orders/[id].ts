import {
  getParamString,
  isSafeId,
  isSafePublicUrl,
  jsonResponse,
  requireAdmin,
  timingSafeEqual,
} from '../../lib/auth';
import { mapOrderRow } from '../../lib/mappers';
import { CfPagesContext } from '../../lib/types';

const ALLOWED_ORDER_STATUSES = [
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Sedang Diproses',
  'Dikirim',
  'Selesai',
  'Bukti Ditolak',
  'Kedaluwarsa',
  'Menunggu Konfirmasi',
  'Sedang Dikemas',
  'Quality Control',
];

export async function onRequestGet(
  context: CfPagesContext<{ id: string }>
): Promise<Response> {
  const { env, request, params } = context;
  const orderId = getParamString(params.id).trim();
  if (!isSafeId(orderId)) {
    return jsonResponse({ error: 'ID pesanan tidak valid.' }, 400, request);
  }

  const row = await env.DB.prepare('SELECT * FROM orders WHERE id = ? LIMIT 1')
    .bind(orderId)
    .first<Record<string, unknown>>();
  if (!row) {
    return jsonResponse({ error: 'Pesanan tidak ditemukan.' }, 404, request);
  }

  const admin = await requireAdmin(request, env);
  if (!admin) {
    const url = new URL(request.url);
    const token = (
      request.headers.get('X-Order-Token') ||
      url.searchParams.get('token') ||
      ''
    ).trim();
    if (!timingSafeEqual(token, String(row.access_token || ''))) {
      return jsonResponse({ error: 'Akses pesanan ditolak.' }, 403, request);
    }
  }

  return jsonResponse({ order: mapOrderRow(row, false) }, 200, request);
}

export async function onRequestPatch(
  context: CfPagesContext<{ id: string }>
): Promise<Response> {
  const { env, request, params } = context;
  const orderId = getParamString(params.id).trim();
  if (!isSafeId(orderId)) {
    return jsonResponse({ error: 'ID pesanan tidak valid.' }, 400, request);
  }

  const existing = await env.DB.prepare('SELECT * FROM orders WHERE id = ? LIMIT 1')
    .bind(orderId)
    .first<Record<string, unknown>>();
  if (!existing) {
    return jsonResponse({ error: 'Pesanan tidak ditemukan.' }, 404, request);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Payload JSON tidak valid.' }, 400, request);
  }

  const admin = await requireAdmin(request, env);
  const nowIso = new Date().toISOString();

  if (admin) {
    const nextStatus = ALLOWED_ORDER_STATUSES.includes(String(body.status))
      ? String(body.status)
      : String(existing.status);
    const nextMethod = ['unselected', 'qris', 'bank'].includes(String(body.paymentMethod))
      ? String(body.paymentMethod)
      : String(existing.payment_method);
    const nextProofUrl =
      body.paymentProofUrl !== undefined
        ? String(body.paymentProofUrl).trim()
        : String(existing.payment_proof_url ?? '');
    if (nextProofUrl && !isSafePublicUrl(nextProofUrl)) {
      return jsonResponse({ error: 'URL bukti transfer tidak valid.' }, 400, request);
    }

    await env.DB.prepare(
      `UPDATE orders SET
        status = ?,
        payment_method = ?,
        payment_proof_url = ?,
        payment_proof_name = ?,
        payment_submitted_at = ?,
        tracking_number = ?,
        rejection_reason = ?,
        updated_at = ?
       WHERE id = ?`
    )
      .bind(
        nextStatus,
        nextMethod,
        nextProofUrl,
        body.paymentProofName !== undefined
          ? String(body.paymentProofName).trim().slice(0, 120)
          : String(existing.payment_proof_name ?? ''),
        body.paymentSubmittedAt !== undefined
          ? String(body.paymentSubmittedAt).trim().slice(0, 40)
          : String(existing.payment_submitted_at ?? ''),
        body.trackingNumber !== undefined
          ? String(body.trackingNumber).trim().slice(0, 80)
          : String(existing.tracking_number ?? ''),
        body.rejectionReason !== undefined
          ? String(body.rejectionReason).trim().slice(0, 300)
          : String(existing.rejection_reason ?? ''),
        nowIso,
        orderId
      )
      .run();
  } else {
    const token = (
      request.headers.get('X-Order-Token') ||
      String(body.accessToken ?? '')
    ).trim();
    if (!timingSafeEqual(token, String(existing.access_token || ''))) {
      return jsonResponse({ error: 'Token akses pesanan tidak valid.' }, 403, request);
    }

    const nextMethod = ['unselected', 'qris', 'bank'].includes(String(body.paymentMethod))
      ? String(body.paymentMethod)
      : String(existing.payment_method);
    const hasProof =
      body.paymentProofUrl !== undefined && String(body.paymentProofUrl).trim().length > 0;
    const nextProofUrl = hasProof
      ? String(body.paymentProofUrl).trim()
      : String(existing.payment_proof_url ?? '');
    if (nextProofUrl && !isSafePublicUrl(nextProofUrl)) {
      return jsonResponse({ error: 'URL bukti transfer tidak valid.' }, 400, request);
    }

    const currentStatus = String(existing.status);
    const canSubmitProof =
      hasProof &&
      ['Menunggu Pembayaran', 'Bukti Ditolak', 'Menunggu Verifikasi'].includes(
        currentStatus
      );
    const nextStatus = canSubmitProof ? 'Menunggu Verifikasi' : currentStatus;

    await env.DB.prepare(
      `UPDATE orders SET
        payment_method = ?,
        payment_proof_url = ?,
        payment_proof_name = ?,
        payment_submitted_at = ?,
        status = ?,
        updated_at = ?
       WHERE id = ?`
    )
      .bind(
        nextMethod,
        nextProofUrl,
        hasProof
          ? String(body.paymentProofName ?? '').trim().slice(0, 120)
          : String(existing.payment_proof_name ?? ''),
        hasProof ? nowIso : String(existing.payment_submitted_at ?? ''),
        nextStatus,
        nowIso,
        orderId
      )
      .run();
  }

  const updated = await env.DB.prepare('SELECT * FROM orders WHERE id = ? LIMIT 1')
    .bind(orderId)
    .first<Record<string, unknown>>();
  return jsonResponse({ order: updated ? mapOrderRow(updated, false) : null }, 200, request);
}
