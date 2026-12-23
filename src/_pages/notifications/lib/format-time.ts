const formatter = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** "22 Des, 18.04" di zona waktu perangkat. */
export const formatTime = (iso: string) => formatter.format(new Date(iso));
