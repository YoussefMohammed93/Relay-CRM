import { config } from "dotenv";
config({ path: ".env.local" });
config();
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL ?? "" }),
});

const SEED_VERSION = "2026-12-08.1";
const PASSWORD = "relay-demo";

const STAGES = [
  { name: "New lead", position: 0, probability: 10, isClosed: false, isWon: false },
  { name: "Qualified", position: 1, probability: 25, isClosed: false, isWon: false },
  { name: "Discovery", position: 2, probability: 40, isClosed: false, isWon: false },
  { name: "Proposal", position: 3, probability: 60, isClosed: false, isWon: false },
  { name: "Negotiation", position: 4, probability: 80, isClosed: false, isWon: false },
  { name: "Closed won", position: 5, probability: 100, isClosed: true, isWon: true },
  { name: "Closed lost", position: 6, probability: 0, isClosed: true, isWon: false },
];

const COMPANIES = [
  { name: "Helios Logistics", domain: "helioslogistics.com", industry: "Logistics", size: "MID", location: "Cairo, EG" },
  { name: "Northwind Studio", domain: "northwind.studio", industry: "Design", size: "SMALL", location: "Berlin, DE" },
  { name: "Kite & Co", domain: "kiteandco.com", industry: "Marketing", size: "SMALL", location: "London, UK" },
  { name: "Verity Health", domain: "verityhealth.io", industry: "Healthcare", size: "LARGE", location: "Dubai, AE" },
  { name: "Pallas Analytics", domain: "pallasanalytics.com", industry: "Software", size: "MID", location: "Austin, US" },
  { name: "Onyx Interiors", domain: "onyxinteriors.co", industry: "Interior design", size: "SOLO", location: "Riyadh, SA" },
  { name: "Meridian Freight", domain: "meridianfreight.com", industry: "Logistics", size: "LARGE", location: "Rotterdam, NL" },
  { name: "Tessellate", domain: "tessellate.dev", industry: "Software", size: "SMALL", location: "Cairo, EG" },
] as const;

const FIRST = ["Mona", "Yara", "Omar", "Laila", "Karim", "Salma", "Tarek", "Nour", "Hana", "Ziad", "Farida", "Rami"];
const LAST = ["Adel", "Fahmy", "Hassan", "Ibrahim", "Kamel", "Mansour", "Nabil", "Rashid", "Sabry", "Tawfik", "Wahba", "Younis"];
const TITLES = ["Head of Ops", "Marketing Lead", "Founder", "CTO", "Finance Manager", "Design Director"];

