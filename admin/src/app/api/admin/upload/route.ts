import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/require-admin';
import { processAndStoreImage, MAX_UPLOAD_BYTES } from '@/lib/storage';

export async function POST(req: NextRequest) {
  const authCheck = await requireAdminApi();
  if (!authCheck.authorized) return authCheck.response;

  try {
    const formData = await req.formData();
    const rawFolder = (formData.get('folder') as string) || 'products';
    const folder =
      rawFolder === 'banners' || rawFolder === 'promotions' ? rawFolder : 'products';

    const files = formData.getAll('files').filter((f): f is File => f instanceof File);
    if (files.length === 0) {
      const single = formData.get('file');
      if (single instanceof File) files.push(single);
    }

    if (files.length === 0) {
      return NextResponse.json(
        { error: 'Не выбран ни один файл для загрузки' },
        { status: 400 }
      );
    }

    if (files.length > 12) {
      return NextResponse.json(
        { error: 'За один раз можно загрузить не более 12 фотографий' },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (file.size > MAX_UPLOAD_BYTES) {
        return NextResponse.json(
          { error: `Файл «${file.name}» больше 5 МБ. Выберите фото меньшего размера.` },
          { status: 400 }
        );
      }
    }

    const uploaded = [];
    for (const file of files) {
      const arrayBuf = await file.arrayBuffer();
      const processed = await processAndStoreImage(
        Buffer.from(arrayBuf),
        file.type,
        folder
      );
      uploaded.push({
        ...processed,
        originalName: file.name,
      });
    }

    return NextResponse.json({ items: uploaded });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Не удалось обработать фотографию';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
