-- 005p_chat_refusal.sql — jawaban "tidak bisa" dari mesin aturan ditandai: tidak dinilai pengguna, tetap ikut riwayat ke AI (brief Coach § 5).
alter table chat_message drop constraint chat_message_kind_check;
alter table chat_message add constraint chat_message_kind_check check (kind in ('biasa','bendera_merah','penolakan'));
