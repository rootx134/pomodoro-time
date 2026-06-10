export interface BgPreset {
  id: string;
  name: string;
  type: "image" | "gradient";
  value: string; // image URL (Ultra HD) or CSS gradient
  thumb: string; // small preview (URL or same gradient)
}

// Ultra-HD source (2560px, q85) for the full background; tiny 200px preview for the picker.
const hd = (photo: string) =>
  `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=2560&q=85`;
const tn = (photo: string) =>
  `https://images.unsplash.com/${photo}?auto=format&fit=crop&w=200&q=60`;
const img = (id: string, name: string, photo: string): BgPreset => ({
  id, name, type: "image", value: hd(photo), thumb: tn(photo),
});

export const BACKGROUNDS: BgPreset[] = [
  // gradients (offline, instant)
  { id: "aurora", name: "Aurora", type: "gradient",
    value: "linear-gradient(135deg,#0f2027,#203a43,#2c5364)", thumb: "linear-gradient(135deg,#0f2027,#203a43,#2c5364)" },
  { id: "dusk", name: "Dusk", type: "gradient",
    value: "linear-gradient(135deg,#3a1c71,#d76d77,#ffaf7b)", thumb: "linear-gradient(135deg,#3a1c71,#d76d77,#ffaf7b)" },
  { id: "midnight", name: "Midnight", type: "gradient",
    value: "linear-gradient(135deg,#0c0c1d,#1a1a3e,#2d1b4e)", thumb: "linear-gradient(135deg,#0c0c1d,#1a1a3e,#2d1b4e)" },

  // city / night
  img("city", "City Night", "photo-1519608487953-e999c86e7455"),
  img("tokyo", "Tokyo Street", "photo-1540959733332-eab4deabeeaf"),
  img("cityrain", "Rainy City", "photo-1519501025264-65ba15a82390"),

  // mountains
  img("mountain", "Mountains", "photo-1506905925346-21bda4d32df4"),
  img("fog", "Foggy Peaks", "photo-1470071459604-3b5ec3a7fe05"),
  img("sunbeam", "Sunbeam Valley", "photo-1469474968028-56623f02e42e"),
  img("valley", "Green Valley", "photo-1426604966848-d7adac402bff"),
  img("alps", "Alpine Lake", "photo-1454496522488-7a8e488e8606"),

  // forest / nature
  img("forest", "Forest", "photo-1441974231531-c6227db76b6e"),
  img("forestlight", "Forest Light", "photo-1447752875215-b2761acb3c5d"),
  img("hills", "Rolling Hills", "photo-1472214103451-9374bd1c798e"),
  img("flowers", "Wildflowers", "photo-1490750967868-88aa4486c946"),

  // water / sky
  img("sunset", "Sunset Sea", "photo-1507525428034-b723cf961d3e"),
  img("ocean", "Ocean", "photo-1518837695005-2083093ee35b"),
  img("clouds", "Sky Clouds", "photo-1444703686981-a3abbc4d4fe3"),

  // night sky
  img("stars", "Starry Sky", "photo-1419242902214-272b3f66ee7a"),
  img("aurora-photo", "Northern Lights", "photo-1483347756197-71ef80e95f73"),
  img("galaxy", "Galaxy", "photo-1462331940025-496dfbfc7564"),
];

export const DEFAULT_BG = "aurora";

export function getBgStyle(id: string): React.CSSProperties {
  const p = BACKGROUNDS.find((b) => b.id === id) ?? BACKGROUNDS[0];
  return p.type === "image"
    ? { backgroundImage: `url(${p.value})`, backgroundSize: "cover", backgroundPosition: "center" }
    : { backgroundImage: p.value };
}
