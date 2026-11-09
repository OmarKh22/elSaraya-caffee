// نسخ الأصول الثابتة إلى مخرجات standalone — بديل متوافق مع ويندوز لأمر cp
import { cpSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = process.cwd();

const targets = [
  { from: path.join(root, ".next", "static"), to: path.join(root, ".next", "standalone", ".next", "static") },
  { from: path.join(root, "public"), to: path.join(root, ".next", "standalone", "public") },
];

for (const { from, to } of targets) {
  if (!existsSync(from)) {
    console.warn(`⚠ المسار غير موجود، تم التخطي: ${path.relative(root, from)}`);
    continue;
  }
  mkdirSync(path.dirname(to), { recursive: true });
  cpSync(from, to, { recursive: true });
  console.log(`✓ تم نسخ ${path.relative(root, from)} إلى ${path.relative(root, to)}`);
}
