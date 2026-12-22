import {
  isSafePublicUrl,
  jsonResponse,
  parseJsonArray,
  requireAdmin,
} from '../../lib/auth';
import { CfPagesContext } from '../../lib/types';

function mapSettingsRow(row: Record<string, unknown>) {
  return {
    brandName: String(row.brand_name ?? 'Nuscart'),
    companyName: String(row.company_name ?? 'PT Nusacart Asri Niaga'),
    domain: String(row.domain ?? 'Nuscart.com'),
    tagline: String(row.tagline ?? ''),
    faviconUrl: String(row.favicon_url ?? ''),
    headerLogoUrl: String(row.header_logo_url ?? ''),
    headerLogoMode: String(row.header_logo_mode ?? 'both'),
    footerLogoUrl: String(row.footer_logo_url ?? ''),
    footerDescription: String(row.footer_description ?? ''),
    homeTitle: String(row.home_title ?? ''),
    homeMetaDescription: String(row.home_meta_description ?? ''),
    catalogTitle: String(row.catalog_title ?? ''),
    catalogMetaDescription: String(row.catalog_meta_description ?? ''),
    articlesTitle: String(row.articles_title ?? ''),
    articlesMetaDescription: String(row.articles_meta_description ?? ''),
    ogImageUrl: String(row.og_image_url ?? ''),
    keywords: String(row.keywords ?? ''),
    whatsappDisplay: String(row.whatsapp_display ?? ''),
    whatsappIntl: String(row.whatsapp_intl ?? ''),
    email: String(row.email ?? ''),
    address: String(row.address ?? ''),
    hours: String(row.hours ?? ''),
    qrisImageUrl: String(row.qris_image_url ?? ''),
    qrisMerchantName: String(row.qris_merchant_name ?? ''),
    bankName: String(row.bank_name ?? ''),
    bankAccountNumber: String(row.bank_account_number ?? ''),
    bankAccountHolder: String(row.bank_account_holder ?? ''),
    bankName2: String(row.bank_name_2 ?? ''),
    bankAccountNumber2: String(row.bank_account_number_2 ?? ''),
    bankAccountHolder2: String(row.bank_account_holder_2 ?? ''),
    paymentInstructionsNote: String(row.payment_instructions_note ?? ''),
    shippingOrigin: String(row.shipping_origin ?? ''),
    weightPolyesterStandar: Number(row.weight_polyester_standar ?? 1.5),
    weightPolyesterPremium: Number(row.weight_polyester_premium ?? 2.0),
    weightTaslan: Number(row.weight_taslan ?? 2.5),
    shippingRates: parseJsonArray<Record<string, unknown>>(row.shipping_rates_json),
    updatedAt: String(row.updated_at ?? ''),
  };
}

