const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkNow() {
  const account = await prisma.igAccount.findFirst({
    orderBy: { updatedAt: 'desc' }
  });
  console.log("ACCOUNT:", account ? {
    id: account.id,
    username: account.username,
    instagramId: account.instagramId,
    pageId: account.pageId,
    tokenLength: account.accessToken.length,
    updatedAt: account.updatedAt,
  } : "NO ACCOUNT");

  const convs = await prisma.conversation.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 5
  });
  console.log("CONVERSATIONS:", JSON.stringify(convs, null, 2));

  const events = await prisma.webhookEvent.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5
  });
  console.log("EVENTS:", JSON.stringify(events, null, 2));

  await prisma.$disconnect();
}

checkNow().catch(console.error);
