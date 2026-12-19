// Compact fallback glossary. Explicit catalog entries always win; this only
// translates literals that have not been added to translations.ts yet.
const words: Record<string, string> = {
  হয়েছে: "done", পণ্য: "product", মুছে: "delete", পেজ: "page", লিখুন: "enter", বা: "or",
  অর্ডার: "order", নতুন: "new", দিন: "enter", করা: "do", ক্যাটেগরি: "category", যোগ: "add",
  করুন: "do", সংখ্যা: "number", এই: "this", নেই: "none", নাম: "name", ফেলা: "delete",
  ব্যানার: "banner", তৈরি: "create", কোনো: "no", ডেলিভারি: "delivery", মধ্যে: "in",
  আপডেট: "update", সঠিক: "valid", হবে: "will be", দাম: "price", যায়নি: "could not",
  ঠিকানা: "address", পাওয়া: "found", এর: "of", করে: "by", স্টক: "stock", ব্র্যান্ড: "brand",
  হতে: "from", ব্যবহার: "use", আবার: "again", অক্ষরের: "characters", সংরক্ষিত: "saved",
  আপনার: "your", ইমেইল: "email", দিয়ে: "with", ইংরেজি: "English", টি: "item",
  থেকেই: "already", থেকে: "from", কুপন: "coupon", নম্বর: "number", স্টাফ: "staff",
  আগে: "before", বাড়ি: "house", তথ্য: "info", ডোমেইন: "domain", যাবে: "will go",
  চেষ্টা: "try", পণ্যের: "product", রং: "color", সেট: "set", আমরা: "we", এবং: "and",
  চালু: "on", কম: "low", খুঁজুন: "search", স্থগিত: "suspend", না: "no",
  পাসওয়ার্ড: "password", ইমেজ: "image", ছোট: "small", সরানো: "move", খালি: "empty",
  অক্ষর: "character", কমপক্ষে: "at least", ছবি: "image", সাবডোমেইন: "subdomain",
  আছে: "available", পরিচালনা: "manage", কোড: "code", দেখুন: "view", বন্ধ: "off",
  বিক্রয়: "sales", ফিল্টার: "filter", পেমেন্ট: "payment", রোল: "role", প্ল্যান: "plan",
  শিরোনাম: "title", লিংক: "link", অবস্থা: "status", সম্পাদনা: "edit", হাইফেন: "hyphen",
  মুছুন: "delete", কাছে: "to", ফোন: "phone", বদলে: "change", বেশি: "more",
  সংরক্ষণ: "save", সাইজ: "size", যেমন: "e.g.", কালো: "black", ছাড়: "discount",
  ভেরিয়েন্ট: "variant", পণ্যটি: "product", দিনের: "days", দোকানের: "store",
  সক্রিয়: "active", অনলাইন: "online", ক্যাশ: "cash", অন: "on", জন্য: "for",
  বিস্তারিত: "details", শহর: "city", অ্যাকাউন্ট: "account", কার্ট: "cart",
  সর্বনিম্ন: "minimum", আপনি: "you", ঢাকা: "Dhaka", মোবাইল: "mobile",
  কার্যদিবস: "working days", ভিউ: "view", কেজি: "kg", হোম: "home", প্যারেন্ট: "parent",
  ব্যবহারের: "usage", গ্রাহকের: "customer", মোট: "total", বাতিল: "cancel",
  অপেক্ষমাণ: "pending", শীর্ষ: "top", স্তরে: "level", প্রকাশ: "publish", বড়: "large",
  হাতের: "case", পূর্ণ: "full", লেবেল: "label", করতে: "to", শতাংশ: "percent",
  ন্যূনতম: "minimum", কেনাকাটা: "purchase", অনুসন্ধান: "search", শব্দ: "term",
  ব্যর্থ: "failed", বাছাই: "choose", বর্ণনা: "description", স্লাগ: "slug", কমা: "comma",
  সাদা: "white", আগের: "previous", সরান: "move", হটলাইন: "hotline", করার: "to",
  এখানে: "here", ফরম্যাটে: "format", সেটিংস: "settings", ফ্রি: "free", জোন: "zone",
  আমন্ত্রণ: "invitation", নিষ্ক্রিয়: "inactive", স্টোরফ্রন্ট: "storefront",
  বিশ্বস্ত: "trusted", ভুল: "wrong", মান: "value", ভালো: "good", এলাকা: "area",
  রিসেট: "reset", পছন্দের: "favorite", প্রয়োগ: "apply", নিশ্চিত: "confirm",
  চেকআউট: "checkout", স্ট্যান্ডার্ড: "standard", এক্সপ্রেস: "express", সর্বোচ্চ: "maximum",
  প্যাক: "pack", উইশলিস্ট: "wishlist", দেওয়া: "given", টেস্ট: "test",
  মিরপুর: "Mirpur", সাশ্রয়ী: "affordable", পৌঁছে: "reach", সকাল: "morning",
  রিটার্ন: "return", রিফান্ড: "refund", পাওয়ার: "power", তৃতীয়: "third",
  পক্ষের: "party", সাইট: "site", সম্মত: "agree", শেষ: "last", মালিককে: "owner",
  পোশাক: "clothing", পুরুষের: "Men's", মহিলাদের: "Women's", শিশুদের: "Kids",
  ইলেকট্রনিক্স: "Electronics", "ঘর-গৃহস্থালি": "Home & Kitchen", বিউটি: "Beauty",
  স্পোর্টস: "Sports", গ্রোসারি: "Grocery", প্রিমিয়াম: "premium", কটন: "cotton",
  ফেস: "face", ম্যাট: "mat", চট্টগ্রাম: "Chittagong", সদর: "sadar", সিলেট: "Sylhet",
  পেজের: "page", মতো: "like", স্ট্যাটিক: "static", নেস্টেড: "nested", ট্রিতে: "tree",
  ড্র্যাগ: "drag", সদস্য: "member", যোগদান: "joined", দলের: "team", তাদের: "their",
  অ্যাক্সেস: "access", প্ল্যাটফর্ম: "platform", দোকান: "store", খোলা: "open",
  নয়: "not", শুধু: "only", শুরু: "start", দেখাতে: "show", রাখলে: "left",
  ছাড়া: "without", বাদে: "excluding", নিচে: "down", উপরে: "up",
  ক্রম: "order", অবস্থান: "position", কাজ: "actions", ভাষা: "language", বাংলা: "Bangla",
  পাঠান: "send", সাবস্ক্রাইব: "subscribe", ধন্যবাদ: "thanks", স্বাগতম: "welcome",
};

export function autoTranslate(text: string): string {
  // The glossary also holds full phrases (e.g. "ঘর-গৃহস্থালি"). Check them
  // before tokenizing: splitting on whitespace/punctuation first would look up
  // "ঘর" and "গৃহস্থালি" separately and miss the phrase entirely.
  if (text in words) return words[text];
  return text
    .split(/(\s+)/)
    .map((part) => {
      const match = part.match(/^([\u0980-\u09FF]+)([^\u0980-\u09FF]*)$/);
      if (!match) return part;
      return (words[match[1]] ?? match[1]) + match[2];
    })
    .join("");
}
