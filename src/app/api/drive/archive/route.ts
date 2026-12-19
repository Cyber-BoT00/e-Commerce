import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import { Readable } from 'stream';

function formatIST(dateInput?: string | Date | null) {
  if (!dateInput) return 'N/A';
  return new Date(dateInput).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    dateStyle: 'full',
    timeStyle: 'medium',
  });
}

function makeSafeFolderName(title: string) {
  const datePrefix = new Date().toISOString().slice(0, 10);
  const cleanTitle = (title || '')
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50);

  return cleanTitle ? `${datePrefix}__${cleanTitle}` : `${datePrefix}__Untitled-Listing`;
}

async function upsertTextFile(
  drive: ReturnType<typeof google.drive>,
  folderId: string | undefined,
  fileName: string,
  mimeType: string,
  content: string
) {
  const escaped = fileName.replace(/'/g, "\\'");
  const parentQuery = folderId ? ` and '${folderId}' in parents` : '';

  const existing = await drive.files.list({
    q: `name = '${escaped}' and trashed = false${parentQuery}`,
    fields: 'files(id)',
    spaces: 'drive',
    pageSize: 1,
  });

  const stream = Readable.from(Buffer.from(content, 'utf-8'));

  if (existing.data.files?.[0]?.id) {
    await drive.files.update({
      fileId: existing.data.files[0].id,
      media: { mimeType, body: stream },
    });
    return existing.data.files[0].id;
  }

  const created = await drive.files.create({
    requestBody: {
      name: fileName,
      parents: folderId ? [folderId] : undefined,
    },
    media: { mimeType, body: stream },
    fields: 'id',
  });

  return created.data.id;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { folderId: incomingFolderId, product } = body;

    if (!product || !product.title) {
      return NextResponse.json({ error: 'Product data is required' }, { status: 400 });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
    const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

    if (!clientId || !clientSecret || !refreshToken) {
      return NextResponse.json({ error: 'Missing Google OAuth credentials' }, { status: 500 });
    }

    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: refreshToken });
    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    const folderName = makeSafeFolderName(product.title);
    let targetFolderId: string | undefined = incomingFolderId || undefined;

    // If an untitled folder was created earlier, rename it to match the final product title
    if (targetFolderId) {
      await drive.files.update({
        fileId: targetFolderId,
        requestBody: { name: folderName },
      });
    } else {
      const created = await drive.files.create({
        requestBody: {
          name: folderName,
          mimeType: 'application/vnd.google-apps.folder',
          parents: rootFolderId ? [rootFolderId] : undefined,
        },
        fields: 'id',
      });
      targetFolderId = created.data.id || rootFolderId;
    }

    const discount =
      product.compare_at_price && product.compare_at_price > product.base_price
        ? Math.round(((product.compare_at_price - product.base_price) / product.compare_at_price) * 100)
        : 0;

    const txtLines = [
      '====================================================',
      '               SHEFINDS LISTING ARCHIVE             ',
      '====================================================',
      `Saved At (IST)    : ${formatIST(new Date())}`,
      `Product ID        : ${product.id || 'N/A'}`,
      `Title             : ${product.title}`,
      `Brand             : ${product.brand || 'N/A'}`,
      `Category          : ${product.category || 'N/A'}`,
      `Sub-Category      : ${product.sub_category || 'N/A'}`,
      `Source Platform   : ${product.source_platform || 'N/A'}`,
      `Status            : ${product.is_active ? 'Active' : 'Hidden'}`,
      '----------------------------------------------------',
      'PRICING & INVENTORY',
      `Selling Price     : Rs. ${product.base_price}`,
      `MRP               : ${product.compare_at_price ? `Rs. ${product.compare_at_price}` : 'N/A'}`,
      `Discount          : ${discount}%`,
      `Stock Count       : ${product.stock_count ?? 'N/A'}`,
      `Expires At (IST)  : ${formatIST(product.expires_at)}`,
      '----------------------------------------------------',
      'SHIPPING & POLICIES',
      `Delivery Estimate : ${product.delivery_estimate || 'N/A'}`,
      `Return Policy     : ${product.return_policy || 'N/A'}`,
      `Warranty          : ${product.warranty || 'N/A'}`,
      `Origin Country    : ${product.origin_country || 'India'}`,
      '----------------------------------------------------',
      'DESCRIPTION',
      product.description || 'N/A',
      '----------------------------------------------------',
      'KEY HIGHLIGHTS',
      ...(Array.isArray(product.highlights) && product.highlights.length > 0
        ? product.highlights.map((h: string, i: number) => `  ${i + 1}. ${h}`)
        : ['  None']),
      '----------------------------------------------------',
      'SPECIFICATIONS',
      ...(product.specifications && Object.keys(product.specifications).length > 0
        ? Object.entries(product.specifications).map(([k, v]) => `  - ${k}: ${v}`)
        : ['  None']),
      '----------------------------------------------------',
      'VARIANTS',
      ...(Array.isArray(product.variants) && product.variants.length > 0
        ? product.variants.map(
            (v: any, i: number) =>
              `  ${i + 1}. ${v.label} | Rs. ${v.price} (MRP: ${v.compareAt || 'N/A'}) | Stock: ${v.stock}`
          )
        : ['  None']),
      '----------------------------------------------------',
      'MEDIA FILES (PERMANENT DRIVE RECORD)',
      ...(Array.isArray(product.media) && product.media.length > 0
        ? product.media.map(
            (m: any, i: number) => `  ${i + 1}. [${m.type}] fileId: ${m.fileId}`
          )
        : ['  No media uploaded']),
      '====================================================',
    ].join('\n');

    await upsertTextFile(drive, targetFolderId, 'listing-details.txt', 'text/plain', txtLines);
    await upsertTextFile(
      drive,
      targetFolderId,
      'listing-backup.json',
      'application/json',
      JSON.stringify(
        {
          archivedAtIST: formatIST(new Date()),
          folderName,
          ...product,
        },
        null,
        2
      )
    );

    return NextResponse.json({ ok: true, folderId: targetFolderId, folderName }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Archive failed';
    console.error('Drive archive error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}