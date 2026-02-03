import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

export async function POST(req: NextRequest) {
  try {
    const { code, language } = await req.json();

    if (!code) {
      return NextResponse.json(
        { error: "Code is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GOOGLE_AI_KEY || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { 
          error: "AI_CONFIGURATION_MISSING", 
          message: "Please configure GOOGLE_AI_KEY in your .env.local file to enable intelligent analysis." 
        },
        { status: 503 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Use gemini-2.0-flash as verified by model listing for this API key
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
      You are an expert code analyzer. Analyze the following ${language} code.
      
      Code:
      ${code}

      Please provide:
      1. Time Complexity (Big O notation)
      2. Space Complexity (Big O notation)
      3. Detected Topics (e.g., Arrays, Recursion, DP, etc.)
      4. A suggestion for a better/optimal approach (if applicable, otherwise say "Current solution is optimal"). Explain why.
      5. The optimized code (if applicable, otherwise return the original code).

      Return the result strictly in the following JSON format (no markdown formatting):
      {
        "timeComplexity": "string",
        "spaceComplexity": "string",
        "topics": ["string", "string"],
        "suggestion": "string",
        "optimizedCode": "string"
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Clean up markdown code blocks if present
      const cleanedText = text.replace(/```json/g, "").replace(/```/g, "").trim();
      
      try {
        const analysis = JSON.parse(cleanedText);
        return NextResponse.json(analysis);
      } catch (parseError) {
        console.error("Failed to parse AI response:", text);
        return NextResponse.json(
          { error: "Failed to parse analysis results" },
          { status: 500 }
        );
      }
    } catch (genError: any) {
      console.error("Generation error:", genError);
      
      // Attempt to list models to debug permissions/availability
      // try {
      //   console.log("Listing available models due to error...");
      //   // Note: listModels is not directly available on genAI instance in all SDK versions, 
      //   // but usually via a model manager or similar. 
      //   // For now, we rely on the specific error message.
      // } catch (e) {}

      // If 404, it implies model not found. 
      if (genError.message?.includes("404") || genError.toString().includes("Not Found")) {
         return NextResponse.json(
          { 
            error: "MODEL_NOT_FOUND", 
            message: "The configured AI model is not available with your API key. Please check your Google AI Studio account." 
          },
          { status: 503 }
        );
      }
      throw genError;
    }

  } catch (error: any) {
    console.error("Analysis error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
