import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminLogin } from "@/components/admin/admin-login";
import { AdminPanel } from "@/components/admin/admin-panel";
import {
  getAdminPath,
  getPageSession,
  isAdminConfigured,
} from "@/lib/admin/auth";
import { getLiveLinkCollections } from "@/lib/links/store";
import { CERTIFICATIONS_BY_ORDER } from "@/data/certifications";
import { COMMUNITY_NOTES_BY_ORDER } from "@/data/community-notes";
import { PROJECTS_BY_ORDER } from "@/data/projects";
import { TRAJECTORY_BY_ORDER } from "@/data/trajectory";
import { getAllPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Content Studio",
  robots: { index: false, follow: false, nocache: true },
};

export const dynamic = "force-dynamic";

interface AdminPageProps {
  params: Promise<{ adminPath: string }>;
}

export default async function AdminPage({ params }: AdminPageProps) {
  const { adminPath } = await params;
  const configuredPath = getAdminPath();

  if (!configuredPath || adminPath !== configuredPath) {
    notFound();
  }

  if (!isAdminConfigured()) {
    if (process.env.NODE_ENV !== "development") {
      notFound();
    }

    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="w-full max-w-lg space-y-4 rounded-[3px] border border-border-surface bg-surface p-8">
          <h1 className="font-fraunces text-2xl font-semibold text-ink">
            Admin is not configured
          </h1>
          <p className="font-inter text-sm text-muted">
            Add these to <code>.env.local</code>, then restart the dev server:
          </p>
          <pre className="overflow-x-auto rounded-[2px] bg-bg p-4 font-mono text-[11px] leading-relaxed text-ink">
{`ADMIN_PATH=<a-long-random-path>
ADMIN_ALLOWLIST=you@example.com
ADMIN_PASSWORD_HASH=<npm run admin:hash -- "your password">
ADMIN_SESSION_SECRET=<random 32+ chars>`}
          </pre>
          <p className="font-inter text-xs text-muted">
            Publishing locally writes to <code>content/</code>. Production
            additionally needs <code>GITHUB_TOKEN</code>,{" "}
            <code>GITHUB_REPO</code>, and Upstash Redis REST credentials for
            durable sessions and login throttling. Link AI suggestions need a
            server-side <code>GROQ_API_KEY</code>.
          </p>
        </div>
      </div>
    );
  }

  const session = await getPageSession();

  if (!session) {
    return <AdminLogin />;
  }

  const liveLinks = await getLiveLinkCollections();

  return (
    <AdminPanel
      csrf={session.csrf}
      trajectory={TRAJECTORY_BY_ORDER}
      projects={PROJECTS_BY_ORDER}
      links={liveLinks}
      posts={getAllPosts()}
      certifications={CERTIFICATIONS_BY_ORDER}
      communityNotes={COMMUNITY_NOTES_BY_ORDER}
    />
  );
}
