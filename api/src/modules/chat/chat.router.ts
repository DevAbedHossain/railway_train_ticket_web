import { GoogleGenAI } from "@google/genai";
import { Router } from "express";
import { getGeminiKey } from "../../config/env.ts";
import { requireRole, type AuthUser } from "../identity/auth.guard.ts";
import { buildUserContext } from "./chat.context.ts";
import { faqSystemInstruction } from "./chat.faq.ts";

export const chatRouter = Router();

const env = getGeminiKey();

const ai = new GoogleGenAI({ apiKey: env.gemini_api_key });

/** Upper bound on one chat message, to bound model cost per request. */
const MAX_MESSAGE_LENGTH = 2000;

// POST /api/v1/chat — body: { message }. Signed-in users only.
chatRouter.post("/", requireRole("PASSENGER", "OPERATOR", "ADMIN"), async (req, res) => {
    const message = typeof req.body?.message === "string" ? req.body.message.trim() : ""
    if (message === "" || message.length > MAX_MESSAGE_LENGTH) {
        res.status(400).send({ message: `message is required (at most ${MAX_MESSAGE_LENGTH} characters).` })
        return
    }

    // Role-scoped account data from the session user (set by requireRole).
    const systemInstruction = `${faqSystemInstruction}\n${await buildUserContext(res.locals.authUser as AuthUser)}`

    // Gemini sometimes answers 503 (model overloaded) or 429 (rate limit) for
    // a short while; retry those a couple of times before giving up.
    const retryDelaysMs = [2000, 5000]

    for (let attempt = 0; ; attempt++) {
        try {
            const interaction = await ai.interactions.create({
                model: env.gemini_model,
                system_instruction: systemInstruction,
                input: message
            })

            res.send({ message: interaction.output_text })
            return
        } catch (err) {
            const status = (err as { status?: number }).status
            const isTemporary = status === 503 || status === 429

            if (isTemporary && attempt < retryDelaysMs.length) {
                console.warn(`Chat: Gemini returned ${status}, retrying (${attempt + 1}/${retryDelaysMs.length})`)
                await new Promise((resolve) => setTimeout(resolve, retryDelaysMs[attempt]))
                continue
            }

            console.error("Chat request failed: ", status ?? err)
            res.status(isTemporary ? 503 : 502).send({
                message: isTemporary
                    ? "The assistant is busy right now. Please try again in a minute."
                    : "The assistant is unavailable. Please try again."
            })
            return
        }
    }
})

// Demo endpoints: Admin only, so anonymous callers cannot spend the API quota.
chatRouter.get("/general", requireRole("ADMIN"), async (req, res) => {

    const interaction = await ai.interactions.create({
        model: env.gemini_model,
        input: "explain in one line: how tomato becomes red."
    })

    console.log(interaction.output_text);

    res.send({ message: interaction.output_text })
})

chatRouter.get("/stream", requireRole("ADMIN"), async (req, res) => {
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