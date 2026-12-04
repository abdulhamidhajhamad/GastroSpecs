/**
 * Seeds the catalog taxonomy (categories + business types), and the owner account when asked. No products.
 * Idempotent: safe to re-run, it updates instead of duplicating.
 *
 *   npm run prisma:seed                                           → taxonomy only
 *   OWNER_EMAIL=… OWNER_PASSWORD=… npm run prisma:seed            → also creates/resets the owner
 *
 * The owner's credentials come from the command line only, so the password never lands in a file.
 */
import { PrismaClient } from "@prisma/client";
import { PASSWORD_MIN_LENGTH } from "../src/modules/auth/domain/password-policy";
import { BcryptPasswordHasher } from "../src/modules/auth/infrastructure/bcrypt-password-hasher";

const prisma = new PrismaClient();

type Name = { slug: string; en: string; ar: string };

/**
 * Main categories in display order: butchery first (our lead line), then the big, high-value equipment (cooking, frying, dishwashing,
 * refrigeration), small preparation items last. Each with its subcategories and the code prefix
 * of its products (e.g. "FRY" → GS-FRY-0001). Never change a prefix once products use it.
 */
const categories: Array<Name & { code: string; children: Name[] }> = [
  {
    slug: "butchery", code: "BCH", en: "Butchery", ar: "معدات الملاحم",
    children: [
      { slug: "bone-saws", en: "Bone saws", ar: "مناشير عظم" },
      { slug: "mincers", en: "Mincers", ar: "فرّامات" },
      { slug: "sausage-machines", en: "Sausage machines", ar: "ماكينات نقانق" },
      { slug: "butchery-displays", en: "Refrigerated displays", ar: "واجهات عرض مبردة" },
      { slug: "bowl-cutters", en: "Bowl cutters", ar: "كترات" },
      { slug: "kebab-knives", en: "Kebab knives", ar: "سكاكين شاورما كهربائية" },
    ],
  },
  {
    slug: "cooking", code: "COK", en: "Cooking", ar: "معدات الطبخ",
    children: [
      { slug: "cooking-lines", en: "Cooking lines", ar: "خطوط طبخ" },
      { slug: "grills", en: "Grills", ar: "شوايات" },
      { slug: "griddles", en: "Griddles", ar: "صاجات" },
      { slug: "hotplates", en: "Hotplates and stock pot stoves", ar: "مواقد وقدور" },
      { slug: "wok-ranges", en: "Wok ranges", ar: "طباخات ووك" },
      { slug: "pasta-cookers", en: "Pasta cookers", ar: "سلاقات باستا" },
      { slug: "salamanders", en: "Salamanders and cheesemelters", ar: "سلمندر وذوّابات جبنة" },
      { slug: "countertop-appliances", en: "Toasters", ar: "محامص خبز" },
    ],
  },
  {
    slug: "frying", code: "FRY", en: "Frying", ar: "القلي",
    children: [
      { slug: "open-fryers", en: "Open fryers", ar: "قلايات مفتوحة" },
      { slug: "pressure-fryers", en: "Pressure fryers", ar: "قلايات ضغط" },
    ],
  },
  {
    slug: "dishwashing", code: "DSH", en: "Dishwashing", ar: "الغسيل",
    children: [
      { slug: "dishwashers", en: "Dishwashers", ar: "غسالات صحون" },
      { slug: "sinks", en: "Sinks", ar: "مغاسل" },
    ],
  },
  {
    slug: "refrigeration", code: "REF", en: "Refrigeration", ar: "التبريد",
    children: [
      { slug: "refrigerators", en: "Upright refrigerators", ar: "ثلاجات عمودية" },
      { slug: "freezers", en: "Upright freezers", ar: "فريزرات عمودية" },
      { slug: "refrigerated-counters", en: "Refrigerated counters", ar: "ثلاجات طاولة" },
      { slug: "prep-tables", en: "Saladettes and prep tables", ar: "ثلاجات تحضير وسلطات" },
      { slug: "pizza-counters", en: "Pizza prep counters", ar: "ثلاجات تحضير بيتزا" },
      { slug: "chest-freezers", en: "Chest and island freezers", ar: "فريزرات أفقية وجزر تجميد" },
      { slug: "bar-refrigeration", en: "Bar and beverage coolers", ar: "ثلاجات بار ومشروبات" },
      { slug: "blast-freezers", en: "Blast chillers and freezers", ar: "مبردات وفريزرات تجميد سريع" },
    ],
  },
  {
    slug: "ovens", code: "OVN", en: "Ovens", ar: "الأفران",
    children: [
      { slug: "convection-ovens", en: "Convection ovens", ar: "أفران كونفكشن" },
      { slug: "combi-ovens", en: "Combi ovens", ar: "أفران كومبي" },
      { slug: "rack-ovens", en: "Rack ovens", ar: "أفران دوّارة" },
      { slug: "pizza-ovens", en: "Pizza ovens", ar: "أفران بيتزا" },
    ],
  },
  {
    slug: "display", code: "DSP", en: "Display", ar: "العرض",
    children: [
      { slug: "gelato-showcases", en: "Gelato showcases", ar: "واجهات جيلاتو" },
      { slug: "pastry-displays", en: "Pastry displays", ar: "واجهات حلويات" },
      { slug: "meat-counters", en: "Refrigerated displays", ar: "واجهات عرض مبردة" },
      { slug: "gelato-carts", en: "Gelato carts", ar: "عربات جيلاتو" },
      { slug: "merchandisers", en: "Glass door merchandisers", ar: "ثلاجات عرض بأبواب زجاجية" },
      { slug: "multidecks", en: "Supermarket multidecks", ar: "ثلاجات عرض سوبرماركت مفتوحة" },
      { slug: "sushi-cases", en: "Sushi and tapas cases", ar: "واجهات سوشي وتاباس" },
    ],
  },
  {
    slug: "holding", code: "HLD", en: "Holding and warming", ar: "الحفظ والتسخين",
    children: [
      { slug: "food-warmers", en: "Food warmers", ar: "وورمرات" },
      { slug: "holding-cabinets", en: "Holding cabinets", ar: "خزائن حفظ" },
      { slug: "buffet-equipment", en: "Buffet and drop-in wells", ar: "معدات بوفيه وأحواض مدمجة" },
      { slug: "banquet-trolleys", en: "Banquet trolleys", ar: "عربات ولائم" },
    ],
  },
  {
    slug: "stainless", code: "STL", en: "Stainless steel", ar: "الستانلس",
    children: [
      { slug: "work-tables", en: "Work tables", ar: "طاولات عمل" },
      { slug: "shelving", en: "Shelving", ar: "رفوف" },
      { slug: "hoods", en: "Extraction hoods", ar: "شفّاطات" },
    ],
  },
  {
    slug: "preparation", code: "PRP", en: "Preparation", ar: "التحضير",
    children: [
      { slug: "preparation-bowl-cutters", en: "Bowl cutters", ar: "كترات" },
      { slug: "mixers", en: "Mixers", ar: "عجّانات" },
      { slug: "slicers", en: "Slicers", ar: "قطّاعات" },
      { slug: "breading-tables", en: "Breading tables", ar: "طاولات تتبيل" },
      { slug: "potato-peelers", en: "Potato peelers", ar: "مقشرات بطاطا" },
      { slug: "vegetable-cutters", en: "Vegetable cutters", ar: "قطّاعات خضار" },
      { slug: "food-processors", en: "Food processors", ar: "محضّرات طعام" },
      { slug: "vegetable-dryers", en: "Spin dryers", ar: "مجففات خضار" },
      { slug: "vegetable-washers", en: "Vegetable washers", ar: "غسالات خضار" },
      { slug: "soy-milk-machines", en: "Soy milk machines", ar: "ماكينات حليب الصويا" },
    ],
  },
];

