// Adds demo listings for one approved seller (docs/database/seed-data.md). Safe to run again: it only
// adds the ones that are missing and never changes or deletes anything.
// Local database: npm run seed:listings -- seller@example.com
import { createHash } from "node:crypto";
import { ObjectId } from "mongodb";
import { env } from "../config/env.js";
import { client } from "../config/mongo.js";
import { ensureIndexes } from "../db/indexes.js";
import { categories } from "../modules/categories/categories.model.js";
import { listings, type Listing } from "../modules/listings/listings.model.js";
import { uploadFromUrl } from "../modules/uploads/uploads.service.js";
import { users } from "../modules/users/users.model.js";

type Seed = Pick<Listing, "title" | "description" | "price" | "condition" | "location"> & {
  key: string; // never change it: the _id and the image name are made from it
  photo: string; // Unsplash photo id. Their license allows free use, editing and hosting it ourselves.
  isFeatured?: true;
  status?: "pending" | "rejected"; // approved when left out
  rejectionReason?: string;
};

// Per category slug. Prices are in BDT.
const seed: Record<string, Seed[]> = {
  electronics: [
    { key: "iphone-x", photo: "1510166089176-b57564a542b1", isFeatured: true, title: "Used iPhone X 64GB Silver", description: "Used for two years with a case and screen protector. Battery health 82%. Face ID and both cameras work perfectly. Charger and cable included.", price: 24500, condition: "used", location: "Dhanmondi, Dhaka" },
    { key: "iphone-xr", photo: "1605161702560-995aeda17042", title: "iPhone XR 128GB Coral with box", description: "Very clean phone with its original box. Battery health 88%. No scratches on the screen. Factory unlocked.", price: 32000, condition: "like-new", location: "Agrabad, Chattogram" },
    { key: "iphone-8-plus", photo: "1560944959-0dbbee124a21", title: "iPhone 8 Plus 64GB Gold", description: "Professionally refurbished with a new battery and display. One month of replacement warranty from me.", price: 19500, condition: "refurbished", location: "Zindabazar, Sylhet" },
    { key: "galaxy-s21-plus", photo: "1610945265064-0e34e5519bbf", title: "Samsung Galaxy S21+ 5G Phantom Violet", description: "8GB RAM and 256GB storage. Always used with a cover. Comes with the box and an unused charger.", price: 42000, condition: "like-new", location: "Uttara, Dhaka" },
    { key: "macbook", photo: "1532198528077-0d9e4ca9bb40", isFeatured: true, title: "MacBook Pro 13-inch, 8GB RAM, 256GB SSD", description: "Reliable laptop for study and office work. Battery lasts about five hours. Two small marks on the lid, everything works.", price: 58000, condition: "used", location: "Banani, Dhaka" },
    { key: "sony-headphones", photo: "1612858249816-5a91a9fb9886", title: "Sony wireless noise cancelling headphones", description: "Comfortable over-ear headphones in dark blue. Strong bass and long battery life. Ear pads are in good condition.", price: 7500, condition: "used", location: "Khalishpur, Khulna" },
    { key: "canon-1300d", photo: "1698502453332-03fa2ddceb71", isFeatured: true, title: "Canon EOS 1300D with 18-55mm lens", description: "Great first DSLR for learning photography. Comes with the kit lens, battery, charger, strap and a 32GB memory card.", price: 28500, condition: "used", location: "Shaheb Bazar, Rajshahi" },
    { key: "ps4", photo: "1507457379470-08b800bebc67", status: "pending", title: "PlayStation 4 White 500GB with controller", description: "Console in good condition with one white controller and all cables. Two games included.", price: 23000, condition: "used", location: "Mirpur, Dhaka" },
    { key: "ipad", photo: "1527698266440-12104e498b76", status: "pending", title: "iPad with Apple Pencil, Space Gray", description: "Used mainly for taking class notes. The screen has no scratches. Pencil and charger included.", price: 46000, condition: "like-new", location: "Nasirabad, Chattogram" },
  ],
  furniture: [
    { key: "blue-sofa", photo: "1484101403633-562f891dc89a", isFeatured: true, title: "Light blue two-seater sofa", description: "Comfortable fabric sofa, cleaned last month. Cushions included. The buyer arranges transport.", price: 18500, condition: "used", location: "Gulshan, Dhaka" },
    { key: "wooden-bed", photo: "1718894071402-fb944e2a1849", isFeatured: true, title: "Solid wood double bed with side tables", description: "Strong wooden bed frame with two matching side tables. The mattress is not included. Easy to take apart.", price: 34000, condition: "used", location: "Khulshi, Chattogram" },
    { key: "dining-set", photo: "1758977403395-5ae10579231f", title: "Dining table with six cushioned chairs", description: "Family dining set in polished wood. The chairs have thick cushions. Minor marks on the table top.", price: 39500, condition: "used", location: "Boyra, Khulna" },
    { key: "study-desk", photo: "1736281512973-d17ef05f9709", title: "Wooden study desk with chair", description: "Simple and sturdy desk, ideal for a student room. The matching chair is included.", price: 8500, condition: "used", location: "Kazla, Rajshahi" },
    { key: "plywood-chair", photo: "1699588772787-1eed3b726e0a", title: "Modern plywood chair", description: "Light wooden chair with a curved back. Bought for a photo shoot and hardly used.", price: 3200, condition: "like-new", location: "Mohammadpur, Dhaka" },
    { key: "side-table", photo: "1611486212557-88be5ff6f941", title: "Wooden side table with book shelf", description: "Handmade side table with room for books below. Never used, still new.", price: 4500, condition: "new", location: "Amberkhana, Sylhet" },
  ],
  vehicles: [
    { key: "yamaha-mt15", photo: "1611112443065-18ba328bf289", isFeatured: true, title: "Yamaha MT-15, 9,000 km", description: "Single owner, serviced regularly at an authorized center. Papers are up to date. A test ride is welcome.", price: 345000, condition: "used", location: "Bashundhara, Dhaka" },
    { key: "toyota-corolla", photo: "1623869675781-80aa31012a5a", title: "Toyota Corolla sedan, white", description: "Well-kept family car with low mileage and working air conditioning. All papers are ready for transfer.", price: 2850000, condition: "used", location: "Panchlaish, Chattogram" },
    { key: "vespa", photo: "1554223789-df81106a45ed", title: "Vespa scooter in orange with top box", description: "Eye-catching scooter, smooth to ride in the city. New tires last winter. The top box fits a helmet.", price: 185000, condition: "used", location: "Subid Bazar, Sylhet" },
    { key: "mountain-bike", photo: "1673121414328-52eff37bc6d0", title: "Full suspension mountain bike, red", description: "Disc brakes, 29-inch wheels and full suspension. Ridden only a few times on the hills.", price: 68000, condition: "like-new", location: "Pahartali, Chattogram" },
    { key: "city-bicycle", photo: "1759724369788-9d672a25a729", title: "Everyday bicycle with gears", description: "Good bicycle for going to campus or the market. The brakes and chain were replaced recently.", price: 7800, condition: "used", location: "Motihar, Rajshahi" },
  ],
  books: [
    { key: "antique-books", photo: "1491841573634-28140fc7ced7", title: "Set of five antique leather-bound books", description: "Old hardcover books with leather spines. A lovely decoration for a study or a gift for a collector.", price: 6500, condition: "used", location: "Nilkhet, Dhaka" },
    { key: "python-book", photo: "1573496528681-9b0f4fb0c660", title: "Python for Unix and Linux System Administration", description: "O'Reilly book for developers and system administrators. No notes or missing pages.", price: 650, condition: "used", location: "Nilkhet, Dhaka" },
    { key: "harry-potter-italian", photo: "1663953322505-1238f663ede1", title: "Harry Potter and the Chamber of Secrets (Italian)", description: "Italian edition, perfect for collectors or language learners. The cover is slightly worn.", price: 480, condition: "used", location: "Shibbari, Khulna" },
    { key: "startup-books", photo: "1512820790803-83ca734da794", title: "Business and startup books, set of eight", description: "Includes Zero to One and The Startup Owner's Manual. Read once and kept on the shelf.", price: 3200, condition: "like-new", location: "GEC Circle, Chattogram" },
    { key: "heidi", photo: "1784719642467-ba7b34c52df3", title: "Heidi, illustrated hardcover", description: "Classic children's story with beautiful pictures. Good for ages seven and up.", price: 350, condition: "used", location: "Chowhatta, Sylhet" },
    { key: "pro-django", photo: "1580121441575-41bcb5c6b47c", status: "rejected", rejectionReason: "Please describe the condition of the book and add a photo of the back cover.", title: "Pro Django book", description: "Good book.", price: 500, condition: "used", location: "Farmgate, Dhaka" },
  ],
  fashion: [
    { key: "nike-air-force", photo: "1712167631738-4dab9e53c853", isFeatured: true, title: "Nike Air Force 1 white, EU 42", description: "Brand new with the box. Bought as a gift in the wrong size.", price: 8900, condition: "new", location: "Jamuna Future Park, Dhaka" },
    { key: "leather-watch", photo: "1565530557873-14ab8a68a85b", title: "Minimal black watch with brown leather strap", description: "Clean black dial with a date window. Worn a few times, no scratches on the glass.", price: 2800, condition: "like-new", location: "New Market, Chattogram" },
    { key: "messenger-bag", photo: "1473188588951-666fce8e7c68", title: "Brown leather messenger bag", description: "Real leather with two front pockets. Fits a 14-inch laptop. The leather looks better with age.", price: 4200, condition: "used", location: "Hazaribagh, Dhaka" },
    { key: "leather-boots", photo: "1534233650908-b471f2350922", title: "Brown leather lace-up boots, EU 43", description: "Solid boots with a new sole. Polished and ready to wear.", price: 3800, condition: "refurbished", location: "Laxmipur, Rajshahi" },
    { key: "denim-jacket", photo: "1543076447-215ad9ba6923", title: "Denim jacket with warm collar, size M", description: "Thick denim with a soft lining, perfect for a Sylhet winter. Washed and ironed.", price: 1600, condition: "used", location: "Zindabazar, Sylhet" },
    { key: "sunglasses", photo: "1587310311582-aa7610e90826", status: "pending", title: "Round tortoise sunglasses", description: "Light frame with dark lenses. Comes with a case.", price: 1200, condition: "like-new", location: "Sonadanga, Khulna" },
  ],
  "home-appliances": [
    { key: "washing-machine", photo: "1626806819282-2c1dc01a5e0c", isFeatured: true, title: "Front load washing machine, white", description: "Washes quietly and uses little water. Works perfectly. Selling because we are moving.", price: 27500, condition: "used", location: "Uttara, Dhaka" },
    { key: "sharp-microwave", photo: "1585659722983-3a675dabf23d", title: "Sharp Carousel microwave oven", description: "Older model that still heats quickly and evenly. The glass plate is included.", price: 5500, condition: "used", location: "Halishahar, Chattogram" },
    { key: "stand-mixer", photo: "1564940735784-b15466e8dc09", title: "Green stand mixer with steel bowl", description: "Mixes dough and cake batter with ease. Used for a small home bakery. Three attachments included.", price: 9500, condition: "used", location: "Nirala, Khulna" },
    { key: "glass-kettle", photo: "1643114786355-ff9e52736eab", title: "Electric glass kettle", description: "Boils water in a few minutes and switches off by itself. New in the box.", price: 1850, condition: "new", location: "Upashahar, Rajshahi" },
    { key: "robot-vacuum", photo: "1558317374-067fb5f30001", title: "Robot vacuum cleaner, white", description: "Refurbished with a new battery and brushes. Cleans carpets and tiles. The charging dock is included.", price: 14500, condition: "refurbished", location: "Banani, Dhaka" },
    { key: "desk-fan", photo: "1564510182791-29645da7fac4", title: "Small metal desk fan", description: "Compact fan for a desk or bedside. Quiet, and the angle can be changed.", price: 1100, condition: "like-new", location: "Shahjalal Upashahar, Sylhet" },
    { key: "toaster-oven", photo: "1655354435511-1809b2519cdf", status: "rejected", rejectionReason: "The price looks like a mistake. Please correct it and send the listing again.", title: "Mini toaster oven", description: "Small oven for toast and snacks. Easy to clean.", price: 25, condition: "used", location: "Agrabad, Chattogram" },
  ],
};

