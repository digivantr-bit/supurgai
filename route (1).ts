import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

// KVKK: Görsel diske veya veritabanına yazılmaz; yalnızca bellek içi analiz yapılır.
const RequestSchema = z.object({
  imageBase64: z.string().min(100).max(4_000_000),
  mimeType: z.enum(['image/jpeg', 'image/png', 'image/webp']).default('image/jpeg'),
});

const VisionOutputSchema = z.object({
  tags: z.array(
    z.enum(['pet', 'carpet', 'low_sofa', 'threshold', 'cables', 'large', 'quiet'])
  ),
  estimatedAreaM2: z.number().int().min(10).max(200),
  confidence: z.number().min(0).max(1),
  summaryTr: z.string().max(300),
});

export async function POST(req: NextRequest) {
  try {
    const body = RequestSchema.parse(await req.json());
    const apiKey = process.env.VISION_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: 'VISION_API_KEY yapılandırılmadı' },
        { status: 503 }
      );
    }

    // Üretimde: Gemini / multimodal Vision API çağrısı + strict JSON çıktısı
    const prompt = [
      'Bu ev fotoğrafını robot süpürge ve hava temizleyici seçimi için analiz et.',
      'Sadece şu JSON formatında yanıt ver:',
      '{"tags":["pet|carpet|low_sofa|threshold|cables|large|quiet"],"estimatedAreaM2":45,"confidence":0.82,"summaryTr":"kısa Türkçe özet"}',
    ].join(' ');

    const apiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: body.mimeType, data: body.imageBase64 } },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
        }),
      }
    );

    if (!apiRes.ok) {
      return NextResponse.json({ error: 'Vision API yanıt vermedi' }, { status: 502 });
    }

    const raw = await apiRes.json();
    const text = raw?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = VisionOutputSchema.parse(JSON.parse(text));

    return NextResponse.json(parsed, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: 'Geçersiz istek veya görsel işlenemedi', detail: String(err) },
      { status: 400 }
    );
  }
}
