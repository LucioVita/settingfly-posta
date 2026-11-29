const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();
Promise.all([
  p.igAccount.findMany(),
  p.conversation.count(),
  p.webhookEvent.count()
]).then(([accounts, convs, webhooks]) => {
  console.log('=== IgAccounts ===');
  console.log(JSON.stringify(accounts, null, 2));
  console.log('Conversations:', convs);
  console.log('WebhookEvents:', webhooks);
  p.$disconnect();
}).catch(e => { console.error(e); p.$disconnect(); });
