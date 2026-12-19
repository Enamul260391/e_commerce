import type { Banner, Category, CmsPage, Coupon, Customer, Order, OrderStatus, PaymentMethod, Product, Staff, StoreSettings, Tenant } from "@repo/types";

const IMG = [
  "photo-1602810318383-e386cc2a3ccf",
  "photo-1590658268037-6bf12165a8df",
  "photo-1523275335684-37898b6baf30",
  "photo-1514228742587-6b1558fcca3d",
  "photo-1507473885765-e6ed057f782c",
  "photo-1620916566398-39f1143ab7be",
  "photo-1576995853123-5a10305d93c0",
  "photo-1608043152269-423dbba4e7e1",
];
const img = (i: number) => `https://images.unsplash.com/${IMG[i % IMG.length]}?auto=format&fit=crop&w=800&q=80`;

// Two tenants with different brand colors to prove theming.
const allFeatures = (): Tenant["features"] => ({ reviews: true, wishlist: true, coupons: true, bkash: true, nagad: true, card: true, cod: true });

export const tenants: Tenant[] = [
  {
    id: "t_001", slug: "desh", name: "Desh Store", logoText: "DS", customDomain: "shop.desh.example",
    theme: { brand: "15 118 110", brandFg: "255 255 255", font: "noto-bengali" },
    currency: "BDT", locale: "bn", features: allFeatures(), plan: "Pro", status: "active",
  },
  {
    id: "t_002", slug: "urban", name: "Urban Kicks", logoText: "UK", customDomain: "kicks.example.com",
    theme: { brand: "79 70 229", brandFg: "255 255 255", font: "inter" },
    currency: "BDT", locale: "bn", features: { ...allFeatures(), reviews: false, coupons: false },
    plan: "Business", status: "active",
  },
];

export const categories: Category[] = [
  { id: "c1", slug: "men", name: "পুরুষের পোশাক", image: img(0) },
  { id: "c2", slug: "women", name: "মহিলাদের পোশাক", image: img(6) },
  { id: "c3", slug: "electronics", name: "ইলেকট্রনিক্স", image: img(1) },
  { id: "c4", slug: "home", name: "ঘর-গৃহস্থালি", image: img(3) },
  { id: "c5", slug: "beauty", name: "বিউটি", image: img(5) },
  { id: "c6", slug: "kids", name: "শিশুদের", image: img(7) },
  { id: "c7", slug: "sports", name: "স্পোর্টস", image: img(2) },
  { id: "c8", slug: "grocery", name: "গ্রোসারি", image: img(4) },
];