export async function onRequestGet(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  try {
    const row = await env.DB.prepare("SELECT * FROM site_settings WHERE id = 'default' LIMIT 1").first<
      Record<string, unknown>
    >();
    return jsonResponse({ settings: row ? mapSettingsRow(row) : null }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal memuat pengaturan website.' }, 500, request);
  }
}

export async function onRequestPut(context: CfPagesContext): Promise<Response> {
  const { env, request } = context;
  const admin = await requireAdmin(request, env);
  if (!admin) {
    return jsonResponse({ error: 'Akses ditolak. Khusus admin.' }, 401, request);
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return jsonResponse({ error: 'Payload JSON tidak valid.' }, 400, request);
  }

  const urlsToCheck = [
    String(body.faviconUrl ?? ''),
    String(body.headerLogoUrl ?? ''),
    String(body.footerLogoUrl ?? ''),
    String(body.ogImageUrl ?? ''),
    String(body.qrisImageUrl ?? ''),
  ];
  if (urlsToCheck.some((u) => !isSafePublicUrl(u))) {
    return jsonResponse({ error: 'Salah satu URL gambar pengaturan tidak valid.' }, 400, request);
  }

  const logoMode = ['text', 'image', 'both'].includes(String(body.headerLogoMode))
    ? String(body.headerLogoMode)
    : 'both';
  const clampWeight = (val: unknown, fallback: number) => {
    const n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(0.2, Math.min(20, Math.round(n * 10) / 10));
  };
  const shippingRates = Array.isArray(body.shippingRates) ? body.shippingRates.slice(0, 15) : [];

  try {
    await env.DB.prepare(
      `INSERT INTO site_settings (
        id, brand_name, company_name, domain, tagline,
        favicon_url, header_logo_url, header_logo_mode, footer_logo_url,
        footer_description, home_title, home_meta_description,
        catalog_title, catalog_meta_description, articles_title,
        articles_meta_description, og_image_url, keywords,
        whatsapp_display, whatsapp_intl, email, address, hours,
        qris_image_url, qris_merchant_name,
        bank_name, bank_account_number, bank_account_holder,
        bank_name_2, bank_account_number_2, bank_account_holder_2,
        payment_instructions_note, shipping_origin,
        weight_polyester_standar, weight_polyester_premium, weight_taslan,
        shipping_rates_json, updated_at
      ) VALUES (
        'default', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )
      ON CONFLICT(id) DO UPDATE SET
        brand_name = excluded.brand_name,
        company_name = excluded.company_name,
        domain = excluded.domain,
        tagline = excluded.tagline,
        favicon_url = excluded.favicon_url,
        header_logo_url = excluded.header_logo_url,
        header_logo_mode = excluded.header_logo_mode,
        footer_logo_url = excluded.footer_logo_url,
        footer_description = excluded.footer_description,
        home_title = excluded.home_title,
        home_meta_description = excluded.home_meta_description,
        catalog_title = excluded.catalog_title,
        catalog_meta_description = excluded.catalog_meta_description,
        articles_title = excluded.articles_title,
        articles_meta_description = excluded.articles_meta_description,
        og_image_url = excluded.og_image_url,
        keywords = excluded.keywords,
        whatsapp_display = excluded.whatsapp_display,
        whatsapp_intl = excluded.whatsapp_intl,
        email = excluded.email,
        address = excluded.address,
        hours = excluded.hours,
        qris_image_url = excluded.qris_image_url,
        qris_merchant_name = excluded.qris_merchant_name,
        bank_name = excluded.bank_name,
        bank_account_number = excluded.bank_account_number,
        bank_account_holder = excluded.bank_account_holder,
        bank_name_2 = excluded.bank_name_2,
        bank_account_number_2 = excluded.bank_account_number_2,
        bank_account_holder_2 = excluded.bank_account_holder_2,
        payment_instructions_note = excluded.payment_instructions_note,
        shipping_origin = excluded.shipping_origin,
        weight_polyester_standar = excluded.weight_polyester_standar,
        weight_polyester_premium = excluded.weight_polyester_premium,
        weight_taslan = excluded.weight_taslan,
        shipping_rates_json = excluded.shipping_rates_json,
        updated_at = excluded.updated_at`
    )
      .bind(
        String(body.brandName ?? 'Nuscart').trim().slice(0, 60),
        String(body.companyName ?? 'PT Nusacart Asri Niaga').trim().slice(0, 100),
        String(body.domain ?? 'Nuscart.com').trim().slice(0, 80),
        String(body.tagline ?? '').trim().slice(0, 160),
        String(body.faviconUrl ?? '').trim(),
        String(body.headerLogoUrl ?? '').trim(),
        logoMode,
        String(body.footerLogoUrl ?? '').trim(),
        String(body.footerDescription ?? '').trim().slice(0, 400),
        String(body.homeTitle ?? '').trim().slice(0, 120),
        String(body.homeMetaDescription ?? '').trim().slice(0, 300),
        String(body.catalogTitle ?? '').trim().slice(0, 120),
        String(body.catalogMetaDescription ?? '').trim().slice(0, 300),
        String(body.articlesTitle ?? '').trim().slice(0, 120),
        String(body.articlesMetaDescription ?? '').trim().slice(0, 300),
        String(body.ogImageUrl ?? '').trim(),
        String(body.keywords ?? '').trim().slice(0, 300),
        String(body.whatsappDisplay ?? '').trim().slice(0, 30),
        String(body.whatsappIntl ?? '').trim().slice(0, 25),
        String(body.email ?? '').trim().slice(0, 120),
        String(body.address ?? '').trim().slice(0, 300),
        String(body.hours ?? '').trim().slice(0, 100),
        String(body.qrisImageUrl ?? '').trim(),
        String(body.qrisMerchantName ?? '').trim().slice(0, 100),
        String(body.bankName ?? '').trim().slice(0, 60),
        String(body.bankAccountNumber ?? '').trim().slice(0, 40),
        String(body.bankAccountHolder ?? '').trim().slice(0, 100),
        String(body.bankName2 ?? '').trim().slice(0, 60),
        String(body.bankAccountNumber2 ?? '').trim().slice(0, 40),
        String(body.bankAccountHolder2 ?? '').trim().slice(0, 100),
        String(body.paymentInstructionsNote ?? '').trim().slice(0, 300),
        String(body.shippingOrigin ?? '').trim().slice(0, 120),
        clampWeight(body.weightPolyesterStandar, 1.5),
        clampWeight(body.weightPolyesterPremium, 2.0),
        clampWeight(body.weightTaslan, 2.5),
        JSON.stringify(shippingRates),
        new Date().toISOString()
      )
      .run();

    const saved = await env.DB.prepare("SELECT * FROM site_settings WHERE id = 'default' LIMIT 1").first<
      Record<string, unknown>
    >();
    return jsonResponse({ settings: saved ? mapSettingsRow(saved) : null }, 200, request);
  } catch {
    return jsonResponse({ error: 'Gagal menyimpan pengaturan website.' }, 500, request);
  }
}
