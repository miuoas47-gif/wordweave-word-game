// Built-in word list for Wordweave: common English words, 3-8 letters.
// Written by hand for this game; no external dictionary is used.
export const WORDS = [
  "able", "after", "all", "angle", "any", "apple", "ask", "bag", "bar", "bay",
  "beauty", "begin", "bend", "best", "bird", "blade", "bless", "blue", "bold", "book",
  "boost", "bowl", "brave", "bread", "bright", "brown", "build", "burn", "buy", "cake",
  "calm", "card", "cash", "cat", "cave", "chance", "chase", "chief", "city", "clean",
  "cliff", "cloud", "code", "cold", "come", "core", "couch", "court", "crazy", "crop",
  "cup", "cute", "dance", "dark", "day", "debate", "delay", "depth", "dial", "diet",
  "dirt", "doctor", "double", "dream", "dress", "drum", "during", "eagle", "early", "earth",
  "ease", "edge", "eight", "elder", "end", "enough", "escape", "exam", "expect", "face",
  "faith", "fan", "fast", "fat", "feast", "fell", "fierce", "film", "finish", "fire",
  "first", "fish", "fit", "five", "flash", "flight", "flow", "flower", "fog", "fool",
  "forest", "fork", "forward", "four", "free", "freeze", "friend", "front", "fun", "game",
  "garden", "gather", "gentle", "glad", "glory", "god", "gold", "good", "got", "grain",
  "grasp", "green", "grind", "growth", "guilt", "hair", "hand", "hang", "happy", "hat",
  "hazard", "heart", "heel", "help", "hero", "hill", "history", "holiday", "home", "honor",
  "hope", "hotel", "house", "human", "hut", "ignore", "import", "index", "inner", "interest",
  "island", "jacket", "jeans", "joy", "jump", "junior", "kick", "king", "kiss", "knight",
  "label", "lake", "large", "last", "late", "laugh", "lawn", "leaf", "learn", "leave",
  "length", "less", "level", "light", "link", "listen", "local", "long", "look", "lost",
  "love", "luck", "magic", "mail", "mall", "many", "march", "mass", "matter", "mean",
  "melody", "mention", "metal", "mile", "milk", "minute", "mix", "moment", "moon", "more",
  "most", "motor", "move", "much", "music", "must", "nap", "near", "neighbor", "never",
  "next", "night", "none", "not", "now", "oar", "ocean", "off", "old", "open",
  "orbit", "other", "ought", "over", "pace", "pair", "panic", "party", "pattern", "peace",
  "peak", "pepper", "permit", "photo", "pig", "pipe", "plan", "play", "plug", "point",
  "pond", "poor", "pork", "post", "powder", "power", "prefer", "prevent", "print", "problem",
  "program", "proper", "pump", "purple", "queen", "quick", "quiet", "quiz", "rain", "rare",
  "read", "recall", "red", "regard", "relate", "remark", "rent", "request", "resolve", "retire",
  "rice", "rich", "rise", "river", "road", "roast", "rock", "roof", "rough", "rub",
  "rural", "salad", "same", "sat", "scar", "score", "season", "secure", "seen", "sense",
  "set", "seven", "shade", "shape", "shelf", "ship", "shop", "short", "show", "side",
  "silent", "simple", "sir", "size", "skill", "sleep", "slip", "smell", "smile", "snow",
  "soft", "solid", "some", "song", "soon", "soup", "spark", "spell", "spirit", "spot",
  "spring", "stable", "star", "steak", "steer", "sting", "stood", "storm", "stove", "street",
  "string", "struggle", "style", "such", "suit", "summer", "support", "surround", "sweat", "switch",
  "table", "tail", "tank", "tax", "tell", "tent", "thank", "then", "thick", "this",
  "three", "thunder", "tight", "time", "tip", "today", "tomato", "too", "total", "towel",
  "track", "transfer", "tree", "trip", "true", "truly", "tune", "twice", "uncle", "unique",
  "until", "urge", "usual", "vast", "victory", "virtue", "volume", "walk", "warm", "warn",
  "water", "wave", "wear", "weave", "week", "west", "where", "white", "wide", "wife",
  "wind", "window", "winter", "wipe", "within", "wood", "word", "world", "worry", "wreck",
  "yard", "yield", "young", "zero",
];

// Set for O(1) lookup.
const WORD_SET = new Set(WORDS);

export function isWord(w) {
  if (typeof w !== 'string') return false;
  const word = w.trim().toLowerCase();
  if (word.length < 3 || word.length > 8) return false;
  return WORD_SET.has(word);
}

export function wordCount() {
  return WORDS.length;
}
