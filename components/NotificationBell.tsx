"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, CheckCheck, Trash2, Utensils, UserCheck, Info } from "lucide-react";
import {
  AppNotification,
  getNotifications,
  markAllNotificationsRead,
  clearAllNotifications,
} from "@/lib/notifications";

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setItems([...getNotifications()]);
    sync();
    window.addEventListener("notifications-updated", sync);
    return () => window.removeEventListener("notifications-updated", sync);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = items.filter((n) => !n.read).length;

  const toggleOpen = () => {
    setOpen((prev) => !prev);
  };

  const getIcon = (type: AppNotification["type"]) => {
    if (type === "meal") return <Utensils className="h-4 w-4 text-emerald-600" />;
    if (type === "profile") return <UserCheck className="h-4 w-4 text-pink-600" />;
    return <Info className="h-4 w-4 text-sky-600" />;
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggleOpen}
        title="Notifications"
        className="relative flex items-center justify-center rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-pink-50 hover:text-pink-600"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-pink-500 px-1 text-[10px] font-bold text-white shadow-sm">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-xl sm:w-96">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-pink-50/50 px-4 py-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Updates</h3>
              <p className="text-[11px] text-slate-500">
                {unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-semibold text-pink-600 ring-1 ring-pink-200 hover:bg-pink-50"
                >
                  <CheckCheck className="h-3.5 w-3.5" />
                  Read all
                </button>
              )}
              {items.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllNotifications}
                  title="Clear all"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Notification List */}
          <div className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
            {items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-400">
                No updates yet. Add a food or update your profile to see activity here.
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.id}
                  className={`flex items-start gap-3 px-4 py-3 transition ${
                    item.read ? "bg-white" : "bg-pink-50/35"
                  }`}
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                    {getIcon(item.type)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-xs font-bold text-slate-900">
                        {item.title}
                      </p>
                      <span className="shrink-0 text-[10px] text-slate-400">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                      {item.message}
                    </p>
                  </div>
                  {!item.read && (
                    <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-pink-500" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}