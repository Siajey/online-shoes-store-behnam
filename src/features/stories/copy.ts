export const storiesCopy = {
  barLabel: "استوری‌ها",
  open: (title: string) => `نمایش استوری: ${title}`,
  untitled: "استوری",
  dialogLabel: "نمایشگر استوری",
  close: "بستن استوری",
  like: "پسندیدن",
  unlike: "برداشتن پسند",
  swipeHint: "برای دیدن بالا بکشید",
  timeLeft: (amount: string, unit: "day" | "hour" | "minute") =>
    `${amount} ${{ day: "روز", hour: "ساعت", minute: "دقیقه" }[unit]} مانده`,
  position: (current: string, total: string) => `استوری ${current} از ${total}`,
} as const;