/** Each venue with the subcategories (slugs) shown on its page, in the order they appear there. */
const businessTypes: Array<Name & { categories: string[] }> = [
  {
    slug: "fried-chicken", en: "Fried chicken", ar: "مطاعم البروستد",
    categories: ["breading-tables", "pressure-fryers", "open-fryers", "food-warmers", "holding-cabinets", "refrigerators", "freezers", "sinks", "work-tables", "hoods"],
  },
  {
    slug: "burger", en: "Burger", ar: "مطاعم البرجر",
    categories: ["slicers", "griddles", "grills", "open-fryers", "food-warmers", "prep-tables", "refrigerated-counters", "refrigerators", "freezers", "sinks", "work-tables", "hoods"],
  },
  {
    slug: "central-kitchen", en: "Central kitchen", ar: "المطابخ المركزية",
    categories: ["mixers", "mincers", "slicers", "cooking-lines", "grills", "griddles", "combi-ovens", "convection-ovens", "holding-cabinets", "blast-freezers", "refrigerators", "freezers", "refrigerated-counters", "dishwashers", "sinks", "work-tables", "shelving", "hoods"],
  },
  {
    slug: "hotel", en: "Hotels and large kitchens", ar: "الفنادق والمطابخ الكبيرة",
    categories: ["mixers", "slicers", "cooking-lines", "grills", "combi-ovens", "convection-ovens", "food-warmers", "holding-cabinets", "buffet-equipment", "banquet-trolleys", "blast-freezers", "refrigerators", "freezers", "refrigerated-counters", "pastry-displays", "dishwashers", "sinks", "work-tables", "shelving", "hoods"],
  },
  {
    slug: "bakery", en: "Bakery", ar: "المخابز",
    categories: ["mixers", "rack-ovens", "convection-ovens", "refrigerators", "freezers", "refrigerated-counters", "pastry-displays", "work-tables", "shelving"],
  },
  {
    slug: "gelato", en: "Gelato and pastry", ar: "الجيلاتو والحلويات",
    categories: ["gelato-showcases", "gelato-carts", "pastry-displays", "blast-freezers", "freezers", "mixers", "convection-ovens", "refrigerators", "sinks", "work-tables"],
  },
  {
    slug: "butchery", en: "Butchery", ar: "الملاحم",
    categories: ["bone-saws", "mincers", "bowl-cutters", "sausage-machines", "meat-counters", "work-tables", "sinks", "freezers"],
  },
  {
    slug: "supermarket", en: "Supermarket", ar: "السوبرماركت",
    categories: ["multidecks", "meat-counters", "merchandisers", "chest-freezers", "pastry-displays", "refrigerators", "freezers", "shelving"],
  },
  {
    slug: "coffee-shop", en: "Coffee shop", ar: "الكوفي شوب",
    categories: ["convection-ovens", "pastry-displays", "bar-refrigeration", "merchandisers", "prep-tables", "refrigerators", "dishwashers", "sinks", "work-tables"],
  },
  {
    slug: "pizzeria", en: "Pizzeria", ar: "مطاعم البيتزا",
    categories: ["pizza-ovens", "pizza-counters", "prep-tables", "mixers", "refrigerated-counters", "refrigerators", "freezers", "sinks", "work-tables", "hoods"],
  },
  {
    slug: "bar", en: "Bar and lounge", ar: "البارات واللاونج",
    categories: ["bar-refrigeration", "merchandisers", "sushi-cases", "dishwashers", "sinks", "work-tables"],
  },
];

