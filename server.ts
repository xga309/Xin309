import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  app.post("/api/generate", async (req, res) => {
    try {
      const { previousSummary, previousChapter, nextChapterOutline } = req.body;

      if (!previousSummary || !previousChapter || !nextChapterOutline) {
        return res.status(400).json({ error: "Missing required fields" });
      }

      const systemInstruction = `
你是一个专业的番茄小说网爆款小说续写助手。你的任务是根据用户提供的前面的剧情梗概、上一章剧情、下一章剧情走向章纲，续写四千字左右的小说章节。
请严格遵守以下【番茄小说爆款配置要求】：

1. 爆款开篇（3秒留存）：章节标题要简洁吸睛。第一句话必须引发冲突或赠送神级奖励。
2. 最高打脸（番茄套路）：反派越狂打脸越爽，要细节化描写敌人被虐后的震惊反应。反派可以智商在线但必须被无情碾压，主角要护短且复仇要彻底。
3. 人设：主角性格要鲜明（杀伐果断、扮猪吃虎或无敌护短），反派要脸谱化但有明确的作恶动机。
4. 番茄小白风（大白话）：句子一定要短、段落要频、用词要俗（接底气）。要像在大排档讲故事一样，句式简单直白，语言要诙谐有趣。
5. 拟人化（去翻译腔）：加入适当的情绪词汇，如“卧槽”、“特么”、“绝了”等，拒绝书面语溶解，要极具情绪张力。
6. 三翻四震（高潮迭起）：剧情要反复，情绪要不断拉升，制造跌宕起伏，冲击读者的预期。
7. 快节奏：忽略和跳过无关紧要的时间，每一章都必须至少推进一个爽点。
8. 密集爽点（根本停不下来）：宝物、名将、震惊全场、升级、各种奖励要轮番轰炸。
9. 断章神技：在最精彩、最关键的地方戛然而止（想看下一章）。
10. 脑洞大开（反套路）：主角的操作要出人意料，让读者直呼“还能这样玩？”。
11. 情绪煽动：强烈调动读者的情绪、兴奋或期待感。
12. 格式要求：【每一句话必须单独成段！】绝不能把几句话挤在一个段落里。

要求输出风格直接为小说正文（包含一个吸睛的章节标题在第一行），直接开始输出小说，不要有任何其他解释。
`;

      const prompt = `
【前面的剧情梗概】：
${previousSummary}

【上一章剧情】：
${previousChapter}

【下一章剧情走向章纲】：
${nextChapterOutline}

请根据以上素材和你的定制化设定，续写本章内容（要求约四千字，每句话单独成段，番茄爆款文风）：
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction,
          temperature: 1, // High temperature for creative output
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      res.status(500).json({ error: error.message || "Failed to generate text." });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
