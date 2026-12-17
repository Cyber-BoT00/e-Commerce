import { NextRequest, NextResponse } from 'next/server';
import { google } from 'googleapis';

function getDriveClient() {
  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET
  );
  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
  });
  return google.drive({ version: 'v3', auth: oauth2Client });
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ fileId: string }> }
) {
  try {
    const { fileId } = await params;
    const drive = getDriveClient();

    const meta = await drive.files.get({ fileId, fields: 'mimeType' });
    const fileRes = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'arraybuffer' }
    );

    return new NextResponse(fileRes.data as ArrayBuffer, {
      headers: {
        'Content-Type': meta.data.mimeType || 'image/jpeg',
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  } catch (err) {
    console.error('Media proxy error:', err);
    return new NextResponse('Media not found', { status: 404 });
  }
}