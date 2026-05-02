import { storage } from "./storage";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { hungryLocalities, hungryVenues, hungryPowerRanks, hungryVenueScores, users } from "@shared/schema";

// ─── City definitions ────────────────────────────────────────────────────────
const CITIES = [
  { slug: "new-york-ny",      name: "New York, NY",        lat: 40.7128,  lng: -74.0060,  country: "US", region: "New York" },
  { slug: "los-angeles-ca",   name: "Los Angeles, CA",     lat: 34.0522,  lng: -118.2437, country: "US", region: "California" },
  { slug: "chicago-il",       name: "Chicago, IL",         lat: 41.8781,  lng: -87.6298,  country: "US", region: "Illinois" },
  { slug: "austin-tx",        name: "Austin, TX",          lat: 30.2672,  lng: -97.7431,  country: "US", region: "Texas" },
  { slug: "miami-fl",         name: "Miami, FL",           lat: 25.7617,  lng: -80.1918,  country: "US", region: "Florida" },
  { slug: "nashville-tn",     name: "Nashville, TN",       lat: 36.1627,  lng: -86.7816,  country: "US", region: "Tennessee" },
  { slug: "new-orleans-la",   name: "New Orleans, LA",     lat: 29.9511,  lng: -90.0715,  country: "US", region: "Louisiana" },
  { slug: "seattle-wa",       name: "Seattle, WA",         lat: 47.6062,  lng: -122.3321, country: "US", region: "Washington" },
  { slug: "portland-or",      name: "Portland, OR",        lat: 45.5051,  lng: -122.6750, country: "US", region: "Oregon" },
  { slug: "denver-co",        name: "Denver, CO",          lat: 39.7392,  lng: -104.9903, country: "US", region: "Colorado" },
];

// ─── Restaurant data by city ─────────────────────────────────────────────────
type PriceTier = "$" | "$$" | "$$$" | "$$$$";
type Cuisine = "seafood"|"italian"|"mexican"|"chinese"|"japanese"|"thai"|"indian"|"american"|"bbq"|"pizza"|"sushi"|"vegetarian";

interface RestaurantDef {
  name: string;
  cuisine: Cuisine;
  priceTier: PriceTier;
  address: string;
  lat: number;
  lng: number;
  image?: string;
  initialVotes?: number;
}

