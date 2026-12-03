import { Prisma, PrismaClient } from "@prisma/client";
import { DUMMY_INVITATIONS, DUMMY_RSVPS } from "../src/lib/dummy-data";

const prisma = new PrismaClient();

async function main() {
  for (const inv of DUMMY_INVITATIONS) {
    const configJson = JSON.parse(JSON.stringify(inv)) as Prisma.InputJsonValue;
    await prisma.invitation.upsert({
      where: { slug: inv.slug },
      update: {
        eventType: inv.eventType,
        themeId: inv.themeId,
        config: configJson,
        noindex: inv.noindex,
      },
      create: {
        slug: inv.slug,
        eventType: inv.eventType,
        themeId: inv.themeId,
        config: configJson,
        noindex: inv.noindex,
      },
    });
  }

  for (const rsvp of DUMMY_RSVPS) {
    await prisma.rsvp.upsert({
      where: { id: rsvp.id },
      update: {},
      create: {
        id: rsvp.id,
        slug: rsvp.slug,
        name: rsvp.name,
        status: rsvp.status,
        message: rsvp.message,
        createdAt: rsvp.createdAt,
      },
    });
  }

  console.log(`Seeded ${DUMMY_INVITATIONS.length} dummy invitations.`);
}

main()
  .catch((error: unknown) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
