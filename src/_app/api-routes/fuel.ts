import { addFuelItem, fuelItemSchema, fuelVisibilitySchema, loadFuelItems, saveFuelStock, saveFuelVisibility, setStandardLevel, swapFuelStock } from "@server/fueling";
import { z } from "zod";
import { withSession } from "./handler";

const MAX_STOCK = 200;
const itemId = z.string().regex(/^\d{1,18}$/);
const stockSchema = z.object({ itemIds: z.array(itemId).max(MAX_STOCK) });
const swapSchema = z.object({ fromId: itemId, toId: itemId });

export const fuelItemsGET = withSession(async (userId) => Response.json(await loadFuelItems(userId), { headers: { "cache-control": "no-store" } }));

export const fuelItemsPOST = withSession(async (userId, request) => Response.json(await addFuelItem(userId, fuelItemSchema.parse(await request.json())), { status: 201 }));

export const fuelStockPUT = withSession(async (userId, request) => {
  const { itemIds } = stockSchema.parse(await request.json());
  await saveFuelStock(userId, itemIds);
  return Response.json({ itemIds });
});

export const fuelVisibilityPUT = withSession(async (userId, request) => {
  const input = fuelVisibilitySchema.parse(await request.json());
  await saveFuelVisibility(userId, input);
  return Response.json({ itemId: input.itemId });
});

export const fuelSwapPOST = withSession(async (userId, request) => {
  const { fromId, toId } = swapSchema.parse(await request.json());
  await swapFuelStock(userId, fromId, toId);
  return Response.json({ itemId: toId });
});

/** "Kembali ke Standar". Naiknya lewat kartu usulan (BR-FUE-02). */
export const fuelLevelDELETE = withSession(async (userId) => {
  await setStandardLevel(userId);
  return Response.json({ level: "standar" });
});
