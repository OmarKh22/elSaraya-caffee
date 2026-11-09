// وصف صورة عبر نموذج الرؤية — للتحقق البصري من المشهد
import ZAI from "z-ai-web-dev-sdk";
import { readFileSync } from "fs";

async function main() {
  const imgPath = process.argv[2];
  const question = process.argv[3] || "صف هذه الصورة بالتفصيل";
  const zai = await ZAI.create();
  const b64 = readFileSync(imgPath).toString("base64");
  const res = await zai.chat.completions.create({
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: question },
          { type: "image_url", image_url: { url: `data:image/png;base64,${b64}` } },
        ],
      },
    ],
    model: "glm-4.5v",
  });
  console.log(res.choices[0]?.message?.content ?? "no answer");
}

main().catch((e) => console.error("ERR", e.message));
