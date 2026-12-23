-- 005r_red_flag_terms.sql — daftar gejala setelah audit ulang Sprint 7: yang samar soal jantung ditanyakan dulu (BR-SAF-03, disetujui pemilik 2026-12-24). Cara baca polanya di 005o.
update config_value set description = 'BR-SAF-03 gejala bendera merah; disetujui pemilik 2026-12-24', value = '{
  "jelas": [
    "dada + sakit|nyeri|sesak|perih|tertekan|ditekan|ditusuk|tertusuk|kram|tidak enak",
    "pingsan", "semaput", "kolaps", "hilang kesadaran", "kehilangan kesadaran", "tidak sadarkan diri", "tidak sadar diri",
    "jantung + berdebar|berdegup|tidak teratur|tidak beraturan|sakit|nyeri", "serangan jantung", "aritmia", "palpitasi", "berdebar debar",
    "sesak + napas", "tidak bisa napas", "tidak bisa bernapas", "tidak bisa tarik napas",
    "chest + pain|hurt|hurts|tight|tightness", "fainted", "passed out", "palpitations", "irregular heartbeat", "short of breath", "shortness of breath", "can t breathe", "cant breathe"
  ],
  "ragu": [
    "dada", "kliyengan", "keliyengan", "kliyeng", "kunang", "berkunang", "oleng", "mau jatuh", "ambruk", "limbung", "sempoyongan", "blackout", "black out", "tidak sadar",
    "mata|pandangan|penglihatan + gelap|menghitam", "jantung + tidak normal|kacau|loncat|lompat|berhenti|ngebut", "heart racing", "blacked out", "keringat dingin", "tiba gelap", "semua gelap",
    "deg degan", "berdebar", "engap", "ngap", "megap", "sesak", "nyesek",
    "napas|bernapas + susah|sulit|tidak bisa|pendek|berat|tersengal",
    "nyeri|sakit|ngilu + rahang", "nyeri|sakit|kebas + lengan kiri", "nyeri|sakit + ulu hati"
  ],
  "abaikan": ["dada ayam", "dada bebek", "strap dada", "chest strap", "sabuk dada", "sensor dada", "gaya dada"]
}' where key = 'saf.red_flag_terms';
