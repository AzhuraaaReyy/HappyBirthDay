/** Lagunya ada di sini; lirik beserta waktunya di `public/lagu.lrc`. */
export const SONG = {
  title: "kota ini tak sama tanpamu",
  artist: "Nadhif Basalamah",
  audio: "/audio/lagu.m4a",
  lyrics: "/lagu.lrc",
};

export type Line = { time: number; text: string };

/** Membaca format .lrc: `[menit:detik]teks`. Baris kosong berarti jeda musik, label seperti [Verse 1] dilewati. */
export function parseLyrics(source: string): Line[] {
  const offset = Number(/\[offset:\s*([+-]?\d+)/i.exec(source)?.[1] ?? 0) / 1000;
  const lines: Line[] = [];
  for (const row of source.split(/\r?\n/)) {
    const text = row.replace(/\[[^\]]*\]|<[^>]*>/g, "").trim();
    if (!text && /\[[a-z]/i.test(row)) continue;
    for (const [, minutes, seconds] of row.matchAll(/\[(\d+):(\d+(?:[.:]\d+)?)\]/g)) {
      lines.push({ time: Math.max(0, Number(minutes) * 60 + Number(seconds.replace(":", ".")) - offset), text });
    }
  }
  return lines.sort((a, b) => a.time - b.time);
}

/** Berapa huruf yang sudah terketik: secepat nyanyiannya, tetapi tidak menyeret di baris yang panjang jedanya. */
export function typedLetters(line: Line, next: Line | undefined, time: number) {
  const gap = (next?.time ?? line.time + 5) - line.time;
  const duration = Math.min(gap * 0.82, line.text.length * 0.12);
  return Math.min(line.text.length, Math.ceil(((time - line.time) / duration) * line.text.length));
}
