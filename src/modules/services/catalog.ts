import { CATEGORIES, type Category } from "@/modules/billing";

export interface PopularService {
  id: string;
  name: string;
  category: Category;
  domain: string;
}

export const POPULAR_SERVICES: readonly PopularService[] = [
  { id: "netflix", name: "Netflix", domain: "netflix.com", category: "streaming" },
  { id: "disney-plus", name: "Disney+", domain: "disneyplus.com", category: "streaming" },
  { id: "amazon-prime", name: "Amazon Prime", domain: "amazon.com", category: "streaming" },
  { id: "apple-tv", name: "Apple TV+", domain: "tv.apple.com", category: "streaming" },
  { id: "max", name: "Max", domain: "max.com", category: "streaming" },
  { id: "hulu", name: "Hulu", domain: "hulu.com", category: "streaming" },
  { id: "paramount-plus", name: "Paramount+", domain: "paramountplus.com", category: "streaming" },
  { id: "peacock", name: "Peacock", domain: "peacocktv.com", category: "streaming" },
  { id: "shahid", name: "Shahid VIP", domain: "shahid.mbc.net", category: "streaming" },
  { id: "osn", name: "OSN+", domain: "osnplus.com", category: "streaming" },
  { id: "starzplay", name: "STARZPLAY", domain: "starzplay.com", category: "streaming" },
  { id: "tod", name: "TOD", domain: "tod.tv", category: "streaming" },
  { id: "watchit", name: "WATCH IT", domain: "watchit.com", category: "streaming" },
  { id: "bein", name: "beIN", domain: "bein.com", category: "streaming" },
  { id: "canal-plus", name: "Canal+", domain: "canalplus.com", category: "streaming" },
  { id: "dazn", name: "DAZN", domain: "dazn.com", category: "streaming" },
  { id: "crunchyroll", name: "Crunchyroll", domain: "crunchyroll.com", category: "streaming" },
  { id: "youtube", name: "YouTube Premium", domain: "youtube.com", category: "streaming" },
  { id: "viu", name: "Viu", domain: "viu.com", category: "streaming" },
  { id: "twitch", name: "Twitch Turbo", domain: "twitch.tv", category: "streaming" },
  { id: "spotify", name: "Spotify", domain: "spotify.com", category: "music" },
  { id: "apple-music", name: "Apple Music", domain: "music.apple.com", category: "music" },
  { id: "anghami", name: "Anghami", domain: "anghami.com", category: "music" },
  { id: "deezer", name: "Deezer", domain: "deezer.com", category: "music" },
  { id: "youtube-music", name: "YouTube Music", domain: "music.youtube.com", category: "music" },
  { id: "amazon-music", name: "Amazon Music", domain: "music.amazon.com", category: "music" },
  { id: "tidal", name: "TIDAL", domain: "tidal.com", category: "music" },
  { id: "soundcloud", name: "SoundCloud Go", domain: "soundcloud.com", category: "music" },
  { id: "orange", name: "Orange", domain: "orange.com", category: "phone" },
  { id: "maroc-telecom", name: "Maroc Telecom", domain: "iam.ma", category: "phone" },
  { id: "inwi", name: "inwi", domain: "inwi.ma", category: "phone" },
  { id: "vodafone", name: "Vodafone", domain: "vodafone.com", category: "phone" },
  { id: "sfr", name: "SFR", domain: "sfr.fr", category: "phone" },
  { id: "bouygues", name: "Bouygues Telecom", domain: "bouyguestelecom.fr", category: "phone" },
  { id: "free", name: "Free", domain: "free.fr", category: "phone" },
  { id: "eand", name: "e&", domain: "eand.com", category: "phone" },
  { id: "du", name: "du", domain: "du.ae", category: "phone" },
  { id: "stc", name: "stc", domain: "stc.com", category: "phone" },
  { id: "mobily", name: "Mobily", domain: "mobily.com.sa", category: "phone" },
  { id: "zain", name: "Zain", domain: "zain.com", category: "phone" },
  { id: "ooredoo", name: "Ooredoo", domain: "ooredoo.com", category: "phone" },
  { id: "we", name: "WE", domain: "te.eg", category: "phone" },
  { id: "djezzy", name: "Djezzy", domain: "djezzy.dz", category: "phone" },
  { id: "mobilis", name: "Mobilis", domain: "mobilis.dz", category: "phone" },
  { id: "tunisie-telecom", name: "Tunisie Telecom", domain: "tunisietelecom.tn", category: "phone" },
  { id: "turkcell", name: "Turkcell", domain: "turkcell.com.tr", category: "phone" },
  { id: "verizon", name: "Verizon", domain: "verizon.com", category: "phone" },
  { id: "att", name: "AT&T", domain: "att.com", category: "phone" },
  { id: "t-mobile", name: "T-Mobile", domain: "t-mobile.com", category: "phone" },
  { id: "movistar", name: "Movistar", domain: "movistar.com", category: "phone" },
  { id: "o2", name: "O2", domain: "o2.co.uk", category: "phone" },
  { id: "ee", name: "EE", domain: "ee.co.uk", category: "phone" },
  { id: "three", name: "Three", domain: "three.co.uk", category: "phone" },
  { id: "telekom", name: "Telekom", domain: "telekom.com", category: "phone" },
  { id: "airtel", name: "Airtel", domain: "airtel.in", category: "phone" },
  { id: "jio", name: "Jio", domain: "jio.com", category: "phone" },
  { id: "starlink", name: "Starlink", domain: "starlink.com", category: "phone" },
  { id: "icloud", name: "iCloud+", domain: "icloud.com", category: "cloud" },
  { id: "google-one", name: "Google One", domain: "one.google.com", category: "cloud" },
  { id: "dropbox", name: "Dropbox", domain: "dropbox.com", category: "cloud" },
  { id: "onedrive", name: "OneDrive", domain: "onedrive.live.com", category: "cloud" },
  { id: "pcloud", name: "pCloud", domain: "pcloud.com", category: "cloud" },
  { id: "mega", name: "MEGA", domain: "mega.io", category: "cloud" },
  { id: "proton", name: "Proton", domain: "proton.me", category: "cloud" },
  { id: "box", name: "Box", domain: "box.com", category: "cloud" },
  { id: "chatgpt", name: "ChatGPT Plus", domain: "chatgpt.com", category: "ai" },
  { id: "claude", name: "Claude Pro", domain: "claude.ai", category: "ai" },
  { id: "gemini", name: "Google Gemini", domain: "gemini.google.com", category: "ai" },
  { id: "perplexity", name: "Perplexity Pro", domain: "perplexity.ai", category: "ai" },
  { id: "midjourney", name: "Midjourney", domain: "midjourney.com", category: "ai" },
  { id: "copilot", name: "GitHub Copilot", domain: "github.com", category: "ai" },
  { id: "cursor", name: "Cursor", domain: "cursor.com", category: "ai" },
  { id: "elevenlabs", name: "ElevenLabs", domain: "elevenlabs.io", category: "ai" },
  { id: "playstation", name: "PlayStation Plus", domain: "playstation.com", category: "gaming" },
  { id: "xbox", name: "Xbox Game Pass", domain: "xbox.com", category: "gaming" },
  { id: "nintendo", name: "Nintendo Switch Online", domain: "nintendo.com", category: "gaming" },
  { id: "ea", name: "EA Play", domain: "ea.com", category: "gaming" },
  { id: "ubisoft", name: "Ubisoft+", domain: "ubisoft.com", category: "gaming" },
  { id: "geforce-now", name: "GeForce NOW", domain: "nvidia.com", category: "gaming" },
  { id: "apple-arcade", name: "Apple Arcade", domain: "apple.com", category: "gaming" },
  { id: "discord", name: "Discord Nitro", domain: "discord.com", category: "gaming" },
  { id: "roblox", name: "Roblox Premium", domain: "roblox.com", category: "gaming" },
  { id: "adobe", name: "Adobe Creative Cloud", domain: "adobe.com", category: "software" },
  { id: "microsoft-365", name: "Microsoft 365", domain: "microsoft.com", category: "software" },
  { id: "canva", name: "Canva Pro", domain: "canva.com", category: "software" },
  { id: "notion", name: "Notion", domain: "notion.so", category: "software" },
  { id: "figma", name: "Figma", domain: "figma.com", category: "software" },
  { id: "github", name: "GitHub Pro", domain: "github.com", category: "software" },
  { id: "zoom", name: "Zoom", domain: "zoom.us", category: "software" },
  { id: "slack", name: "Slack", domain: "slack.com", category: "software" },
  { id: "grammarly", name: "Grammarly", domain: "grammarly.com", category: "software" },
  { id: "1password", name: "1Password", domain: "1password.com", category: "software" },
  { id: "nordvpn", name: "NordVPN", domain: "nordvpn.com", category: "software" },
  { id: "expressvpn", name: "ExpressVPN", domain: "expressvpn.com", category: "software" },
  { id: "surfshark", name: "Surfshark", domain: "surfshark.com", category: "software" },
  { id: "norton", name: "Norton", domain: "norton.com", category: "software" },
  { id: "linkedin", name: "LinkedIn Premium", domain: "linkedin.com", category: "software" },
  { id: "telegram", name: "Telegram Premium", domain: "telegram.org", category: "software" },
  { id: "snapchat", name: "Snapchat+", domain: "snapchat.com", category: "software" },
  { id: "x-premium", name: "X Premium", domain: "x.com", category: "software" },
  { id: "duolingo", name: "Duolingo Super", domain: "duolingo.com", category: "software" },
  { id: "hostinger", name: "Hostinger", domain: "hostinger.com", category: "software" },
  { id: "godaddy", name: "GoDaddy", domain: "godaddy.com", category: "software" },
  { id: "namecheap", name: "Namecheap", domain: "namecheap.com", category: "software" },
  { id: "audible", name: "Audible", domain: "audible.com", category: "reading" },
  { id: "kindle-unlimited", name: "Kindle Unlimited", domain: "kindle.amazon.com", category: "reading" },
  { id: "everand", name: "Everand", domain: "everand.com", category: "reading" },
  { id: "medium", name: "Medium", domain: "medium.com", category: "reading" },
  { id: "nytimes", name: "The New York Times", domain: "nytimes.com", category: "reading" },
  { id: "economist", name: "The Economist", domain: "economist.com", category: "reading" },
  { id: "le-monde", name: "Le Monde", domain: "lemonde.fr", category: "reading" },
  { id: "apple-news", name: "Apple News+", domain: "apple.com", category: "reading" },
  { id: "strava", name: "Strava", domain: "strava.com", category: "fitness" },
  { id: "myfitnesspal", name: "MyFitnessPal", domain: "myfitnesspal.com", category: "fitness" },
  { id: "calm", name: "Calm", domain: "calm.com", category: "fitness" },
  { id: "headspace", name: "Headspace", domain: "headspace.com", category: "fitness" },
  { id: "peloton", name: "Peloton", domain: "onepeloton.com", category: "fitness" },
  { id: "fitbit", name: "Fitbit Premium", domain: "fitbit.com", category: "fitness" },
  { id: "whoop", name: "WHOOP", domain: "whoop.com", category: "fitness" },
  { id: "uber-one", name: "Uber One", domain: "uber.com", category: "other" },
  { id: "careem-plus", name: "Careem Plus", domain: "careem.com", category: "other" },
  { id: "glovo-prime", name: "Glovo Prime", domain: "glovoapp.com", category: "other" },
  { id: "deliveroo-plus", name: "Deliveroo Plus", domain: "deliveroo.com", category: "other" },
  { id: "tinder", name: "Tinder", domain: "tinder.com", category: "other" },
  { id: "bumble", name: "Bumble", domain: "bumble.com", category: "other" },
];

