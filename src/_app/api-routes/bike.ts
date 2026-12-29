import { addBike, bikeSchema, deleteBike, listBikes, updateBike } from "@server/bike";
import { withSession } from "./handler";
import { pathId } from "./path-id";

export const bikesGET = withSession(async (userId) => Response.json({ bikes: await listBikes(userId) }, { headers: { "cache-control": "no-store" } }));
export const bikesPOST = withSession(async (userId, request) => Response.json({ bikes: await addBike(userId, bikeSchema.parse(await request.json())) }));
export const bikePUT = withSession(async (userId, request) => Response.json({ bikes: await updateBike(userId, pathId(request), bikeSchema.parse(await request.json())) }));
export const bikeDELETE = withSession(async (userId, request) => Response.json({ bikes: await deleteBike(userId, pathId(request)) }));
