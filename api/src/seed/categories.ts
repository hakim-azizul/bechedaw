// Adds the starting categories (docs/database/seed-data.md). Safe to run again: it only adds the
// ones that are missing and never changes or deletes anything.
// Local database: npm run seed:categories
import { env } from "../config/env.js";
import { client } from "../config/mongo.js";
import { ensureIndexes } from "../db/indexes.js";
import { categories } from "../modules/categories/categories.model.js";
import { uploadFromUrl } from "../modules/uploads/uploads.service.js";

// `photo` is an Unsplash photo id. Their license allows free use, editing and hosting it ourselves.
const seed = [
  { name: "Electronics", slug: "electronics", description: "Phones, laptops, cameras and accessories", photo: "1498049794561-7780e7231661" },
  { name: "Furniture", slug: "furniture", description: "Sofas, tables, beds and storage", photo: "1555041469-a586c61ea9bc" },
  { name: "Vehicles", slug: "vehicles", description: "Cars, motorcycles, bicycles and parts", photo: "1494976388531-d1058494cdd8" },
  { name: "Books", slug: "books", description: "Textbooks, novels and children's books", photo: "1495446815901-a7297e633e8d" },
  { name: "Fashion", slug: "fashion", description: "Clothing, shoes, bags and watches", photo: "1445205170230-053b83016050" },
  { name: "Home Appliances", slug: "home-appliances", description: "Washing machines, fridges and kitchen appliances", photo: "1626806787461-102c1bfaaea1" },
  // Inactive on purpose: it shows that the public pages hide inactive categories.
  { name: "Sports & Outdoors", slug: "sports-outdoors", description: "Fitness, team sports and camping gear", photo: "1461896836934-ffe607ba8211", isActive: false },
];

console.log(`Database: ${env.MONGODB_DB}`);
try {
  await client.connect();
  await ensureIndexes();

  for (const { photo, isActive = true, ...category } of seed) {
    if (await categories.findOne({ slug: category.slug })) {
      console.log(`exists  ${category.name}`);
      continue;
    }
    // Every photo is cropped to the same size, so the category cards look equal.
    const image = await uploadFromUrl(
      `https://images.unsplash.com/photo-${photo}?w=1200&h=900&fit=crop&fm=jpg&q=80`,
      `bechedaw/categories/${category.slug}`,
    );
    await categories.updateOne(
      { slug: category.slug },
      { $setOnInsert: { ...category, image, isActive, createdAt: new Date() } },
      { upsert: true },
    );
    console.log(`added   ${category.name}`);
  }
} finally {
  await client.close();
}
