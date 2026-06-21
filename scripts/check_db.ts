import { config } from "dotenv";
config();
import { prisma } from "../lib/db";

async function main() {
  const articles = await prisma.article.findMany({
    select: { title: true, isAnalyzed: true, category: true, severity: true }
  });
  console.log(JSON.stringify(articles, null, 2));
  await prisma.$disconnect();
}
main();
