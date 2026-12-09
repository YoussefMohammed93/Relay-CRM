/**
 * The seed, as a function so the app can call it too: Settings -> Data ->
 * Reset demo data runs exactly this, so a reset always lands the same
 * workspace the first install produced.
 */
import bcrypt from "bcryptjs";
import type { PrismaClient } from "@/lib/generated/prisma/client";

/** Everything the seed needs, so it can run on the client or inside a transaction. */
export type SeedClient = Omit<PrismaClient, "$connect" | "$disconnect" | "$on" | "$transaction" | "$extends">;

const SEED_VERSION = "2026-12-09.1";

/** The demo account: the one set of credentials this project publishes. */
export const DEMO_EMAIL = "ibrahim@relay.dev";
export const DEMO_PASSWORD = "relay-demo";

/**
 * The owner account, so the app can be run on a laptop with an admin of your
 * own. Its password is written down in this file, which is exactly why it must
 * never be created on a deployment anyone can reach: see seedPlan() below.
 */
export const OWNER_EMAIL = "youssef@relay.dev";
const OWNER_PASSWORD = "relay-owner";

export type SeedTarget = "local" | "production";

/**
 * Where this seed is running. On production the seed creates the demo account
 * and nothing else, because the owner password above is in the repository.
 * SEED_TARGET overrides the guess (a local production build still counts as
 * local until you say otherwise), and SEED_OWNER_PASSWORD creates the owner
 * account on production with a password that is not in the repository.
 */
export function seedTarget(): SeedTarget {
  const explicit = process.env.SEED_TARGET?.trim().toLowerCase();
  if (explicit === "local" || explicit === "production") return explicit;
  if (process.env.VERCEL_ENV?.trim() === "production") return "production";
  if (process.env.NODE_ENV === "production") return "production";
  return "local";
}

export type SeedOptions = { target?: SeedTarget; ownerPassword?: string };

/** What a seed run is allowed to create, decided before it touches the database. */
export function seedPlan(options?: SeedOptions) {
  const target = options?.target ?? seedTarget();
  const ownerPassword = options?.ownerPassword ?? process.env.SEED_OWNER_PASSWORD?.trim() ?? "";
  const createsOwner = target === "local" || ownerPassword.length >= 8;
  return { target, ownerPassword, createsOwner };
}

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

/**
 * Twenty four distinct people, three per company, in company order so the
 * seeded deals keep pointing at a contact from the same company.
 * Each title belongs to the industry the company works in.
 */
const CONTACTS = [
  { company: 0, first: "Karim", last: "Fahmy", title: "Head of Fleet Operations", source: "INBOUND" },
  { company: 1, first: "Lena", last: "Brandt", title: "Creative Director", source: "REFERRAL" },
  { company: 2, first: "Priya", last: "Raman", title: "Marketing Director", source: "OUTBOUND" },
  { company: 3, first: "Amal", last: "Haddad", title: "Chief Medical Officer", source: "EVENT" },
  { company: 4, first: "Marcus", last: "Reed", title: "VP of Data", source: "INBOUND" },
  { company: 5, first: "Layla", last: "Al-Sabah", title: "Principal Designer", source: "REFERRAL" },
  { company: 6, first: "Joris", last: "van Dijk", title: "Logistics Director", source: "OUTBOUND" },
  { company: 7, first: "Hana", last: "Younis", title: "CTO", source: "INBOUND" },
  { company: 0, first: "Omar", last: "Sabry", title: "Procurement Manager", source: "EVENT" },
  { company: 1, first: "Jonas", last: "Keller", title: "Brand Strategist", source: "OUTBOUND" },
  { company: 2, first: "Tom", last: "Whitfield", title: "Head of Growth", source: "INBOUND" },
  { company: 3, first: "Rania", last: "Nasser", title: "Operations Manager", source: "REFERRAL" },
  { company: 4, first: "Chloe", last: "Bennett", title: "Head of Analytics", source: "INBOUND" },
  { company: 5, first: "Faisal", last: "Al-Rashid", title: "Project Lead", source: "EVENT" },
  { company: 6, first: "Sanne", last: "de Vries", title: "Customs Manager", source: "OUTBOUND" },
  { company: 7, first: "Yara", last: "Adel", title: "Engineering Manager", source: "REFERRAL" },
  { company: 0, first: "Nour", last: "Wahba", title: "Dispatch Supervisor", source: "OTHER" },
  { company: 1, first: "Mia", last: "Hoffmann", title: "Motion Designer", source: "INBOUND" },
  { company: 2, first: "Ellie", last: "Marsh", title: "Account Manager", source: "REFERRAL" },
  { company: 3, first: "Ziad", last: "Mansour", title: "IT Director", source: "OUTBOUND" },
  { company: 4, first: "Daniel", last: "Ortiz", title: "Data Engineer", source: "EVENT" },
  { company: 5, first: "Reem", last: "Al-Harbi", title: "Procurement Lead", source: "INBOUND" },
  { company: 6, first: "Bram", last: "Jansen", title: "Fleet Planner", source: "OTHER" },
  { company: 7, first: "Tarek", last: "Kamel", title: "Product Manager", source: "INBOUND" },
] as const;

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z]/g, "");
}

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

