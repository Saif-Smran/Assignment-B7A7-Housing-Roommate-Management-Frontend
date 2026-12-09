export interface Coordinates {
  lat: number;
  lng: number;
}

export interface PropertyCoordinateResult extends Coordinates {
  matchedArea: string;
  isApproximate: boolean;
}

export const BANGLADESH_DEFAULT_CENTER: Coordinates = {
  lat: 23.8103,
  lng: 90.4125,
};

interface AreaEntry {
  keywords: string[];
  label: string;
  lat: number;
  lng: number;
}

const BANGLADESH_AREA_COORDS: AreaEntry[] = [
  // Dhaka neighborhoods (checked before city fallback)
  {
    keywords: ["gulshan 2", "gulshan-2"],
    label: "Gulshan 2, Dhaka",
    lat: 23.7949,
    lng: 90.4143,
  },
  {
    keywords: ["gulshan 1", "gulshan-1"],
    label: "Gulshan 1, Dhaka",
    lat: 23.7808,
    lng: 90.4161,
  },
  {
    keywords: ["gulshan"],
    label: "Gulshan, Dhaka",
    lat: 23.7925,
    lng: 90.4078,
  },
  { keywords: ["banani"], label: "Banani, Dhaka", lat: 23.7937, lng: 90.4066 },
  {
    keywords: ["baridhara"],
    label: "Baridhara, Dhaka",
    lat: 23.8103,
    lng: 90.4227,
  },
  {
    keywords: ["bashundhara", "basundhara"],
    label: "Bashundhara R/A, Dhaka",
    lat: 23.8151,
    lng: 90.4255,
  },
  {
    keywords: ["niketon"],
    label: "Niketon, Dhaka",
    lat: 23.7736,
    lng: 90.4114,
  },
  {
    keywords: ["dhanmondi"],
    label: "Dhanmondi, Dhaka",
    lat: 23.7461,
    lng: 90.3742,
  },
  {
    keywords: ["lalmatia"],
    label: "Lalmatia, Dhaka",
    lat: 23.7568,
    lng: 90.3696,
  },
  {
    keywords: ["mohammadpur"],
    label: "Mohammadpur, Dhaka",
    lat: 23.7658,
    lng: 90.3587,
  },
  { keywords: ["uttara"], label: "Uttara, Dhaka", lat: 23.8759, lng: 90.3795 },
  {
    keywords: ["mirpur 10", "mirpur-10"],
    label: "Mirpur 10, Dhaka",
    lat: 23.8069,
    lng: 90.3687,
  },
  {
    keywords: ["mirpur 1", "mirpur-1"],
    label: "Mirpur 1, Dhaka",
    lat: 23.7956,
    lng: 90.3537,
  },
  { keywords: ["mirpur"], label: "Mirpur, Dhaka", lat: 23.8042, lng: 90.3667 },
  { keywords: ["badda"], label: "Badda, Dhaka", lat: 23.7805, lng: 90.4267 },
  {
    keywords: ["rampura"],
    label: "Rampura, Dhaka",
    lat: 23.7615,
    lng: 90.4209,
  },
  {
    keywords: ["banasree"],
    label: "Banasree, Dhaka",
    lat: 23.7618,
    lng: 90.4337,
  },
  {
    keywords: ["khilgaon"],
    label: "Khilgaon, Dhaka",
    lat: 23.7566,
    lng: 90.4252,
  },
  {
    keywords: ["motijheel"],
    label: "Motijheel, Dhaka",
    lat: 23.733,
    lng: 90.4172,
  },
  { keywords: ["paltan"], label: "Paltan, Dhaka", lat: 23.7358, lng: 90.4106 },
  {
    keywords: ["shantinagar"],
    label: "Shantinagar, Dhaka",
    lat: 23.7393,
    lng: 90.4139,
  },
  {
    keywords: ["moghbazar"],
    label: "Moghbazar, Dhaka",
    lat: 23.7494,
    lng: 90.4085,
  },
  {
    keywords: ["farmgate"],
    label: "Farmgate, Dhaka",
    lat: 23.7561,
    lng: 90.3872,
  },
  {
    keywords: ["tejgaon"],
    label: "Tejgaon, Dhaka",
    lat: 23.7604,
    lng: 90.3938,
  },
  {
    keywords: ["jatrabari"],
    label: "Jatrabari, Dhaka",
    lat: 23.7104,
    lng: 90.4349,
  },
  { keywords: ["savar"], label: "Savar, Dhaka", lat: 23.8583, lng: 90.2667 },

  // Chattogram neighborhoods & city
  {
    keywords: ["agrabad"],
    label: "Agrabad, Chattogram",
    lat: 22.3237,
    lng: 91.8123,
  },
  {
    keywords: ["nasirabad"],
    label: "Nasirabad, Chattogram",
    lat: 22.3627,
    lng: 91.8211,
  },
  {
    keywords: ["halishahar"],
    label: "Halishahar, Chattogram",
    lat: 22.3333,
    lng: 91.7833,
  },
  {
    keywords: ["gec", "panchlaish"],
    label: "GEC / Panchlaish, Chattogram",
    lat: 22.3591,
    lng: 91.8215,
  },
  {
    keywords: ["chattogram", "chittagong"],
    label: "Chattogram",
    lat: 22.3569,
    lng: 91.7832,
  },

  // Sylhet neighborhoods & city
  {
    keywords: ["zindabazar"],
    label: "Zindabazar, Sylhet",
    lat: 24.8968,
    lng: 91.8697,
  },
  {
    keywords: ["amberkhana"],
    label: "Amberkhana, Sylhet",
    lat: 24.9045,
    lng: 91.8706,
  },
  {
    keywords: ["upashahar"],
    label: "Shahjalal Upashahar, Sylhet",
    lat: 24.8891,
    lng: 91.8842,
  },
  { keywords: ["sylhet"], label: "Sylhet", lat: 24.8949, lng: 91.8687 },

  // Other major Bangladesh cities
  { keywords: ["rajshahi"], label: "Rajshahi", lat: 24.3745, lng: 88.6042 },
  { keywords: ["khulna"], label: "Khulna", lat: 22.8456, lng: 89.5403 },
  {
    keywords: ["barishal", "barisal"],
    label: "Barishal",
    lat: 22.701,
    lng: 90.3535,
  },
  { keywords: ["rangpur"], label: "Rangpur", lat: 25.7439, lng: 89.2752 },
  {
    keywords: ["cumilla", "comilla"],
    label: "Cumilla",
    lat: 23.4607,
    lng: 91.1809,
  },
  { keywords: ["gazipur"], label: "Gazipur", lat: 24.0023, lng: 90.4264 },
  { keywords: ["narayanganj"], label: "Narayanganj", lat: 23.6238, lng: 90.5 },
  { keywords: ["mymensingh"], label: "Mymensingh", lat: 24.7471, lng: 90.4203 },
  {
    keywords: ["cox's bazar", "coxs bazar"],
    label: "Cox's Bazar",
    lat: 21.4272,
    lng: 92.0058,
  },
  { keywords: ["dhaka"], label: "Dhaka", lat: 23.8103, lng: 90.4125 },
];

function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function deterministicOffset(id: string): Coordinates {
  const hash = hashString(id);
  const angle = ((hash % 360) * Math.PI) / 180;
  // ~100m to ~450m spread so clustered listings stay clickable
  const radius = 0.001 + ((hash >> 8) % 35) * 0.0001;
  return {
    lat: Math.sin(angle) * radius,
    lng: Math.cos(angle) * radius,
  };
}

export function getPropertyCoordinates(input: {
  id: string;
  city?: string | null;
  address?: string | null;
  state?: string | null;
}): PropertyCoordinateResult {
  const haystack = [input.address, input.city, input.state]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const match = BANGLADESH_AREA_COORDS.find((entry) =>
    entry.keywords.some((keyword) => haystack.includes(keyword)),
  );

  const base = match ?? {
    label: input.city?.trim() || "Bangladesh",
    lat: BANGLADESH_DEFAULT_CENTER.lat,
    lng: BANGLADESH_DEFAULT_CENTER.lng,
  };

  const offset = deterministicOffset(input.id || base.label);

  return {
    lat: Number((base.lat + offset.lat).toFixed(6)),
    lng: Number((base.lng + offset.lng).toFixed(6)),
    matchedArea: base.label,
    isApproximate: !match,
  };
}
