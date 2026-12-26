"use client";

import { createContext, useContext } from "react";

/** Jumlah kabar belum dibaca; dihitung sekali di AppShell, tampil di lonceng kepala layar. */
export const UnreadContext = createContext(0);
export const useUnreadCount = () => useContext(UnreadContext);
