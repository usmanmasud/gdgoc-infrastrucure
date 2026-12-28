import { $ } from "./html.js";
import { Store } from "./context.js";

let toastTimer;
let stopNotificationListener = null;
let notificationUid = null;
let renderNotificationChrome = () => {};
let notificationSnapshot = {
  items: [],
  unreadCount: 0,
  loading: false,
  error: null,
};

function toast(msg, kind = "") {
  const t = $("#toast");
  t.className = `toast show ${kind}`;
  t.textContent = msg;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = "toast"), 2600);
}

function syncNotificationFeed(onChange, force = false) {
  if (typeof onChange === "function") renderNotificationChrome = onChange;
  const uid = Store.mode === "firebase" ? Store.user?.uid || null : null;
  if (uid === notificationUid && !force) return;

  stopNotificationListener?.();
  stopNotificationListener = null;
  notificationUid = uid;
  notificationSnapshot = {
    items: [],
    unreadCount: 0,
    loading: !!uid,
    error: null,
  };
  if (!uid) {
    renderNotificationChrome();
    return;
  }

  try {
    stopNotificationListener = Store.subscribeNotifications(
      (next) => {
        if (notificationUid !== uid) return;
        notificationSnapshot = { ...next, error: null };
        renderNotificationChrome();
      },
      (error) => {
        if (notificationUid !== uid) return;
        console.error("Couldn't load notifications.", error);
        stopNotificationListener = null;
        notificationSnapshot = {
          ...notificationSnapshot,
          loading: false,
          error,
        };
        renderNotificationChrome();
      },
    );
  } catch (error) {
    console.error("Couldn't subscribe to notifications.", error);
    notificationSnapshot = {
      ...notificationSnapshot,
      loading: false,
      error,
    };
    renderNotificationChrome();
  }
}

function notificationState() {
  return notificationSnapshot;
}

export { notificationState, syncNotificationFeed, toast };
