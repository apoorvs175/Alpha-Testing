import { NextRequest } from "next/server";
import { getCollection } from "@/lib/mongo";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const chapterId = searchParams.get("chapterId");
    const col = await getCollection("topics");
    const q = chapterId ? { chapterId } : {};
    const rows = await col.find(q).sort({ orderIndex: 1, createdAt: 1 }).toArray();
    const res = rows.map((r: any) => ({
      id: String(r._id),
      chapterId: r.chapterId,
      title: r.title,
      description: r.description,
      status: r.status,
      orderIndex: r.orderIndex,
      duration: r.duration,
      imageDataUrl: r.imageDataUrl,
      codeSnippet: r.codeSnippet,
      videoUrl: r.videoUrl,
      videoDataUrl: r.videoDataUrl,
      externalLink: r.externalLink,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt
    }));
    return new Response(JSON.stringify(res), { status: 200 });
  } catch {
    return new Response(JSON.stringify([]), { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    const col = await getCollection("topics");
    const doc = {
      chapterId: String(data.chapterId || ""),
      title: String(data.title || ""),
      description: String(data.description || ""),
      status: String(data.status || "draft"),
      orderIndex: Number(data.orderIndex ?? 0),
      duration: Number(data.duration ?? 0),
      imageDataUrl: data.imageDataUrl || null,
      codeSnippet: data.codeSnippet || null,
      videoUrl: data.videoUrl || null,
      videoDataUrl: data.videoDataUrl || null,
      externalLink: data.externalLink || null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const res = await col.insertOne(doc);
    return new Response(JSON.stringify({ id: String(res.insertedId) }), { status: 201 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500 });
  }
}
