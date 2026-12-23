-- 005o_chat.sql — Sprint 7: chat, bendera merah, ingatan, dan penilaian.
alter table chat_message add column kind text not null default 'biasa' check (kind in ('biasa','bendera_merah')); -- bendera_merah tidak pernah dikirim ke AI (BR-SAF-03)
alter table chat_message add column health boolean not null default false;                                         -- jawaban menyentuh kesehatan → disclaimer (FR-SAF-05)

-- Pola: "a|b + c|d" = salah satu a/b berdekatan dengan salah satu c/d, urutan bebas. "jelas" langsung mengunci, "ragu" ditanyakan dulu tanpa AI.
update config_value set description = 'BR-SAF-03 gejala bendera merah; ditinjau pemilik 2026-12-23', value = '{
  "jelas": [
    "dada + sakit|nyeri|sesak|perih|panas|tertekan|ditekan|berat|ditusuk|tertusuk|kencang|kram|tidak enak",
    "pingsan", "semaput", "blackout", "hilang kesadaran", "tidak sadarkan diri",
    "mata|pandangan|penglihatan + gelap",
    "jantung + berdebar|tidak teratur|sakit|nyeri|loncat", "aritmia", "palpitasi", "berdebar debar",
    "sesak + napas", "susah|sulit|tidak bisa + napas|bernapas",
    "chest pain", "fainted", "palpitations", "short of breath", "shortness of breath"
  ],
  "ragu": ["dada", "kliyengan", "keliyengan", "kunang kunang", "oleng", "mau jatuh", "deg degan", "berdebar", "engap", "sesak", "nyeri|sakit + rahang", "nyeri|sakit + lengan kiri"],
  "abaikan": ["dada ayam", "dada bebek", "strap dada", "sabuk dada", "sensor dada", "gaya dada"]
}' where key = 'saf.red_flag_terms';

insert into config_value (key, value, description) values
 ('saf.pain_doctor_after_days', '7', 'BR-SAF-06 nyeri lebih lama dari ini → sarankan dokter/fisioterapis');