// slug, name, brand, categoryId, price, compareAt (0 = none), inStock, rating, reviewCount
type Row = [string, string, string, string, number, number, boolean, number, number];
const rows: Row[] = [
  ["cotton-panjabi", "প্রিমিয়াম কটন পাঞ্জাবি", "Desh Threads", "c1", 1490, 1890, true, 4.6, 128],
  ["denim-jacket", "ডেনিম জ্যাকেট", "UrbanPeak", "c1", 2190, 0, true, 4.1, 57],
  ["formal-shirt", "ফরমাল শার্ট", "Desh Threads", "c1", 1190, 0, true, 4.3, 74],
  ["chino-trousers", "চিনো প্যান্ট", "UrbanPeak", "c1", 1690, 1990, true, 4.4, 39],
  ["polo-tshirt", "পোলো টি-শার্ট", "Desh Threads", "c1", 690, 0, false, 4.2, 210],
  ["linen-kurti", "লিনেন কুর্তি", "Desh Threads", "c2", 1390, 0, true, 4.7, 166],
  ["georgette-saree", "জর্জেট শাড়ি", "Desh Threads", "c2", 2990, 3500, true, 4.8, 92],
  ["floral-maxi", "ফ্লোরাল ম্যাক্সি", "UrbanPeak", "c2", 1850, 0, true, 4.5, 63],
  ["hijab-set", "হিজাব সেট", "Desh Threads", "c2", 450, 0, true, 4.4, 118],
  ["wireless-earbuds", "ওয়্যারলেস ইয়ারবাড", "SoundMax", "c3", 2490, 0, true, 4.3, 86],
  ["smart-watch-pro", "স্মার্ট ওয়াচ প্রো", "FitLife", "c3", 4590, 5200, true, 4.5, 212],
  ["bluetooth-speaker", "পোর্টেবল ব্লুটুথ স্পিকার", "SoundMax", "c3", 3290, 0, true, 4.7, 98],
  ["power-bank-20k", "পাওয়ার ব্যাংক ২০০০০mAh", "LumiCo", "c3", 2190, 0, true, 4.2, 141],
  ["usb-c-cable", "ইউএসবি-সি ক্যাবল", "LumiCo", "c3", 290, 0, true, 4.0, 302],
  ["hd-webcam", "এইচডি ওয়েবক্যাম", "SoundMax", "c3", 1990, 0, false, 4.1, 27],
  ["gaming-mouse", "গেমিং মাউস", "PlayPro", "c3", 1290, 1490, true, 4.4, 77],
  ["mechanical-keyboard", "মেকানিক্যাল কিবোর্ড", "PlayPro", "c3", 3490, 0, true, 4.6, 44],
  ["ceramic-mug-set", "সিরামিক মগ সেট (৪ পিস)", "HomeNest", "c4", 890, 0, false, 4.8, 45],
  ["led-desk-lamp", "এলইডি ডেস্ক ল্যাম্প", "LumiCo", "c4", 1290, 0, true, 4.2, 31],
  ["cotton-bedsheet", "কটন বেডশিট", "HomeNest", "c4", 1590, 1890, true, 4.5, 58],
  ["non-stick-pan", "নন-স্টিক প্যান", "HomeNest", "c4", 1090, 0, true, 4.3, 88],
  ["wall-clock", "দেয়াল ঘড়ি", "HomeNest", "c4", 650, 0, true, 4.0, 19],
  ["storage-box-set", "স্টোরেজ বক্স সেট", "HomeNest", "c4", 990, 0, true, 4.4, 36],
  ["vacuum-flask", "ভ্যাকুয়াম ফ্লাস্ক", "HomeNest", "c4", 750, 0, true, 4.6, 64],
  ["face-serum", "ভিটামিন সি ফেস সিরাম", "GlowLab", "c5", 750, 950, true, 4.4, 173],
  ["matte-lipstick", "ম্যাট লিপস্টিক", "GlowLab", "c5", 450, 0, true, 4.3, 95],
  ["sunscreen-spf50", "সানস্ক্রিন SPF50", "ZenCare", "c5", 680, 0, true, 4.5, 120],
  ["argan-hair-oil", "আর্গান হেয়ার অয়েল", "ZenCare", "c5", 520, 0, true, 4.6, 81],
  ["neem-face-wash", "নিম ফেস ওয়াশ", "ZenCare", "c5", 240, 0, true, 4.2, 150],
  ["kids-cartoon-tshirt", "শিশুদের কার্টুন টি-শার্ট", "KidsJoy", "c6", 390, 0, true, 4.7, 47],
  ["school-bag", "স্কুল ব্যাগ", "KidsJoy", "c6", 1100, 0, true, 4.4, 29],
  ["kids-sneakers", "কিডস স্নিকার্স", "KidsJoy", "c6", 1290, 1490, true, 4.3, 34],
  ["yoga-mat", "যোগা ম্যাট", "FitLife", "c7", 1350, 0, true, 4.5, 52],
  ["dumbbell-set-10kg", "ডাম্বেল সেট ১০ কেজি", "FitLife", "c7", 2490, 2900, true, 4.6, 66],
  ["running-shoes", "রানিং শু", "FitLife", "c7", 3290, 0, true, 4.4, 110],
  ["football-size5", "ফুটবল সাইজ ৫", "PlayPro", "c7", 890, 0, false, 4.1, 23],
  ["basmati-rice-5kg", "বাসমতী চাল ৫ কেজি", "Sunrise Foods", "c8", 1050, 0, true, 4.5, 205],
  ["mustard-oil-1l", "সরিষার তেল ১ লিটার", "Sunrise Foods", "c8", 240, 0, true, 4.3, 188],
  ["green-tea-100g", "গ্রিন টি ১০০ গ্রাম", "Sunrise Foods", "c8", 380, 0, true, 4.6, 71],
  ["premium-dates-1kg", "প্রিমিয়াম খেজুর ১ কেজি", "Sunrise Foods", "c8", 920, 1050, true, 4.7, 58],
];

