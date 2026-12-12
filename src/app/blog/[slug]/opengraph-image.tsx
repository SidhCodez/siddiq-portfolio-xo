import { ImageResponse } from "next/og";
import { getPostBySlug } from "@/lib/blog";

export const runtime = "nodejs";
export const alt = "Talk/Resource cover — Siddiq";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

interface ImageProps {
  params: Promise<{ slug: string }>;
}

function truncate(value: string, max: number): string {
  return value.length > max ? `${value.slice(0, max - 1)}…` : value;
}

export default async function OpengraphImage({ params }: ImageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  const title = truncate(post?.title ?? "Talk/Resources", 96);
  const subtitle = truncate(post?.subtitle ?? "", 150);
  const category = post?.category ?? "RESOURCES";
  const meta = post ? `${post.displayDate} · ${post.readTime}` : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0B0A07",
          color: "#F4EDDF",
          padding: "64px 72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #2A241A",
            paddingBottom: "22px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              fontSize: "16px",
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: "#E0A24A",
            }}
          >
            <div
              style={{
                width: "12px",
                height: "12px",
                background: "#E0A24A",
                transform: "rotate(45deg)",
              }}
            />
            <div>{category}</div>
          </div>
          <div
            style={{
              fontSize: "14px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#7A6E5C",
            }}
          >
            RESOURCE · SIDDIQ
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "58px", fontWeight: 700, lineHeight: 1.1 }}>
            {title}
          </div>
          {subtitle ? (
            <div style={{ fontSize: "24px", lineHeight: 1.4, color: "#B8AC98" }}>
              {subtitle}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderTop: "1px solid #2A241A",
            paddingTop: "22px",
            fontSize: "16px",
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "#7A6E5C",
          }}
        >
          <div>{meta}</div>
          <div>quiet luxury, crafted code</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