export async function seedDatabase(prisma: SeedClient, options?: SeedOptions) {
  const plan = seedPlan(options);
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  // Mona Adel becomes Ibrahim Adel, renamed in place so every deal, contact and
  // activity that already pointed at her keeps pointing at her.
  const renamed = await prisma.user.findUnique({ where: { email: "ibrahim@relay.dev" } });
  if (!renamed) {
    await prisma.user.updateMany({
      where: { email: "mona@relay.dev" },
      data: { email: "ibrahim@relay.dev", name: "Ibrahim Adel" },
    });
  }

  // The admin: reads and writes everything. On production this row is not
  // created and an existing one is not touched, so a password that leaked from
  // the repository never becomes the password of a live admin.
  const owner = plan.createsOwner
    ? await prisma.user.upsert({
        where: { email: OWNER_EMAIL },
        update: {
          name: "Youssef Mohammed",
          role: "ADMIN",
          isDemo: false,
          passwordHash: await bcrypt.hash(plan.ownerPassword || OWNER_PASSWORD, 10),
        },
        create: {
          name: "Youssef Mohammed",
          email: OWNER_EMAIL,
          passwordHash: await bcrypt.hash(plan.ownerPassword || OWNER_PASSWORD, 10),
          role: "ADMIN",
          avatarColor: "blue",
          isDemo: false,
        },
      })
    : null;

  // The demo: the same workspace, the same role, so not one control goes
  // missing for a visitor. Only the guard in the mutation path tells them apart.
  const demo = await prisma.user.upsert({
    where: { email: DEMO_EMAIL },
    update: { name: "Ibrahim Adel", role: "ADMIN", isDemo: true },
    create: {
      name: "Ibrahim Adel",
      email: DEMO_EMAIL,
      passwordHash,
      role: "ADMIN",
      avatarColor: "teal",
      isDemo: true,
    },
  });

  // On production the owner account is not created. If the database already has
  // one (a local seed, or a deployment that set SEED_OWNER_PASSWORD) the seeded
  // records keep belonging to it, so the workspace looks the same either way.
  // Without one, the demo account owns them, so every owner filter and every
  // "assigned to me" still has something to show.
  const existingOwner = plan.createsOwner
    ? null
    : await prisma.user.findUnique({ where: { email: OWNER_EMAIL }, select: { id: true } });
  const admin = owner ?? existingOwner ?? demo;

  // The extra full-access account from the previous round folds back into the
  // admin row, so the owner dropdown has one Youssef Mohammed and nothing else.
  const stale = await prisma.user.findUnique({ where: { email: "owner@relay.dev" } });
  if (stale) {
    await prisma.company.updateMany({ where: { ownerId: stale.id }, data: { ownerId: admin.id } });
    await prisma.contact.updateMany({ where: { ownerId: stale.id }, data: { ownerId: admin.id } });
    await prisma.deal.updateMany({ where: { ownerId: stale.id }, data: { ownerId: admin.id } });
    await prisma.task.updateMany({ where: { ownerId: stale.id }, data: { ownerId: admin.id } });
    await prisma.activity.updateMany({ where: { authorId: stale.id }, data: { authorId: admin.id } });
    await prisma.user.delete({ where: { id: stale.id } });
  }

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

  // Contacts are renamed in place rather than recreated, so every deal, activity
  // and email keeps pointing at the person it already belonged to.
  const existingByCompany = new Map<string, string[]>();
  for (const company of companies) {
    const rows = await prisma.contact.findMany({
      where: { companyId: company.id, archivedAt: null },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    existingByCompany.set(
      company.id,
      rows.map((row) => row.id),
    );
  }

  const contacts = [];
  const slotsUsed = new Map<string, number>();
  for (let i = 0; i < CONTACTS.length; i += 1) {
    const spec = CONTACTS[i];
    const company = companies[spec.company];
    const slot = slotsUsed.get(company.id) ?? 0;
    slotsUsed.set(company.id, slot + 1);
    const data = {
      firstName: spec.first,
      lastName: spec.last,
      email: `${slug(spec.first)}.${slug(spec.last)}@${company.domain}`,
      title: spec.title,
      companyId: company.id,
      ownerId: i % 3 === 0 ? demo.id : admin.id,
      source: spec.source as "INBOUND" | "REFERRAL" | "OUTBOUND" | "EVENT" | "OTHER",
    };
    const existingId = existingByCompany.get(company.id)?.[slot];
    contacts.push(
      existingId
        ? await prisma.contact.update({ where: { id: existingId }, data })
        : await prisma.contact.create({ data }),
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
        ownerId: i % 4 === 0 ? demo.id : admin.id,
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
        authorId: i % 5 === 0 ? demo.id : admin.id,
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
    const state = {
      fromName: `${contact.firstName} ${contact.lastName}`,
      fromAddress: contact.email,
      // the older half has been opened, the newer half has not
      status: (i < 6 ? "READ" : "DELIVERED") as "READ" | "DELIVERED",
      readAt: i < 6 ? new Date(now - i * 0.6 * day + 3600_000) : null,
      // a couple already answered, a couple owned by the admin so "assigned to me" has content
      handledAt: i === 1 || i === 4 ? new Date(now - i * 0.6 * day + 7200_000) : null,
      assigneeId: i === 2 || i === 8 ? admin.id : null,
    };
    const existing = await prisma.email.findFirst({ where: { templateKey: template.key } });
    if (existing) {
      // keep the sender in step with the contact it belongs to, and the read/handled state stable
      await prisma.email.update({ where: { id: existing.id }, data: state });
      continue;
    }
    await prisma.email.create({
      data: {
        direction: "INBOUND",
        toAddress: "youssef@relay.dev",
        subject: template.subject,
        body: template.body,
        snippet: template.body.slice(0, 140),
        threadId: `seed-${i}`,
        sentAt: new Date(now - i * 0.6 * day),
        templateKey: template.key,
        contactId: contact.id,
        companyId: company.id,
        dealId: deal.id,
        ...state,
      },
    });
  }

  // A spread wide enough for every filter to have something: late, due soon,
  // closed, owned by the admin and owned by the demo account, and one that
  // hangs off a contact with no deal at all.
  const tessellate = contacts.find((contact) => contact.email.endsWith("@tessellate.dev")) ?? contacts[0];
  const seedTasks = [
    { title: "Send the Helios proposal", dueAt: new Date(now + 1 * day), ownerId: admin.id, dealId: deals[0].id, priority: "HIGH" as const },
    { title: "Chase Verity legal comment", dueAt: new Date(now + 3 * day), ownerId: admin.id, dealId: deals[3].id, priority: "MEDIUM" as const },
    { title: "Book the Onyx showroom call", dueAt: new Date(now + 5 * day), ownerId: demo.id, dealId: deals[5].id, priority: "LOW" as const },
    { title: "Send the Meridian rate card", dueAt: new Date(now - 2 * day), ownerId: admin.id, dealId: deals[6].id, priority: "HIGH" as const },
    { title: "Answer the Kite & Co brief", dueAt: new Date(now - 6 * day), doneAt: new Date(now - 1 * day), ownerId: admin.id, dealId: deals[2].id, priority: "MEDIUM" as const },
    { title: "Collect Pallas security answers", dueAt: new Date(now + 2 * day), ownerId: demo.id, dealId: deals[4].id, priority: "MEDIUM" as const },
    { title: "Confirm the Tessellate intro call", dueAt: new Date(now - 1 * day), ownerId: admin.id, contactId: tessellate.id, priority: "LOW" as const },
    { title: "Draft the Northwind moodboard", dueAt: new Date(now + 4 * day), doneAt: new Date(now - 3 * day), ownerId: demo.id, dealId: deals[1].id, priority: "LOW" as const },
  ];
  for (const task of seedTasks) {
    const existingTask = await prisma.task.findFirst({ where: { title: task.title } });
    if (existingTask) continue;
    await prisma.task.create({ data: task });
  }

  const users = owner ? 2 : 1;
  console.log(
    `Seeded ${SEED_VERSION} as a ${plan.target} seed: ${users} user${users === 1 ? "" : "s"} (${demo.email} read-only), ${companies.length} companies, ${contacts.length} contacts, ${deals.length} deals, ${templates.length} emails.`,
  );
  if (owner) {
    console.log(`Sign in as ${owner.email} / ${plan.ownerPassword || OWNER_PASSWORD} (admin) or ${demo.email} / ${DEMO_PASSWORD} (demo)`);
  } else {
    console.log(`Owner account skipped: this is a production seed, so ${OWNER_EMAIL} was not created.`);
    console.log(`Sign in as ${demo.email} / ${DEMO_PASSWORD} (demo, read-only)`);
  }
}