const DEALS = [
  { title: "Helios: fleet ops rollout", amount: 96500, stage: 4, status: "OPEN" },
  { title: "Northwind: brand system", amount: 24000, stage: 3, status: "OPEN" },
  { title: "Kite & Co: campaign retainer", amount: 18000, stage: 2, status: "OPEN" },
  { title: "Verity: patient portal", amount: 132000, stage: 3, status: "OPEN" },
  { title: "Pallas: data platform", amount: 78000, stage: 1, status: "OPEN" },
  { title: "Onyx: showroom site", amount: 9500, stage: 0, status: "OPEN" },
  { title: "Meridian: tracking dashboard", amount: 54000, stage: 4, status: "OPEN" },
  { title: "Tessellate: design system", amount: 31000, stage: 2, status: "OPEN" },
  { title: "Helios: driver app discovery", amount: 42000, stage: 1, status: "OPEN" },
  { title: "Kite & Co: landing rebuild", amount: 12000, stage: 5, status: "WON" },
  { title: "Northwind: packaging", amount: 15000, stage: 5, status: "WON" },
  { title: "Pallas: dashboard pilot", amount: 26000, stage: 5, status: "WON" },
  { title: "Onyx: catalogue shoot", amount: 7000, stage: 6, status: "LOST" },
  { title: "Verity: intranet refresh", amount: 48000, stage: 6, status: "LOST" },
] as const;

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  const admin = await prisma.user.upsert({
    where: { email: "youssef@relay.dev" },
    update: {},
    create: { name: "Youssef Mohammed", email: "youssef@relay.dev", passwordHash, role: "ADMIN", avatarColor: "blue", isDemo: false },
  });
  const rep = await prisma.user.upsert({
    where: { email: "mona@relay.dev" },
    update: {},
    create: { name: "Mona Adel", email: "mona@relay.dev", passwordHash, role: "REP", avatarColor: "teal", isDemo: true },
  });

  for (const stage of STAGES) {
    await prisma.pipelineStage.upsert({ where: { position: stage.position }, update: stage, create: stage });
  }
  const stages = await prisma.pipelineStage.findMany({ orderBy: { position: "asc" } });

  const companies = [];
  for (const company of COMPANIES) {
    companies.push(
      await prisma.company.upsert({
        where: { domain: company.domain },
        update: {},
        create: { ...company, ownerId: admin.id },
      }),
    );
  }

  const contacts = [];
  for (let i = 0; i < 24; i += 1) {
    const company = companies[i % companies.length];
    const first = FIRST[i % FIRST.length];
    const last = LAST[(i + 3) % LAST.length];
    const email = `${first.toLowerCase()}.${last.toLowerCase()}${i}@${company.domain}`;
    contacts.push(
      await prisma.contact.upsert({
        where: { email },
        update: {},
        create: {
          firstName: first,
          lastName: last,
          email,
          title: TITLES[i % TITLES.length],
          companyId: company.id,
          ownerId: i % 3 === 0 ? rep.id : admin.id,
          source: (["INBOUND", "REFERRAL", "OUTBOUND", "EVENT", "OTHER"] as const)[i % 5],
        },
      }),
    );
  }

  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  for (let i = 0; i < DEALS.length; i += 1) {
    const spec = DEALS[i];
    const company = companies[i % companies.length];
    const contact = contacts[i % contacts.length];
    const stage = stages[spec.stage];
    const existing = await prisma.deal.findFirst({ where: { title: spec.title } });
    if (existing) continue;
    await prisma.deal.create({
      data: {
        title: spec.title,
        companyId: company.id,
        contactId: contact.id,
        ownerId: i % 4 === 0 ? rep.id : admin.id,
        stageId: stage.id,
        amount: spec.amount,
        probability: stage.probability,
        closeDate: new Date(now + (i - 4) * 9 * day),
        status: spec.status as "OPEN" | "WON" | "LOST",
        lostReason: spec.status === "LOST" ? "PRICE" : null,
        lastActivityAt: new Date(now - (i % 7) * 4 * day),
      },
    });
  }

  const deals = await prisma.deal.findMany({ orderBy: { createdAt: "asc" } });
  const activityTypes = ["NOTE", "CALL", "MEETING", "EMAIL", "STAGE_CHANGE"] as const;
  for (let i = 0; i < 40; i += 1) {
    const deal = deals[i % deals.length];
    await prisma.activity.create({
      data: {
        type: activityTypes[i % activityTypes.length],
        dealId: deal.id,
        companyId: deal.companyId,
        contactId: deal.contactId,
        authorId: i % 5 === 0 ? rep.id : admin.id,
        subject: i % 3 === 0 ? "Follow-up call" : null,
        body: i % 3 === 0 ? "Walked through the timeline and the next step." : "Logged from the seed.",
        occurredAt: new Date(now - i * 0.7 * day),
      },
    });
  }

  const templates = [
    { key: "inbound.new-lead", subject: "Quick question about your CRM work", body: "Hi, we found you through a referral and would like to talk about a rollout this quarter." },
    { key: "inbound.requirements", subject: "Re: Quick question about your CRM work", body: "Sharing our requirements doc. The main constraint is the migration window in February." },
    { key: "inbound.budget", subject: "Re: budget and timeline", body: "Our budget is approved up to the number we discussed. Can you send the proposal?" },
    { key: "inbound.proposal-reply", subject: "Re: proposal", body: "Proposal looks good. Two questions on the support terms before we sign." },
    { key: "inbound.legal", subject: "Re: contract", body: "Legal has one comment on the data processing clause. Everything else is agreed." },
    { key: "inbound.signature", subject: "Signed", body: "Signed and returned. Looking forward to kicking off on Monday." },
    { key: "inbound.pause", subject: "Re: timing", body: "We need to pause until Q2. Budget has moved to another project." },
    { key: "inbound.competitor", subject: "Re: evaluation", body: "We are also looking at one other vendor. Can you sharpen the pricing?" },
    { key: "inbound.expansion", subject: "One more team", body: "The pilot went well. Can we add a second team to the rollout?" },
    { key: "inbound.referral", subject: "Intro from Kite & Co", body: "Kite suggested I reach out about the same setup for our team." },
    { key: "inbound.meeting", subject: "Re: Thursday", body: "Thursday at 11 works. Sending an invite." },
    { key: "inbound.churn-risk", subject: "Checking in", body: "We have not heard from anyone in three weeks. Is the project still on track?" },
  ] as const;

  for (let i = 0; i < templates.length; i += 1) {
    const template = templates[i];
    const contact = contacts[i % contacts.length];
    const company = companies[i % companies.length];
    const deal = deals[i % deals.length];
    const existing = await prisma.email.findFirst({ where: { templateKey: template.key } });
    if (existing) continue;
    await prisma.email.create({
      data: {
        direction: "INBOUND",
        fromName: `${contact.firstName} ${contact.lastName}`,
        fromAddress: contact.email,
        toAddress: "youssef@relay.dev",
        subject: template.subject,
        body: template.body,
        snippet: template.body.slice(0, 140),
        threadId: `seed-${i}`,
        sentAt: new Date(now - i * 0.6 * day),
        status: "DELIVERED",
        templateKey: template.key,
        contactId: contact.id,
        companyId: company.id,
        dealId: deal.id,
      },
    });
  }

  await prisma.task.createMany({
    data: [
      { title: "Send the Helios proposal", dueAt: new Date(now + 1 * day), ownerId: admin.id, dealId: deals[0].id, priority: "HIGH" },
      { title: "Chase Verity legal comment", dueAt: new Date(now + 3 * day), ownerId: admin.id, dealId: deals[3].id, priority: "MEDIUM" },
      { title: "Book the Onyx showroom call", dueAt: new Date(now + 5 * day), ownerId: rep.id, dealId: deals[5].id, priority: "LOW" },
    ],
  });

  console.log(`Seeded ${SEED_VERSION}: 2 users, ${companies.length} companies, ${contacts.length} contacts, ${deals.length} deals, ${templates.length} emails.`);
  console.log(`Sign in with youssef@relay.dev / ${PASSWORD}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
