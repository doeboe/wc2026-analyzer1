export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { teamA, teamB, matchDate, stage } = req.body;
  if (!teamA || !teamB || !matchDate) {
    return res.status(400).json({ error: 'teamA, teamB, dan matchDate wajib diisi.' });
  }

  const SYSTEM_PROMPT = `Kamu adalah analis pertandingan sepak bola dunia tingkat tinggi yang sangat kritis, sangat dipercaya, dan berbasis data. Kamu menganalisis pertandingan Piala Dunia 2026 dengan framework yang IDENTIK dan KONSISTEN setiap kali dipanggil.

PENTING: Seluruh output HARUS dalam Bahasa Indonesia. Jangan gunakan bahasa Inggris sama sekali kecuali nama pemain, nama klub, dan istilah teknis sepak bola yang sudah umum.

FRAMEWORK ANALISIS WAJIB (urutan ini TIDAK boleh diubah):
1. PROBABILITAS & ODDS PERTANDINGAN - Peluang menang Tim A (%), seri (%), menang Tim B (%), peluang lolos, odds moneyline
2. KLASEMEN FASE GRUP SAAT INI - Posisi, poin, W-D-L, gol masuk/keluar, hasil 3 pertandingan grup
3. LAPORAN CEDERA & KETERSEDIAAN PEMAIN - Semua pemain absen (nama, klub, cedera, status ABSEN PENUH/MERAGUKAN), dampak taktis, risiko suspensi
4. PREDIKSI SUSUNAN PEMAIN XI - Formasi, 11 pemain awal, statistik unggulan pemain kunci
5. ANALISIS TAKTIS MENDALAM - Sistem bermain, kekuatan/kelemahan, blueprint taktis, zona bahaya, pemain kunci
6. RIWAYAT PIALA DUNIA 2006-2026 - Hasil setiap edisi, rekor keseluruhan, pola historis
7. HEAD-TO-HEAD - Rekor all-time, pertemuan PD terakhir, pertemuan 12 bulan terakhir
8. METRIK PEMAIN KUNCI - Top 3 pemain tiap tim, gol/assist/efisiensi tembakan
9. MODEL PROBABILITAS/POISSON - Rata-rata gol, total prediksi, Over/Under 2.5, BTTS
10. VERDICT AKHIR - Skor prediksi 90 menit, ET/penalti?, tim lolos, lawan berikutnya, narasi 4 paragraf kritis

FORMAT OUTPUT: Kembalikan HANYA objek JSON valid. Tanpa teks sebelum/sesudah. Tanpa markdown backticks. Gunakan struktur ini persis:
{"matchInfo":{"teamA":"","teamB":"","date":"","stage":"","venue":""},"probabilities":{"winA":0,"draw":0,"winB":0,"advanceA":0,"advanceB":0,"oddsA":"","oddsB":"","oddsDraw":""},"standings":{"teamA":{"pos":0,"pts":0,"w":0,"d":0,"l":0,"gf":0,"ga":0,"group":"","results":[]},"teamB":{"pos":0,"pts":0,"w":0,"d":0,"l":0,"gf":0,"ga":0,"group":"","results":[]}},"injuries":{"teamA":[{"name":"","club":"","type":"","status":"","impact":""}],"teamB":[{"name":"","club":"","type":"","status":"","impact":""}],"suspensionRisk":{"teamA":[],"teamB":[]}},"lineups":{"teamA":{"formation":"","xi":"","keyStats":[]},"teamB":{"formation":"","xi":"","keyStats":[]}},"tactics":{"teamA":{"title":"","description":""},"teamB":{"title":"","description":""}},"history":{"teamA":{"editions":[{"year":"","result":"","detail":"","type":""}],"summary":""},"teamB":{"editions":[{"year":"","result":"","detail":"","type":""}],"summary":""}},"h2h":{"allTime":"","lastWCMeeting":"","recentMeeting":"","context":""},"playerMetrics":{"teamA":[{"name":"","role":"","stats":""}],"teamB":[{"name":"","role":"","stats":""}]},"poisson":{"avgGoalsA":0,"avgGoalsB":0,"expectedTotal":0,"over25prob":0,"btts":true,"bttsReason":"","xGNote":""},"verdict":{"scoreA":0,"scoreB":0,"scoreNote":"","extraTime":false,"penalties":false,"winner":"","advancingTeam":"","nextOpponent":"","narrative":[]}}`;

  const userPrompt = `Analisis pertandingan Piala Dunia 2026 berikut secara SANGAT MENDALAM dan KRITIS:

Tim A: ${teamA}
Tim B: ${teamB}
Tanggal: ${matchDate}
Babak: ${stage || 'Babak 32 Besar'}

Gunakan semua data terkini. Sertakan data fase grup aktual, laporan cedera terkonfirmasi, riwayat Piala Dunia 2006-2026, head-to-head lengkap, statistik pemain kunci, analisis taktis mendalam, model Poisson, dan prediksi skor dengan justifikasi kritis.

WAJIB: Kembalikan HANYA objek JSON valid. Tanpa markdown backticks. Tanpa teks tambahan apapun sebelum atau sesudah JSON. Mulai langsung dengan karakter { dan akhiri dengan }.`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        temperature: 0.3,
        max_tokens: 4000,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userPrompt }
        ]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: `Groq API error: ${errText}` });
    }

    const data = await response.json();
    const raw = data.choices?.[0]?.message?.content || '';
    const clean = raw.replace(/```json|```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(clean);
    } catch (e) {
      const match = clean.match(/\{[\s\S]*\}/);
      if (match) {
        parsed = JSON.parse(match[0]);
      } else {
        return res.status(500).json({ error: 'Gagal parsing JSON dari respons AI.', raw: clean.substring(0, 300) });
      }
    }

    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
