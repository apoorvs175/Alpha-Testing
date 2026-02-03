import { NextRequest } from "next/server";
import { getCollection } from "@/lib/mongo";
import { ObjectId } from "mongodb";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const col = await getCollection("chapters");
  const r = await col.findOne({ _id: new ObjectId(id) });
  if (!r) return new Response(JSON.stringify({ error: "Not found" }), { status: 404 });
  return new Response(JSON.stringify({ id: String(r._id), courseId: String((r as any).courseId), title: (r as any).title, description: (r as any).description, status: (r as any).status, orderIndex: (r as any).orderIndex, createdAt: (r as any).createdAt, updatedAt: (r as any).updatedAt }), { status: 200 });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const data = await req.json();
  const { id } = await params;
  const col = await getCollection("chapters");
  const update: any = { updatedAt: new Date() };
  ["title", "description", "status", "orderIndex"].forEach(k => {
    if (data[k] !== undefined) update[k] = data[k];
  });
  await col.updateOne({ _id: new ObjectId(id) }, { $set: update });
  return new Response(null, { status: 204 });
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const col = await getCollection("chapters");
  await col.deleteOne({ _id: new ObjectId(id) });
  return new Response(null, { status: 204 });
}
