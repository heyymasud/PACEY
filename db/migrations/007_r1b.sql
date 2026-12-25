-- 007_r1b.sql — unggah file, level fueling Terlatih, dan gejala darurat bahasa Inggris (R1-B).
create table upload (                                                                     -- FR-DAT-07: file yang sama tidak dikirim dua kali; isinya tidak disimpan
  user_id      text not null references "user"(id) on delete cascade,
  sha256       text not null check (sha256 ~ '^[0-9a-f]{64}$'),
  intervals_id text,
  created_at   timestamptz not null default now(),
  primary key (user_id, sha256)
);
alter table upload enable row level security;
alter table upload force row level security;
create policy own_rows on upload using (user_id = app_uid()) with check (user_id = app_uid());

insert into config_value (key, value, description) values
 ('fue.trained_unlock', '{"ctl_min":50,"long_rides_min":6,"reoffer_days":56}',
  'BR-FUE-02 angka awal sementara (T3), disetujui pemilik 2026-12-25; penilaian sendiri, bukan angka penelitian. ctl_min: tengah kisaran CTL pesepeda rekreasi terlatih; long_rides_min: ride >150 menit, kira-kira 6 minggu supaya perut terbiasa (latihan usus 2 minggu: Costa 2017, PMID 28508559; 90 g/jam glukosa+fruktosa: Jeukendrup 2014, PMID 24791914); reoffer_days: jeda setelah ditolak. Ditinjau dengan data R0')
on conflict (key) do update set value = excluded.value, description = excluded.description;

-- Sumber fruktosa yang jelas (buah, sukrosa, madu): syarat rencana di atas 60 g/jam (BR-FUE-02). Produk dan item pengguna: campurannya tidak diketahui.
alter table fuel_item no force row level security; -- hanya di dalam transaksi migrasi ini, lihat 005e
update fuel_item set tags = tags || '{fruktosa}' where owner_user_id is null and source_ref in ('ER0074','MP0005','MP0010');
alter table fuel_item force row level security;

-- BR-SAF-03: istilah Indonesia sama dengan 005r; istilah Inggris disetujui pemilik 2026-12-25. Kedua bahasa selalu diperiksa. Cara baca polanya di 005o.
update config_value set description = 'BR-SAF-03 gejala bendera merah; Indonesia disetujui pemilik 2026-12-24, Inggris 2026-12-25', value = '{
  "jelas": [
    "dada + sakit|nyeri|sesak|perih|tertekan|ditekan|ditusuk|tertusuk|kram|tidak enak",
    "pingsan", "semaput", "kolaps", "hilang kesadaran", "kehilangan kesadaran", "tidak sadarkan diri", "tidak sadar diri",
    "jantung + berdebar|berdegup|tidak teratur|tidak beraturan|sakit|nyeri", "serangan jantung", "aritmia", "palpitasi", "berdebar debar",
    "sesak + napas", "tidak bisa napas", "tidak bisa bernapas", "tidak bisa tarik napas",
    "chest + pain|pains|hurt|hurts|hurting|tight|tightness|pressure|ache|aches|aching|burning|stabbing|squeezing|discomfort",
    "fainted", "fainting", "passed out", "collapsed", "lost consciousness", "unconscious",
    "heart attack", "arrhythmia", "palpitations", "irregular heartbeat", "heart + irregular|irregularly|pain|hurt|hurts",
    "short of breath", "shortness of breath", "can t breathe", "cant breathe", "cannot breathe"
  ],
  "ragu": [
    "dada", "kliyengan", "keliyengan", "kliyeng", "kunang", "berkunang", "oleng", "mau jatuh", "ambruk", "limbung", "sempoyongan", "blackout", "black out", "tidak sadar",
    "mata|pandangan|penglihatan + gelap|menghitam", "jantung + tidak normal|kacau|loncat|lompat|berhenti|ngebut", "heart racing", "blacked out", "keringat dingin", "tiba gelap", "semua gelap",
    "deg degan", "berdebar", "engap", "ngap", "megap", "sesak", "nyesek",
    "napas|bernapas + susah|sulit|tidak bisa|pendek|berat|tersengal",
    "nyeri|sakit|ngilu + rahang", "nyeri|sakit|kebas + lengan kiri", "nyeri|sakit + ulu hati",
    "chest", "dizzy", "lightheaded", "light headed", "faint", "vision + dark|black|blurry", "heart + racing|pounding|fluttering|skipping a beat",
    "breathe|breathing + hard|trouble|difficult|struggling", "gasping", "wheezing", "cold sweat", "jaw|left arm + pain|hurts|numb"
  ],
  "abaikan": ["dada ayam", "dada bebek", "strap dada", "chest strap", "sabuk dada", "sensor dada", "gaya dada", "chest day", "chest workout"]
}' where key = 'saf.red_flag_terms';
