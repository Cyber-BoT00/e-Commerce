import { NextResponse } from 'next/server';
import { google } from 'googleapis';
import { Readable } from 'stream';

function makeSafeFolderName(rawLabel: string) {
  const datePrefix = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const cleanTitle = rawLabel
    .trim()
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50);

  return cleanTitle ? `${datePrefix}__${cleanTitle}` : `${datePrefix}__Untitled-Listing`;
}

async function getOrCreateFolder(
  drive: ReturnType<typeof google.drive>,
  parentFolderId: string | undefined,
  folderName: string
): Promise<string | undefined> {
  const escapedName = folderName.replace(/'/g, "\\'");
  const parentQuery = parentFolderId ? ` and '${parentFolderId}' in parents` : '';

  const existing = await drive.files.list({
    q: `mimeType = 'application/vnd.google-apps.folder' and name = '${escapedName}' and trashed = false${parentQuery}`,
    fields: 'files(id, name)',
    spaces: 'drive',
    pageSize: 1,
  });

  if (existing.data.files?.[0]?.id) {
    return existing.data.files[0].id;
  }

  const created = await drive.files.create({
    requestBody: {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: parentFolderId ? [parentFolderId] : undefined,
    },
    fields: 'id',
  });

  return created.data.id || parentFolderId;
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const rawLabel = (formData.get('label') as string | null) || '';
    const existingFolderId = (formData.get('folderId') as string | null) || '';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;
    const rootFolderId = process.env.GOOGLE_DRIVE_FOLDER_ID;

    if (!clientId || !clientSecret || !refreshToken) {
      return NextResponse.json(
        { error: 'Missing Google OAuth credentials in environment variables' },
        { status: 500 }
      );
    }

    const oauth2Client = new google.auth.OAuth2(clientId, clientSecret);
    oauth2Client.setCredentials({ refresh_token: refreshToken });
    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    const folderName = makeSafeFolderName(rawLabel);

    // Always place inside a dedicated product subfolder (reuse folderId if already created for this listing)
    const targetFolderId = existingFolderId
      ? existingFolderId
      : await getOrCreateFolder(drive, rootFolderId, folderName);

    const ext = file.name.includes('.') ? file.name.split('.').pop() : 'jpg';
    const safeExt = (ext || 'jpg').replace(/[^a-zA-Z0-9]/g, '');
    const slug = rawLabel
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40) || 'listing-media';

    const uniqueName = `${slug}__${Date.now()}.${safeExt}`;

    const arrayBuffer = await file.arrayBuffer();
    const stream = Readable.from(Buffer.from(arrayBuffer));

    const driveRes = await drive.files.create({
      requestBody: {
        name: uniqueName,
        parents: targetFolderId ? [targetFolderId] : undefined,
      },
      media: {
        mimeType: file.type || 'application/octet-stream',
        body: stream,
      },
      fields: 'id, name, mimeType',
    });

    const fileId = driveRes.data.id;
    if (!fileId) {
      return NextResponse.json({ error: 'Drive did not return a file ID' }, { status: 500 });
    }

    return NextResponse.json(
      {
        fileId,
        name: driveRes.data.name,
        mimeType: driveRes.data.mimeType,
        folderId: targetFolderId,
        folderName,
        url: `/api/media/${fileId}`,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Upload failed';
    console.error('Upload error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}