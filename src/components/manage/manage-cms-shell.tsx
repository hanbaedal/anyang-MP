"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CmsWorkspaceSelect, type CmsWorkspace } from "@/components/manage/cms-workspace-select";
import { ManageHomeCms } from "@/components/manage/manage-home-cms";
import { ManagePageCms } from "@/components/manage/manage-page-cms";
import type { CmsPage } from "@/lib/cms-types";
import type { HomeIntroSlidesSettings } from "@/lib/home-intro-slides-types";
import { isManageVisualCmsSlug, type ManageVisualCmsSlug } from "@/lib/manage-visual-pages";
import { pageSlotTitle } from "@/lib/page-cms-slots";

export function ManageCmsShell({
  homeInitial,
  initialSlug = null,
  initialPage = null,
}: {
  homeInitial: HomeIntroSlidesSettings | null;
  initialSlug?: ManageVisualCmsSlug | null;
  initialPage?: CmsPage | null;
}) {
  const router = useRouter();
  const [workspace, setWorkspace] = useState<CmsWorkspace>(
    initialSlug ? { kind: "page", slug: initialSlug } : { kind: "home" },
  );
  const [homeSettings, setHomeSettings] = useState<HomeIntroSlidesSettings | null>(homeInitial);
  const [homeLoading, setHomeLoading] = useState(false);
  const [page, setPage] = useState<CmsPage | null>(initialPage);
  const [displaySlug, setDisplaySlug] = useState<ManageVisualCmsSlug | null>(initialSlug);
  const [pageFetching, setPageFetching] = useState(false);

  const pageCache = useRef(new Map<ManageVisualCmsSlug, CmsPage>());
  if (initialPage && initialSlug) {
    pageCache.current.set(initialSlug, initialPage);
  }
  const loadHomeSettings = useCallback(async () => {
    if (homeSettings) return homeSettings;
    setHomeLoading(true);
    try {
      const res = await fetch("/api/manage/home-slides");
      const json = (await res.json()) as { ok?: boolean; settings?: HomeIntroSlidesSettings };
      if (json.settings) {
        setHomeSettings(json.settings);
        return json.settings;
      }
    } finally {
      setHomeLoading(false);
    }
    return null;
  }, [homeSettings]);

  const loadPage = useCallback(async (slug: ManageVisualCmsSlug, { background = false } = {}) => {
    const cached = pageCache.current.get(slug);
    if (cached && !background) {
      setPage(cached);
      setDisplaySlug(slug);
    } else if (!background) {
      setDisplaySlug(slug);
    }

    setPageFetching(true);
    try {
      const res = await fetch(`/api/manage/pages?slug=${encodeURIComponent(slug)}`);
      const json = (await res.json()) as { ok?: boolean; page?: CmsPage };
      if (json.page) {
        pageCache.current.set(slug, json.page);
        setPage(json.page);
        setDisplaySlug(slug);
      }
    } finally {
      setPageFetching(false);
    }
  }, []);

  useEffect(() => {
    if (workspace.kind === "home" && !homeSettings) {
      void loadHomeSettings();
    }
  }, [workspace.kind, homeSettings, loadHomeSettings]);

  const syncWorkspaceUrl = useCallback(
    (ws: CmsWorkspace) => {
      const url = ws.kind === "home" ? "/manage/cms" : `/manage/cms?slug=${ws.slug}`;
      router.replace(url);
    },
    [router],
  );

  function onWorkspaceChange(next: CmsWorkspace) {
    setWorkspace(next);
    syncWorkspaceUrl(next);
    if (next.kind === "home") {
      setPageFetching(false);
      return;
    }
    const cached = pageCache.current.get(next.slug);
    if (cached) {
      setPage(cached);
      setDisplaySlug(next.slug);
      void loadPage(next.slug, { background: true });
      return;
    }
    setDisplaySlug(next.slug);
    void loadPage(next.slug);
  }

  const pageReady =
    workspace.kind === "page" &&
    page &&
    displaySlug === workspace.slug &&
    isManageVisualCmsSlug(page.slug);

  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col bg-background">
      <div className="shrink-0 border-b bg-[#fffcf7] px-3 py-2 md:px-4">
        <CmsWorkspaceSelect value={workspace} disabled={false} onChange={onWorkspaceChange} />
      </div>
      {workspace.kind === "home" ? (
        homeSettings ? (
          <div className="flex min-h-[calc(100dvh-7rem)] flex-1 flex-col overflow-hidden">
            <ManageHomeCms
              initial={homeSettings}
              onPersisted={(settings) => setHomeSettings(settings)}
            />
          </div>
        ) : (
          <p className="p-6 text-sm text-muted-foreground">{homeLoading ? "메인 설정을 불러오는 중…" : ""}</p>
        )
      ) : pageReady ? (
        <>
          <div className="relative flex min-h-[calc(100dvh-7rem)] flex-1 flex-col overflow-hidden">
            {pageFetching ? (
              <p className="pointer-events-none absolute right-4 top-2 z-10 rounded-md bg-card/90 px-2 py-1 text-xs text-muted-foreground shadow-sm">
                최신 데이터 동기화 중…
              </p>
            ) : null}
            <ManagePageCms
              key={page.slug}
              initial={page}
              slug={page.slug as ManageVisualCmsSlug}
              defaultSlotKey={pageSlotTitle(page.slug)}
              onPersisted={(saved) => {
                if (isManageVisualCmsSlug(saved.slug)) {
                  pageCache.current.set(saved.slug, saved);
                }
              }}
            />
          </div>
        </>
      ) : (
        <p className="p-6 text-sm text-muted-foreground">페이지를 불러오는 중…</p>
      )}
    </div>
  );
}