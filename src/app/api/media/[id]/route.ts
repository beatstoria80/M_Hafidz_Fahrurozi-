import { NextResponse } from "next/server";
import { getMediaAssetById } from "@/lib/media-store";

interface RouteContext {
  params: Promise<{ id: string }>;
}

function parseRangeHeader(
  rangeHeader: string,
  totalSize: number
): { start: number; end: number } | null {
  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) return null;

  const rawStart = match[1];
  const rawEnd = match[2];

  if (!rawStart && !rawEnd) return null;

  let start: number;
  let end: number;

  if (!rawStart) {
    const suffixLen = Number.parseInt(rawEnd, 10);
    if (!Number.isFinite(suffixLen) || suffixLen <= 0) return null;
    start = Math.max(0, totalSize - suffixLen);
    end = totalSize - 1;
  } else {
    start = Number.parseInt(rawStart, 10);
    end = rawEnd ? Number.parseInt(rawEnd, 10) : totalSize - 1;
  }

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    start >= totalSize ||
    end < start
  ) {
    return null;
  }

  return {
    start,
    end: Math.min(end, totalSize - 1),
  };
}

export async function GET(request: Request, context: RouteContext) {
  const { id } = await context.params;
  const asset = await getMediaAssetById(id);

  if (!asset) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const totalSize = asset.data.byteLength;
  const baseHeaders: Record<string, string> = {
    "Content-Type": asset.mimeType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };

  const rangeHeader = request.headers.get("range");
  if (rangeHeader && totalSize > 0) {
    const range = parseRangeHeader(rangeHeader, totalSize);
    if (!range) {
      return new NextResponse(null, {
        status: 416,
        headers: {
          "Content-Range": `bytes */${totalSize}`,
        },
      });
    }

    const slice = asset.data.subarray(range.start, range.end + 1);
    return new NextResponse(Buffer.from(slice), {
      status: 206,
      headers: {
        ...baseHeaders,
        "Content-Range": `bytes ${range.start}-${range.end}/${totalSize}`,
        "Content-Length": String(slice.byteLength),
      },
    });
  }

  return new NextResponse(Buffer.from(asset.data), {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(totalSize),
    },
  });
}
