/** "05:30" → "05.30", penulisan jam Indonesia. */
export const formatTime = (time: string) => time.replace(":", ".");
