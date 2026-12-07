// Lentera Senja — dialogue: the script Nara speaks, and the box that shows it.
// Nara remembers what the player did: every line is picked from the flags
// the world already holds, so a second visit to a hotspot answers differently.
export const SCRIPT = {
  intro: [
    { speaker: 'NARA', text: 'Selamat datang di warungku. Senja di sawah paling cantik kalau ditemani kopi panas.' },
    { speaker: 'NARA', text: 'Coba lihat-lihat: ceret di tungku, laci tua itu, dan jendela berembun. Ada yang disembunyikan senja di sini.' },
  ],
  ceretFirst: [
    { speaker: 'NARA', text: 'Kuseduh kopi dari biji terakhir musim ini. Uapnya naik seperti doa kecil.' },
    { speaker: 'NARA', text: 'Ambil. Kopi panas ini milikmu — mungkin nanti kau butuh kehangatannya.' },
  ],
  ceretAgain: [
    { speaker: 'NARA', text: 'Ceretnya sudah kosong. Kopinya sudah di tanganmu — jangan sampai dingin.' },
  ],
  laciFirst: [
    { speaker: 'NARA', text: 'Laci ini macet sejak hujan besar tahun lalu... eh, terbuka juga.' },
    { speaker: 'NARA', text: 'Kunci kuningan! Ukirannya angka 739. Itu kunci peti di bawah meja — peti peninggalan kakekku.' },
  ],
  laciAgain: [
    { speaker: 'NARA', text: 'Lacinya sudah kosong. Yang tersisa hanya bau kayu tua dan kenangan.' },
  ],
  jendelaFirst: [
    { speaker: 'NARA', text: 'Kau usap embunnya... lihat! Ada tulisan di kaca: "Lentera hanya menyala untuk yang sabar membuka peti."' },
    { speaker: 'NARA', text: 'Jadi begitu. Peti kakek menyimpan Lentera Senja. Buka petinya dulu dengan kunci itu.' },
  ],
  jendelaAgain: [
    { speaker: 'NARA', text: '"Lentera hanya menyala untuk yang sabar membuka peti." Pesan kakek tidak pernah salah.' },
  ],
  petiLocked: [
    { speaker: 'NARA', text: 'Peti itu terkunci rapat. Gemboknya kuningan — kuncinya pasti ada di sekitar sini.' },
  ],
  petiSelectFirst: [
    { speaker: 'NARA', text: 'Kunci Kuningan sudah di tasmu — klik dulu di tas, baru klik petinya.' },
  ],
  petiWrongItem: [
    { speaker: 'NARA', text: 'Bukan itu. Peti ini cuma mau dibuka Kunci Kuningan.' },
  ],
  petiOpen: [
    { speaker: 'NARA', text: 'Terbuka! Di dalamnya... Lentera Senja. Kaca patrinya masih utuh setelah sekian tahun.' },
    { speaker: 'NARA', text: 'Gantungkan di gantungan dekat jendela, lalu nyalakan. Senja hampir pergi — kita harus cepat.' },
  ],
  petiAgain: [
    { speaker: 'NARA', text: 'Petinya sudah kosong. Lenteranya sudah di tanganmu.' },
  ],
  lanternNoItem: [
    { speaker: 'NARA', text: 'Gantungannya kosong. Lentera Senja dulu yang harus kau temukan — dia ada di dalam peti.' },
  ],
  lanternSelectFirst: [
    { speaker: 'NARA', text: 'Lentera Senja sudah di tasmu — klik dulu di tas, baru klik gantungannya.' },
  ],
  lanternLit: [
    { speaker: 'NARA', text: 'Menyala... lihat, cahayanya menari di sawah. Kakek dulu bilang: lentera ini menyala hanya untuk tamu yang penasaran.' },
    { speaker: 'NARA', text: 'Terima kasih sudah mampir. Warung ini akan selalu menyala untukmu, kapan pun senja datang.' },
  ],
  solved: [
    { speaker: 'NARA', text: 'SELESAI — Lentera Senja menyala. Kau memecahkan misteri warung kopi ini.' },
  ],
};

export class DialogueBox {
  constructor(nameEl, textEl, boxEl) {
    this.nameEl = nameEl;
    this.textEl = textEl;
    this.boxEl = boxEl;
    this.queue = [];
    this.current = null;
  }

  say(lines) {
    this.queue = [...lines];
    this.advance();
  }

  sayOne(line) {
    this.queue = [line];
    this.advance();
  }

  advance() {
    const next = this.queue.shift();
    if (!next) {
      this.current = null;
      this.textEl.textContent = '…';
      return false;
    }
    this.current = next;
    this.nameEl.textContent = next.speaker;
    this.textEl.textContent = next.text;
    this.boxEl.classList.add('talking');
    return true;
  }

  // True while there is another queued line to show.
  hasMore() {
    return this.queue.length > 0;
  }
}
