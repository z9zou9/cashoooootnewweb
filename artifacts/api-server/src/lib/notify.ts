import { db, notificationsTable } from "@workspace/db";

export type NotificationType = "info" | "success" | "warning" | "announcement";

export async function notifyUser(
  userId: number,
  title: string,
  message: string,
  type: NotificationType = "info",
): Promise<void> {
  await db.insert(notificationsTable).values({
    userId,
    title,
    message,
    type,
  });
}

export async function notifyAll(
  title: string,
  message: string,
  type: NotificationType = "announcement",
): Promise<void> {
  await db.insert(notificationsTable).values({
    userId: null,
    title,
    message,
    type,
  });
}

export async function notifyConversionApproved(
  userId: number,
  offerName: string | null,
  coins: number | string,
): Promise<void> {
  const coinsStr =
    typeof coins === "number"
      ? coins.toLocaleString()
      : Number(coins).toLocaleString();
  await notifyUser(
    userId,
    "Offer completed!",
    `You earned ${coinsStr} coins${offerName ? ` from ${offerName}` : ""}.`,
    "success",
  );
}
