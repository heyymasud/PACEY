import { type ChatEvent, chatSchema, sendMessage } from "@server/chat";
import { loadMessages } from "@server/chat/history";
import { RideNotFoundError } from "@server/insight";
import { t } from "@server/i18n";
import { logger } from "@server/logger";
import { z } from "zod";
import { withSession } from "./handler";

const beforeSchema = z.string().regex(/^\d{1,18}$/).optional();

/** Server-Sent Events. Jawaban tetap diselesaikan dan disimpan walau klien menutup layarnya. */
export const chatPOST = withSession(async (userId, request) => {
  const input = chatSchema.parse(await request.json());
  const encoder = new TextEncoder();
  let isOpen = true;
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      const emit = ({ type, ...data }: ChatEvent) => { if (isOpen) controller.enqueue(encoder.encode(`event: ${type}\ndata: ${JSON.stringify(data)}\n\n`)); };
      try {
        await sendMessage(userId, input, { emit });
      } catch (err) {
        const isMissingRide = err instanceof RideNotFoundError;
        if (!isMissingRide) logger.error({ err }, "chat gagal");
        emit({ type: "error", code: "UNAVAILABLE", message: isMissingRide ? t("Ride itu sudah tidak ada. Lepas ride-nya, lalu kirim lagi.") : t("Terjadi kesalahan. Coba lagi.") });
      }
      if (isOpen) controller.close();
    },
    cancel() { isOpen = false; },
  });
  // nginx menahan jawaban sampai penuh tanpa X-Accel-Buffering (NFR-PRF-03).
  return new Response(body, { headers: { "content-type": "text/event-stream; charset=utf-8", "cache-control": "no-store, no-transform", "x-accel-buffering": "no" } });
});

export const chatMessagesGET = withSession(async (userId, request) => {
  const before = beforeSchema.parse(new URL(request.url).searchParams.get("before") ?? undefined);
  return Response.json(await loadMessages(userId, { before }), { headers: { "cache-control": "no-store" } });
});