export const findService = (id: string) => POPULAR_SERVICES.find(service => service.id === id);

export const findServiceByDomain = (domain: string) => POPULAR_SERVICES.find(service => service.domain === domain);

export const searchServices = (query: string, category?: Category) => {
  const fold = (text: string) =>
    text
      .normalize("NFD")
      .replaceAll(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const needle = fold(query.trim());
  return POPULAR_SERVICES.filter(
    service => fold(service.name).includes(needle) && (category === undefined || service.category === category)
  ).sort((a, b) => a.name.localeCompare(b.name));
};

const LOGO_SIZE = 128;

export type ChecklistItem =
  | { type: "header"; key: string; category: Category }
  | { type: "service"; key: string; id: string; name: string; domain: string };

export const checklistItems = (owned: ReadonlySet<string>): ChecklistItem[] => {
  const items: ChecklistItem[] = [];
  for (const category of CATEGORIES) {
    const services = POPULAR_SERVICES.filter(service => service.category === category && !owned.has(service.domain));
    if (services.length > 0) items.push({ type: "header", key: `header-${category}`, category });
    for (const { id, name, domain } of services) items.push({ type: "service", key: id, id, name, domain });
  }
  return items;
};

export const logoUrl = (domain: string) =>
  `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${LOGO_SIZE}`;

const TILE_COLOURS = ["#3A4A5C", "#1F6B52", "#7A4A2A", "#3B5BA9", "#6A3F8F", "#8C3B3B", "#2F6E7A", "#5A5F2A"] as const;

export const letterColour = (name: string) => {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 2_147_483_647;
  return TILE_COLOURS[hash % TILE_COLOURS.length] ?? TILE_COLOURS[0];
};

export const initialOf = (name: string) => {
  const code = name.trim().codePointAt(0);
  return code === undefined ? "?" : String.fromCodePoint(code).toUpperCase();
};
