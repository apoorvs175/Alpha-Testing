"use client";
import { RequireAuth, RequireRole } from "@/components/auth-gate";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createCourse } from "@/lib/teacher";
import { uploadFile, buildPath } from "@/lib/storage";
import { showSuccessNotification } from "@/components/global-success-notification";
import { compressImage } from "@/lib/image-compression";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";

export default function NewCoursePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const form = new FormData(e.currentTarget);
      const title = form.get('title') as string;
      const description = form.get('description') as string;
      const category = form.get('category') as string;
      const startDate = form.get('startDate') as string;
      const endDate = form.get('endDate') as string;
      const assignmentsCount = Number(form.get('assignmentsCount') || 0);
      const chaptersCount = Number(form.get('chaptersCount') || 0);
      const outcomes = form.get('outcomes') as string;

      const coverFile = form.get('coverImage') as File | null;
      let coverImageUrl: string | undefined = undefined;
      if (coverFile && coverFile.size > 0) {
        // Compress image before upload
        const compressedFile = await compressImage(coverFile);
        const path = buildPath(['courses', 'public', `${Date.now()}-${compressedFile.name}`]);
        coverImageUrl = await uploadFile(path, compressedFile);
      }

      const courseId = await createCourse({
        ownerUid: user?.uid || '',
        title,
        description,
        category,
        difficulty: 'Intermediate',
        status: 'published',
        startDate,
        endDate,
        coverImageUrl
      } as any);

      showSuccessNotification('Course created successfully');
      router.push('/dashboard/instructor/courses');
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to create course');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RequireAuth>
      <RequireRole role="teacher">
        <div className="mx-auto max-w-3xl p-6">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
            <h1 className="text-2xl font-bold">Create New Course</h1>
            <p className="text-sm text-gray-600">Fill in the course details below and publish.</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-4 bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-100 dark:border-gray-800">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input name="title" required className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white dark:bg-gray-800" />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea name="description" rows={4} required className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white dark:bg-gray-800" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <input name="category" className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white dark:bg-gray-800" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Outcomes</label>
                <input name="outcomes" className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white dark:bg-gray-800" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Start Date</label>
                <input name="startDate" type="date" className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white dark:bg-gray-800" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">End Date</label>
                <input name="endDate" type="date" className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white dark:bg-gray-800" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1">Assignments Count</label>
                <input name="assignmentsCount" type="number" min={0} defaultValue={0} className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white dark:bg-gray-800" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Chapters Count</label>
                <input name="chaptersCount" type="number" min={0} defaultValue={0} className="w-full px-3 py-2 rounded-md border border-gray-200 bg-white dark:bg-gray-800" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Cover Image</label>
              <input name="coverImage" type="file" accept="image/*" className="w-full" />
            </div>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex items-center gap-3">
              <button type="button" onClick={() => router.back()} className="px-4 py-2 rounded-md border">Cancel</button>
              <button type="submit" disabled={loading} className="px-4 py-2 rounded-md bg-indigo-600 text-white">{loading ? 'Saving…' : 'Save Course'}</button>
            </div>
          </form>
        </div>
      </RequireRole>
    </RequireAuth>
  );
}