export const products: Product[] = rows.map(([slug, name, brand, categoryId, price, compare, inStock, rating, reviewCount], i) => {
  const catName = categories.find((c) => c.id === categoryId)?.name ?? "";
  const wearable = ["c1", "c2", "c6"].includes(categoryId);
  return {
    id: `p${i + 1}`,
    slug,
    name,
    brand,
    categoryId,
    price: { amount: price, currency: "BDT" },
    compareAtPrice: compare ? { amount: compare, currency: "BDT" } : undefined,
    images: [img(i), img(i + 1)],
    rating,
    reviewCount,
    inStock,
    description: `${name}, প্রতিদিনের ব্যবহারের জন্য টেকসই ও আরামদায়ক। ${brand} থেকে।`,
    sizes: wearable ? ["S", "M", "L", "XL"] : undefined,
    colors: wearable ? ["কালো", "সাদা", "নেভি"] : undefined,
    specs: { ব্র্যান্ড: brand, ক্যাটেগরি: catName, ডেলিভারি: "২–৪ কার্যদিবস" },
    stock: inStock ? 5 + ((i * 13) % 60) : 0,
    published: true,
    createdAt: new Date(Date.UTC(2026, 11, 1 + (i % 17))).toISOString(),
  };
});

export const customers: Customer[] = [
  { id: "cu1", name: "রাহেলা আক্তার", email: "rahela@example.com", phone: "01812345678",
    addresses: [{ name: "রাহেলা আক্তার", phone: "01812345678", line: "বাড়ি ১২, রোড ৫", area: "মিরপুর-১০", city: "ঢাকা" }] },
  { id: "cu2", name: "করিম উদ্দিন", email: "karim@example.com", phone: "01912345678",
    addresses: [{ name: "করিম উদ্দিন", phone: "01912345678", line: "ফ্ল্যাট ৪B, হাউস ৭", area: "ধানমন্ডি", city: "ঢাকা" }] },
  { id: "cu3", name: "সুমাইয়া ইসলাম", email: "sumaiya@example.com", phone: "01612345678",
    addresses: [{ name: "সুমাইয়া ইসলাম", phone: "01612345678", line: "লেন ৩, বাড়ি ২১", area: "উত্তরা", city: "ঢাকা" }] },
  { id: "cu4", name: "তানভীর আহমেদ", email: "tanvir@example.com", phone: "01512345678",
    addresses: [{ name: "তানভীর আহমেদ", phone: "01512345678", line: "কলেজ রোড, বাড়ি ৯", area: "চট্টগ্রাম সদর", city: "চট্টগ্রাম" }] },
  { id: "cu5", name: "নাজমা বেগম", email: "nazma@example.com", phone: "01712345678",
    addresses: [{ name: "নাজমা বেগম", phone: "01712345678", line: "বাজার রোড, হোল্ডিং ১৫", area: "সিলেট সদর", city: "সিলেট" }] },
];

export const coupons: Coupon[] = [
  { code: "SAVE10", type: "percent", value: 10, minSubtotal: 0, label: "১০% ছাড়", active: true, usageCount: 48 },
  { code: "EID500", type: "flat", value: 500, minSubtotal: 3000, label: "৳৫০০ ছাড়", active: true, usageCount: 17 },
  { code: "FREESHIP", type: "free_shipping", value: 0, minSubtotal: 1000, label: "ফ্রি শিপিং", active: true, usageCount: 26 },
];

const statuses: OrderStatus[] = ["pending", "confirmed", "packed", "shipped", "delivered", "delivered", "cancelled", "shipped", "confirmed", "delivered"];
const methods: PaymentMethod[] = ["cod", "bkash", "nagad", "card"];

export const orders: Order[] = statuses.map((status, i) => {
  const customer = customers[i % customers.length];
  const a = products[(i * 3) % products.length];
  const b = products[(i * 7 + 2) % products.length];
  return {
    id: `ORD-${1001 + i}`,
    customerId: customer.id,
    status,
    lines: [
      { productId: a.id, qty: 1, unitPrice: a.price.amount },
      { productId: b.id, qty: 2, unitPrice: b.price.amount },
    ],
    shipping: 60,
    discount: 0,
    paymentMethod: methods[i % methods.length],
    address: customer.addresses[0],
    createdAt: `2026-12-${String(5 + i).padStart(2, "0")}T10:00:00+06:00`,
  };
});

