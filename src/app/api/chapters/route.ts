import { NextRequest } from "next/server";
import { getCollection } from "@/lib/mongo";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    const col = await getCollection("chapters");
    const q = courseId ? { courseId } : {};
    const rows = await col.find(q).sort({ orderIndex: 1, createdAt: 1 }).toArray();
    const res = rows.map((r: any) => ({
      id: String(r._id),
      courseId: r.courseId,
      title: r.title,
      description: r.description,
      status: r.status,
      orderIndex: r.orderIndex,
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
    const col = await getCollection("chapters");
    const doc = {
      courseId: String(data.courseId || ""),
      title: String(data.title || ""),
      description: String(data.description || ""),
      status: String(data.status || "draft"),
      orderIndex: Number(data.orderIndex ?? 0),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const res = await col.insertOne(doc);
    return new Response(JSON.stringify({ id: String(res.insertedId) }), { status: 201 });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500 });
  }
}
