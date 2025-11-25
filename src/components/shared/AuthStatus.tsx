"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useTranslations } from "next-intl";

type Profile = {
  username: string;
  email: string;
  has_subscription?: boolean;
};

const API_BASE_URL = "http://127.0.0.1:8000/api/auth";

export default function AuthStatus() {
  const t = useTranslations("auth");
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useMemo(() => pathname.split("/")[1] || "zh", [pathname]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [open, setOpen] = useState(false);
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

  useEffect(() => {
    const tokenParam = searchParams.get("access_token") || searchParams.get("token");
    const refreshParam = searchParams.get("refresh_token");
    const usernameParam = searchParams.get("username");
    const emailParam = searchParams.get("email");
    if (tokenParam) {
      localStorage.setItem("access_token", tokenParam);
      if (refreshParam) localStorage.setItem("refresh_token", refreshParam);
      if (usernameParam || emailParam) {
        try {
          localStorage.setItem(
            "user_info",
            JSON.stringify({ username: usernameParam || "", email: emailParam || "" })
          );
        } catch {}
      }
      router.replace(`/${locale}`);
    }
  }, [searchParams, router, locale]);

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      try {
        const origin = event.origin || "";
        if (!origin.startsWith("http://127.0.0.1:8000")) return;
        const data: any = event.data || {};
        const accessToken = data.access_token || data.token;
        const refreshToken = data.refresh_token;
        const user = data.user;
        if (accessToken) {
          localStorage.setItem("access_token", accessToken);
          if (refreshToken) localStorage.setItem("refresh_token", refreshToken);
          if (user) {
            try { localStorage.setItem("user_info", JSON.stringify(user)); } catch {}
          }
          router.replace(`/${locale}`);
        }
      } catch {}
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [router, locale]);

  useEffect(() => {
    const run = async () => {
      const current = localStorage.getItem("access_token");
      if (!current) {
        setProfile(null);
        return;
      }
      try {
        const res = await fetch(`${API_BASE_URL}/profile`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${current}`,
            "Content-Type": "application/json",
          },
        });
        if (!res.ok) throw new Error("profile_error");
        const data = (await res.json()) as Profile;
        setProfile(data);
      } catch {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        setProfile(null);
      }
    };
    run();
  }, [token]);

  const getInitial = (name?: string) => (name && name.length ? name[0].toUpperCase() : "?");

  const goLogin = () => {
    const redirect = encodeURIComponent(`http://localhost:7864/${locale}`);
    window.location.href = `http://127.0.0.1:8000/web/login.html?redirect=${redirect}`;
  };

  const logout = async () => {
    const current = localStorage.getItem("access_token");
    if (current) {
      try {
        await fetch(`${API_BASE_URL}/logout`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${current}`,
            "Content-Type": "application/json",
          },
        });
      } catch {}
    }
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    setOpen(false);
    router.refresh();
  };

  if (!profile) {
    return (
      <Button onClick={goLogin} className="rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-4 h-8 shadow">
        {t("login")}
      </Button>
    );
  }

  const vip = profile.has_subscription;

  return (
    <div className="relative">
      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-semibold cursor-pointer shadow" onClick={() => setOpen(true)}>
        {getInitial(profile.username)}
        {vip ? <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 text-[10px] font-bold flex items-center justify-center border-2 border-white">VIP</span> : null}
      </div>
      {open ? (
        <>
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setOpen(false)}></div>
          <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[360px] bg-white dark:bg-neutral-900 rounded-2xl p-6 shadow-2xl">
            <button className="absolute right-3 top-3 w-8 h-8 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300" onClick={() => setOpen(false)}>×</button>
            <div className="mx-auto mb-4 relative w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center text-3xl font-bold">
              {getInitial(profile.username)}
              {vip ? <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 text-xs font-bold flex items-center justify-center border-2 border-white">VIP</span> : null}
            </div>
            <div className="text-center font-bold text-xl mb-1">{profile.username}</div>
            <div className="text-center text-sm text-neutral-500 mb-6">{profile.email}</div>
            <Button onClick={logout} className="w-full bg-gradient-to-r from-pink-400 to-rose-500 text-white">
              {t("logout")}
            </Button>
          </div>
        </>
      ) : null}
    </div>
  );
}
