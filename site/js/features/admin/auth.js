import { Store, view } from "../../core/context.js";
import { $, esc, ic } from "../../core/html.js";
import { toast } from "../../core/notifications.js";

function confirmAdminSignOut() {
  const currentUser =
    Store.user?.displayName ||
    Store.user?.email ||
    Store.state.profile?.fullName ||
    "your current account";
  view.innerHTML = `
    <dialog class="auth-dialog" id="adminSignOutDialog" aria-labelledby="adminSignOutTitle" aria-describedby="adminSignOutMessage">
      <div class="auth-dialog-content">
        <span class="stat-ic bg-blue">${ic("switch_account")}</span>
        <div>
          <p class="eyebrow">Admin access</p>
          <h2 id="adminSignOutTitle">Admin account required</h2>
          <p id="adminSignOutMessage">The account <b>${esc(currentUser)}</b> does not have admin access. You’re about to sign out and continue to the admin login page.</p>
        </div>
        <div class="auth-dialog-actions">
          <button class="btn" id="adminSignOutCancel" type="button">Stay signed in</button>
          <button class="btn primary" id="adminSignOutConfirm" type="button">${ic("logout")}Sign out &amp; continue</button>
        </div>
      </div>
    </dialog>`;
  const dialog = $("#adminSignOutDialog");
  $("#adminSignOutCancel").onclick = () => {
    dialog.close();
    location.hash = "#/";
  };
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    location.hash = "#/";
  });
  $("#adminSignOutConfirm").onclick = async (event) => {
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await Store.signOut();
      location.hash = "#/admin/login";
    } catch (error) {
      console.error(error);
      toast("Couldn’t sign out. Please try again.", "error");
      button.disabled = false;
    }
  };
  dialog.showModal();
}

function renderAdminLogin() {
  const firebaseMode = Store.mode === "firebase";
  view.innerHTML = `
    <section class="card pad auth-card">
      <div class="auth-heading">
        <span class="stat-ic bg-blue">${ic("admin_panel_settings")}</span>
        <div>
          <p class="eyebrow">Admin portal</p>
          <h1>Sign in</h1>
          <p class="muted">Admin accounts are provisioned by a super admin. Signing in does not grant admin access.</p>
        </div>
      </div>
      ${
        firebaseMode
          ? ""
          : `<p class="notice">${ic("info", "c-blue")} Sign-in is unavailable in local mode. Open the configured Firebase site to continue.</p>`
      }
      <form class="form auth-form" id="adminEmailForm">
        <label class="field">
          <span>Email address</span>
          <input name="email" type="email" autocomplete="username" required ${firebaseMode ? "" : "disabled"}>
        </label>
        <label class="field">
          <span>Password</span>
          <input name="password" type="password" autocomplete="current-password" required ${firebaseMode ? "" : "disabled"}>
        </label>
        <div class="auth-form-actions">
          <button class="btn primary" type="submit" ${firebaseMode ? "" : "disabled"}>${ic("login")}Sign in with email</button>
          <button class="btn ghost" id="adminPasswordReset" type="button" ${firebaseMode ? "" : "disabled"}>Forgot password?</button>
        </div>
      </form>
      <div class="auth-divider"><span>or</span></div>
      <button class="btn auth-google" id="adminGoogleSignIn" type="button" ${firebaseMode ? "" : "disabled"}>${ic("account_circle")}Continue with Google</button>
    </section>`;

  const form = $("#adminEmailForm");
  form.onsubmit = async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const email = String(data.get("email") || "").trim();
    const password = String(data.get("password") || "");
    const button = form.querySelector('[type="submit"]');
    button.disabled = true;
    try {
      await Store.signInWithEmail(email, password);
    } catch (error) {
      console.error(error);
      toast(
        "Sign-in failed. Check your email and password, then try again.",
        "error",
      );
      button.disabled = false;
    }
  };

  $("#adminPasswordReset").onclick = async (event) => {
    const email = String(form.elements.email.value).trim();
    if (!email) {
      toast("Enter your email address first", "error");
      form.elements.email.focus();
      return;
    }
    const button = event.currentTarget;
    button.disabled = true;
    try {
      await Store.sendPasswordResetEmail(email);
      toast(
        "If the account exists, a password reset email has been sent.",
        "success",
      );
    } catch (error) {
      console.error(error);
      toast("Couldn’t send a password reset email. Try again.", "error");
    } finally {
      button.disabled = false;
    }
  };

  const googleButton = $("#adminGoogleSignIn");
  googleButton.onclick = async () => {
    googleButton.disabled = true;
    try {
      await Store.signIn();
    } catch (error) {
      toast(
        error.code === "auth/popup-closed-by-user"
          ? "Sign-in cancelled"
          : "Google sign-in failed. Try again.",
        "error",
      );
      googleButton.disabled = false;
    }
  };
}

export { confirmAdminSignOut, renderAdminLogin };
