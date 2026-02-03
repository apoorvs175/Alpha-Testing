"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import dynamic from "next/dynamic";
import React from "react";
import { Clock, Users, Trophy, Play, Save, CheckCircle2 } from "lucide-react";
import { LoadingButton, LoadingSpinner } from "@/components/loading";
import { useAuth } from "@/hooks/useAuth";
import axios from "axios";
import toast from "react-hot-toast";
import { getFirebase } from "@/lib/firebase";
import { hasFirebaseConfig } from "@/lib/env";

const Monaco = dynamic(() => import("@monaco-editor/react"), { ssr: false });

type ProblemDoc = {
  id: string;
  name: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  sampleInput?: string;
  sampleOutput?: string;
  testCases?: Array<{ input: string; output: string; explanation?: string }>;
};

export default function ProblemDetailPage() {
  const params = useParams();
  const problemId = params.id as string;
  const [problem, setProblem] = useState<ProblemDoc | null>(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("cpp");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    (async () => {
      if (!hasFirebaseConfig()) return;
      const { db } = getFirebase();
      const { doc, getDoc } = await import("firebase/firestore");
      const ref = doc(db, "problems", problemId);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data() as any;
        const pd: ProblemDoc = {
          id: snap.id,
          name: data.name,
          description: data.description,
          difficulty: data.difficulty,
          sampleInput: data.sampleInput,
          sampleOutput: data.sampleOutput,
          testCases: data.testCases || [],
        };
        setProblem(pd);
      }
    })();
  }, [problemId]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Easy": return "text-green-600 dark:text-green-400";
      case "Medium": return "text-yellow-600 dark:text-yellow-400";
      case "Hard": return "text-red-600 dark:text-red-400";
      default: return "text-gray-600 dark:text-gray-400";
    }
  };

  const runCode = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to run code");
      return;
    }

    setLoading(true);
    setOutput("");
    try {
      const res = await axios.post("/api/judge0", { code, language });
      setOutput(res.data.output ?? "");
      toast.success("Code executed successfully!");
    } catch (e: any) {
      const errorMsg = e?.message || "Execution failed";
      setOutput(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const runTestCases = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to run test cases");
      return;
    }
    if (!problem) return;

    setLoading(true);
    setOutput("");
    
    try {
      let allPassed = true;
      let results = "";
      
      // Run code against each test case
      for (let i = 0; i < (problem.testCases || []).length; i++) {
        const example = (problem.testCases || [])[i];
        const testInput = example.input.split("= ")[1]?.replace(/[\[\],]/g, " ") || "";
        
        try {
          const res = await axios.post("/api/judge0", { 
            code: code + `\n// Test input: ${testInput}`, 
            language 
          });
          
          const actualOutput = res.data.output?.trim() || "";
          const expectedOutput = (example.output || "").replace(/[\[\]]/g, "").trim();
          
          const passed = actualOutput === expectedOutput;
          allPassed = allPassed && passed;
          
          results += `Test Case ${i + 1}: ${passed ? "✅ PASSED" : "❌ FAILED"}\n`;
          results += `Input: ${example.input}\n`;
          results += `Expected: ${example.output}\n`;
          results += `Got: ${actualOutput}\n\n`;
        } catch (e) {
          allPassed = false;
          results += `Test Case ${i + 1}: ❌ RUNTIME ERROR\n`;
          results += `Error: ${e}\n\n`;
        }
      }
      
      results += `\n${allPassed ? "🎉 All test cases passed!" : "❌ Some test cases failed"}`;
      setOutput(results);
      
      if (allPassed) {
        toast.success("All test cases passed!");
      } else {
        toast.error("Some test cases failed");
      }
    } catch (e: any) {
      const errorMsg = e?.message || "Test execution failed";
      setOutput(errorMsg);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const submitSolution = async () => {
    if (!isAuthenticated) {
      toast.error("Please sign in to submit solution");
      return;
    }
    if (!problem) return;

    setSubmitting(true);
    try {
      // First run all test cases
      let allPassed = true;
      
      for (let i = 0; i < (problem.testCases || []).length; i++) {
        const example = (problem.testCases || [])[i];
        const testInput = example.input.split("= ")[1]?.replace(/[\[\],]/g, " ") || "";
        
        try {
          const res = await axios.post("/api/judge0", { 
            code: code + `\n// Test input: ${testInput}`, 
            language 
          });
          
          const actualOutput = res.data.output?.trim() || "";
          const expectedOutput = (example.output || "").replace(/[\[\]]/g, "").trim();
          
          if (actualOutput !== expectedOutput) {
            allPassed = false;
            break;
          }
        } catch (e) {
          allPassed = false;
          break;
        }
      }
      
      if (!allPassed) {
        toast.error("Solution failed test cases. Please fix your code.");
        return;
      }
      
      // Simulate submission to backend
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Update user progress (in real app, this would be done on backend)
      if (hasFirebaseConfig()) {
        try {
          const { db } = getFirebase();
          const { collection, addDoc, serverTimestamp } = await import("firebase/firestore");
          await addDoc(collection(db, "submissions"), {
            problemId: problem.id,
            userId: user?.uid || null,
            code,
            language,
            status: "accepted",
            createdAt: serverTimestamp(),
            testCasesPassed: (problem.testCases || []).length,
            totalTestCases: (problem.testCases || []).length,
          });
        } catch {}
      } else {
        const submission = {
          problemId: problem.id,
          userId: user?.uid,
          code,
          language,
          status: "accepted",
          timestamp: new Date().toISOString(),
          testCasesPassed: (problem.testCases || []).length,
          totalTestCases: (problem.testCases || []).length
        };
        const submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
        submissions.push(submission);
        localStorage.setItem("submissions", JSON.stringify(submissions));
      }
      
      toast.success("Solution submitted successfully! Progress updated.");
      setOutput("✅ Solution accepted! All test cases passed.\n\nYour submission has been recorded and your progress has been updated.");
      
    } catch (e: any) {
      toast.error("Failed to submit solution");
    } finally {
      setSubmitting(false);
    }
  };

  if (!problem) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size="lg" />
          <p className="mt-4 text-gray-600 dark:text-gray-400">Loading problem...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl p-4">
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <h1 className="text-2xl font-bold">{problem.name}</h1>
              <span className={`text-sm font-medium ${getDifficultyColor(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
            </div>
             
            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-6">
              {problem.sampleInput && (
                <div className="flex items-center gap-1">
                  <Clock size={16} />
                  <span>Sample I/O available</span>
                </div>
              )}
            </div>
          </div>

          <div className="prose dark:prose-invert max-w-none">
            <div className="whitespace-pre-line text-gray-700 dark:text-gray-300">
              {problem.description}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Examples</h3>
            {(problem.testCases || []).map((example, index) => (
              <div key={index} className="mb-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-900">
                <div className="mb-2">
                  <strong>Input:</strong> <code className="text-sm">{example.input}</code>
                </div>
                <div className="mb-2">
                  <strong>Output:</strong> <code className="text-sm">{example.output}</code>
                </div>
                {example.explanation && (
                  <div>
                    <strong>Explanation:</strong> <span className="text-sm">{example.explanation}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="h-10 rounded-md border border-black/10 dark:border-white/10 px-3 bg-white dark:bg-black"
              >
                <option value="cpp">C++</option>
                <option value="python">Python</option>
                <option value="java">Java</option>
              </select>
            </div>
            
            <div className="flex items-center gap-2">
              <LoadingButton
                loading={loading}
                onClick={runCode}
                disabled={!isAuthenticated}
                className="h-10 px-4 rounded-md border border-black/10 dark:border-white/10 hover:bg-black/5 dark:hover:bg-white/5 flex items-center gap-2 disabled:opacity-50"
              >
                <Play size={16} />
                Run
              </LoadingButton>
              <LoadingButton
                loading={loading}
                onClick={runTestCases}
                disabled={!isAuthenticated}
                className="h-10 px-4 rounded-md border border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 flex items-center gap-2 disabled:opacity-50"
              >
                <CheckCircle2 size={16} />
                Test
              </LoadingButton>
              <LoadingButton
                loading={submitting}
                onClick={submitSolution}
                disabled={!isAuthenticated}
                className="h-10 px-4 rounded-md bg-indigo-600 text-white hover:bg-indigo-500 flex items-center gap-2 disabled:opacity-50"
              >
                <Trophy size={16} />
                Submit
              </LoadingButton>
            </div>
          </div>

          <div className="h-[400px] border border-black/10 dark:border-white/10 rounded-lg overflow-hidden">
            <Monaco
              height="100%"
              language={language === "cpp" ? "cpp" : language}
              theme="vs-dark"
              value={code}
              onChange={(v) => setCode(v || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
              }}
            />
          </div>

          <div className="h-[200px] p-4 rounded-lg border border-black/10 dark:border-white/10 overflow-auto bg-black text-green-300">
            {loading && (
              <div className="flex items-center gap-2">
                <LoadingSpinner size="sm" />
                <span>Executing code...</span>
              </div>
            )}
            {!loading && (
              <pre className="text-sm">{output || "Run your code to see output..."}</pre>
            )}
          </div>
        </div>
      </div>
    </div>
  </div>
  );
}
