import "dotenv/config";
import express from "express";
import graph from "./graph.js";

const app = express();
const port = process.env.PORT || 8000;

app.use(express.json({ limit: "25mb" }));

app.get("/health", (req, res) => {
    return res.json({ message: "healthy" });
});

app.post("/chat", async (req, res) => {
    try {
        const { query, attachments = [] } = req.body;

        const textFiles = attachments.filter((a) => !a.isImage && a.textContent);
        const imageFiles = attachments.filter((a) => a.isImage && a.dataUrl);

        let fullText = query || "";
        if (textFiles.length > 0) {
            const fileSections = textFiles
                .map((f) => `\n\n--- File: ${f.name} ---\n${f.textContent}`)
                .join("");
            fullText = `${fullText}${fileSections}`.trim();
        }

        const userContent =
            imageFiles.length > 0
                ? [
                      { type: "text", text: fullText || "Please analyze the attached image(s)." },
                      ...imageFiles.map((img) => ({
                          type: "image_url",
                          image_url: img.dataUrl,
                      })),
                  ]
                : fullText;

        const today = new Date().toLocaleDateString("en-US", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
        });

        const systemPrompt = `You are CLARA, a helpful personal AI assistant. Today's date is ${today}. For any question about current events, sports, captains, winners, news, prices, or anything that may have changed recently, ALWAYS use your web search tool first to get the latest real-time information as of ${today} instead of relying on outdated training data.`;

        const aiMsg = await graph.invoke({
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userContent }
            ]
        });

        const lastMessage =
            aiMsg.messages[aiMsg.messages.length - 1];

        const rawContent = lastMessage?.content;
        const responseText = Array.isArray(rawContent)
            ? rawContent
                  .map((part) => (typeof part === "string" ? part : part?.text || ""))
                  .filter(Boolean)
                  .join("\n")
            : typeof rawContent === "string"
              ? rawContent
              : JSON.stringify(rawContent ?? "");

        return res.status(200).json({
            response: responseText
        });

    } catch (error) {
        console.error("Chat Error:", error);

        return res.status(500).json({
            error: error.message
        });
    }
});

const server = app.listen(port, () => {
    console.log("Server started at", port);
    console.log("Server listening:", server.listening);
});

server.on("close", () => {
    console.log("Server was closed!");
});

server.on("error", (error) => {
    console.error("Server error:", error);
});