-- 005a_owner_fk.sql — foreign key antar tabel milik pengguna harus menunjuk baris pengguna yang sama.
-- Pemeriksaan FK melewati RLS, jadi FK satu kolom menerima id milik pengguna lain. (006 dipakai skema R1.)
alter table program_week add unique (id, user_id);
alter table session add unique (id, user_id);
alter table activity add unique (id, user_id);
alter table chat_message add unique (id, user_id);

alter table session drop constraint session_program_week_id_fkey,
  add constraint session_program_week_id_fkey foreign key (program_week_id, user_id) references program_week(id, user_id) on delete cascade;
alter table session drop constraint session_replaces_session_id_fkey,
  add constraint session_replaces_session_id_fkey foreign key (replaces_session_id, user_id) references session(id, user_id) on delete set null (replaces_session_id);
alter table session_assessment drop constraint session_assessment_session_id_fkey,
  add constraint session_assessment_session_id_fkey foreign key (session_id, user_id) references session(id, user_id) on delete cascade;
alter table session_assessment drop constraint session_assessment_activity_id_fkey,
  add constraint session_assessment_activity_id_fkey foreign key (activity_id, user_id) references activity(id, user_id) on delete cascade;
alter table insight drop constraint insight_activity_id_fkey,
  add constraint insight_activity_id_fkey foreign key (activity_id, user_id) references activity(id, user_id) on delete cascade;
alter table chat_message drop constraint chat_message_context_activity_id_fkey,
  add constraint chat_message_context_activity_id_fkey foreign key (context_activity_id, user_id) references activity(id, user_id) on delete set null (context_activity_id);
alter table action_card drop constraint action_card_chat_message_id_fkey,
  add constraint action_card_chat_message_id_fkey foreign key (chat_message_id, user_id) references chat_message(id, user_id) on delete set null (chat_message_id);

-- fuel_item boleh terkurasi (tanpa pemilik), jadi dijaga lewat policy: hanya item yang terlihat pengguna itu.
drop policy own_rows on fuel_stock;
create policy own_rows on fuel_stock using (user_id = app_uid())
  with check (user_id = app_uid() and exists (select 1 from fuel_item f where f.id = fuel_item_id));
