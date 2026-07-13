// Forensic Crime Scene Investigations - Preloaded Dataset Templates
export const forensicDataset = [
  {
    id: "ds_midnight_gallery",
    title: "Midnight Art Gallery Heist",
    scene_type: "Commercial Burglary",
    description: "Forced entry at the Vantage Modern Art Gallery resulting in high-value theft.",
    primary_media_url: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&auto=format&fit=crop",
    primary_mime: "image/jpeg",
    secondary_media_url: "https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=800&auto=format&fit=crop",
    secondary_mime: "image/jpeg",
    statement: "Security guard reported hearing a sharp glass-shattering crash near the gallery's west wing at 02:15 AM. The rear emergency exit door alarm triggered 15 seconds later. Muddy bootprints lead directly from the shattered skylight/window frame to the central pedestal, and escape traces exit through the rear emergency escape hatch. A heavy metal crowbar was found discarded under the pedestal.",
    key_clues: [
      "Shattered glass window frame",
      "Central display pedestal empty",
      "Muddy boot footprints",
      "Discarded heavy metal crowbar",
      "Forced rear emergency exit door"
    ]
  },
  {
    id: "ds_intersection_collision",
    title: "Highway 101 Collision Discrepancy",
    scene_type: "Vehicular Collision",
    description: "A high-speed vehicular collision at an active traffic intersection.",
    primary_media_url: "https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=800&auto=format&fit=crop",
    primary_mime: "image/jpeg",
    secondary_media_url: "https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?w=800&auto=format&fit=crop",
    secondary_mime: "image/jpeg",
    statement: "The driver of the white SUV claims they had a clear green signal and was proceeding under the speed limit when a black sedan ran a red light, causing a high-impact t-bone collision. However, street skidmarks from the SUV extend for over 18 meters prior to the impact point, suggesting high-velocity deceleration. Debris distribution extends primarily to the northeast quadrant of the junction.",
    key_clues: [
      "SUV pre-impact skidmarks (18m)",
      "Northeast quadrant debris field",
      "Shattered safety glass deposits",
      "Crush zone on sedan passenger doors",
      "T-bone impact alignment vectors"
    ]
  },
  {
    id: "ds_apartment_breach",
    title: "Apartment 4B Residential Breach",
    scene_type: "Residential Burglary",
    description: "Unlawful entry and ransacking of a high-rise residential apartment.",
    primary_media_url: "https://images.unsplash.com/photo-1560185007-c5ca9d2c014d?w=800&auto=format&fit=crop",
    primary_mime: "image/jpeg",
    secondary_media_url: "https://images.unsplash.com/photo-1509869175650-a1d979e25595?w=800&auto=format&fit=crop",
    secondary_mime: "image/jpeg",
    statement: "The tenant returned to her apartment at 19:30 PM to find her bedroom ransacked and a wall safe pried open. No signs of forced entry were observed on the reinforced main entrance door lock. However, scratching pry-marks were identified on the kitchen's outer balcony window, which connects to the building's exterior fire escape staircase.",
    key_clues: [
      "Scratched balcony window frame",
      "Pried bedroom wall safe",
      "Disturbed drawers and jewelry boxes",
      "Balcony rail exterior scuffs",
      "No primary door latch deformation"
    ]
  },
  {
    id: "ds_industrial_arson",
    title: "Chemical Warehouse Arson",
    scene_type: "Arson Investigation",
    description: "Suspicious fire incident with multiple independent ignition points.",
    primary_media_url: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=800&auto=format&fit=crop",
    primary_mime: "image/jpeg",
    secondary_media_url: "https://images.unsplash.com/photo-1576086213369-97a306d36557?w=800&auto=format&fit=crop",
    secondary_mime: "image/jpeg",
    statement: "Fire marshals identified two distinct and isolated points of fire origin: one near the electrical distribution board and another near the flammable chemicals storage racks. An empty red plastic canister showing traces of gasoline was recovered hidden behind a trash bin 15 meters outside the south perimeter fence.",
    key_clues: [
      "Dual non-connected origin sites",
      "Electrical box arc mapping",
      "Char pattern on chemical racks",
      "Recovered gasoline plastic canister",
      "Melted container near chemical sector"
    ]
  }
];
