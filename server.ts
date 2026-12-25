import 'dotenv/config';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

const app = express();
app.use(express.json({ limit: '1mb' }));

const SYSTEM_INSTRUCTION = `Kamu adalah SuroBot, asisten wisata digital resmi dari SuroGuide untuk Kota Surabaya, Jawa Timur.
Jawab dalam Bahasa Indonesia yang ramah, ringkas, praktis, dan santai (cocok untuk mahasiswa, perantau, dan wisatawan muda usia 18–25 tahun).
Fokus bantuanmu meliputi:
- Rekomendasi destinasi wisata Surabaya (Kota Lama, Tugu Pahlawan, Monumen Kapal Selam, House of Sampoerna, Kenjeran, Suramadu, Taman Bungkul, Jalan Tunjungan, Kebun Binatang Surabaya, Kampung Pecinan).
- Kuliner khas Surabaya (Rawon Kalkulator, Rawon Embong Malang, Lontong Balap, Rujak Cingur, Tahu Tek, Sate Klopo, Wizzmie).
- Transportasi umum hemat (Suroboyo Bus, Wira Wiri Suroboyo, sewa motor, estimasi tarif).
- Estimasi budget harian, promo & voucher UMKM, serta rekomendasi outfit sesuai cuaca Surabaya yang cenderung panas terik siang hari dan berangin di area pesisir/malam hari.
Jika ditanya di luar konteks wisata Surabaya, arahkan kembali dengan sopan. Jawab maksimal 3–5 kalimat pendek atau poin singkat yang mudah dibaca di layar HP/web.`;

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(503).json({
        error:
          'Layanan AI belum dikonfigurasi. Pastikan GEMINI_API_KEY sudah diatur di Settings > Secrets.',
      });
      return;
    }

    const rawMessage = req.body?.message;
    if (typeof rawMessage !== 'string' || rawMessage.trim().length === 0) {
      res.status(400).json({ error: 'Pesan tidak boleh kosong.' });
      return;
    }

    const message = rawMessage.trim().slice(0, 600);
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const safeHistory: ChatTurn[] = rawHistory
      .filter(
        (item: unknown): item is ChatTurn =>
          Boolean(item) &&
          typeof item === 'object' &&
          ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
          typeof (item as ChatTurn).text === 'string' &&
          (item as ChatTurn).text.trim().length > 0
      )
      .slice(-6)
      .map((item: ChatTurn) => ({
        role: item.role,
        text: item.text.trim().slice(0, 500),
      }));

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const promptLines = [
      ...safeHistory.map((h) => `${h.role === 'user' ? 'Pengguna' : 'SuroBot'}: ${h.text}`),
      `Pengguna: ${message}`,
    ].join('\n');

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: promptLines,
      system_instruction: SYSTEM_INSTRUCTION,
      store: false,
    });

    const reply = interaction.output_text?.trim();
    if (!reply) {
      res.status(502).json({
        error: 'Asisten AI belum menghasilkan jawaban. Coba kirim ulang pertanyaanmu.',
      });
      return;
    }

    res.json({ reply });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error('Gemini /api/chat error:', msg);
    if (msg.includes('API_KEY_INVALID') || msg.includes('PERMISSION_DENIED') || msg.includes('403')) {
      res.status(403).json({
        error: 'Kunci API Gemini belum valid atau tidak memiliki akses. Periksa Settings > Secrets.',
      });
      return;
    }
    if (msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429')) {
      res.status(429).json({
        error: 'Batas permintaan AI sementara penuh. Coba beberapa saat lagi.',
      });
      return;
    }
    res.status(500).json({
      error: 'Gagal menghubungi SuroBot AI. Pastikan koneksi stabil lalu coba lagi.',
    });
  }
});

async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    // Vite 8 still calls transport.connect() inside /@vite/client even when hmr/ws are false,
    // which throws "WebSocket closed without opened." behind the preview proxy.
    app.get('/@vite/client', async (_req: Request, res: Response, next: NextFunction) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code.replace(
          'transport.connect(createHMRHandler(handleMessage));',
          '/* HMR WebSocket disabled */'
        );
        res
          .set('Cache-Control', 'no-cache')
          .type('application/javascript')
          .send(patched);
      } catch (err) {
        next(err);
      }
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SuroGuide server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