export const staff: Staff[] = [
  { id: "s1", name: "আরিফ হাসান", email: "arif@deshstore.example", phone: "01811111111", role: "owner", active: true, joinedAt: "2026-01-10T09:00:00+06:00" },
  { id: "s2", name: "মিতা চৌধুরী", email: "mita@deshstore.example", phone: "01822222222", role: "manager", active: true, joinedAt: "2026-03-04T09:00:00+06:00" },
  { id: "s3", name: "জাহিদ রহমান", email: "jahid@deshstore.example", phone: "01833333333", role: "staff", active: true, joinedAt: "2026-06-18T09:00:00+06:00" },
  { id: "s4", name: "সাবরিনা আক্তার", email: "sabrina@deshstore.example", phone: "01844444444", role: "staff", active: false, joinedAt: "2026-08-02T09:00:00+06:00" },
];

export const banners: Banner[] = [
  { id: "b1", title: "নতুন বছরের অফার", subtitle: "সব পণ্যে ২০% পর্যন্ত ছাড়", image: img(1), link: "/category/electronics", position: "hero", order: 1, active: true },
  { id: "b2", title: "ফ্রি ডেলিভারি", subtitle: "৳১৫০০-এর বেশি অর্ডারে ফ্রি শিপিং", image: img(3), link: "/category/home", position: "hero", order: 2, active: true },
  { id: "b3", title: "বিউটি উইক", subtitle: "স্কিনকেয়ারে বিশেষ ছাড়", image: img(5), link: "/category/beauty", position: "promo", order: 1, active: false },
];

export const cmsPages: CmsPage[] = [
  { id: "pg1", slug: "about", title: "আমাদের সম্পর্কে", body: "Desh Store একটি বাংলাদেশী অনলাইন স্টোর। আমরা মানসম্মত পণ্য সাশ্রয়ী মূল্যে পৌঁছে দিই।", published: true, updatedAt: "2026-10-01T10:00:00+06:00" },
  { id: "pg2", slug: "contact", title: "যোগাযোগ", body: "হটলাইন: ০৯xxx-xxxxxx\nইমেইল: support@example.com\nঠিকানা: ঢাকা, বাংলাদেশ", published: true, updatedAt: "2026-10-01T10:00:00+06:00" },
  { id: "pg3", slug: "faq", title: "সাধারণ প্রশ্নোত্তর", body: "অর্ডার কীভাবে ট্র্যাক করব?\nঅ্যাকাউন্টে লগ ইন করে অর্ডার হিস্ট্রি দেখুন।", published: true, updatedAt: "2026-10-01T10:00:00+06:00" },
  { id: "pg4", slug: "return-policy", title: "রিটার্ন নীতিমালা", body: "ডেলিভারির ৭ দিনের মধ্যে ক্ষতিগ্রস্ত পণ্য রিটার্ন করা যাবে।", published: true, updatedAt: "2026-10-01T10:00:00+06:00" },
  { id: "pg5", slug: "privacy", title: "গোপনীয়তা নীতি", body: "আমরা আপনার ব্যক্তিগত তথ্য তৃতীয় পক্ষের সাথে শেয়ার করি না।", published: true, updatedAt: "2026-10-01T10:00:00+06:00" },
  { id: "pg6", slug: "terms", title: "ব্যবহারের শর্তাবলী", body: "এই সাইট ব্যবহার করে আপনি নীতিমালায় সম্মত হচ্ছেন।", published: true, updatedAt: "2026-10-01T10:00:00+06:00" },
];

export const storeSettings: StoreSettings = {
  store: { name: "Desh Store", phone: "09XXXXXXXXX", email: "support@example.com", address: "ঢাকা, বাংলাদেশ", locale: "bn" },
  domain: { primary: "desh.platform.com", custom: "" },
  theme: { brand: "15 118 110", brandFg: "255 255 255", font: "noto-bengali" },
  shipping: { freeShippingThreshold: 1500, zones: [{ id: "z1", name: "ঢাকা সিটি", fee: 60, codAvailable: true }, { id: "z2", name: "ঢাকার বাইরে", fee: 120, codAvailable: true }, { id: "z3", name: "চট্টগ্রাম", fee: 120, codAvailable: false }] },
  payments: { cod: true, bkash: false, nagad: false, card: false },
};