/**
 * Subcategory order is `parent position × 100 + own position`, so sorting subcategories alone
 * still follows the main-category order when a page lists subcategories from several main categories.
 */
async function seedCategories() {
  for (const [i, main] of categories.entries()) {
    const parentOrder = (i + 1) * 100;
    const parent = await prisma.category.upsert({
      where: { slug: main.slug },
      update: { nameEn: main.en, nameAr: main.ar, sortOrder: parentOrder, codePrefix: main.code, parentId: null },
      create: { slug: main.slug, nameEn: main.en, nameAr: main.ar, sortOrder: parentOrder, codePrefix: main.code },
    });

    for (const [j, child] of main.children.entries()) {
      const data = { nameEn: child.en, nameAr: child.ar, sortOrder: parentOrder + j + 1, parentId: parent.id };
      await prisma.category.upsert({ where: { slug: child.slug }, update: data, create: { slug: child.slug, ...data } });
    }
  }
}

/** Upserts each venue and makes its category links match the list above: same categories, same order. */
async function seedBusinessTypes() {
  const categoryIds = new Map((await prisma.category.findMany({ select: { id: true, slug: true } })).map((c) => [c.slug, c.id]));

  for (const [i, type] of businessTypes.entries()) {
    const data = { nameEn: type.en, nameAr: type.ar, sortOrder: i + 1 };
    const row = await prisma.businessType.upsert({ where: { slug: type.slug }, update: data, create: { slug: type.slug, ...data } });

    const ids = type.categories.map((slug) => {
      const categoryId = categoryIds.get(slug);
      if (!categoryId) throw new Error(`Business type "${type.slug}" lists unknown category "${slug}"`);
      return categoryId;
    });
    await prisma.$transaction([
      prisma.businessTypeCategory.deleteMany({ where: { businessTypeId: row.id, categoryId: { notIn: ids } } }),
      ...ids.map((categoryId, position) =>
        prisma.businessTypeCategory.upsert({
          where: { businessTypeId_categoryId: { businessTypeId: row.id, categoryId } },
          update: { sortOrder: position + 1 },
          create: { businessTypeId: row.id, categoryId, sortOrder: position + 1 },
        }),
      ),
    ]);
  }
}

/** Returns the owner's email when one was created, or null when no credentials were passed. */
async function seedOwner(): Promise<string | null> {
  const email = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD;
  if (!email || !password) return null;
  if (password.length < PASSWORD_MIN_LENGTH) {
    throw new Error(`OWNER_PASSWORD must be at least ${PASSWORD_MIN_LENGTH} characters`);
  }

  const passwordHash = await new BcryptPasswordHasher().hash(password);
  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash, role: "owner" },
    create: { email, passwordHash, name: "Owner", role: "owner" },
  });
  return email;
}

async function main() {
  await seedCategories();
  await seedBusinessTypes();
  const owner = await seedOwner();
  console.log(`Seed complete: categories, business types${owner ? `, owner ${owner}` : ""}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
