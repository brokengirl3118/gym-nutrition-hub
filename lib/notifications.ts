export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: "meal" | "profile" | "system";
}

let notifications: AppNotification[] = [
  {
    id: "welcome-1",
    title: "Welcome to YUMMY TUMMY!",
    message: "All your meal logs, profile saves, and site updates will appear here.",
    time: "Just now",
    read: false,
    type: "system",
  },
];

function notifyChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("notifications-updated"));
  }
}

export function getNotifications(): AppNotification[] {
  return notifications;
}

export function pushNotification(
  title: string,
  message: string,
  type: AppNotification["type"] = "system"
) {
  const newItem: AppNotification = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title,
    message,
    time: new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    }),
    read: false,
    type,
  };

  notifications = [newItem, ...notifications].slice(0, 30);
  notifyChange();
}

export function markAllNotificationsRead() {
  notifications = notifications.map((n) => ({ ...n, read: true }));
  notifyChange();
}

export function clearAllNotifications() {
  notifications = [];
  notifyChange();
}