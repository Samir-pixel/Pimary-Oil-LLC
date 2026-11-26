import path from 'path';
import fs from 'fs/promises';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (!segments || segments.length === 0) {
    return new NextResponse('Not found', { status: 404 });
  }

  const uploadsRoot = path.resolve(process.cwd(), 'public', 'uploads');
  const requestedPath = path.resolve(uploadsRoot, ...segments);

  // Защита от обхода директорий (path traversal)
  if (!requestedPath.startsWith(uploadsRoot + path.sep)) {
    return new NextResponse('Forbidden', { status: 403 });
  }

  try {
    const fileBuffer = await fs.readFile(requestedPath);
    const ext = path.extname(requestedPath).toLowerCase();
    const contentType =
      ext === '.webp'
        ? 'image/webp'
        : ext === '.png'
          ? 'image/png'
          : 'image/jpeg';

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=300, must-revalidate',
        'Access-Control-Allow-Origin': '*',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
