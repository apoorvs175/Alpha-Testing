"use client";
import { RequireAuth } from "@/components/auth-gate";
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { BookOpen, Clock, Users, Trophy, Calendar, ChevronRight, Play, CheckCircle, Lock } from "lucide-react";
import Link from "next/link";

interface CourseModule {
  id: string;
  title: string;
  description: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  lessons: Lesson[];
}

interface Lesson {
  id: string;
  title: string;
  type: "video" | "reading" | "coding" | "quiz";
  duration: string;
  completed: boolean;
}

interface CourseDetail {
  id: string;
  title: string;
  instructor: string;
  description: string;
  longDescription: string;
  progress: number;
  totalModules: number;
  completedModules: number;
  enrolledStudents: number;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  category: string;
  rating: number;
  reviews: number;
  modules: CourseModule[];
  skills: string[];
  requirements: string[];
}

const mockCourseDetails: Record<string, CourseDetail> = {
  "1": {
    id: "1",
    title: "Data Structures & Algorithms",
    instructor: "Dr. Sarah Johnson",
    description: "Master fundamental data structures and algorithmic thinking",
    longDescription: "This comprehensive course covers essential data structures and algorithms that form the foundation of computer science. You'll learn to implement and analyze arrays, linked lists, stacks, queues, trees, graphs, and advanced algorithms including sorting, searching, and dynamic programming. Through hands-on coding exercises and real-world examples, you'll develop the problem-solving skills needed for technical interviews and software development.",
    progress: 75,
    totalModules: 8,
    completedModules: 6,
    enrolledStudents: 156,
    difficulty: "Intermediate",
    category: "Computer Science",
    rating: 4.8,
    reviews: 124,
    skills: ["Arrays", "Linked Lists", "Trees", "Graphs", "Sorting", "Dynamic Programming"],
    requirements: ["Basic programming knowledge", "Understanding of loops and functions", "Familiarity with at least one programming language"],
    modules: [
      {
        id: "1",
        title: "Introduction to Data Structures",
        description: "Overview of data structures and their importance in programming",
        duration: "2 hours",
        completed: true,
        locked: false,
        lessons: [
          { id: "1", title: "What are Data Structures?", type: "video", duration: "15 min", completed: true },
          { id: "2", title: "Time and Space Complexity", type: "reading", duration: "20 min", completed: true },
          { id: "3", title: "Big O Notation", type: "video", duration: "25 min", completed: true },
          { id: "4", title: "Practice Problems", type: "coding", duration: "60 min", completed: true }
        ]
      },
      {
        id: "2",
        title: "Arrays and Strings",
        description: "Working with arrays and string manipulation techniques",
        duration: "3 hours",
        completed: true,
        locked: false,
        lessons: [
          { id: "1", title: "Array Fundamentals", type: "video", duration: "20 min", completed: true },
          { id: "2", title: "Two Pointer Technique", type: "video", duration: "30 min", completed: true },
          { id: "3", title: "String Algorithms", type: "reading", duration: "25 min", completed: true },
          { id: "4", title: "Coding Exercises", type: "coding", duration: "105 min", completed: true }
        ]
      },
      {
        id: "3",
        title: "Linked Lists",
        description: "Understanding and implementing various types of linked lists",
        duration: "2.5 hours",
        completed: true,
        locked: false,
        lessons: [
          { id: "1", title: "Singly Linked Lists", type: "video", duration: "25 min", completed: true },
          { id: "2", title: "Doubly Linked Lists", type: "video", duration: "20 min", completed: true },
          { id: "3", title: "Circular Linked Lists", type: "reading", duration: "15 min", completed: true },
          { id: "4", title: "Implementation Practice", type: "coding", duration: "70 min", completed: true }
        ]
      },
      {
        id: "4",
        title: "Stacks and Queues",
        description: "LIFO and FIFO data structures with practical applications",
        duration: "2 hours",
        completed: false,
        locked: false,
        lessons: [
          { id: "1", title: "Stack Implementation", type: "video", duration: "20 min", completed: true },
          { id: "2", title: "Queue Implementation", type: "video", duration: "20 min", completed: true },
          { id: "3", title: "Applications and Use Cases", type: "reading", duration: "15 min", completed: false },
          { id: "4", title: "Problem Solving", type: "coding", duration: "65 min", completed: false }
        ]
      },
      {
        id: "5",
        title: "Trees and Binary Search Trees",
        description: "Hierarchical data structures and tree algorithms",
        duration: "4 hours",
        completed: false,
        locked: false,
        lessons: [
          { id: "1", title: "Tree Fundamentals", type: "video", duration: "30 min", completed: false },
          { id: "2", title: "Binary Trees", type: "video", duration: "35 min", completed: false },
          { id: "3", title: "Tree Traversals", type: "reading", duration: "25 min", completed: false },
          { id: "4", title: "BST Operations", type: "coding", duration: "130 min", completed: false }
        ]
      },
      {
        id: "6",
        title: "Graphs",
        description: "Graph theory and graph algorithms",
        duration: "3.5 hours",
        completed: false,
        locked: true,
        lessons: [
          { id: "1", title: "Graph Representation", type: "video", duration: "25 min", completed: false },
          { id: "2", title: "BFS and DFS", type: "video", duration: "40 min", completed: false },
          { id: "3", title: "Shortest Path Algorithms", type: "reading", duration: "30 min", completed: false },
          { id: "4", title: "Graph Problems", type: "coding", duration: "95 min", completed: false }
        ]
      },
      {
        id: "7",
        title: "Sorting Algorithms",
        description: "Comprehensive study of sorting techniques",
        duration: "3 hours",
        completed: false,
        locked: true,
        lessons: [
          { id: "1", title: "Bubble and Selection Sort", type: "video", duration: "20 min", completed: false },
          { id: "2", title: "Merge and Quick Sort", type: "video", duration: "35 min", completed: false },
          { id: "3", title: "Advanced Sorting", type: "reading", duration: "25 min", completed: false },
          { id: "4", title: "Sorting Practice", type: "coding", duration: "100 min", completed: false }
        ]
      },
      {
        id: "8",
        title: "Dynamic Programming",
        description: "Advanced problem-solving technique with memoization",
        duration: "4 hours",
        completed: false,
        locked: true,
        lessons: [
          { id: "1", title: "DP Fundamentals", type: "video", duration: "30 min", completed: false },
          { id: "2", title: "Memoization vs Tabulation", type: "video", duration: "25 min", completed: false },
          { id: "3", title: "Common DP Patterns", type: "reading", duration: "35 min", completed: false },
          { id: "4", title: "DP Problem Solving", type: "coding", duration: "130 min", completed: false }
        ]
      }
    ]
  }
};

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.id as string;
  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [activeModule, setActiveModule] = useState<string | null>(null);

  useEffect(() => {
    const foundCourse = mockCourseDetails[courseId];
    if (foundCourse) {
      setCourse(foundCourse);
    }
  }, [courseId]);

  if (!course) {
    return (
      <RequireAuth>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Course Not Found</h1>
            <Link href="/dashboard/student/courses" className="text-indigo-600 hover:text-indigo-500">
              Back to Courses
            </Link>
          </div>
        </div>
      </RequireAuth>
    );
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Beginner": return "text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20";
      case "Intermediate": return "text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20";
      case "Advanced": return "text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20";
      default: return "text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/20";
    }
  };

  const getLessonIcon = (type: string) => {
    switch (type) {
      case "video": return Play;
      case "reading": return BookOpen;
      case "coding": return Trophy;
      case "quiz": return CheckCircle;
      default: return BookOpen;
    }
  };

  return (
    <RequireAuth>
      <div className="mx-auto max-w-7xl p-6">
        {/* Course Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
            <Link href="/dashboard/student/courses" className="hover:text-indigo-600">Courses</Link>
            <ChevronRight size={16} />
            <span>{course.title}</span>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {course.title}
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-6">
                {course.description}
              </p>
              <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-6">
                {course.longDescription}
              </p>

              {/* Course Stats */}
              <div className="flex flex-wrap gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-gray-400" />
                  <span className="text-sm">{course.enrolledStudents} students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-gray-400" />
                  <span className="text-sm">{course.totalModules} modules</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy size={16} className="text-gray-400" />
                  <span className="text-sm">{course.rating} ★ ({course.reviews} reviews)</span>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getDifficultyColor(course.difficulty)}`}>
                  {course.difficulty}
                </span>
              </div>

              {/* Skills You'll Learn */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Skills You'll Learn</h3>
                <div className="flex flex-wrap gap-2">
                  {course.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Requirements */}
              <div>
                <h3 className="text-lg font-semibold mb-3">Requirements</h3>
                <ul className="space-y-2">
                  {course.requirements.map((req, index) => (
                    <li key={index} className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                      <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Course Progress Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-24 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Course Progress</span>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {course.progress}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${course.progress}%` }}
                    />
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                    {course.completedModules} of {course.totalModules} modules completed
                  </p>
                </div>

                <div className="mb-6">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Instructor</p>
                  <p className="font-semibold">{course.instructor}</p>
                </div>

                <Link
                  href={`/dashboard/student/courses/${course.id}/continue`}
                  className="w-full bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2"
                >
                  <Play size={16} />
                  Continue Learning
                </Link>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Course Modules */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-bold mb-6">Course Content</h2>
          <div className="space-y-4">
            {course.modules.map((module, index) => (
              <div
                key={module.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => setActiveModule(activeModule === module.id ? null : module.id)}
                  className="w-full p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {module.completed ? (
                        <CheckCircle size={20} className="text-green-500" />
                      ) : module.locked ? (
                        <Lock size={20} className="text-gray-400" />
                      ) : (
                        <div className="w-5 h-5 border-2 border-gray-300 rounded-full" />
                      )}
                      <div>
                        <h3 className="font-semibold">
                          Module {index + 1}: {module.title}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {module.description} • {module.duration}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      size={20}
                      className={`transform transition-transform ${
                        activeModule === module.id ? "rotate-90" : ""
                      }`}
                    />
                  </div>
                </button>

                {activeModule === module.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50"
                  >
                    <div className="p-4 space-y-2">
                      {module.lessons.map((lesson) => {
                        const LessonIcon = getLessonIcon(lesson.type);
                        return (
                          <div
                            key={lesson.id}
                            className="flex items-center gap-3 p-2 rounded hover:bg-white dark:hover:bg-gray-800 transition-colors"
                          >
                            <LessonIcon size={16} className="text-gray-400" />
                            <div className="flex-1">
                              <p className="text-sm font-medium">{lesson.title}</p>
                              <p className="text-xs text-gray-500">{lesson.duration}</p>
                            </div>
                            {lesson.completed && (
                              <CheckCircle size={16} className="text-green-500" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </RequireAuth>
  );
}

