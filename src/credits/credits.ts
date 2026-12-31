import { SONGS } from "@/jukebox/songs"

export const X_PROFILE = {
  handle: "@ramonetmal",
  url: "https://x.com/ramonetmal",
  address: "x.com/ramonetmal",
} as const

type Credit = {
  work: string
  by: string
}

type CreditGroup = {
  name: string
  credits: readonly Credit[]
}

export const CREDIT_GROUPS: readonly CreditGroup[] = [
  {
    name: "The Tree",
    credits: [
      { work: "Green Glossy Plastic", by: "KID" },
      { work: "Snow", by: "KID" },
      { work: "Cartoon Wood", by: "Tecla Mtz" },
    ],
  },
  {
    name: "The Room",
    credits: [
      { work: "Toon Stylised Wood Planks", by: "bla tadej" },
      { work: "Wooden Board With Nails", by: "chroma 3D" },
      { work: "Casino floor", by: "Share Textures" },
      { work: "Ceramic tile fishscale 001 var2", by: "Tiago Musumeci" },
      { work: "Green Geometric Triangle Panel Surface", by: "CAN OF TEXTURES" },
      { work: "Cheap Plastic", by: "Paco Salas" },
      { work: "Warm orange concrte", by: "Md. Monjur Rahman" },
      { work: "Dark wood", by: "Anas KA" },
      { work: "Classic White Coffered Ceiling", by: "CAN OF TEXTURES" },
      { work: "Gold", by: "Paco Salas" },
      { work: "Wood Scratched Base", by: "Julio Sillet" },
      { work: "Dark Grey Foam", by: "antoine f" },
    ],
  },
  {
    name: "Props",
    credits: [
      { work: "Bolted Perforated Sci-Fi Metal", by: "CAN OF TEXTURES" },
      { work: "Dimond Plate Metal", by: "Artem Tsarenko" },
      { work: "Metal Vent Grille", by: "RADHUNANDAN" },
      { work: "Procedural Peppermint Candy", by: "diaverx miky" },
      { work: "Colored Foil (Blue)", by: "xam o" },
      { work: "Colored Foil (Red)", by: "xam o" },
      { work: "Green Foil Metal", by: "KID" },
      { work: "Gold metal (Imperfections)", by: "yossif kh" },
      { work: "Mahogany Interlocked Ribbon Stripe", by: "Paco Salas" },
      { work: "Iridescent Metal White", by: "James Middleton" },
    ],
  },
  {
    name: "Plunger balls",
    credits: [
      { work: "Christmas Decorative Ball Red", by: "Vaishakh Vinod" },
      { work: "Christmas Decorative Ball Green", by: "Vaishakh Vinod" },
      { work: "Gold Ornament Pattern", by: "Vaishakh Vinod" },
      { work: "Triangular blue red tiles", by: "Ardis mari" },
      { work: "Seamless Snowflake Paper Wrapping", by: "Mojo" },
    ],
  },
]

export const MODEL_GROUP: CreditGroup = {
  name: "Models",
  credits: [
    { work: "Star Station", by: "Claude Code" },
    { work: "Wardrobe", by: "Claude Code" },
    { work: "Hairstyles", by: "Claude Code" },
    { work: "Checkpoint pole", by: "Claude Code" },
  ],
}

export const MUSIC_GROUP: CreditGroup = {
  name: "Music",
  credits: SONGS.map(({ name, artist }) => ({ work: name, by: artist })),
}

export const SOUND_GROUP: CreditGroup = {
  name: "Sound effects",
  credits: [{ work: "Some of the sound effects", by: "OpenGameArt" }],
}
