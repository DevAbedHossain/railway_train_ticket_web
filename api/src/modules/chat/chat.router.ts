import { GoogleGenAI } from "@google/genai";
import { Router } from "express";
import { getGeminiKey } from "../../config/env.ts";
import { requireRole } from "../identity/auth.guard.ts";

export const chatRouter = Router();

const env = getGeminiKey();

const ai = new GoogleGenAI({ apiKey: env.gemini_api_key });

// POST /api/v1/chat — body: { message }. Signed-in users only.
chatRouter.post("/", requireRole("PASSENGER", "OPERATOR", "ADMIN"), async (req, res) => {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : ""
    if (message === "") {
        res.status(400).send({ message: "message is required." })
        return
    }

    try {
        const interaction = await ai.interactions.create({
            model: env.gemini_model,
            input: message
        })

        res.send({ message: interaction.output_text })
    } catch (err) {
        console.error("Chat request failed: ", err)
        res.status(502).send({ message: "The assistant is unavailable. Please try again." })
    }
})

chatRouter.get("/general", async (req, res) => {

    const interaction = await ai.interactions.create({
        model: env.gemini_model,
        input: "explain in one line: how tomato becomes red."
    })

    console.log(interaction.output_text);

    res.send({ message: interaction.output_text })
})

chatRouter.get("/stream", async (req, res) => {
    res.setHeader("Content-Type", "text/plain");

    const stream = await ai.interactions.create({
        model: env.gemini_model,
        input: "explain in one line: how tomato becomes red.",
        stream: true
    })

    for await (const event of stream) {
        console.log(event)
    }

    console.log("Streaming completed!");

    res.end();
})