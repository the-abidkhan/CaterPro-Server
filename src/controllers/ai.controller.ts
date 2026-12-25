
import { Request, Response } from "express";
import { generateAIResponse } from "../services/ai.service";

const chatWithAI = async (req: Request, res: Response) => {
  try {
    const { message, history } = req.body || {};

    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    ) {
      res.status(400).json({
        success: false,
        message: "Message is required and must be under 2000 characters",
      });
      return;
    }

    const validHistory = Array.isArray(history)
      ? history
          .filter(
            (item) =>
              item &&
              (item.role === "user" || item.role === "model") &&
              typeof item.content === "string"
          )
          .slice(-8)
          .map((item) => ({
            role: item.role as "user" | "model",
            content: item.content.slice(0, 2000),
          }))
      : [];

    const answer = await generateAIResponse(
      message.trim(),
      validHistory
    );

    res.status(200).json({
      success: true,
      message: "AI response generated successfully",
      data: {
        answer,
      },
    });
  } catch (error) {
    console.error("AI Chat Error:", error);

    res.status(502).json({
      success: false,
      message: "AI assistant is temporarily unavailable. Please try again.",
    });
  }
};

export { chatWithAI };
