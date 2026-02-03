import { NextRequest } from "next/server";
import { getCollection } from "@/lib/mongo";
import { ObjectId } from "mongodb";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const col = await getCollection("topics");
  const r = await col.findOne({ _id: new ObjectId(id) });
  if (!r) return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  return new Response(JSON.stringify({ id: String((r as any)._id), chapterId: String((r as any).chapterId), title: (r as any).title, description: (r as any).description, status: (r as any).status, orderIndex: (r as any).orderIndex, duration: (r as any).duration, imageDataUrl: (r as any).imageDataUrl, codeSnippet: (r as any).codeSnippet, videoUrl: (r as any).videoUrl, videoDataUrl: (r as any).videoDataUrl, externalLink: (r as any).externalLink, createdAt: (r as any).createdAt, updatedAt: (r as any).updatedAt }), { status: 200 });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const data = await req.json();
  const { id } = await params;
  const col = await getCollection("topics");
  const update: any = { updatedAt: new Date() };
  ["title", "description", "status", "orderIndex", "duration", "imageDataUrl", "codeSnippet", "videoUrl", "videoDataUrl", "externalLink"].forEach(k => {
    if (data[k] !== undefined) update[k] = data[k];
  });
  await col.updateOne({ _id: new ObjectId(id) }, { $set: update });
  return new Response(null, { status: 204 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const col = await getCollection("topics");
  await col.deleteOne({ _id: new ObjectId(id) });
  return new Response(null, { status: 204 });
}
