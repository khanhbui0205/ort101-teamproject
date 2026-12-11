import { useEffect, useState } from "react";
import * as authApi from "./api/auth-api";
import { AuthPage } from "./pages/AuthPage";
import { CreateEventPage } from "./pages/CreateEventPage";
import { EventDetailPage } from "./pages/EventDetailPage";
import { EventsPage } from "./pages/EventsPage";
import { MyTicketsPage } from "./pages/MyTicketsPage";
import { ProfilePage } from "./pages/ProfilePage";
import type { AuthResponse, AuthUser } from "./types/auth";
import "./App.css";

const TOKEN_KEY = "campus_event_hub_token";

function parseRoute(pathname: string):
  | { name: "events" }
  | { name: "create" }
  | { name: "tickets" }
  | { name: "profile" }
  | { name: "auth" }
  | { name: "event-detail"; eventId: number }
  | { name: "event-edit"; eventId: number } {
  const editMatch = /^\/events\/(\d+)\/edit\/?$/.exec(pathname);
  if (editMatch) {
    return { name: "event-edit", eventId: Number(editMatch[1]) };
  }
  const detailMatch = /^\/events\/(\d+)\/?$/.exec(pathname);
  if (detailMatch) {
    return { name: "event-detail", eventId: Number(detailMatch[1]) };
  }
  if (pathname === "/create" || pathname === "/create/") {
    return { name: "create" };
  }
  if (pathname === "/tickets" || pathname === "/tickets/") {
    return { name: "tickets" };
  }
  if (pathname === "/profile" || pathname === "/profile/") {
    return { name: "profile" };
  }
  if (pathname === "/auth" || pathname === "/auth/") {
    return { name: "auth" };
  }
  return { name: "events" };
}

export function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    function handlePopState() {
      setPathname(window.location.pathname);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    let cancelled = false;
    authApi
      .fetchMe(token)
      .then((res) => {
        if (!cancelled) setUser(res.user);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  function navigateTo(nextPath: string) {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, "", nextPath);
      setPathname(nextPath);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleAuthSuccess(auth: AuthResponse) {
    localStorage.setItem(TOKEN_KEY, auth.token);
    setToken(auth.token);
    setUser(auth.user);
  }

  function handleLogout() {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    if (pathname === "/tickets" || pathname === "/profile" || pathname === "/create") {
      navigateTo("/");
    }
  }

  const route = parseRoute(pathname);

  switch (route.name) {
    case "auth":
      return (
        <AuthPage
          user={user}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onNavigate={navigateTo}
        />
      );
    case "create":
      return (
        <CreateEventPage
          token={token}
          user={user}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      );
    case "event-edit":
      return (
        <CreateEventPage
          token={token}
          user={user}
          editEventId={route.eventId}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      );
    case "tickets":
      return (
        <MyTicketsPage
          token={token}
          user={user}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      );
    case "profile":
      return (
        <ProfilePage
          token={token}
          user={user}
          onUserUpdated={setUser}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      );
    case "event-detail":
      return (
        <EventDetailPage
          eventId={route.eventId}
          token={token}
          user={user}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onNavigate={navigateTo}
        />
      );
    default:
      return (
        <EventsPage
          token={token}
          user={user}
          onNavigate={navigateTo}
          onLogout={handleLogout}
        />
      );
  }
}

export default App;