const DAY = 24 * 60 * 60 * 1000;

console.log(`Database: ${env.MONGODB_DB}`);
try {
  await client.connect();
  await ensureIndexes();

  const email = process.argv[2]?.toLowerCase();
  if (!email) throw new Error("Add the email of the seller: npm run seed:listings -- seller@example.com");
  const seller = await users.findOne({ email });
  if (seller?.role !== "seller" || seller.sellerStatus !== "approved" || seller.isBanned) {
    throw new Error("This account is not an approved seller.");
  }

  let count = 0;
  for (const [slug, items] of Object.entries(seed)) {
    const category = await categories.findOne({ slug });
    if (!category) throw new Error(`Category "${slug}" is missing. Run seed:categories first.`);

    for (const { key, photo, isFeatured = false, status = "approved", rejectionReason = null, ...fields } of items) {
      count++;
      // The same key always gives the same _id, so a second run finds the listing, even after an edit.
      const _id = new ObjectId(createHash("sha256").update(`seed-listing:${key}`).digest("hex").slice(0, 24));
      if (await listings.findOne({ _id })) {
        console.log(`exists  ${fields.title}`);
        continue;
      }
      // Every photo is cropped to the same size, so the listing cards look equal.
      const image = await uploadFromUrl(
        `https://images.unsplash.com/photo-${photo}?w=1200&h=900&fit=crop&fm=jpg&q=80`,
        `bechedaw/listings/seed-${key}`,
      );
      // Dates go back about five months and mix the categories. No two are equal.
      const createdAt = new Date(Date.now() - ((count * 17) % 40) * 3.7 * DAY - count * 60_000);
      await listings.insertOne({
        _id,
        ...fields,
        images: [image],
        categoryId: category._id,
        sellerId: seller._id,
        status,
        isFeatured,
        views: status === "approved" ? (count * 53) % 400 : 0,
        createdAt,
        updatedAt: createdAt,
        reservedBy: null,
        reservedUntil: null,
        deletedAt: null,
        rejectionReason,
        sellerIsBanned: false,
      });
      console.log(`added   ${fields.title}`);
    }
  }
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await client.close();
}
