import Image from "next/image";
import { AlertCircle, ArrowUpRight, Heart, MessageCircle, Play } from "lucide-react";

import { CachedSocialBrandLogo, SocialBrandLogo, SocialBrandLogoTile } from "@/components/site/social-brand-logo";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  SOCIAL_IMPORT_REQUIRED_POSTS,
  partitionInstagramPosts,
  type SocialChannelPageData,
  type SocialChannelPost,
} from "@/lib/social-channel-data";

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "America/Los_Angeles",
  year: "numeric",
});

function formatDate(value?: string) {
  if (!value) {
    return "Date unconfirmed";
  }

  const date = new Date(value);

  if (Number.isNaN(date.valueOf())) {
    return "Date unconfirmed";
  }

  return dateFormatter.format(date);
}

// Imported titles are the first ~70 characters of a caption, often cut inside a
// word. End those on a whole word with an ellipsis.
function formatTitle(title: string, caption: string) {
  const base = title.replace(/\s*(?:\.{3}|…)\s*$/u, "").replace(/\s\.$/u, "").trimEnd();
  const rest = caption.startsWith(base) ? caption.slice(base.length) : "";

  if (!rest.trim() || /[.!?]$/u.test(base) || /^\s*#/u.test(rest)) {
    return base;
  }

  const whole = /^[\p{L}\p{N}’']/u.test(rest) ? base.replace(/\s+\S*$/u, "") : base;
  return `${whole.replace(/[\s,;:–-]+$/u, "")}…`;
}

// Some imports kept a relative age ("5d") that is wrong the day after import.
function formatLabel(post: SocialChannelPost) {
  const date = post.publishedAt ? new Date(post.publishedAt) : undefined;

  return /^\d+\s*[a-z]+$/iu.test(post.label) && date && !Number.isNaN(date.valueOf())
    ? new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", timeZone: "America/Los_Angeles" }).format(date)
    : post.label;
}

function formatCount(value?: number) {
  if (typeof value !== "number") {
    return undefined;
  }

  return new Intl.NumberFormat("en-US").format(value);
}

function SocialLocalMedia({ post }: { post: SocialChannelPost }) {
  // Frame each post at its own shape so flyers and group photos are never cropped.
  const style = post.width && post.height ? { aspectRatio: `${post.width} / ${post.height}` } : undefined;

  if (post.mediaType === "video") {
    return (
      <div
        className="rda-social-media-frame rda-social-media-frame-video"
        data-rda-social-local-media="video"
        style={style}
      >
        <video
          aria-label={post.alt}
          className="rda-social-video"
          controls
          playsInline
          poster={post.posterSrc}
          preload="none"
          src={post.localSrc}
        >
          {post.captionsSrc ? (
            <track default kind="captions" label="English" src={post.captionsSrc} srcLang="en" />
          ) : null}
          <a href={post.localSrc}>Download video</a>
        </video>
        <span className="rda-social-video-badge" aria-hidden="true">
          <Play className="size-3.5" />
          Video
        </span>
      </div>
    );
  }

  return (
    <div className="rda-social-media-frame" data-rda-social-local-media="image" style={style}>
      <Image
        alt={post.alt}
        className="object-contain"
        fill
        sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 400px"
        src={post.localSrc}
      />
    </div>
  );
}

function SocialPostCard({
  page,
  post,
}: {
  page: SocialChannelPageData;
  post: SocialChannelPost;
}) {
  const likes = formatCount(post.likes);
  const comments = formatCount(post.comments);

  return (
    <Card
      className="min-w-0 overflow-hidden border-border bg-card"
      data-rda-social-local-card={page.slug}
      data-rda-social-post-card={page.slug}
      data-rda-social-post-url={post.sourceUrl}
    >
      <CardHeader className="gap-3">
        <div className="flex min-w-0 items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span aria-hidden="true" className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm border border-border bg-background shadow-sm">
              <CachedSocialBrandLogo className="size-4" platform={page.icon} />
            </span>
            <p className="truncate text-xs font-semibold uppercase text-primary">{formatLabel(post)}</p>
          </div>
          <p className="shrink-0 text-xs text-muted-foreground">{formatDate(post.publishedAt)}</p>
        </div>
        <CardTitle className="text-lg leading-snug">{formatTitle(post.title, post.caption)}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <SocialLocalMedia post={post} />
        <div className="space-y-3">
          <p className="text-sm leading-6 text-muted-foreground">{post.caption}</p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
            {likes ? (
              <span className="inline-flex items-center gap-1.5">
                <Heart aria-hidden="true" className="size-3.5 text-primary" />
                {likes} likes
              </span>
            ) : null}
            {comments ? (
              <span className="inline-flex items-center gap-1.5">
                <MessageCircle aria-hidden="true" className="size-3.5 text-primary" />
                {comments} comments
              </span>
            ) : null}
          </div>
          <Button asChild className="w-full" variant="secondary">
            <a href={post.sourceUrl} rel="noreferrer" target="_blank">
              <CachedSocialBrandLogo
                className="size-4"
                platform={page.icon}
              />
              <span>View original post</span>
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function SocialImportBlocker({ page }: { page: SocialChannelPageData }) {
  return (
    <Card
      className="border-primary/25 bg-primary/5"
      data-rda-social-import-blocker={page.slug}
    >
      <CardHeader className="gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <SocialBrandLogoTile
            className="border-primary/20 bg-background shadow-none"
            idPrefix={`rda-${page.slug}-blocked-import`}
            platform={page.icon}
          />
          Local media import blocked
        </div>
        <CardTitle>Recent {page.platform} posts need downloadable source media</CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm leading-6 text-muted-foreground">{page.scrapeStatus.message}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border border-border bg-card p-3">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Found</p>
            <p className="text-2xl font-semibold text-foreground">
              {page.scrapeStatus.foundCount}
            </p>
          </div>
          <div className="rounded-md border border-border bg-card p-3">
            <p className="text-xs font-semibold uppercase text-muted-foreground">Required</p>
            <p className="text-2xl font-semibold text-foreground">
              {page.scrapeStatus.requiredCount}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="secondary">
            <a href={page.profileHref} rel="noreferrer" target="_blank">
              <SocialBrandLogo
                className="size-4"
                idPrefix={`rda-${page.slug}-blocked-profile`}
                platform={page.icon}
              />
              <span>Open official {page.platform}</span>
              <ArrowUpRight aria-hidden="true" className="size-4" />
            </a>
          </Button>
          <p className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <AlertCircle aria-hidden="true" className="size-4 text-primary" />
            Checked {formatDate(page.scrapeStatus.checkedAt)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export function SocialMediaGrid({ page }: { page: SocialChannelPageData }) {
  const hasEnoughPosts =
    page.scrapeStatus.status === "ready" &&
    page.socialPosts.length >= SOCIAL_IMPORT_REQUIRED_POSTS;
  const { current: selectedPosts, archive: archivePosts, undated: undatedPosts } =
    page.slug === "instagram"
      ? partitionInstagramPosts(page.socialPosts)
      : { current: page.socialPosts, archive: [], undated: [] };

  return hasEnoughPosts ? (
    <div className="ac-social-masonry" data-rda-social-local-grid={page.slug}>
      {selectedPosts.map((post) => (
        <SocialPostCard key={post.sourceUrl} page={page} post={post} />
      ))}
      {archivePosts.length ? (
        <details className="rounded-lg border border-border bg-card p-4" data-rda-social-archive={page.slug}>
          <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            Earlier Instagram posts ({archivePosts.length})
          </summary>
          <p className="mb-4 text-sm text-muted-foreground">
            These are historical posts. Class dates and seat availability in older posts may have
            changed; contact admissions for current details.
          </p>
          <div className="ac-social-masonry">
            {archivePosts.map((post) => (
              <SocialPostCard
                key={post.sourceUrl}
                page={page}
                post={post}
              />
            ))}
          </div>
        </details>
      ) : null}
      {undatedPosts.length ? (
        <details className="rounded-lg border border-border bg-card p-4" data-rda-social-undated={page.slug}>
          <summary className="min-h-11 cursor-pointer py-3 font-semibold text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
            Instagram posts with unconfirmed dates ({undatedPosts.length})
          </summary>
          <p className="mb-4 text-sm text-muted-foreground">
            Publication dates could not be verified. Ask admissions for current class dates and seat availability.
          </p>
          <div className="ac-social-masonry">
            {undatedPosts.map((post) => (
              <SocialPostCard
                key={post.sourceUrl}
                page={page}
                post={post}
              />
            ))}
          </div>
        </details>
      ) : null}
    </div>
  ) : (
    <SocialImportBlocker page={page} />
  );
}
