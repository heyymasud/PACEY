-- 005g_ai_model.sql — model R0 (S3-01): combo 9Router `pacey`, lolos `npm run ai-smoke` 2026-12-23. `ai.model.summary` diisi di R1.
update config_value set value = '"pacey"'
 where key in ('ai.model.program', 'ai.model.insight', 'ai.model.chat') and value = '"ISI_SAAT_SETUP"';
