# Website ulang tahun

Next.js 16 (App Router), tanpa backend. Animasi: GSAP ScrollTrigger untuk cerita saat scroll, Motion (Framer Motion) untuk parallax mouse dan gerakan melayang.

```bash
npm install
npm run dev     # buka http://localhost:3000
npm run build   # hasil statis di folder out/
```

- `src/components/story/`: latar bersama, parallax mouse, dan putar otomatis.
- `src/components/story/background-music.tsx`: lagu pengiring seluruh website (`public/audio/pengiring.m4a`).
- `src/components/intro/`: halaman pembuka (amplop). Teksnya ada di `intro.tsx`.
- `src/components/opening/`: Group 1 (pembuka).
- `src/components/memories/`: Group 2 (pesan dan polaroid). Foto diatur di `polaroids.ts`.
- `src/components/letter/`: Group 3 (surat dan halaman kenangan). Isi surat ada di `letter-scene.tsx`.
- `src/components/wall/`: Frame 6 (dinding polaroid). Foto dan posisinya diatur di `photos.ts`.
- `src/components/dome/`: kubah video. Daftar klip di `clips.ts`, videonya di `public/videos/`.
- `src/components/song/`: lagu dan lirik. Judulnya di `song.ts`, lagunya di `public/audio/`, lirik beserta waktunya di `public/lagu.lrc`.
- `src/components/closing/`: penutup (berjalan di pemandangan kertas). Tulisannya di `text.ts`, potongan di sepanjang jalan di `props.ts`.
- `public/images/`: gambar dari Figma, dikompres ke WebP.

Posisi di file CSS memakai koordinat Figma (507 x 876); urutan animasi ada di `*-scene.tsx`.