const RESTAURANTS: Record<string, RestaurantDef[]> = {

  "new-york-ny": [
    // Seafood
    { name: "Le Bernardin", cuisine: "seafood", priceTier: "$$$$", address: "155 W 51st St, Midtown, New York", lat: 40.7617, lng: -73.9817, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 120 },
    { name: "Marea", cuisine: "seafood", priceTier: "$$$$", address: "240 Central Park S, New York", lat: 40.7672, lng: -73.9813, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 95 },
    { name: "The Lobster Place", cuisine: "seafood", priceTier: "$$", address: "75 9th Ave, Chelsea Market, New York", lat: 40.7424, lng: -74.0059, image: "https://images.unsplash.com/photo-1553247407-23251ce81f59?w=400", initialVotes: 88 },
    { name: "Pearl Oyster Bar", cuisine: "seafood", priceTier: "$$$", address: "18 Cornelia St, West Village, New York", lat: 40.7310, lng: -74.0016, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400", initialVotes: 76 },
    // Italian
    { name: "Carbone", cuisine: "italian", priceTier: "$$$$", address: "181 Thompson St, Greenwich Village, New York", lat: 40.7282, lng: -74.0010, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 145 },
    { name: "L'Artusi", cuisine: "italian", priceTier: "$$$", address: "228 W 10th St, West Village, New York", lat: 40.7330, lng: -74.0045, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 98 },
    { name: "Lilia", cuisine: "italian", priceTier: "$$$", address: "567 Union Ave, Williamsburg, Brooklyn", lat: 40.7138, lng: -73.9554, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 112 },
    // Japanese / Sushi
    { name: "Nobu Downtown", cuisine: "japanese", priceTier: "$$$$", address: "195 Broadway, Financial District, New York", lat: 40.7096, lng: -74.0129, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 130 },
    { name: "Jiro New York", cuisine: "sushi", priceTier: "$$$$", address: "1 E 15th St, Union Square, New York", lat: 40.7355, lng: -73.9935, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 89 },
    { name: "Sushi Nakazawa", cuisine: "sushi", priceTier: "$$$$", address: "23 Commerce St, West Village, New York", lat: 40.7312, lng: -74.0047, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 104 },
    // Mexican
    { name: "Cosme", cuisine: "mexican", priceTier: "$$$", address: "35 E 21st St, Flatiron, New York", lat: 40.7399, lng: -73.9888, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 110 },
    { name: "Atla", cuisine: "mexican", priceTier: "$$", address: "372 Lafayette St, NoHo, New York", lat: 40.7258, lng: -73.9962, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 82 },
    // BBQ
    { name: "Mighty Quinn's BBQ", cuisine: "bbq", priceTier: "$$", address: "103 2nd Ave, East Village, New York", lat: 40.7265, lng: -73.9849, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 78 },
    { name: "Blue Smoke", cuisine: "bbq", priceTier: "$$", address: "116 E 27th St, Murray Hill, New York", lat: 40.7425, lng: -73.9834, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 65 },
    // Pizza
    { name: "Di Fara Pizza", cuisine: "pizza", priceTier: "$", address: "1424 Avenue J, Midwood, Brooklyn", lat: 40.6249, lng: -73.9619, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 135 },
    { name: "Lucali", cuisine: "pizza", priceTier: "$$", address: "575 Henry St, Carroll Gardens, Brooklyn", lat: 40.6782, lng: -73.9980, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 122 },
    // Indian
    { name: "Junoon", cuisine: "indian", priceTier: "$$$", address: "27 W 24th St, Flatiron, New York", lat: 40.7428, lng: -73.9906, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 72 },
    { name: "Tamarind Tribeca", cuisine: "indian", priceTier: "$$$", address: "99 Hudson St, Tribeca, New York", lat: 40.7179, lng: -74.0090, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 68 },
  ],

  "los-angeles-ca": [
    // Seafood
    { name: "Providence", cuisine: "seafood", priceTier: "$$$$", address: "5955 Melrose Ave, Hollywood, Los Angeles", lat: 34.0836, lng: -118.3237, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 102 },
    { name: "Connie & Ted's", cuisine: "seafood", priceTier: "$$$", address: "8171 Santa Monica Blvd, West Hollywood", lat: 34.0906, lng: -118.3662, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 85 },
    // Mexican
    { name: "Guelaguetza", cuisine: "mexican", priceTier: "$$", address: "3014 W Olympic Blvd, Koreatown, Los Angeles", lat: 34.0591, lng: -118.2988, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 119 },
    { name: "Broken Spanish", cuisine: "mexican", priceTier: "$$$", address: "1050 S Flower St, Downtown LA", lat: 34.0453, lng: -118.2626, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 88 },
    { name: "Guerrilla Tacos", cuisine: "mexican", priceTier: "$", address: "2000 E 7th St, Arts District, Los Angeles", lat: 34.0371, lng: -118.2301, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 104 },
    // Japanese
    { name: "Nobu Malibu", cuisine: "japanese", priceTier: "$$$$", address: "22706 Pacific Coast Hwy, Malibu", lat: 34.0349, lng: -118.6820, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 95 },
    { name: "Matsuhisa", cuisine: "japanese", priceTier: "$$$$", address: "129 N La Cienega Blvd, Beverly Hills", lat: 34.0782, lng: -118.3748, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 88 },
    // Pizza
    { name: "Pizzeria Mozza", cuisine: "pizza", priceTier: "$$$", address: "641 N Highland Ave, Hollywood, Los Angeles", lat: 34.0821, lng: -118.3379, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 112 },
    { name: "Jon & Vinny's", cuisine: "pizza", priceTier: "$$", address: "412 N Fairfax Ave, West Hollywood", lat: 34.0786, lng: -118.3588, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 95 },
    // American
    { name: "Gjusta", cuisine: "american", priceTier: "$$", address: "320 Sunset Ave, Venice, Los Angeles", lat: 33.9906, lng: -118.4643, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 108 },
    { name: "Animal", cuisine: "american", priceTier: "$$$", address: "435 N Fairfax Ave, West Hollywood", lat: 34.0788, lng: -118.3594, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 92 },
    // Vegetarian
    { name: "Crossroads Kitchen", cuisine: "vegetarian", priceTier: "$$$", address: "8284 Melrose Ave, West Hollywood", lat: 34.0841, lng: -118.3648, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 86 },
  ],

  "chicago-il": [
    // American / Steakhouse
    { name: "Alinea", cuisine: "american", priceTier: "$$$$", address: "1723 N Halsted St, Lincoln Park, Chicago", lat: 41.9138, lng: -87.6488, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 140 },
    { name: "Girl & The Goat", cuisine: "american", priceTier: "$$$", address: "800 W Randolph St, West Loop, Chicago", lat: 41.8842, lng: -87.6474, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 118 },
    // Pizza (Chicago style!)
    { name: "Lou Malnati's", cuisine: "pizza", priceTier: "$$", address: "439 N Wells St, River North, Chicago", lat: 41.8910, lng: -87.6340, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 148 },
    { name: "Giordano's", cuisine: "pizza", priceTier: "$$", address: "730 N Rush St, Streeterville, Chicago", lat: 41.8955, lng: -87.6258, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 132 },
    { name: "Pequod's Pizza", cuisine: "pizza", priceTier: "$$", address: "2207 N Clybourn Ave, Lincoln Park, Chicago", lat: 41.9205, lng: -87.6541, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 125 },
    // BBQ
    { name: "Green Street Smoked Meats", cuisine: "bbq", priceTier: "$$", address: "112 N Green St, West Loop, Chicago", lat: 41.8834, lng: -87.6483, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 96 },
    { name: "Smoque BBQ", cuisine: "bbq", priceTier: "$", address: "3800 N Pulaski Rd, Irving Park, Chicago", lat: 41.9538, lng: -87.7272, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 104 },
    // Mexican
    { name: "Topolobampo", cuisine: "mexican", priceTier: "$$$$", address: "445 N Clark St, River North, Chicago", lat: 41.8904, lng: -87.6308, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 112 },
    { name: "Xoco", cuisine: "mexican", priceTier: "$$", address: "449 N Clark St, River North, Chicago", lat: 41.8905, lng: -87.6309, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 89 },
    // Italian
    { name: "Spiaggia", cuisine: "italian", priceTier: "$$$$", address: "980 N Michigan Ave, Gold Coast, Chicago", lat: 41.9001, lng: -87.6254, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 98 },
    // Indian
    { name: "Mango Pickle", cuisine: "indian", priceTier: "$$", address: "1542 N Damen Ave, Wicker Park, Chicago", lat: 41.9085, lng: -87.6776, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 75 },
  ],

  "austin-tx": [
    // BBQ — Austin is THE BBQ capital
    { name: "Franklin Barbecue", cuisine: "bbq", priceTier: "$$", address: "900 E 11th St, East Austin", lat: 30.2693, lng: -97.7294, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 198 },
    { name: "La Barbecue", cuisine: "bbq", priceTier: "$$", address: "2401 E Cesar Chavez St, East Austin", lat: 30.2527, lng: -97.7188, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 164 },
    { name: "Terry Black's Barbecue", cuisine: "bbq", priceTier: "$$", address: "1003 Barton Springs Rd, Bouldin Creek, Austin", lat: 30.2588, lng: -97.7609, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 152 },
    { name: "Micklethwait Craft Meats", cuisine: "bbq", priceTier: "$", address: "1309 Rosewood Ave, East Austin", lat: 30.2678, lng: -97.7218, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 138 },
    // Mexican / Tex-Mex
    { name: "Veracruz All Natural", cuisine: "mexican", priceTier: "$", address: "1704 E Cesar Chavez St, East Austin", lat: 30.2534, lng: -97.7219, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 145 },
    { name: "Fonda San Miguel", cuisine: "mexican", priceTier: "$$$", address: "2330 W North Loop Blvd, Hyde Park, Austin", lat: 30.3248, lng: -97.7385, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 118 },
    { name: "Matt's El Rancho", cuisine: "mexican", priceTier: "$$", address: "2613 S Lamar Blvd, South Lamar, Austin", lat: 30.2470, lng: -97.7637, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 112 },
    // American
    { name: "Uchi", cuisine: "japanese", priceTier: "$$$$", address: "801 S Lamar Blvd, Bouldin Creek, Austin", lat: 30.2573, lng: -97.7621, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 128 },
    { name: "Lenoir", cuisine: "american", priceTier: "$$$", address: "1807 S 1st St, Travis Heights, Austin", lat: 30.2471, lng: -97.7603, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 95 },
    // Pizza
    { name: "Home Slice Pizza", cuisine: "pizza", priceTier: "$", address: "1415 S Congress Ave, South Congress, Austin", lat: 30.2491, lng: -97.7512, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 125 },
  ],

  "miami-fl": [
    // Seafood
    { name: "Joe's Stone Crab", cuisine: "seafood", priceTier: "$$$$", address: "11 Washington Ave, South Beach, Miami Beach", lat: 25.7664, lng: -80.1368, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 165 },
    { name: "Garcia's Seafood Grille", cuisine: "seafood", priceTier: "$$", address: "398 NW North River Dr, Little Havana, Miami", lat: 25.7764, lng: -80.2108, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 118 },
    { name: "Casablanca Seafood", cuisine: "seafood", priceTier: "$$", address: "400 NW North River Dr, Little Havana, Miami", lat: 25.7761, lng: -80.2105, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 98 },
    // Cuban / Mexican
    { name: "Versailles Restaurant", cuisine: "mexican", priceTier: "$$", address: "3555 SW 8th St, Little Havana, Miami", lat: 25.7660, lng: -80.2458, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 148 },
    { name: "El Palacio de los Jugos", cuisine: "mexican", priceTier: "$", address: "5721 W Flagler St, Flagami, Miami", lat: 25.7705, lng: -80.2869, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 112 },
    // American
    { name: "Wynwood Kitchen & Bar", cuisine: "american", priceTier: "$$", address: "2550 NW 2nd Ave, Wynwood, Miami", lat: 25.7988, lng: -80.1985, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 96 },
    // Italian
    { name: "Pubbelly Noodle Bar", cuisine: "japanese", priceTier: "$$", address: "1418 20th St, South Beach, Miami Beach", lat: 25.7933, lng: -80.1336, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 88 },
    // BBQ
    { name: "Shorty's BBQ", cuisine: "bbq", priceTier: "$$", address: "9200 S Dixie Hwy, Pinecrest, Miami", lat: 25.6770, lng: -80.3120, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 92 },
    // Indian
    { name: "Ghee Indian Kitchen", cuisine: "indian", priceTier: "$$", address: "36 NE 41st St, Miami Design District", lat: 25.8122, lng: -80.1929, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 86 },
  ],

  "nashville-tn": [
    // American / Southern
    { name: "Husk Nashville", cuisine: "american", priceTier: "$$$", address: "37 Rutledge St, Rutledge Hill, Nashville", lat: 36.1554, lng: -86.7726, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 135 },
    { name: "The Pharmacy Burger Parlor", cuisine: "american", priceTier: "$", address: "731 McFerrin Ave, East Nashville", lat: 36.1692, lng: -86.7548, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 118 },
    { name: "Prince's Hot Chicken Shack", cuisine: "american", priceTier: "$", address: "5814 Nolensville Pike, Nashville", lat: 36.0922, lng: -86.7366, image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400", initialVotes: 155 },
    // BBQ
    { name: "Martin's Bar-B-Que Joint", cuisine: "bbq", priceTier: "$$", address: "410 4th Ave S, SoBro, Nashville", lat: 36.1567, lng: -86.7762, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 142 },
    { name: "Peg Leg Porker", cuisine: "bbq", priceTier: "$$", address: "903 Gleaves St, The Gulch, Nashville", lat: 36.1489, lng: -86.7838, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 128 },
    // Mexican
    { name: "Mas Tacos Por Favor", cuisine: "mexican", priceTier: "$", address: "732 McFerrin Ave, East Nashville", lat: 36.1691, lng: -86.7550, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 125 },
    // Italian
    { name: "Rolf & Daughters", cuisine: "italian", priceTier: "$$$", address: "700 Taylor St, Germantown, Nashville", lat: 36.1744, lng: -86.7872, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 108 },
    // Seafood
    { name: "The Sea Monster", cuisine: "seafood", priceTier: "$$", address: "1706 Church St, Midtown, Nashville", lat: 36.1528, lng: -86.8038, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 78 },
  ],

  "new-orleans-la": [
    // Seafood / Cajun
    { name: "Dooky Chase's Restaurant", cuisine: "seafood", priceTier: "$$", address: "2301 Orleans Ave, Treme, New Orleans", lat: 29.9649, lng: -90.0826, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 145 },
    { name: "Galatoire's", cuisine: "seafood", priceTier: "$$$", address: "209 Bourbon St, French Quarter, New Orleans", lat: 29.9570, lng: -90.0670, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 138 },
    { name: "Acme Oyster House", cuisine: "seafood", priceTier: "$$", address: "724 Iberville St, French Quarter, New Orleans", lat: 29.9582, lng: -90.0680, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 128 },
    { name: "Drago's Seafood", cuisine: "seafood", priceTier: "$$", address: "2 Poydras St, Central Business District, New Orleans", lat: 29.9486, lng: -90.0663, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400", initialVotes: 115 },
    // American / Creole
    { name: "Commander's Palace", cuisine: "american", priceTier: "$$$$", address: "1403 Washington Ave, Garden District, New Orleans", lat: 29.9285, lng: -90.0877, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 155 },
    { name: "Café Du Monde", cuisine: "american", priceTier: "$", address: "800 Decatur St, French Quarter, New Orleans", lat: 29.9577, lng: -90.0617, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 168 },
    // BBQ
    { name: "The Joint", cuisine: "bbq", priceTier: "$", address: "701 Mazant St, Bywater, New Orleans", lat: 29.9451, lng: -90.0472, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 118 },
    // Italian
    { name: "Domenica", cuisine: "italian", priceTier: "$$$", address: "123 Baronne St, Central Business District, New Orleans", lat: 29.9521, lng: -90.0716, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 95 },
  ],

  "seattle-wa": [
    // Seafood — Seattle is THE seafood city on the West Coast
    { name: "Pike Place Chowder", cuisine: "seafood", priceTier: "$", address: "1530 Post Alley, Pike Place Market, Seattle", lat: 47.6088, lng: -122.3419, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 158 },
    { name: "The Walrus and the Carpenter", cuisine: "seafood", priceTier: "$$$", address: "4743 Ballard Ave NW, Ballard, Seattle", lat: 47.6633, lng: -122.3831, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 142 },
    { name: "Taylor Shellfish Farms", cuisine: "seafood", priceTier: "$$", address: "2325 Eastlake Ave E, Eastlake, Seattle", lat: 47.6430, lng: -122.3264, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 128 },
    { name: "Ivar's Acres of Clams", cuisine: "seafood", priceTier: "$$", address: "1001 Alaskan Way, Waterfront, Seattle", lat: 47.6035, lng: -122.3399, image: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400", initialVotes: 112 },
    // Japanese
    { name: "Shiro's Sushi", cuisine: "sushi", priceTier: "$$$$", address: "2401 2nd Ave, Belltown, Seattle", lat: 47.6162, lng: -122.3475, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 118 },
    { name: "Tsukushinbo", cuisine: "japanese", priceTier: "$$", address: "515 S Main St, International District, Seattle", lat: 47.5988, lng: -122.3253, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 96 },
    // Vietnamese / Asian
    { name: "Pho Bac Sup Shop", cuisine: "thai", priceTier: "$", address: "1240 S Jackson St, Central District, Seattle", lat: 47.5988, lng: -122.3124, image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400", initialVotes: 112 },
    // American
    { name: "Canlis", cuisine: "american", priceTier: "$$$$", address: "2576 Aurora Ave N, Queen Anne, Seattle", lat: 47.6405, lng: -122.3479, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 125 },
    // Italian
    { name: "Spinasse", cuisine: "italian", priceTier: "$$$", address: "1531 14th Ave, Capitol Hill, Seattle", lat: 47.6154, lng: -122.3149, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 98 },
    // Indian
    { name: "Nirmal's", cuisine: "indian", priceTier: "$$", address: "1st Ave S & S King St, Pioneer Square, Seattle", lat: 47.5989, lng: -122.3337, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 72 },
  ],

  "portland-or": [
    // American / Farm-to-table
    { name: "Le Pigeon", cuisine: "american", priceTier: "$$$", address: "738 E Burnside St, Kerns, Portland", lat: 45.5228, lng: -122.6556, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 128 },
    { name: "Tasty n Daughters", cuisine: "american", priceTier: "$$", address: "3345 SE Morrison St, Buckman, Portland", lat: 45.5141, lng: -122.6297, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 108 },
    // Seafood
    { name: "Jake's Famous Crawfish", cuisine: "seafood", priceTier: "$$$", address: "401 SW 12th Ave, Downtown Portland", lat: 45.5218, lng: -122.6860, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 118 },
    { name: "Southpark Seafood", cuisine: "seafood", priceTier: "$$", address: "901 SW Salmon St, Downtown Portland", lat: 45.5172, lng: -122.6840, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 95 },
    // Pizza
    { name: "Ken's Artisan Pizza", cuisine: "pizza", priceTier: "$$", address: "304 SE 28th Ave, Buckman, Portland", lat: 45.5181, lng: -122.6296, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 112 },
    // Vegetarian
    { name: "Homegrown Smoker Vegan BBQ", cuisine: "vegetarian", priceTier: "$", address: "4233 N Mississippi Ave, Boise, Portland", lat: 45.5634, lng: -122.6779, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 95 },
    { name: "Harlow", cuisine: "vegetarian", priceTier: "$$", address: "3632 SE Hawthorne Blvd, Hawthorne, Portland", lat: 45.5124, lng: -122.6259, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 88 },
    // Japanese
    { name: "Departure Restaurant", cuisine: "japanese", priceTier: "$$$", address: "525 SW Morrison St, Downtown Portland", lat: 45.5183, lng: -122.6806, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 96 },
    // Mexican
    { name: "Nuestra Cocina", cuisine: "mexican", priceTier: "$$", address: "2135 SE Division St, Richmond, Portland", lat: 45.5046, lng: -122.6472, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 102 },
  ],

  "denver-co": [
    // American
    { name: "Elway's", cuisine: "american", priceTier: "$$$", address: "2500 E 1st Ave, Cherry Creek, Denver", lat: 39.7157, lng: -104.9543, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 112 },
    { name: "Rioja", cuisine: "american", priceTier: "$$$", address: "1431 Larimer St, LoDo, Denver", lat: 39.7526, lng: -104.9994, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 108 },
    // Mexican / Southwest
    { name: "Denver Biscuit Company", cuisine: "american", priceTier: "$", address: "3237 E Colfax Ave, Park Hill, Denver", lat: 39.7400, lng: -104.9438, image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400", initialVotes: 128 },
    { name: "El Taco de Mexico", cuisine: "mexican", priceTier: "$", address: "714 Santa Fe Dr, Baker, Denver", lat: 39.7273, lng: -105.0115, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    { name: "Los Carboncitos", cuisine: "mexican", priceTier: "$", address: "4044 Tejon St, Berkeley, Denver", lat: 39.7762, lng: -105.0174, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 105 },
    // Pizza
    { name: "Beau Jo's Colorado Style Pizza", cuisine: "pizza", priceTier: "$$", address: "2700 S Colorado Blvd, University Hills, Denver", lat: 39.6897, lng: -104.9396, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 115 },
    // BBQ
    { name: "Owlbear Barbecue", cuisine: "bbq", priceTier: "$$", address: "2826 Larimer St, RiNo, Denver", lat: 39.7605, lng: -104.9795, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 132 },
    // Indian
    { name: "Jonesy's EatBar", cuisine: "indian", priceTier: "$$", address: "400 E 20th Ave, Capitol Hill, Denver", lat: 39.7490, lng: -104.9791, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 75 },
    // Italian
    { name: "Panzano", cuisine: "italian", priceTier: "$$$", address: "909 17th St, Downtown Denver", lat: 39.7467, lng: -104.9916, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 88 },
  ],
};

// ─── Seed function ────────────────────────────────────────────────────────────
export async function seedFeedMe() {
  console.log("🍽️  Seeding FEED ME expanded data...");

  // Get existing users for voting
  const existingUsers = await db.select().from(users).limit(5);
  if (existingUsers.length === 0) {
    console.log("⚠️  No users found. Run main seed first.");
    return { error: "No users found" };
  }

  // Get existing locality slugs to skip
  const existingLocs = await db.select().from(hungryLocalities);
  const existingSlugs = new Set(existingLocs.map((l) => l.slug));

  let localityCount = 0;
  let venueCount = 0;
  let rankCount = 0;

  for (const city of CITIES) {
    // Create locality if not exists
    let locality: typeof existingLocs[0];
    if (existingSlugs.has(city.slug)) {
      locality = existingLocs.find((l) => l.slug === city.slug)!;
      console.log(`  ↳ Locality already exists: ${city.name}`);
    } else {
      locality = await storage.createHungryLocality({
        name: city.name,
        slug: city.slug,
        lat: city.lat,
        lng: city.lng,
        countryCode: city.country,
        adminRegion: city.region,
      });
      localityCount++;
      console.log(`  ✅ Created locality: ${city.name}`);
    }

    const cityRestaurants = RESTAURANTS[city.slug] || [];
    if (cityRestaurants.length === 0) continue;

    // Get existing venues for this locality to avoid duplicates
    const existingVenues = await storage.getHungryVenues(locality.id);
    const existingNames = new Set(existingVenues.map((v: any) => v.name.toLowerCase()));

    // Group new restaurants by cuisine
    const cuisineGroups = new Map<string, RestaurantDef[]>();
    const newVenues: Array<{ venue: any; def: RestaurantDef }> = [];

    for (const r of cityRestaurants) {
      if (existingNames.has(r.name.toLowerCase())) continue;

      const created = await storage.createHungryVenue({
        localityId: locality.id,
        name: r.name,
        cuisine: r.cuisine,
        priceTier: r.priceTier,
        address: r.address,
        lat: r.lat,
        lng: r.lng,
        image: r.image || null,
        phone: null,
        website: null,
      });
      newVenues.push({ venue: created, def: r });
      venueCount++;

      if (!cuisineGroups.has(r.cuisine)) cuisineGroups.set(r.cuisine, []);
      cuisineGroups.get(r.cuisine)!.push(r);
    }

    // Create PowerRanks per cuisine and seed votes
    for (const [cuisine, defs] of cuisineGroups.entries()) {
      // Check if rank already exists
      const existing = await storage.getHungryPowerRanks(locality.id, cuisine);
      if (existing.length > 0) continue;

      const cuisineLabel = cuisine.charAt(0).toUpperCase() + cuisine.slice(1);
      const rank = await storage.createHungryPowerRank({
        localityId: locality.id,
        cuisine,
        title: `Best ${cuisineLabel} in ${city.name.split(",")[0]}`,
        isLive: true,
      });
      rankCount++;

      // Get all venues for this cuisine in this locality
      const allVenuesForCuisine = newVenues
        .filter((nv) => nv.def.cuisine === cuisine)
        .map((nv) => ({ id: nv.venue.id, votes: nv.def.initialVotes || 50 }));

      if (allVenuesForCuisine.length === 0) continue;

      // Directly insert venue scores (much faster than ballot simulation)
      // Sort by initialVotes descending to assign ranked points
      const sorted = [...allVenuesForCuisine].sort((a, b) => b.votes - a.votes);
      const totalBallots = Math.round(sorted[0].votes / 3); // realistic ballot count

      await db.insert(hungryVenueScores).values(
        sorted.map((v, idx) => ({
          powerRankId: rank.id,
          venueId: v.id,
          points: v.votes * (sorted.length - idx),
          votes: Math.round(v.votes * 0.9),
          rank: idx + 1,
        }))
      );

      // Update power rank ballot count
      await db.update(hungryPowerRanks)
        .set({ totalBallots, updatedAt: new Date() })
        .where(eq(hungryPowerRanks.id, rank.id));
    }
  }

  console.log(`🎉 FEED ME seed complete:`);
  console.log(`   ${localityCount} new cities`);
  console.log(`   ${venueCount} new restaurants`);
  console.log(`   ${rankCount} new PowerRanks`);

  return { localityCount, venueCount, rankCount };
}
