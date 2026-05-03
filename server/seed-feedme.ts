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
  { slug: "san-francisco-ca", name: "San Francisco, CA",   lat: 37.7749,  lng: -122.4194, country: "US", region: "California" },
  { slug: "boston-ma",        name: "Boston, MA",          lat: 42.3601,  lng: -71.0589,  country: "US", region: "Massachusetts" },
  { slug: "atlanta-ga",       name: "Atlanta, GA",         lat: 33.7490,  lng: -84.3880,  country: "US", region: "Georgia" },
  { slug: "washington-dc",    name: "Washington, DC",      lat: 38.9072,  lng: -77.0369,  country: "US", region: "District of Columbia" },
  { slug: "houston-tx",       name: "Houston, TX",         lat: 29.7604,  lng: -95.3698,  country: "US", region: "Texas" },
  { slug: "philadelphia-pa",  name: "Philadelphia, PA",    lat: 39.9526,  lng: -75.1652,  country: "US", region: "Pennsylvania" },
  { slug: "las-vegas-nv",     name: "Las Vegas, NV",       lat: 36.1699,  lng: -115.1398, country: "US", region: "Nevada" },
  { slug: "charlotte-nc",     name: "Charlotte, NC",       lat: 35.2271,  lng: -80.8431,  country: "US", region: "North Carolina" },
  { slug: "minneapolis-mn",   name: "Minneapolis, MN",     lat: 44.9778,  lng: -93.2650,  country: "US", region: "Minnesota" },
  { slug: "phoenix-az",       name: "Phoenix, AZ",         lat: 33.4484,  lng: -112.0740, country: "US", region: "Arizona" },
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
    { name: "Elway's", cuisine: "american", priceTier: "$$$", address: "2500 E 1st Ave, Cherry Creek, Denver", lat: 39.7157, lng: -104.9543, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 112 },
    { name: "Rioja", cuisine: "american", priceTier: "$$$", address: "1431 Larimer St, LoDo, Denver", lat: 39.7526, lng: -104.9994, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 108 },
    { name: "Denver Biscuit Company", cuisine: "american", priceTier: "$", address: "3237 E Colfax Ave, Park Hill, Denver", lat: 39.7400, lng: -104.9438, image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400", initialVotes: 128 },
    { name: "El Taco de Mexico", cuisine: "mexican", priceTier: "$", address: "714 Santa Fe Dr, Baker, Denver", lat: 39.7273, lng: -105.0115, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    { name: "Los Carboncitos", cuisine: "mexican", priceTier: "$", address: "4044 Tejon St, Berkeley, Denver", lat: 39.7762, lng: -105.0174, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 105 },
    { name: "Tap & Burger", cuisine: "american", priceTier: "$$", address: "1670 Colorado Blvd, Denver", lat: 39.7340, lng: -104.9370, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 96 },
    { name: "Beau Jo's Colorado Style Pizza", cuisine: "pizza", priceTier: "$$", address: "2700 S Colorado Blvd, University Hills, Denver", lat: 39.6897, lng: -104.9396, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 115 },
    { name: "Pizzeria Locale", cuisine: "pizza", priceTier: "$", address: "550 E 6th Ave, Baker, Denver", lat: 39.7260, lng: -104.9760, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 105 },
    { name: "Cart-Driver", cuisine: "pizza", priceTier: "$$", address: "2500 Lawrence St, RiNo, Denver", lat: 39.7617, lng: -104.9838, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 98 },
    { name: "Owlbear Barbecue", cuisine: "bbq", priceTier: "$$", address: "2826 Larimer St, RiNo, Denver", lat: 39.7605, lng: -104.9795, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 132 },
    { name: "Platte River BBQ", cuisine: "bbq", priceTier: "$$", address: "2100 7th St, Highland, Denver", lat: 39.7575, lng: -105.0106, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 98 },
    { name: "Big Papa's House of BBQ", cuisine: "bbq", priceTier: "$", address: "3000 Downing St, Five Points, Denver", lat: 39.7482, lng: -104.9793, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 88 },
    { name: "Panzano", cuisine: "italian", priceTier: "$$$", address: "909 17th St, Downtown Denver", lat: 39.7467, lng: -104.9916, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 88 },
    { name: "Osteria Marco", cuisine: "italian", priceTier: "$$", address: "1453 Larimer St, LoDo, Denver", lat: 39.7528, lng: -104.9994, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 82 },
    { name: "Luca", cuisine: "italian", priceTier: "$$$", address: "711 Grant St, Capitol Hill, Denver", lat: 39.7354, lng: -104.9828, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 78 },
    { name: "Jonesy's EatBar", cuisine: "indian", priceTier: "$$", address: "400 E 20th Ave, Capitol Hill, Denver", lat: 39.7490, lng: -104.9791, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 75 },
    { name: "India's Restaurant", cuisine: "indian", priceTier: "$$", address: "3333 S Tamarac Dr, Denver", lat: 39.6520, lng: -104.9052, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 68 },
    { name: "Uncle", cuisine: "japanese", priceTier: "$$", address: "2215 W 32nd Ave, Highland, Denver", lat: 39.7604, lng: -105.0131, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 108 },
    { name: "Sushi Den", cuisine: "sushi", priceTier: "$$$", address: "1487 S Pearl St, Platt Park, Denver", lat: 39.6985, lng: -104.9817, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 128 },
    { name: "Izakaya Den", cuisine: "japanese", priceTier: "$$$", address: "1487 S Pearl St, Platt Park, Denver", lat: 39.6985, lng: -104.9818, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 112 },
    { name: "Domo Japanese Country Foods", cuisine: "japanese", priceTier: "$$", address: "1365 Osage St, Lincoln Park, Denver", lat: 39.7357, lng: -105.0125, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 95 },
    // Chinese
    { name: "New Saigon", cuisine: "chinese", priceTier: "$", address: "630 S Federal Blvd, Barnum, Denver", lat: 39.7162, lng: -105.0229, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 82 },
    { name: "Great Wall Szechuan House", cuisine: "chinese", priceTier: "$", address: "3476 S Platte River Dr, Sheridan, Denver", lat: 39.6693, lng: -105.0265, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 75 },
    { name: "China Jade Restaurant", cuisine: "chinese", priceTier: "$$", address: "2000 S Colorado Blvd, Denver", lat: 39.6957, lng: -104.9384, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 72 },
    // Thai
    { name: "Shaka Thai", cuisine: "thai", priceTier: "$$", address: "2736 E Colfax Ave, Denver", lat: 39.7400, lng: -104.9486, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 95 },
    { name: "Chubbier Thai Kitchen", cuisine: "thai", priceTier: "$", address: "3223 E 3rd Ave, Cherry Creek, Denver", lat: 39.7186, lng: -104.9471, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 88 },
    { name: "Jaya Asian Grill", cuisine: "thai", priceTier: "$$", address: "888 E Colfax Ave, Capitol Hill, Denver", lat: 39.7402, lng: -104.9672, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 78 },
    // Seafood
    { name: "Jax Fish House & Oyster Bar", cuisine: "seafood", priceTier: "$$$", address: "1539 17th St, LoDo, Denver", lat: 39.7571, lng: -104.9945, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 118 },
    { name: "Ocean Prime", cuisine: "seafood", priceTier: "$$$$", address: "1465 Larimer St, LoDo, Denver", lat: 39.7525, lng: -104.9993, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 102 },
    { name: "Leña Restaurante", cuisine: "seafood", priceTier: "$$$", address: "1801 Wewatta St, Union Station, Denver", lat: 39.7546, lng: -105.0007, image: "https://images.unsplash.com/photo-1553247407-23251ce81f59?w=400", initialVotes: 88 },
  ],

  // ─── Expansion: SF + Boston + Chinese/Thai for all cities ─────────────────

  "san-francisco-ca": [
    // Italian
    { name: "Cotogna", cuisine: "italian", priceTier: "$$$", address: "490 Pacific Ave, Jackson Square, San Francisco", lat: 37.7979, lng: -122.4034, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 128 },
    { name: "SPQR", cuisine: "italian", priceTier: "$$$", address: "1911 Fillmore St, Fillmore, San Francisco", lat: 37.7875, lng: -122.4338, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 112 },
    { name: "Flour + Water", cuisine: "italian", priceTier: "$$$", address: "2401 Harrison St, Mission, San Francisco", lat: 37.7593, lng: -122.4133, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 118 },
    // Pizza
    { name: "Una Pizza Napoletana", cuisine: "pizza", priceTier: "$$$", address: "210 11th St, SoMa, San Francisco", lat: 37.7706, lng: -122.4131, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 138 },
    { name: "Tony's Pizza Napoletana", cuisine: "pizza", priceTier: "$$", address: "1570 Stockton St, North Beach, San Francisco", lat: 37.7996, lng: -122.4075, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 122 },
    { name: "Pizzeria Delfina", cuisine: "pizza", priceTier: "$$", address: "3611 18th St, Mission, San Francisco", lat: 37.7613, lng: -122.4253, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 115 },
    // BBQ
    { name: "4505 Burgers & BBQ", cuisine: "bbq", priceTier: "$$", address: "705 Divisadero St, Western Addition, San Francisco", lat: 37.7757, lng: -122.4380, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 112 },
    { name: "Smokin' Warehouse Barbecue", cuisine: "bbq", priceTier: "$$", address: "1 Sansome St, Financial District, San Francisco", lat: 37.7915, lng: -122.4006, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 88 },
    { name: "Memphis Minnie's BBQ Joint", cuisine: "bbq", priceTier: "$", address: "576 Haight St, Lower Haight, San Francisco", lat: 37.7714, lng: -122.4315, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 92 },
    // Japanese / Sushi
    { name: "Omakase", cuisine: "sushi", priceTier: "$$$$", address: "665 Townsend St, SoMa, San Francisco", lat: 37.7726, lng: -122.4010, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 145 },
    { name: "Iyasare", cuisine: "japanese", priceTier: "$$$", address: "1830 4th St, Berkeley", lat: 37.8718, lng: -122.2860, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 105 },
    { name: "Sushi Ran", cuisine: "sushi", priceTier: "$$$$", address: "107 Caledonia St, Sausalito", lat: 37.8590, lng: -122.4852, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 118 },
    { name: "Hashiri", cuisine: "sushi", priceTier: "$$$$", address: "686 Mission St, SoMa, San Francisco", lat: 37.7863, lng: -122.4007, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 125 },
    // Chinese
    { name: "Mister Jiu's", cuisine: "chinese", priceTier: "$$$", address: "28 Waverly Pl, Chinatown, San Francisco", lat: 37.7954, lng: -122.4063, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 138 },
    { name: "Z&Y Restaurant", cuisine: "chinese", priceTier: "$$", address: "655 Jackson St, Chinatown, San Francisco", lat: 37.7956, lng: -122.4062, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 122 },
    { name: "China Live", cuisine: "chinese", priceTier: "$$$", address: "644 Broadway, North Beach, San Francisco", lat: 37.7979, lng: -122.4071, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 112 },
    { name: "Great China Restaurant", cuisine: "chinese", priceTier: "$$", address: "2115 Kittredge St, Berkeley", lat: 37.8694, lng: -122.2680, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 95 },
    { name: "Yank Sing", cuisine: "chinese", priceTier: "$$$", address: "101 Spear St, Embarcadero, San Francisco", lat: 37.7923, lng: -122.3942, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 108 },
    // Thai
    { name: "Lers Ros Thai", cuisine: "thai", priceTier: "$$", address: "307 Hayes St, Hayes Valley, San Francisco", lat: 37.7769, lng: -122.4233, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 118 },
    { name: "Farmhouse Kitchen Thai Cuisine", cuisine: "thai", priceTier: "$$", address: "710 Florida St, Mission, San Francisco", lat: 37.7598, lng: -122.4107, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 112 },
    { name: "Basil Canteen", cuisine: "thai", priceTier: "$$", address: "1489 Folsom St, SoMa, San Francisco", lat: 37.7710, lng: -122.4131, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 95 },
    // Indian
    { name: "Amber India", cuisine: "indian", priceTier: "$$$", address: "25 Yerba Buena Ln, SoMa, San Francisco", lat: 37.7856, lng: -122.4012, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 108 },
    { name: "Dosa on Fillmore", cuisine: "indian", priceTier: "$$", address: "1700 Fillmore St, Fillmore, San Francisco", lat: 37.7855, lng: -122.4338, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 95 },
    { name: "Shalimar", cuisine: "indian", priceTier: "$", address: "532 Jones St, Tenderloin, San Francisco", lat: 37.7853, lng: -122.4148, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 88 },
    // American
    { name: "Zuni Café", cuisine: "american", priceTier: "$$$", address: "1658 Market St, Hayes Valley, San Francisco", lat: 37.7737, lng: -122.4222, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 138 },
    { name: "Foreign Cinema", cuisine: "american", priceTier: "$$$", address: "2534 Mission St, Mission, San Francisco", lat: 37.7565, lng: -122.4190, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 118 },
  ],

  "boston-ma": [
    // Pizza
    { name: "Regina Pizzeria", cuisine: "pizza", priceTier: "$", address: "11½ Thacher St, North End, Boston", lat: 42.3659, lng: -71.0566, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 145 },
    { name: "Area Four", cuisine: "pizza", priceTier: "$$", address: "500 Technology Sq, Cambridge", lat: 42.3629, lng: -71.0921, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 112 },
    { name: "Galleria Umberto", cuisine: "pizza", priceTier: "$", address: "289 Hanover St, North End, Boston", lat: 42.3644, lng: -71.0551, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 128 },
    // BBQ
    { name: "Sweet Cheeks Q", cuisine: "bbq", priceTier: "$$", address: "1381 Boylston St, Fenway, Boston", lat: 42.3457, lng: -71.0981, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 132 },
    { name: "Redbones", cuisine: "bbq", priceTier: "$$", address: "55 Chester St, Davis Square, Somerville", lat: 42.3956, lng: -71.1217, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 118 },
    { name: "Uncle Pete's Hickory Ribs", cuisine: "bbq", priceTier: "$", address: "1281 Dorchester Ave, Dorchester, Boston", lat: 42.2920, lng: -71.0649, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 92 },
    // American
    { name: "Island Creek Oyster Bar", cuisine: "american", priceTier: "$$$", address: "500 Commonwealth Ave, Kenmore, Boston", lat: 42.3485, lng: -71.0983, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 125 },
    { name: "Harvest", cuisine: "american", priceTier: "$$$", address: "44 Brattle St, Cambridge", lat: 42.3733, lng: -71.1214, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 115 },
    { name: "Waypoint", cuisine: "american", priceTier: "$$$", address: "1030 Massachusetts Ave, Cambridge", lat: 42.3693, lng: -71.1123, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 108 },
    // Mexican
    { name: "Lone Star Taco Bar", cuisine: "mexican", priceTier: "$$", address: "479 Cambridge St, Allston, Boston", lat: 42.3576, lng: -71.1296, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 112 },
    { name: "El Centro", cuisine: "mexican", priceTier: "$$", address: "472 Shawmut Ave, South End, Boston", lat: 42.3442, lng: -71.0742, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 98 },
    { name: "Angela's Café", cuisine: "mexican", priceTier: "$", address: "131 Lexington St, East Boston", lat: 42.3730, lng: -71.0271, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    // Japanese / Sushi
    { name: "O Ya", cuisine: "sushi", priceTier: "$$$$", address: "9 East St, Leather District, Boston", lat: 42.3538, lng: -71.0575, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 145 },
    { name: "Oishii Boston", cuisine: "sushi", priceTier: "$$$$", address: "1166 Washington St, South End, Boston", lat: 42.3399, lng: -71.0694, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 128 },
    { name: "Uni", cuisine: "japanese", priceTier: "$$$$", address: "370 Commonwealth Ave, Back Bay, Boston", lat: 42.3487, lng: -71.0843, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 112 },
    // Chinese
    { name: "Gourmet Dumpling House", cuisine: "chinese", priceTier: "$", address: "52 Beach St, Chinatown, Boston", lat: 42.3516, lng: -71.0615, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 132 },
    { name: "Peach Farm", cuisine: "chinese", priceTier: "$$", address: "4 Tyler St, Chinatown, Boston", lat: 42.3510, lng: -71.0614, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 118 },
    { name: "New Jumbo Seafood", cuisine: "chinese", priceTier: "$$", address: "5 Hudson St, Chinatown, Boston", lat: 42.3514, lng: -71.0604, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 105 },
    { name: "China Pearl", cuisine: "chinese", priceTier: "$$", address: "9 Tyler St, Chinatown, Boston", lat: 42.3509, lng: -71.0614, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 98 },
    // Thai
    { name: "Montien Thai Restaurant", cuisine: "thai", priceTier: "$$", address: "63 Stuart St, Theater District, Boston", lat: 42.3518, lng: -71.0625, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 108 },
    { name: "Brown Sugar Cafe", cuisine: "thai", priceTier: "$$", address: "1033 Commonwealth Ave, Allston, Boston", lat: 42.3529, lng: -71.1244, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 118 },
    { name: "Rod Dee Thai Cuisine", cuisine: "thai", priceTier: "$", address: "1430 Beacon St, Brookline", lat: 42.3402, lng: -71.1213, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 95 },
    // Indian
    { name: "Diva Indian Bistro", cuisine: "indian", priceTier: "$$", address: "246 Elm St, Davis Square, Somerville", lat: 42.3960, lng: -71.1222, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 102 },
    { name: "Punjab Palace", cuisine: "indian", priceTier: "$$", address: "109 Brighton Ave, Allston, Boston", lat: 42.3524, lng: -71.1254, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 92 },
  ],

  // ─── Chinese + Thai additions for NYC, LA, Chicago, Nashville, Miami ────────

  "new-york-ny-extras": [
    // Chinese
    { name: "Joe's Shanghai", cuisine: "chinese", priceTier: "$$", address: "9 Pell St, Chinatown, New York", lat: 40.7148, lng: -73.9985, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 145 },
    { name: "Xi'an Famous Foods", cuisine: "chinese", priceTier: "$", address: "81 St Marks Pl, East Village, New York", lat: 40.7275, lng: -73.9838, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 158 },
    { name: "Hakkasan New York", cuisine: "chinese", priceTier: "$$$$", address: "311 W 43rd St, Midtown, New York", lat: 40.7576, lng: -74.0004, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 112 },
    { name: "Jing Fong", cuisine: "chinese", priceTier: "$$", address: "20 Elizabeth St, Chinatown, New York", lat: 40.7151, lng: -73.9979, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 128 },
    { name: "Nom Wah Tea Parlor", cuisine: "chinese", priceTier: "$$", address: "13 Doyers St, Chinatown, New York", lat: 40.7143, lng: -73.9988, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 138 },
    // Thai
    { name: "Ugly Baby", cuisine: "thai", priceTier: "$$", address: "407 Smith St, Carroll Gardens, Brooklyn", lat: 40.6784, lng: -73.9981, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 148 },
    { name: "Soothr", cuisine: "thai", priceTier: "$$", address: "209 E 45th St, Midtown, New York", lat: 40.7524, lng: -73.9748, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 118 },
    { name: "Pure Thai Cookhouse", cuisine: "thai", priceTier: "$$", address: "766 9th Ave, Hell's Kitchen, New York", lat: 40.7638, lng: -73.9902, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 128 },
    { name: "Wondee Siam", cuisine: "thai", priceTier: "$", address: "641 10th Ave, Hell's Kitchen, New York", lat: 40.7609, lng: -73.9967, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 112 },
  ],

  "los-angeles-ca-extras": [
    // Chinese
    { name: "Din Tai Fung", cuisine: "chinese", priceTier: "$$", address: "1108 S Baldwin Ave, Arcadia", lat: 34.1306, lng: -118.0530, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 168 },
    { name: "Sea Harbour Seafood Restaurant", cuisine: "chinese", priceTier: "$$", address: "3939 Rosemead Blvd, Rosemead", lat: 34.0745, lng: -118.0797, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 145 },
    { name: "Sichuan Impression", cuisine: "chinese", priceTier: "$$", address: "1900 W Valley Blvd, Alhambra", lat: 34.0812, lng: -118.1520, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 132 },
    { name: "Lunasia Chinese Cuisine", cuisine: "chinese", priceTier: "$$", address: "500 W Main St, Alhambra", lat: 34.0910, lng: -118.1302, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 118 },
    // Thai
    { name: "Night + Market Song", cuisine: "thai", priceTier: "$$", address: "3322 W Sunset Blvd, Silver Lake, Los Angeles", lat: 34.0886, lng: -118.2787, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 155 },
    { name: "Jitlada", cuisine: "thai", priceTier: "$$", address: "5233 W Sunset Blvd, Hollywood, Los Angeles", lat: 34.0985, lng: -118.3152, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 138 },
    { name: "Ruen Pair", cuisine: "thai", priceTier: "$", address: "5257 Hollywood Blvd, Hollywood, Los Angeles", lat: 34.1017, lng: -118.3133, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 122 },
    { name: "Luv2eat Thai Bistro", cuisine: "thai", priceTier: "$$", address: "6660 Sunset Blvd, Hollywood, Los Angeles", lat: 34.0981, lng: -118.3240, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 112 },
    // More sushi
    { name: "Urasawa", cuisine: "sushi", priceTier: "$$$$", address: "218 N Rodeo Dr, Beverly Hills", lat: 34.0694, lng: -118.3994, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 145 },
    { name: "Sushi Park", cuisine: "sushi", priceTier: "$$$$", address: "8539 W Sunset Blvd, West Hollywood", lat: 34.0906, lng: -118.3866, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 128 },
    { name: "Kura Revolving Sushi Bar", cuisine: "sushi", priceTier: "$", address: "2 W Colorado Blvd, Pasadena", lat: 34.1447, lng: -118.1516, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 108 },
  ],

  "chicago-il-extras": [
    // Chinese
    { name: "MingHin Cuisine", cuisine: "chinese", priceTier: "$$", address: "2168 S Archer Ave, Chinatown, Chicago", lat: 41.8530, lng: -87.6333, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 132 },
    { name: "Lao Sze Chuan", cuisine: "chinese", priceTier: "$$", address: "2172 S Archer Ave, Chinatown, Chicago", lat: 41.8531, lng: -87.6334, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 148 },
    { name: "Phoenix Restaurant", cuisine: "chinese", priceTier: "$$", address: "2131 S Archer Ave, Chinatown, Chicago", lat: 41.8525, lng: -87.6335, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 115 },
    { name: "Cai Restaurant", cuisine: "chinese", priceTier: "$$$", address: "2100 S Archer Ave, Chinatown, Chicago", lat: 41.8528, lng: -87.6340, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 105 },
    // Thai
    { name: "Arun's Thai Restaurant", cuisine: "thai", priceTier: "$$$$", address: "4156 N Kedzie Ave, Albany Park, Chicago", lat: 41.9574, lng: -87.7082, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 138 },
    { name: "Star of Siam", cuisine: "thai", priceTier: "$$", address: "11 E Illinois St, River North, Chicago", lat: 41.8919, lng: -87.6272, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 112 },
    { name: "Sticky Rice", cuisine: "thai", priceTier: "$", address: "4018 N Western Ave, North Center, Chicago", lat: 41.9548, lng: -87.6898, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 125 },
    // More Japanese / Sushi
    { name: "Momotaro", cuisine: "japanese", priceTier: "$$$", address: "820 W Lake St, Fulton Market, Chicago", lat: 41.8856, lng: -87.6491, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 128 },
    { name: "Naoki Sushi", cuisine: "sushi", priceTier: "$$$", address: "1240 N Dearborn St, Gold Coast, Chicago", lat: 41.9053, lng: -87.6289, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 118 },
    { name: "Kikkoman Sushi", cuisine: "sushi", priceTier: "$$", address: "111 E Wacker Dr, Loop, Chicago", lat: 41.8862, lng: -87.6257, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 95 },
    // Seafood
    { name: "GT Fish & Oyster", cuisine: "seafood", priceTier: "$$$", address: "531 N Wells St, River North, Chicago", lat: 41.8919, lng: -87.6338, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 118 },
    { name: "Shaw's Crab House", cuisine: "seafood", priceTier: "$$$", address: "21 E Hubbard St, River North, Chicago", lat: 41.8906, lng: -87.6264, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 112 },
    { name: "The Angry Crab", cuisine: "seafood", priceTier: "$$", address: "3669 N Clark St, Wrigleyville, Chicago", lat: 41.9478, lng: -87.6557, image: "https://images.unsplash.com/photo-1553247407-23251ce81f59?w=400", initialVotes: 98 },
  ],

  "miami-fl-extras": [
    // Chinese
    { name: "Komodo Miami", cuisine: "chinese", priceTier: "$$$", address: "801 Brickell Ave, Brickell, Miami", lat: 25.7633, lng: -80.1896, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 128 },
    { name: "Kon Chau", cuisine: "chinese", priceTier: "$", address: "8376 Bird Rd, Westchester, Miami", lat: 25.7315, lng: -80.3230, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 102 },
    { name: "Ms. Cheezious", cuisine: "chinese", priceTier: "$$", address: "7418 Biscayne Blvd, Miami", lat: 25.8202, lng: -80.1888, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 88 },
    // Thai
    { name: "Khong River House", cuisine: "thai", priceTier: "$$", address: "3250 NE 1st Ave, Midtown, Miami", lat: 25.8048, lng: -80.1932, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 118 },
    { name: "Thai Lotus", cuisine: "thai", priceTier: "$$", address: "6388 Collins Ave, Miami Beach", lat: 25.8418, lng: -80.1198, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 102 },
    { name: "Coconut Grove Thai", cuisine: "thai", priceTier: "$$", address: "3015 Grand Ave, Coconut Grove, Miami", lat: 25.7287, lng: -80.2359, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 92 },
    // More seafood + sushi
    { name: "Nobu Miami Beach", cuisine: "sushi", priceTier: "$$$$", address: "4525 Collins Ave, Miami Beach", lat: 25.8148, lng: -80.1228, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 145 },
    { name: "Makoto", cuisine: "sushi", priceTier: "$$$$", address: "9700 Collins Ave, Bal Harbour", lat: 25.8894, lng: -80.1241, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 128 },
    { name: "Zuma Miami", cuisine: "japanese", priceTier: "$$$$", address: "270 Biscayne Blvd Way, Downtown, Miami", lat: 25.7750, lng: -80.1854, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 138 },
    // Pizza
    { name: "Lucali Miami", cuisine: "pizza", priceTier: "$$", address: "1930 Bay Rd, South Beach, Miami Beach", lat: 25.7939, lng: -80.1382, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 142 },
    { name: "Stanzione 87", cuisine: "pizza", priceTier: "$$", address: "1335 Washington Ave, South Beach, Miami Beach", lat: 25.7773, lng: -80.1327, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 118 },
    { name: "Macchialina", cuisine: "pizza", priceTier: "$$", address: "820 Alton Rd, South Beach, Miami Beach", lat: 25.7900, lng: -80.1395, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 105 },
  ],

  "nashville-tn-extras": [
    // Chinese
    { name: "China Garden", cuisine: "chinese", priceTier: "$", address: "301 Charlotte Ave, Downtown Nashville", lat: 36.1636, lng: -86.7852, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 88 },
    { name: "Edley's Bar-B-Que", cuisine: "chinese", priceTier: "$$", address: "908 Berry Hill Nashville", lat: 36.1201, lng: -86.7806, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 78 },
    { name: "Wan Joo Garden", cuisine: "chinese", priceTier: "$", address: "424 Nolensville Pike, Nashville", lat: 36.1301, lng: -86.7508, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 72 },
    // Thai
    { name: "Tay Do Vietnamese & Thai", cuisine: "thai", priceTier: "$", address: "5922 Charlotte Pike, Nashville", lat: 36.1533, lng: -86.8669, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 98 },
    { name: "Thai Kitchen", cuisine: "thai", priceTier: "$$", address: "321 Hermitage Ave, SoBro, Nashville", lat: 36.1555, lng: -86.7742, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 88 },
    { name: "Siam Café", cuisine: "thai", priceTier: "$", address: "217 Old Hickory Blvd, Nashville", lat: 36.0895, lng: -86.8192, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 78 },
    // Japanese / Sushi
    { name: "Virago", cuisine: "sushi", priceTier: "$$$", address: "1 Broadmoor Dr, SoBro, Nashville", lat: 36.1547, lng: -86.7741, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 115 },
    { name: "Two Ten Jack", cuisine: "japanese", priceTier: "$$", address: "1900 Eastland Ave, East Nashville", lat: 36.1737, lng: -86.7416, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 108 },
    { name: "Wild Wasabi", cuisine: "sushi", priceTier: "$$", address: "100 Oaks Mall, Nashville", lat: 36.1110, lng: -86.7692, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 95 },
    // Pizza
    { name: "Desano Pizza Bakery", cuisine: "pizza", priceTier: "$$", address: "4:01 12th Ave S, The Gulch, Nashville", lat: 36.1499, lng: -86.7868, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 125 },
    { name: "Five Points Pizza", cuisine: "pizza", priceTier: "$", address: "1012 Woodland St, East Nashville", lat: 36.1703, lng: -86.7547, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 118 },
    { name: "Pizza Perfect", cuisine: "pizza", priceTier: "$", address: "3931 Hillsboro Pike, Nashville", lat: 36.1068, lng: -86.8147, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 98 },
    // Indian
    { name: "Chaatable", cuisine: "indian", priceTier: "$$", address: "623 W Due West Ave, Madison, Nashville", lat: 36.2668, lng: -86.7268, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 95 },
    { name: "Suzy Wong's House of Yum", cuisine: "indian", priceTier: "$$", address: "1119 Porter Rd, East Nashville", lat: 36.1786, lng: -86.7498, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 85 },
    { name: "Shalimar Fine Indian Cuisine", cuisine: "indian", priceTier: "$$", address: "545 Donelson Pike, Nashville", lat: 36.1610, lng: -86.6620, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 78 },
  ],

  "new-orleans-la-extras": [
    // Chinese
    { name: "Five Happiness Chinese Restaurant", cuisine: "chinese", priceTier: "$$", address: "3605 S Carrollton Ave, Mid-City, New Orleans", lat: 29.9538, lng: -90.0983, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 95 },
    { name: "Dah Sing Seafood Restaurant", cuisine: "chinese", priceTier: "$$", address: "111 N Peters St, French Quarter, New Orleans", lat: 29.9550, lng: -90.0660, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 82 },
    { name: "Little Dooey", cuisine: "chinese", priceTier: "$", address: "3232 Magazine St, Garden District, New Orleans", lat: 29.9363, lng: -90.0814, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 75 },
    // Thai
    { name: "Sukho Thai", cuisine: "thai", priceTier: "$$", address: "4519 Magazine St, Garden District, New Orleans", lat: 29.9260, lng: -90.0994, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 112 },
    { name: "Muang Thai Restaurant", cuisine: "thai", priceTier: "$", address: "118 S Carrollton Ave, Carrollton, New Orleans", lat: 29.9556, lng: -90.1056, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 95 },
    { name: "Bao & Noodle", cuisine: "thai", priceTier: "$$", address: "2900 Magazine St, Garden District, New Orleans", lat: 29.9353, lng: -90.0800, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 88 },
    // Mexican
    { name: "Taqueria Guerrero", cuisine: "mexican", priceTier: "$", address: "3121 Severn Ave, Metairie", lat: 29.9975, lng: -90.1540, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    { name: "El Gato Negro", cuisine: "mexican", priceTier: "$", address: "81 French Market Pl, French Quarter, New Orleans", lat: 29.9567, lng: -90.0618, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 105 },
    { name: "La Cocinita", cuisine: "mexican", priceTier: "$", address: "1700 Sophie Wright Pl, Garden District, New Orleans", lat: 29.9311, lng: -90.0707, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 98 },
    // Japanese / Sushi
    { name: "Ninja Restaurant", cuisine: "japanese", priceTier: "$$$", address: "8433 Oak St, Carrollton, New Orleans", lat: 29.9514, lng: -90.1165, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 112 },
    { name: "Horinoya", cuisine: "japanese", priceTier: "$$", address: "920 Poydras St, CBD, New Orleans", lat: 29.9492, lng: -90.0705, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 98 },
    { name: "Shokudo", cuisine: "sushi", priceTier: "$$$", address: "539 Bourbon St, French Quarter, New Orleans", lat: 29.9564, lng: -90.0680, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 88 },
    // Pizza
    { name: "Pizza Domenica", cuisine: "pizza", priceTier: "$$", address: "4933 Magazine St, Garden District, New Orleans", lat: 29.9237, lng: -90.1039, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 118 },
    { name: "Ancora Pizzeria", cuisine: "pizza", priceTier: "$$", address: "4508 Magazine St, Garden District, New Orleans", lat: 29.9258, lng: -90.0990, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 105 },
    { name: "Reginelli's Pizzeria", cuisine: "pizza", priceTier: "$$", address: "741 State St, Uptown, New Orleans", lat: 29.9293, lng: -90.0902, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 95 },
    // Indian
    { name: "Nirvana Indian Cuisine", cuisine: "indian", priceTier: "$$", address: "4308 Magazine St, Garden District, New Orleans", lat: 29.9273, lng: -90.0971, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 102 },
    { name: "Saffron Nola", cuisine: "indian", priceTier: "$$", address: "3714 Magazine St, Garden District, New Orleans", lat: 29.9318, lng: -90.0881, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 92 },
  ],

  "seattle-wa-extras": [
    // Chinese
    { name: "Jade Garden", cuisine: "chinese", priceTier: "$", address: "424 7th Ave S, International District, Seattle", lat: 47.5989, lng: -122.3243, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 125 },
    { name: "Dim Sum King", cuisine: "chinese", priceTier: "$", address: "525 S Weller St, International District, Seattle", lat: 47.5990, lng: -122.3255, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 112 },
    { name: "House of Hong", cuisine: "chinese", priceTier: "$$", address: "409 8th Ave S, International District, Seattle", lat: 47.5986, lng: -122.3236, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 108 },
    { name: "Szechuan Chef", cuisine: "chinese", priceTier: "$$", address: "15 Bellevue Way NE, Bellevue", lat: 47.6133, lng: -122.2004, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 98 },
    // More Thai
    { name: "Thai Ginger", cuisine: "thai", priceTier: "$$", address: "1418 3rd Ave, Downtown Seattle", lat: 47.6105, lng: -122.3372, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 118 },
    { name: "Pestle Rock", cuisine: "thai", priceTier: "$$", address: "2305 NW Market St, Ballard, Seattle", lat: 47.6631, lng: -122.3827, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 125 },
    { name: "Noodle Boat Thai Cuisine", cuisine: "thai", priceTier: "$", address: "8200 164th Ave NE, Redmond", lat: 47.6728, lng: -122.1219, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 105 },
    // More sushi
    { name: "Kisaku Sushi", cuisine: "sushi", priceTier: "$$$", address: "2101 N 55th St, Green Lake, Seattle", lat: 47.6678, lng: -122.3368, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 118 },
    { name: "Mashiko", cuisine: "sushi", priceTier: "$$$", address: "4725 California Ave SW, West Seattle", lat: 47.5601, lng: -122.3849, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 108 },
    // BBQ
    { name: "Jack's BBQ", cuisine: "bbq", priceTier: "$$", address: "3924 Airport Way S, SODO, Seattle", lat: 47.5683, lng: -122.3266, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 128 },
    { name: "Bitterroot BBQ", cuisine: "bbq", priceTier: "$$", address: "5239 Ballard Ave NW, Ballard, Seattle", lat: 47.6630, lng: -122.3824, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 112 },
    { name: "Pecos Pit Bar-B-Que", cuisine: "bbq", priceTier: "$", address: "2260 1st Ave S, SODO, Seattle", lat: 47.5785, lng: -122.3330, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 102 },
    // Pizza
    { name: "Delancey", cuisine: "pizza", priceTier: "$$", address: "1415 NW 70th St, Phinney Ridge, Seattle", lat: 47.6795, lng: -122.3666, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 125 },
    { name: "Serious Pie", cuisine: "pizza", priceTier: "$$", address: "316 Virginia St, Downtown Seattle", lat: 47.6139, lng: -122.3421, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 118 },
    { name: "Via Tribunali", cuisine: "pizza", priceTier: "$$", address: "913 E Pike St, Capitol Hill, Seattle", lat: 47.6143, lng: -122.3176, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 108 },
    // Mexican
    { name: "Rancho Bravo Tacos", cuisine: "mexican", priceTier: "$", address: "211 Broadway E, Capitol Hill, Seattle", lat: 47.6199, lng: -122.3205, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    { name: "Playa Cantina", cuisine: "mexican", priceTier: "$$", address: "2121 1st Ave, Belltown, Seattle", lat: 47.6133, lng: -122.3474, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 105 },
  ],

  "portland-or-extras": [
    // Chinese
    { name: "East Burn", cuisine: "chinese", priceTier: "$$", address: "1800 E Burnside St, Buckman, Portland", lat: 45.5228, lng: -122.6541, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 82 },
    { name: "Seres", cuisine: "chinese", priceTier: "$$$", address: "1105 NW Lovejoy St, Pearl District, Portland", lat: 45.5283, lng: -122.6856, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 95 },
    { name: "Panda Dim Sum", cuisine: "chinese", priceTier: "$", address: "3811 SE Division St, Richmond, Portland", lat: 45.5044, lng: -122.6209, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 88 },
    // Thai
    { name: "Pok Pok", cuisine: "thai", priceTier: "$$", address: "3226 SE Division St, Richmond, Portland", lat: 45.5044, lng: -122.6368, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 165 },
    { name: "Eem Thai BBQ & Cocktails", cuisine: "thai", priceTier: "$$", address: "3808 N Williams Ave, Boise, Portland", lat: 45.5558, lng: -122.6689, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 142 },
    { name: "Aroy Thai", cuisine: "thai", priceTier: "$", address: "3736 SE Hawthorne Blvd, Hawthorne, Portland", lat: 45.5124, lng: -122.6262, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 118 },
    { name: "Typhoon! Thai", cuisine: "thai", priceTier: "$$", address: "2310 NW Everett St, NW Portland", lat: 45.5268, lng: -122.6967, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 105 },
    // BBQ
    { name: "Matt's BBQ", cuisine: "bbq", priceTier: "$", address: "3808 N Williams Ave, Boise, Portland", lat: 45.5559, lng: -122.6690, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 128 },
    { name: "Reverend's BBQ", cuisine: "bbq", priceTier: "$$", address: "7712 SE Milwaukie Ave, Sellwood, Portland", lat: 45.4759, lng: -122.6513, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 112 },
    { name: "Podnah's Pit Barbecue", cuisine: "bbq", priceTier: "$$", address: "1625 NE Killingsworth St, Concordia, Portland", lat: 45.5591, lng: -122.6570, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 125 },
    // Italian
    { name: "Ava Gene's", cuisine: "italian", priceTier: "$$$", address: "3377 SE Division St, Richmond, Portland", lat: 45.5045, lng: -122.6374, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 118 },
    { name: "Luce", cuisine: "italian", priceTier: "$$$", address: "2140 E Burnside St, Buckman, Portland", lat: 45.5230, lng: -122.6534, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 105 },
    // Indian
    { name: "Swagat Indian Cuisine", cuisine: "indian", priceTier: "$$", address: "4325 SW 109th Ave, Beaverton", lat: 45.4854, lng: -122.8258, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 95 },
    { name: "Vindalho", cuisine: "indian", priceTier: "$$", address: "2038 SE Clinton St, Sellwood, Portland", lat: 45.4995, lng: -122.6409, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 88 },
    // Sushi / Japanese
    { name: "Tanuki", cuisine: "japanese", priceTier: "$$", address: "8029 SE Stark St, Montavilla, Portland", lat: 45.5218, lng: -122.5889, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 102 },
    { name: "Bamboo Sushi", cuisine: "sushi", priceTier: "$$$", address: "310 SE 28th Ave, Buckman, Portland", lat: 45.5184, lng: -122.6295, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 115 },
  ],

  // ─── Gap-fill: bring every city to 3+ per cuisine ────────────────────────

  "austin-tx-gap": [
    { name: "Ramen Tatsu-Ya", cuisine: "japanese", priceTier: "$$", address: "8557 Research Blvd #126, Austin", lat: 30.3698, lng: -97.7213, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 142 },
    { name: "Uchi Austin", cuisine: "japanese", priceTier: "$$$$", address: "801 S Lamar Blvd, Austin", lat: 30.2573, lng: -97.7621, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 158 },
    { name: "Fukumoto", cuisine: "japanese", priceTier: "$$$", address: "915 W Cesar Chavez St, Austin", lat: 30.2632, lng: -97.7571, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 128 },
    { name: "Justine's Brasserie", cuisine: "american", priceTier: "$$", address: "4710 E 5th St, East Austin", lat: 30.2617, lng: -97.7115, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 115 },
    { name: "Hopdoddy Burger Bar", cuisine: "american", priceTier: "$$", address: "1400 S Congress Ave, Austin", lat: 30.2491, lng: -97.7511, image: "https://images.unsplash.com/photo-1550317138-10000687a72b?w=400", initialVotes: 125 },
    { name: "Arlo's", cuisine: "american", priceTier: "$", address: "909 W Cesar Chavez St, Austin", lat: 30.2632, lng: -97.7574, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 105 },
    { name: "Home Slice Pizza", cuisine: "pizza", priceTier: "$$", address: "1415 S Congress Ave, Austin", lat: 30.2491, lng: -97.7511, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 145 },
    { name: "Via 313 Pizza", cuisine: "pizza", priceTier: "$$", address: "1111 E 6th St, East Austin", lat: 30.2616, lng: -97.7297, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 128 },
    { name: "Austin's Pizza", cuisine: "pizza", priceTier: "$", address: "8526 Research Blvd, Austin", lat: 30.3690, lng: -97.7214, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 105 },
    { name: "Uchi Sushi", cuisine: "sushi", priceTier: "$$$$", address: "801 S Lamar Blvd, Austin", lat: 30.2574, lng: -97.7622, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 148 },
    { name: "Musashino Sushi", cuisine: "sushi", priceTier: "$$$", address: "3407 Greystone Dr, Austin", lat: 30.3529, lng: -97.7449, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 125 },
    { name: "Soto Sushi", cuisine: "sushi", priceTier: "$$$", address: "517 S Lamar Blvd, Austin", lat: 30.2625, lng: -97.7622, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 108 },
  ],

  "boston-ma-gap": [
    { name: "Oishii Boston", cuisine: "japanese", priceTier: "$$$$", address: "1166 Washington St, South End, Boston", lat: 42.3418, lng: -71.0682, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 142 },
    { name: "Hojoko", cuisine: "japanese", priceTier: "$$", address: "1271 Boylston St, Fenway, Boston", lat: 42.3467, lng: -71.1019, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 128 },
    { name: "Ittoku Japanese Kitchen", cuisine: "japanese", priceTier: "$$", address: "1414 Commonwealth Ave, Brighton, Boston", lat: 42.3524, lng: -71.1324, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 112 },
    { name: "India Quality", cuisine: "indian", priceTier: "$$", address: "484 Commonwealth Ave, Kenmore, Boston", lat: 42.3493, lng: -71.0985, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 105 },
    { name: "Tiffin Indian Cuisine", cuisine: "indian", priceTier: "$$", address: "162 Main St, Medford", lat: 42.4204, lng: -71.1066, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 92 },
    { name: "Oishii Too", cuisine: "sushi", priceTier: "$$$", address: "612 Hammond St, Chestnut Hill, Boston", lat: 42.3328, lng: -71.1533, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 118 },
    { name: "Snappy Sushi", cuisine: "sushi", priceTier: "$$", address: "1 Faneuil Hall Sq, Downtown Boston", lat: 42.3596, lng: -71.0555, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 105 },
    { name: "Veggie Galaxy", cuisine: "vegetarian", priceTier: "$", address: "450 Massachusetts Ave, Cambridge", lat: 42.3655, lng: -71.1036, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 128 },
    { name: "Life Alive Organic Café", cuisine: "vegetarian", priceTier: "$", address: "765 Massachusetts Ave, Cambridge", lat: 42.3655, lng: -71.1051, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 115 },
    { name: "True Bistro", cuisine: "vegetarian", priceTier: "$$", address: "1 Bow Market Way, Somerville", lat: 42.3965, lng: -71.1007, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 105 },
  ],

  "chicago-il-gap": [
    { name: "Quartino Ristorante", cuisine: "italian", priceTier: "$$", address: "626 N State St, River North, Chicago", lat: 41.8936, lng: -87.6289, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 128 },
    { name: "Spacca Napoli", cuisine: "italian", priceTier: "$$", address: "1769 W Sunnyside Ave, Ravenswood, Chicago", lat: 41.9637, lng: -87.6722, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 118 },
    { name: "Coco Pazzo", cuisine: "italian", priceTier: "$$$", address: "300 W Hubbard St, River North, Chicago", lat: 41.8895, lng: -87.6373, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 108 },
    { name: "Frontera Grill", cuisine: "mexican", priceTier: "$$$", address: "445 N Clark St, River North, Chicago", lat: 41.8904, lng: -87.6313, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 148 },
    { name: "Ramen-San", cuisine: "japanese", priceTier: "$$", address: "59 W Hubbard St, River North, Chicago", lat: 41.8888, lng: -87.6291, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 125 },
    { name: "Momotaro", cuisine: "japanese", priceTier: "$$$", address: "820 W Lake St, West Loop, Chicago", lat: 41.8840, lng: -87.6472, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 138 },
    { name: "Arya Bhavan", cuisine: "indian", priceTier: "$$", address: "2508 W Devon Ave, Rogers Park, Chicago", lat: 41.9977, lng: -87.6937, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 115 },
    { name: "Indian Garden", cuisine: "indian", priceTier: "$$", address: "247 E Ontario St, Streeterville, Chicago", lat: 41.8935, lng: -87.6208, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 105 },
    { name: "Purple Pig", cuisine: "american", priceTier: "$$", address: "444 N Michigan Ave, Streeterville, Chicago", lat: 41.8910, lng: -87.6245, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 138 },
    { name: "Smoque BBQ", cuisine: "bbq", priceTier: "$$", address: "3800 N Pulaski Rd, Irving Park, Chicago", lat: 41.9490, lng: -87.7267, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 128 },
    { name: "Arami", cuisine: "sushi", priceTier: "$$$", address: "731 N Wells St, Old Town, Chicago", lat: 41.8962, lng: -87.6349, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 118 },
    { name: "Niu Japanese Fusion Lounge", cuisine: "sushi", priceTier: "$$$", address: "332 N Michigan Ave, The Loop, Chicago", lat: 41.8867, lng: -87.6244, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 105 },
    { name: "Chicago Diner", cuisine: "vegetarian", priceTier: "$$", address: "3411 N Halsted St, Boystown, Chicago", lat: 41.9454, lng: -87.6492, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 135 },
    { name: "Victory's Banner", cuisine: "vegetarian", priceTier: "$", address: "2100 W Roscoe St, Roscoe Village, Chicago", lat: 41.9436, lng: -87.6810, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 115 },
    { name: "Amitabul Korean Veg Cuisine", cuisine: "vegetarian", priceTier: "$$", address: "6207 N Milwaukee Ave, Edison Park, Chicago", lat: 41.9976, lng: -87.7660, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 98 },
  ],

  "denver-co-gap": [
    { name: "Barolo Grill", cuisine: "italian", priceTier: "$$$", address: "3030 E 6th Ave, Congress Park, Denver", lat: 39.7172, lng: -104.9527, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 138 },
    { name: "Carmine's on Penn", cuisine: "italian", priceTier: "$$", address: "92 S Pennsylvania St, Speer, Denver", lat: 39.7239, lng: -104.9858, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 118 },
    { name: "El Taco de Mexico", cuisine: "mexican", priceTier: "$", address: "714 Santa Fe Dr, Lincoln Park, Denver", lat: 39.7292, lng: -104.9897, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 128 },
    { name: "Spice Trail", cuisine: "indian", priceTier: "$$", address: "1514 Blake St, LoDo, Denver", lat: 39.7524, lng: -105.0018, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 105 },
    { name: "India's Restaurant", cuisine: "indian", priceTier: "$$", address: "3333 S Tamarac Dr, Hampden, Denver", lat: 39.6534, lng: -104.9128, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 92 },
    { name: "Boney's BBQ", cuisine: "bbq", priceTier: "$$", address: "2660 Larimer St, Five Points, Denver", lat: 39.7544, lng: -104.9766, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 118 },
    { name: "Owlbear Barbecue", cuisine: "bbq", priceTier: "$$", address: "2826 Welton St, Five Points, Denver", lat: 39.7539, lng: -104.9786, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 108 },
    { name: "Beau Jo's", cuisine: "pizza", priceTier: "$$", address: "2700 S Colorado Blvd, University Hills, Denver", lat: 39.6821, lng: -104.9408, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 125 },
    { name: "Marco's Coal-Fired Pizza", cuisine: "pizza", priceTier: "$$", address: "2129 Larimer St, LoDo, Denver", lat: 39.7534, lng: -104.9825, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 115 },
    { name: "Sushi Ronin", cuisine: "sushi", priceTier: "$$", address: "2350 Lawrence St, RiNo, Denver", lat: 39.7570, lng: -104.9843, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 118 },
    { name: "Hapa Sushi Grill", cuisine: "sushi", priceTier: "$$", address: "1140 E 17th Ave, Uptown, Denver", lat: 39.7453, lng: -104.9765, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 108 },
    { name: "City O' City", cuisine: "vegetarian", priceTier: "$$", address: "206 E 13th Ave, Capitol Hill, Denver", lat: 39.7375, lng: -104.9835, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 138 },
    { name: "WaterCourse Foods", cuisine: "vegetarian", priceTier: "$$", address: "837 E 17th Ave, Uptown, Denver", lat: 39.7450, lng: -104.9803, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 118 },
    { name: "Vital Root", cuisine: "vegetarian", priceTier: "$$", address: "3915 Tennyson St, Berkeley, Denver", lat: 39.7751, lng: -105.0412, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 108 },
  ],

  "los-angeles-ca-gap": [
    { name: "Providence", cuisine: "seafood", priceTier: "$$$$", address: "5955 Melrose Ave, Hollywood, LA", lat: 34.0836, lng: -118.3307, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 158 },
    { name: "Osteria Mozza", cuisine: "italian", priceTier: "$$$", address: "6602 Melrose Ave, Hollywood, LA", lat: 34.0836, lng: -118.3345, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 165 },
    { name: "Jon & Vinny's", cuisine: "italian", priceTier: "$$", address: "412 N Fairfax Ave, Fairfax, LA", lat: 34.0790, lng: -118.3617, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 148 },
    { name: "Bestia", cuisine: "italian", priceTier: "$$$", address: "2121 E 7th Pl, Arts District, LA", lat: 34.0362, lng: -118.2283, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 158 },
    { name: "Matsuhisa", cuisine: "japanese", priceTier: "$$$$", address: "129 N La Cienega Blvd, Beverly Hills", lat: 34.0726, lng: -118.3826, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 148 },
    { name: "Asanebo", cuisine: "japanese", priceTier: "$$$$", address: "11941 Ventura Blvd, Studio City", lat: 34.1428, lng: -118.3813, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 138 },
    { name: "Spice Affair", cuisine: "indian", priceTier: "$$$", address: "176 N Canon Dr, Beverly Hills", lat: 34.0697, lng: -118.3965, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 128 },
    { name: "Badmaash", cuisine: "indian", priceTier: "$$", address: "108 W 2nd St, Downtown LA", lat: 34.0503, lng: -118.2466, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 118 },
    { name: "Holbox", cuisine: "indian", priceTier: "$$", address: "3655 S Grand Ave, Downtown LA", lat: 34.0245, lng: -118.2688, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 105 },
    { name: "Petit Trois", cuisine: "american", priceTier: "$$", address: "718 N Highland Ave, Hollywood, LA", lat: 34.0930, lng: -118.3390, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 138 },
    { name: "Guelaguetza", cuisine: "bbq", priceTier: "$$", address: "3014 W Olympic Blvd, Koreatown, LA", lat: 34.0583, lng: -118.2916, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 128 },
    { name: "Bludso's BBQ", cuisine: "bbq", priceTier: "$$", address: "609 N La Brea Ave, Fairfax, LA", lat: 34.0787, lng: -118.3428, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 138 },
    { name: "Moo's Craft Barbecue", cuisine: "bbq", priceTier: "$$", address: "3204 N San Fernando Rd, Glassell Park, LA", lat: 34.0997, lng: -118.2343, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 118 },
    { name: "Pizzana", cuisine: "pizza", priceTier: "$$$", address: "11712 San Vicente Blvd, Brentwood, LA", lat: 34.0541, lng: -118.4758, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 128 },
    { name: "Gracias Madre", cuisine: "vegetarian", priceTier: "$$$", address: "8905 Melrose Ave, West Hollywood, LA", lat: 34.0792, lng: -118.3823, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 138 },
    { name: "Crossroads Kitchen", cuisine: "vegetarian", priceTier: "$$$", address: "8284 Melrose Ave, West Hollywood, LA", lat: 34.0836, lng: -118.3688, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 128 },
  ],

  "miami-fl-gap": [
    { name: "La Mar by Gastón Acurio", cuisine: "italian", priceTier: "$$$", address: "500 Brickell Key Dr, Brickell, Miami", lat: 25.7610, lng: -80.1866, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 128 },
    { name: "Cibo Wine Bar", cuisine: "italian", priceTier: "$$$", address: "45 NE 1st Ave, Wynwood, Miami", lat: 25.7716, lng: -80.1952, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 115 },
    { name: "Estiatorio Milos", cuisine: "italian", priceTier: "$$$$", address: "730 1st St, South Beach, Miami", lat: 25.7816, lng: -80.1384, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 108 },
    { name: "Cantina La Veinte", cuisine: "mexican", priceTier: "$$$", address: "495 Brickell Ave, Brickell, Miami", lat: 25.7596, lng: -80.1912, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    { name: "Naoe", cuisine: "japanese", priceTier: "$$$$", address: "661 Brickell Key Dr, Brickell, Miami", lat: 25.7609, lng: -80.1854, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 148 },
    { name: "Zuma Miami", cuisine: "japanese", priceTier: "$$$$", address: "270 Biscayne Blvd Way, Downtown Miami", lat: 25.7756, lng: -80.1898, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 158 },
    { name: "Jaguar Latin American", cuisine: "indian", priceTier: "$$", address: "3067 Grand Ave, Coconut Grove, Miami", lat: 25.7283, lng: -80.2395, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 105 },
    { name: "Anj Indian", cuisine: "indian", priceTier: "$$", address: "7401 SW 57th Ave, South Miami", lat: 25.7012, lng: -80.2988, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 92 },
    { name: "Kush Wynwood", cuisine: "american", priceTier: "$$", address: "2003 N Miami Ave, Wynwood, Miami", lat: 25.7960, lng: -80.2001, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 128 },
    { name: "Fooq's", cuisine: "american", priceTier: "$$", address: "1035 N Miami Ave, Downtown Miami", lat: 25.7794, lng: -80.1977, image: "https://images.unsplash.com/photo-1550317138-10000687a72b?w=400", initialVotes: 115 },
    { name: "Shorty's Bar-B-Q", cuisine: "bbq", priceTier: "$$", address: "9200 S Dixie Hwy, Pinecrest, Miami", lat: 25.6813, lng: -80.3140, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 118 },
    { name: "Swine Southern Table", cuisine: "bbq", priceTier: "$$", address: "2415 Ponce de Leon Blvd, Coral Gables", lat: 25.7542, lng: -80.2593, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 108 },
    { name: "Uchi Miami", cuisine: "sushi", priceTier: "$$$$", address: "252 NW 25th St, Wynwood, Miami", lat: 25.8010, lng: -80.1970, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 138 },
    { name: "Naomi's Garden", cuisine: "vegetarian", priceTier: "$$", address: "6701 NW 7th Ave, Liberty City, Miami", lat: 25.8337, lng: -80.2115, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 105 },
    { name: "Choices Cafe", cuisine: "vegetarian", priceTier: "$$", address: "13685 S Dixie Hwy, Pinecrest, Miami", lat: 25.6616, lng: -80.3207, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 115 },
    { name: "Plant Miami", cuisine: "vegetarian", priceTier: "$$$", address: "105 NE 24th St, Wynwood, Miami", lat: 25.7997, lng: -80.1930, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 125 },
  ],

  "nashville-tn-gap": [
    { name: "Husk Nashville", cuisine: "seafood", priceTier: "$$$", address: "37 Rutledge St, Rutledge Hill, Nashville", lat: 36.1544, lng: -86.7712, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 148 },
    { name: "Fin & Pearl", cuisine: "seafood", priceTier: "$$$", address: "802 Meridian St, East Nashville", lat: 36.1760, lng: -86.7539, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 128 },
    { name: "Etch Restaurant", cuisine: "seafood", priceTier: "$$$", address: "303 Demonbreun St, The Gulch, Nashville", lat: 36.1548, lng: -86.7813, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 118 },
    { name: "Etch Italian", cuisine: "italian", priceTier: "$$$", address: "303 Demonbreun St, The Gulch, Nashville", lat: 36.1548, lng: -86.7814, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 118 },
    { name: "The Silly Goose", cuisine: "italian", priceTier: "$$", address: "1888 Eastland Ave, East Nashville", lat: 36.1817, lng: -86.7453, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 105 },
    { name: "Osteria Marco", cuisine: "italian", priceTier: "$$", address: "144 5th Ave N, Nashville", lat: 36.1614, lng: -86.7819, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 95 },
    { name: "Mas Tacos Por Favor", cuisine: "mexican", priceTier: "$", address: "732 McFerrin Ave, East Nashville", lat: 36.1811, lng: -86.7561, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 138 },
    { name: "Manny's House of Pizza Tacos", cuisine: "mexican", priceTier: "$$", address: "6 Cadillac Dr, Brentwood", lat: 36.0209, lng: -86.8034, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 105 },
    { name: "Otaku Ramen", cuisine: "japanese", priceTier: "$$", address: "1104 Division St, The Gulch, Nashville", lat: 36.1539, lng: -86.7877, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 138 },
    { name: "Basho Japanese Brasserie", cuisine: "japanese", priceTier: "$$", address: "2200 Bandywood Dr, Green Hills, Nashville", lat: 36.1014, lng: -86.8157, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 115 },
    { name: "Edley's Bar-B-Que", cuisine: "bbq", priceTier: "$$", address: "2706 12th Ave S, 12 South, Nashville", lat: 36.1279, lng: -86.8003, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 128 },
    { name: "Saku Sushi", cuisine: "sushi", priceTier: "$$", address: "8 City Blvd, Green Hills, Nashville", lat: 36.1019, lng: -86.8161, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 118 },
    { name: "Shiki Japanese Restaurant", cuisine: "sushi", priceTier: "$$", address: "2121 Belcourt Ave, Hillsboro Village, Nashville", lat: 36.1380, lng: -86.8024, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 108 },
    { name: "Avo Restaurant", cuisine: "vegetarian", priceTier: "$$", address: "3 City Blvd, Green Hills, Nashville", lat: 36.1020, lng: -86.8162, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 128 },
    { name: "Sunflower Cafe", cuisine: "vegetarian", priceTier: "$", address: "2834 Azalea Pl, Berry Hill, Nashville", lat: 36.1228, lng: -86.7817, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 112 },
    { name: "The Wild Cow", cuisine: "vegetarian", priceTier: "$", address: "1896 Eastland Ave, East Nashville", lat: 36.1818, lng: -86.7453, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 98 },
  ],

  "new-orleans-la-gap": [
    { name: "Domenica", cuisine: "italian", priceTier: "$$$", address: "123 Baronne St, CBD, New Orleans", lat: 29.9519, lng: -90.0731, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 138 },
    { name: "Paladar 511", cuisine: "italian", priceTier: "$$$", address: "511 Marigny St, Marigny, New Orleans", lat: 29.9606, lng: -90.0605, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 118 },
    { name: "Sac-à-Lait", cuisine: "japanese", priceTier: "$$$", address: "1051 Annunciation St, Warehouse, New Orleans", lat: 29.9411, lng: -90.0774, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 128 },
    { name: "Horinoya", cuisine: "indian", priceTier: "$$", address: "920 Poydras St, CBD, New Orleans", lat: 29.9487, lng: -90.0740, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 108 },
    { name: "Jazmine Café", cuisine: "american", priceTier: "$$", address: "614 S Carrollton Ave, Riverbend, New Orleans", lat: 29.9361, lng: -90.1241, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 115 },
    { name: "Mahony's Po-Boys & Seafood", cuisine: "bbq", priceTier: "$", address: "3454 Magazine St, Garden District, New Orleans", lat: 29.9211, lng: -90.1090, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 118 },
    { name: "The Joint BBQ", cuisine: "bbq", priceTier: "$$", address: "701 Mazant St, Bywater, New Orleans", lat: 29.9619, lng: -90.0533, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 128 },
    { name: "Horinoya Sushi", cuisine: "sushi", priceTier: "$$$", address: "920 Poydras St, CBD, New Orleans", lat: 29.9488, lng: -90.0741, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 105 },
    { name: "Yuki Izakaya", cuisine: "sushi", priceTier: "$$", address: "525 Frenchmen St, Marigny, New Orleans", lat: 29.9630, lng: -90.0599, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 115 },
    { name: "Sneaky Pickle", cuisine: "vegetarian", priceTier: "$", address: "4017 St Claude Ave, Bywater, New Orleans", lat: 29.9675, lng: -90.0467, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 105 },
    { name: "Seed", cuisine: "vegetarian", priceTier: "$$", address: "1330 Prytania St, Garden District, New Orleans", lat: 29.9270, lng: -90.0817, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 118 },
    { name: "Green Fork", cuisine: "vegetarian", priceTier: "$$", address: "2806 Magazine St, Uptown, New Orleans", lat: 29.9297, lng: -90.0953, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 95 },
  ],

  "new-york-ny-gap": [
    { name: "Los Tacos No. 1", cuisine: "mexican", priceTier: "$", address: "75 9th Ave, Chelsea, NYC", lat: 40.7423, lng: -74.0049, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 148 },
    { name: "Cosme", cuisine: "mexican", priceTier: "$$$", address: "35 E 21st St, Flatiron, NYC", lat: 40.7398, lng: -73.9894, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 158 },
    { name: "Masa", cuisine: "japanese", priceTier: "$$$$", address: "10 Columbus Cir, Columbus Circle, NYC", lat: 40.7681, lng: -73.9836, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 158 },
    { name: "Raku", cuisine: "indian", priceTier: "$$$", address: "57 W 56th St, Midtown, NYC", lat: 40.7630, lng: -73.9773, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 128 },
    { name: "The Spotted Pig", cuisine: "american", priceTier: "$$", address: "314 W 11th St, West Village, NYC", lat: 40.7359, lng: -74.0076, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 138 },
    { name: "Mighty Quinn's BBQ", cuisine: "bbq", priceTier: "$$", address: "103 2nd Ave, East Village, NYC", lat: 40.7250, lng: -73.9879, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 138 },
    { name: "Sushi Nakazawa", cuisine: "sushi", priceTier: "$$$$", address: "23 Commerce St, West Village, NYC", lat: 40.7332, lng: -74.0028, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 165 },
    { name: "Neta", cuisine: "sushi", priceTier: "$$$$", address: "61 W 8th St, Greenwich Village, NYC", lat: 40.7303, lng: -73.9986, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 148 },
    { name: "by CHLOE", cuisine: "vegetarian", priceTier: "$", address: "185 Bleecker St, Greenwich Village, NYC", lat: 40.7274, lng: -74.0007, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 135 },
    { name: "Avant Garden", cuisine: "vegetarian", priceTier: "$$$", address: "130 E 7th St, East Village, NYC", lat: 40.7263, lng: -73.9856, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 128 },
    { name: "Nix", cuisine: "vegetarian", priceTier: "$$$", address: "72 University Pl, Greenwich Village, NYC", lat: 40.7325, lng: -73.9951, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 118 },
  ],

  "portland-or-gap": [
    { name: "Jake's Famous Crawfish", cuisine: "seafood", priceTier: "$$$", address: "401 SW 12th Ave, Pearl District, Portland", lat: 45.5224, lng: -122.6874, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 148 },
    { name: "Nostrana", cuisine: "italian", priceTier: "$$", address: "1401 SE Morrison St, Buckman, Portland", lat: 45.5185, lng: -122.6534, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 138 },
    { name: "Tasty n Daughters", cuisine: "mexican", priceTier: "$$", address: "3534 SE Hawthorne Blvd, Hawthorne, Portland", lat: 45.5124, lng: -122.6290, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    { name: "Güero", cuisine: "mexican", priceTier: "$$", address: "509 SW Taylor St, Downtown Portland", lat: 45.5207, lng: -122.6784, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 108 },
    { name: "Roe", cuisine: "japanese", priceTier: "$$$$", address: "515 SW Broadway, Downtown Portland", lat: 45.5206, lng: -122.6819, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 135 },
    { name: "Noraneko", cuisine: "japanese", priceTier: "$$", address: "2627 SE Clinton St, Sellwood, Portland", lat: 45.4994, lng: -122.6384, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 118 },
    { name: "Ox Restaurant", cuisine: "indian", priceTier: "$$$", address: "2225 NE Martin Luther King Jr Blvd, Portland", lat: 45.5412, lng: -122.6624, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 128 },
    { name: "Luce di Luna", cuisine: "american", priceTier: "$$", address: "2140 NE Broadway, Sullivan's Gulch, Portland", lat: 45.5358, lng: -122.6446, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 108 },
    { name: "Lovely's Fifty Fifty", cuisine: "pizza", priceTier: "$$", address: "4039 N Mississippi Ave, Boise, Portland", lat: 45.5560, lng: -122.6690, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 128 },
    { name: "Apizza Scholls", cuisine: "pizza", priceTier: "$$", address: "4741 SE Hawthorne Blvd, Hawthorne, Portland", lat: 45.5124, lng: -122.6089, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 145 },
    { name: "Boxer Ramen", cuisine: "sushi", priceTier: "$$", address: "913 SW Taylor St, Downtown Portland", lat: 45.5196, lng: -122.6790, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 115 },
    { name: "Shigezo Japanese Izakaya", cuisine: "sushi", priceTier: "$$", address: "910 SW Salmon St, Downtown Portland", lat: 45.5192, lng: -122.6817, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 108 },
    { name: "Fermenter PDX", cuisine: "vegetarian", priceTier: "$$", address: "1403 SE Belmont St, Buckman, Portland", lat: 45.5187, lng: -122.6555, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 115 },
  ],

  "san-francisco-ca-gap": [
    { name: "Hashiri", cuisine: "japanese", priceTier: "$$$$", address: "4 Mint Plaza, SoMa, San Francisco", lat: 37.7795, lng: -122.4072, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 148 },
    { name: "Kusakabe", cuisine: "japanese", priceTier: "$$$$", address: "584 Washington St, Financial District, SF", lat: 37.7975, lng: -122.4034, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 155 },
    { name: "Nopa", cuisine: "vegetarian", priceTier: "$$$", address: "560 Divisadero St, NoPa, San Francisco", lat: 37.7739, lng: -122.4379, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 145 },
    { name: "Gracias Madre SF", cuisine: "vegetarian", priceTier: "$$", address: "2211 Mission St, Mission, San Francisco", lat: 37.7616, lng: -122.4188, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 135 },
    { name: "Wildseed", cuisine: "vegetarian", priceTier: "$$$", address: "222 Front St, Financial District, SF", lat: 37.7940, lng: -122.3993, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 125 },
  ],

  "seattle-wa-gap": [
    { name: "L'Oursin", cuisine: "italian", priceTier: "$$$", address: "1315 E Jefferson St, Capitol Hill, Seattle", lat: 47.6099, lng: -122.3163, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 128 },
    { name: "Canlis", cuisine: "italian", priceTier: "$$$$", address: "2576 Aurora Ave N, Queen Anne, Seattle", lat: 47.6432, lng: -122.3487, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 158 },
    { name: "Cactus Restaurants", cuisine: "mexican", priceTier: "$$", address: "4220 E Madison St, Madison Park, Seattle", lat: 47.6316, lng: -122.2826, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    { name: "Japonessa Sushi Cocina", cuisine: "japanese", priceTier: "$$", address: "1400 1st Ave, Pike Place, Seattle", lat: 47.6085, lng: -122.3407, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 125 },
    { name: "Tsukushinbo", cuisine: "japanese", priceTier: "$$", address: "515 S Main St, International District, Seattle", lat: 47.5987, lng: -122.3263, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 115 },
    { name: "Thai Tom", cuisine: "thai", priceTier: "$", address: "4543 University Way NE, University District, Seattle", lat: 47.6641, lng: -122.3130, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 138 },
    { name: "Tup Tim Thai", cuisine: "thai", priceTier: "$$", address: "118 W Mercer St, Lower Queen Anne, Seattle", lat: 47.6245, lng: -122.3549, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 118 },
    { name: "Nirmal's", cuisine: "indian", priceTier: "$$", address: "7206 E Green Lake Dr N, Green Lake, Seattle", lat: 47.6805, lng: -122.3269, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 118 },
    { name: "Mayuri Indian Cuisine", cuisine: "indian", priceTier: "$$", address: "15400 NE 20th St, Bellevue", lat: 47.6267, lng: -122.1342, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 108 },
    { name: "The 5 Point Cafe", cuisine: "american", priceTier: "$", address: "415 Cedar St, Belltown, Seattle", lat: 47.6169, lng: -122.3468, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 115 },
    { name: "Lola", cuisine: "american", priceTier: "$$", address: "2000 4th Ave, Belltown, Seattle", lat: 47.6133, lng: -122.3378, image: "https://images.unsplash.com/photo-1550317138-10000687a72b?w=400", initialVotes: 128 },
    { name: "Japonessa Sushi Roll", cuisine: "sushi", priceTier: "$$", address: "1400 1st Ave, Pike Place, Seattle", lat: 47.6086, lng: -122.3408, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 118 },
    { name: "Shiro's Sushi", cuisine: "sushi", priceTier: "$$$", address: "2401 2nd Ave, Belltown, Seattle", lat: 47.6137, lng: -122.3460, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 145 },
    { name: "Plum Bistro", cuisine: "vegetarian", priceTier: "$$", address: "1429 12th Ave, Capitol Hill, Seattle", lat: 47.6151, lng: -122.3177, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 138 },
    { name: "Café Flora", cuisine: "vegetarian", priceTier: "$$", address: "2901 E Madison St, Madison Park, Seattle", lat: 47.6282, lng: -122.2972, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 128 },
    { name: "Sutra", cuisine: "vegetarian", priceTier: "$$", address: "1605 NW 45th St, Fremont, Seattle", lat: 47.6620, lng: -122.3672, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 112 },
  ],

  "chicago-il-100pct": [
    { name: "Honey 1 BBQ", cuisine: "bbq", priceTier: "$", address: "2241 N Western Ave, Bucktown, Chicago", lat: 41.9238, lng: -87.6898, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 138 },
  ],

  "nashville-tn-100pct": [
    { name: "Peg Leg Porker BBQ", cuisine: "bbq", priceTier: "$$", address: "903 Gleaves St, The Gulch, Nashville", lat: 36.1530, lng: -86.7828, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 148 },
  ],

  "new-orleans-la-100pct": [
    { name: "Dooky Chase Restaurant", cuisine: "indian", priceTier: "$$$", address: "2301 Orleans Ave, Treme, New Orleans", lat: 29.9700, lng: -90.0800, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 128 },
  ],

  "portland-or-100pct": [
    { name: "Bluehour", cuisine: "seafood", priceTier: "$$$", address: "250 NW 13th Ave, Pearl District, Portland", lat: 45.5256, lng: -122.6840, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 128 },
  ],

  "austin-tx-final": [
    { name: "Carrabba's Italian Grill", cuisine: "italian", priceTier: "$$", address: "3742 Far West Blvd, Austin", lat: 30.3538, lng: -97.7681, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 98 },
    { name: "East Side Pies", cuisine: "pizza", priceTier: "$", address: "1401 Rosewood Ave, East Austin", lat: 30.2770, lng: -97.7188, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 112 },
    { name: "Pinthouse Pizza", cuisine: "pizza", priceTier: "$$", address: "4729 Burnet Rd, North Loop, Austin", lat: 30.3163, lng: -97.7337, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 108 },
  ],

  "chicago-il-final": [
    { name: "Kitsune Chicago", cuisine: "japanese", priceTier: "$$$", address: "2170 N Milwaukee Ave, Logan Square, Chicago", lat: 41.9233, lng: -87.6970, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 118 },
    { name: "Green Street Smoked Meats", cuisine: "bbq", priceTier: "$$", address: "112 N Green St, West Loop, Chicago", lat: 41.8834, lng: -87.6479, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 128 },
  ],

  "denver-co-final": [
    { name: "Tamales by La Casita", cuisine: "mexican", priceTier: "$", address: "3561 Ringsby Ct, RiNo, Denver", lat: 39.7611, lng: -104.9774, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 115 },
    { name: "Sona Indian Cuisine", cuisine: "indian", priceTier: "$$", address: "1555 Blake St, LoDo, Denver", lat: 39.7525, lng: -105.0011, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 105 },
    { name: "Tag Restaurant BBQ", cuisine: "bbq", priceTier: "$$", address: "1441 Larimer St, LoDo, Denver", lat: 39.7510, lng: -105.0009, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 108 },
  ],

  "los-angeles-ca-final": [
    { name: "Water Grill LA", cuisine: "seafood", priceTier: "$$$$", address: "544 S Grand Ave, Downtown LA", lat: 34.0492, lng: -118.2565, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 148 },
    { name: "Angelini Osteria", cuisine: "italian", priceTier: "$$$", address: "7313 Beverly Blvd, Fairfax, LA", lat: 34.0743, lng: -118.3484, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 142 },
    { name: "Horse Thief BBQ", cuisine: "bbq", priceTier: "$$", address: "Old Bank District, Downtown LA", lat: 34.0503, lng: -118.2468, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 118 },
    { name: "Sage Bistro", cuisine: "vegetarian", priceTier: "$$", address: "4130 Sepulveda Blvd, Culver City", lat: 34.0034, lng: -118.4297, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 115 },
  ],

  "miami-fl-final": [
    { name: "KYU Miami", cuisine: "japanese", priceTier: "$$$", address: "251 NW 25th St, Wynwood, Miami", lat: 25.8010, lng: -80.1971, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 145 },
  ],

  "nashville-tn-final": [
    { name: "El Patron Mexican", cuisine: "mexican", priceTier: "$$", address: "2312 Gallatin Ave, East Nashville", lat: 36.1838, lng: -86.7413, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 115 },
    { name: "Martin's Bar-B-Que Joint", cuisine: "bbq", priceTier: "$", address: "410 4th Ave S, SoBro, Nashville", lat: 36.1561, lng: -86.7809, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 145 },
  ],

  "new-orleans-la-final": [
    { name: "Bacchanal Wine", cuisine: "italian", priceTier: "$$", address: "600 Poland Ave, Bywater, New Orleans", lat: 29.9633, lng: -90.0484, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 128 },
    { name: "Nirvana Indian Cuisine", cuisine: "indian", priceTier: "$$", address: "4308 Magazine St, Uptown, New Orleans", lat: 29.9192, lng: -90.1109, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 105 },
  ],

  "new-york-ny-final": [
    { name: "Tacombi Café El Presidente", cuisine: "mexican", priceTier: "$", address: "267 Elizabeth St, Nolita, NYC", lat: 40.7225, lng: -73.9941, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 138 },
    { name: "Chavela's", cuisine: "mexican", priceTier: "$$", address: "736 Franklin Ave, Crown Heights, Brooklyn", lat: 40.6708, lng: -73.9582, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 118 },
    { name: "Dinosaur Bar-B-Que", cuisine: "bbq", priceTier: "$$", address: "700 W 125th St, Harlem, NYC", lat: 40.8115, lng: -73.9565, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 138 },
    { name: "Sushi of Gari", cuisine: "sushi", priceTier: "$$$$", address: "402 E 78th St, Upper East Side, NYC", lat: 40.7739, lng: -73.9518, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 148 },
    { name: "15 East", cuisine: "sushi", priceTier: "$$$$", address: "15 E 15th St, Union Square, NYC", lat: 40.7361, lng: -73.9930, image: "https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400", initialVotes: 158 },
  ],

  "portland-or-final": [
    { name: "Southpark Seafood", cuisine: "seafood", priceTier: "$$$", address: "901 SW Salmon St, Downtown Portland", lat: 45.5192, lng: -122.6817, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 128 },
    { name: "Por Qué No?", cuisine: "mexican", priceTier: "$", address: "3524 N Mississippi Ave, Boise, Portland", lat: 45.5546, lng: -122.6694, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 135 },
  ],

  "san-francisco-ca-final": [
    { name: "Robin Restaurant", cuisine: "japanese", priceTier: "$$$", address: "620 Gough St, Hayes Valley, SF", lat: 37.7765, lng: -122.4239, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 138 },
  ],

  "seattle-wa-final": [
    { name: "Altura Restaurant", cuisine: "italian", priceTier: "$$$$", address: "617 Broadway E, Capitol Hill, Seattle", lat: 47.6218, lng: -122.3207, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 145 },
    { name: "Nishino", cuisine: "japanese", priceTier: "$$$", address: "3130 E Madison St, Madison Park, Seattle", lat: 47.6285, lng: -122.2975, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 148 },
    { name: "Shanik", cuisine: "indian", priceTier: "$$$", address: "500 Terry Ave N, South Lake Union, Seattle", lat: 47.6234, lng: -122.3363, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 118 },
    { name: "Japonessa Bar & Sushi", cuisine: "sushi", priceTier: "$$", address: "1400 1st Ave Suite B, Pike Place, Seattle", lat: 47.6087, lng: -122.3409, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 115 },
  ],

  "atlanta-ga": [
    { name: "Busy Bee Cafe", cuisine: "american", priceTier: "$", address: "810 Martin Luther King Jr Dr SW, Atlanta", lat: 33.7491, lng: -84.4132, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 145 },
    { name: "Mary Mac's Tea Room", cuisine: "american", priceTier: "$$", address: "224 Ponce de Leon Ave NE, Atlanta", lat: 33.7764, lng: -84.3760, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 138 },
    { name: "Fox Bros. Bar-B-Q", cuisine: "bbq", priceTier: "$$", address: "1238 DeKalb Ave NE, Kirkwood, Atlanta", lat: 33.7659, lng: -84.3392, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 162 },
    { name: "Community Q BBQ", cuisine: "bbq", priceTier: "$$", address: "1361 Clairmont Rd, Decatur, Atlanta", lat: 33.8037, lng: -84.3264, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 128 },
    { name: "Superica", cuisine: "mexican", priceTier: "$$", address: "99 Krog St NE, Inman Park, Atlanta", lat: 33.7537, lng: -84.3599, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 118 },
    { name: "El Tesoro", cuisine: "mexican", priceTier: "$", address: "1186 N Highland Ave NE, Atlanta", lat: 33.7807, lng: -84.3649, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 108 },
    { name: "Nakato Japanese Restaurant", cuisine: "japanese", priceTier: "$$$", address: "1776 Cheshire Bridge Rd NE, Atlanta", lat: 33.8009, lng: -84.3510, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 122 },
    { name: "BoccaLupo", cuisine: "italian", priceTier: "$$$", address: "753 Edgewood Ave NE, Inman Park, Atlanta", lat: 33.7558, lng: -84.3611, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 115 },
    { name: "Ladybird Grove & Mess Hall", cuisine: "american", priceTier: "$$", address: "684 John Wesley Dobbs Ave NE, Atlanta", lat: 33.7583, lng: -84.3763, image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400", initialVotes: 112 },
    { name: "The Optimist", cuisine: "seafood", priceTier: "$$$", address: "914 Howell Mill Rd NW, West Midtown, Atlanta", lat: 33.7840, lng: -84.4116, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 134 },
  ],

  "washington-dc": [
    { name: "Ben's Chili Bowl", cuisine: "american", priceTier: "$", address: "1213 U St NW, U Street Corridor, DC", lat: 38.9169, lng: -77.0319, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 188 },
    { name: "Old Ebbitt Grill", cuisine: "american", priceTier: "$$$", address: "675 15th St NW, Downtown, DC", lat: 38.8996, lng: -77.0341, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 155 },
    { name: "Rasika", cuisine: "indian", priceTier: "$$$", address: "633 D St NW, Penn Quarter, DC", lat: 38.8950, lng: -77.0218, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 172 },
    { name: "Minibar by José Andrés", cuisine: "american", priceTier: "$$$$", address: "855 E St NW, Penn Quarter, DC", lat: 38.8955, lng: -77.0247, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 145 },
    { name: "Maketto", cuisine: "thai", priceTier: "$$", address: "1351 H St NE, Atlas District, DC", lat: 38.8990, lng: -76.9922, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 118 },
    { name: "Sushi Taro", cuisine: "sushi", priceTier: "$$$$", address: "1503 17th St NW, Dupont Circle, DC", lat: 38.9157, lng: -77.0390, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 138 },
    { name: "Compass Rose", cuisine: "american", priceTier: "$$", address: "1346 T St NW, Logan Circle, DC", lat: 38.9189, lng: -77.0312, image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400", initialVotes: 125 },
    { name: "Tail Up Goat", cuisine: "italian", priceTier: "$$$", address: "1827 Adams Mill Rd NW, Adams Morgan, DC", lat: 38.9267, lng: -77.0408, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 132 },
    { name: "Joe's Seafood Prime Steak & Stone Crab", cuisine: "seafood", priceTier: "$$$$", address: "750 15th St NW, Downtown, DC", lat: 38.8997, lng: -77.0337, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 142 },
    { name: "Taqueria Habanero", cuisine: "mexican", priceTier: "$", address: "3710 14th St NW, Columbia Heights, DC", lat: 38.9320, lng: -77.0319, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 112 },
  ],

  "houston-tx": [
    { name: "Killen's Barbecue", cuisine: "bbq", priceTier: "$$", address: "3613 E Broadway St, Pearland, Houston", lat: 29.5512, lng: -95.2939, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 175 },
    { name: "Feges BBQ", cuisine: "bbq", priceTier: "$$", address: "3 Greenway Plaza, Greenway, Houston", lat: 29.7369, lng: -95.4502, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 148 },
    { name: "Uchi Houston", cuisine: "sushi", priceTier: "$$$$", address: "904 Westheimer Rd, Montrose, Houston", lat: 29.7433, lng: -95.4020, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 162 },
    { name: "Hugo's", cuisine: "mexican", priceTier: "$$$", address: "1600 Westheimer Rd, Montrose, Houston", lat: 29.7427, lng: -95.4086, image: "https://images.unsplash.com/photo-1551504734-5ee1c4a1479b?w=400", initialVotes: 138 },
    { name: "The Original Ninfa's", cuisine: "mexican", priceTier: "$$", address: "2704 Navigation Blvd, East End, Houston", lat: 29.7511, lng: -95.3371, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 152 },
    { name: "Xin Chao", cuisine: "chinese", priceTier: "$$", address: "2800 Kirby Dr, Upper Kirby, Houston", lat: 29.7359, lng: -95.4066, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 128 },
    { name: "Crawfish & Noodles", cuisine: "seafood", priceTier: "$$", address: "11360 Bellaire Blvd, Alief, Houston", lat: 29.7117, lng: -95.5588, image: "https://images.unsplash.com/photo-1553247407-23251ce81f59?w=400", initialVotes: 145 },
    { name: "Brennan's of Houston", cuisine: "american", priceTier: "$$$$", address: "3300 Smith St, Midtown, Houston", lat: 29.7437, lng: -95.3870, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 132 },
    { name: "Himalaya Restaurant", cuisine: "indian", priceTier: "$$", address: "6652 Southwest Fwy, Hillcroft, Houston", lat: 29.7085, lng: -95.4747, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 118 },
    { name: "Indika", cuisine: "indian", priceTier: "$$$", address: "516 Westheimer Rd, Montrose, Houston", lat: 29.7426, lng: -95.3946, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 108 },
  ],

  "philadelphia-pa": [
    { name: "Zahav", cuisine: "american", priceTier: "$$$$", address: "237 St James Pl, Society Hill, Philadelphia", lat: 39.9439, lng: -75.1460, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 192 },
    { name: "Jim's South Street", cuisine: "american", priceTier: "$", address: "400 South St, South Philly", lat: 39.9428, lng: -75.1542, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 178 },
    { name: "Vernick Food & Drink", cuisine: "american", priceTier: "$$$", address: "2031 Walnut St, Rittenhouse, Philadelphia", lat: 39.9515, lng: -75.1741, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 155 },
    { name: "Barbuzzo", cuisine: "italian", priceTier: "$$$", address: "110 S 13th St, Midtown Village, Philadelphia", lat: 39.9498, lng: -75.1589, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 138 },
    { name: "Pizzeria Beddia", cuisine: "pizza", priceTier: "$$", address: "1313 N Lee St, Fishtown, Philadelphia", lat: 39.9726, lng: -75.1283, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 162 },
    { name: "Federal Donuts & Chicken", cuisine: "american", priceTier: "$", address: "1219 S 2nd St, South Philly", lat: 39.9361, lng: -75.1473, image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400", initialVotes: 148 },
    { name: "Han Dynasty", cuisine: "chinese", priceTier: "$$", address: "108 Chestnut St, Old City, Philadelphia", lat: 39.9487, lng: -75.1447, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 125 },
    { name: "Suraya", cuisine: "american", priceTier: "$$$", address: "1528 Frankford Ave, Fishtown, Philadelphia", lat: 39.9733, lng: -75.1292, image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400", initialVotes: 132 },
    { name: "Vedge", cuisine: "vegetarian", priceTier: "$$$", address: "1221 Locust St, Washington Square, Philadelphia", lat: 39.9484, lng: -75.1597, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 118 },
    { name: "Serpico", cuisine: "japanese", priceTier: "$$$", address: "604 South St, South Philly", lat: 39.9433, lng: -75.1584, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 112 },
  ],

  "las-vegas-nv": [
    { name: "Joël Robuchon", cuisine: "american", priceTier: "$$$$", address: "3799 S Las Vegas Blvd, MGM Grand, Las Vegas", lat: 36.1024, lng: -115.1728, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 165 },
    { name: "Lotus of Siam", cuisine: "thai", priceTier: "$$", address: "953 E Sahara Ave, Las Vegas", lat: 36.1476, lng: -115.1338, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 188 },
    { name: "Raku", cuisine: "japanese", priceTier: "$$$", address: "5030 W Spring Mountain Rd, Chinatown, Las Vegas", lat: 36.1325, lng: -115.2014, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 172 },
    { name: "Estiatorio Milos", cuisine: "seafood", priceTier: "$$$$", address: "3708 Las Vegas Blvd S, Cosmopolitan, Las Vegas", lat: 36.1097, lng: -115.1729, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 145 },
    { name: "Carbone Las Vegas", cuisine: "italian", priceTier: "$$$$", address: "3708 Las Vegas Blvd S, Aria, Las Vegas", lat: 36.1071, lng: -115.1759, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 158 },
    { name: "In-N-Out Burger", cuisine: "american", priceTier: "$", address: "4888 Dean Martin Dr, Las Vegas", lat: 36.0836, lng: -115.1717, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 195 },
    { name: "Khoury's Mediterranean", cuisine: "american", priceTier: "$$", address: "4851 W Flamingo Rd, Las Vegas", lat: 36.1166, lng: -115.2056, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 118 },
    { name: "Monta Ramen", cuisine: "japanese", priceTier: "$", address: "5030 Spring Mountain Rd, Chinatown, Las Vegas", lat: 36.1324, lng: -115.2018, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 135 },
    { name: "Sparrow + Wolf", cuisine: "american", priceTier: "$$$", address: "4480 Spring Mountain Rd, Las Vegas", lat: 36.1313, lng: -115.1967, image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400", initialVotes: 128 },
    { name: "Yuzu Kaiseki", cuisine: "sushi", priceTier: "$$$$", address: "5051 Duke Ellington Blvd, Las Vegas", lat: 36.1312, lng: -115.1989, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 112 },
  ],

  "charlotte-nc": [
    { name: "Kindred", cuisine: "american", priceTier: "$$$", address: "131 N Trade St, Davidson, Charlotte", lat: 35.4994, lng: -80.8437, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 168 },
    { name: "Leah & Louise", cuisine: "american", priceTier: "$$", address: "630 Samuel Lemmons Jr Blvd, Camp North End, Charlotte", lat: 35.2444, lng: -80.8444, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 145 },
    { name: "Mac's Speed Shop", cuisine: "bbq", priceTier: "$$", address: "2511 South Blvd, Dilworth, Charlotte", lat: 35.1980, lng: -80.8470, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 162 },
    { name: "Midwood Smokehouse", cuisine: "bbq", priceTier: "$$", address: "1401 Central Ave, Plaza Midwood, Charlotte", lat: 35.2191, lng: -80.8144, image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=400", initialVotes: 148 },
    { name: "Pinky's Westside Grill", cuisine: "american", priceTier: "$", address: "1600 W Morehead St, Wilmore, Charlotte", lat: 35.2132, lng: -80.8723, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 135 },
    { name: "Noodle Bull", cuisine: "chinese", priceTier: "$$", address: "1300 Central Ave, Plaza Midwood, Charlotte", lat: 35.2185, lng: -80.8148, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 118 },
    { name: "Yafo Kitchen", cuisine: "american", priceTier: "$$", address: "1508 Montford Dr, Montford Park, Charlotte", lat: 35.2071, lng: -80.8692, image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400", initialVotes: 122 },
    { name: "Surin of Thailand", cuisine: "thai", priceTier: "$$", address: "1518 Central Ave, Plaza Midwood, Charlotte", lat: 35.2193, lng: -80.8142, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 108 },
    { name: "The Asbury", cuisine: "american", priceTier: "$$$", address: "235 N Tryon St, Uptown, Charlotte", lat: 35.2291, lng: -80.8431, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 115 },
    { name: "Haberdish", cuisine: "american", priceTier: "$$", address: "3106 N Davidson St, NoDa, Charlotte", lat: 35.2455, lng: -80.8323, image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400", initialVotes: 128 },
  ],

  "minneapolis-mn": [
    { name: "Hai Hai", cuisine: "thai", priceTier: "$$", address: "2121 University Ave NE, Minneapolis", lat: 44.9990, lng: -93.2367, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 158 },
    { name: "Spoon and Stable", cuisine: "american", priceTier: "$$$", address: "211 N 1st St, North Loop, Minneapolis", lat: 44.9868, lng: -93.2788, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 175 },
    { name: "Young Joni", cuisine: "pizza", priceTier: "$$", address: "165 13th Ave NE, Northeast Minneapolis", lat: 44.9958, lng: -93.2535, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 148 },
    { name: "Brasa Rotisserie", cuisine: "american", priceTier: "$$", address: "600 E Hennepin Ave, Northeast Minneapolis", lat: 44.9879, lng: -93.2561, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 138 },
    { name: "Al's Breakfast", cuisine: "american", priceTier: "$", address: "413 14th Ave SE, Dinkytown, Minneapolis", lat: 44.9760, lng: -93.2362, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400", initialVotes: 165 },
    { name: "World Street Kitchen", cuisine: "american", priceTier: "$", address: "2743 Lyndale Ave S, Lyn-Lake, Minneapolis", lat: 44.9494, lng: -93.2879, image: "https://images.unsplash.com/photo-1512152272829-e3139592d56f?w=400", initialVotes: 128 },
    { name: "Butcher & the Boar", cuisine: "bbq", priceTier: "$$$", address: "1121 Hennepin Ave, Downtown Minneapolis", lat: 44.9741, lng: -93.2802, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 142 },
    { name: "Quang Restaurant", cuisine: "chinese", priceTier: "$", address: "2719 Nicollet Ave, Eat Street, Minneapolis", lat: 44.9535, lng: -93.2838, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 118 },
    { name: "Tilia", cuisine: "american", priceTier: "$$", address: "2726 W 43rd St, Linden Hills, Minneapolis", lat: 44.9181, lng: -93.3231, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 108 },
    { name: "Surly Brewing Co.", cuisine: "american", priceTier: "$$", address: "520 Malcolm Ave SE, Minneapolis", lat: 44.9682, lng: -93.2261, image: "https://images.unsplash.com/photo-1562967914-608f82629710?w=400", initialVotes: 132 },
  ],

  "phoenix-az": [
    { name: "Pizzeria Bianco", cuisine: "pizza", priceTier: "$$", address: "623 E Adams St, Heritage Square, Phoenix", lat: 33.4480, lng: -112.0686, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=400", initialVotes: 195 },
    { name: "Hana Japanese Eatery", cuisine: "japanese", priceTier: "$$", address: "5524 N 7th Ave, Melrose, Phoenix", lat: 33.5213, lng: -112.0795, image: "https://images.unsplash.com/photo-1545496271-8d466483e568?w=400", initialVotes: 162 },
    { name: "Barrio Café", cuisine: "mexican", priceTier: "$$", address: "2814 N 16th St, Midtown, Phoenix", lat: 33.4854, lng: -112.0565, image: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=400", initialVotes: 178 },
    { name: "Obon Sushi", cuisine: "sushi", priceTier: "$$", address: "11 W Washington St, Downtown Phoenix", lat: 33.4484, lng: -112.0748, image: "https://images.unsplash.com/photo-1617196034183-421b4040ed20?w=400", initialVotes: 138 },
    { name: "Kai Restaurant", cuisine: "american", priceTier: "$$$$", address: "5594 W Wild Horse Pass Blvd, Gila River, Phoenix", lat: 33.3041, lng: -111.9743, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 145 },
    { name: "Fate Kitchen & Bar", cuisine: "american", priceTier: "$$$", address: "128 E Pierce St, Roosevelt Row, Phoenix", lat: 33.4604, lng: -112.0717, image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400", initialVotes: 118 },
    { name: "Little Miss BBQ", cuisine: "bbq", priceTier: "$", address: "4301 E University Dr, South Mountain, Phoenix", lat: 33.4230, lng: -111.9990, image: "https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=400", initialVotes: 188 },
    { name: "Nicky V's Neighborhood Pizzeria", cuisine: "pizza", priceTier: "$", address: "1101 N 24th St, East Phoenix", lat: 33.4620, lng: -112.0302, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=400", initialVotes: 128 },
    { name: "Quiessence at the Farm", cuisine: "american", priceTier: "$$$$", address: "6106 S 32nd St, South Mountain, Phoenix", lat: 33.3700, lng: -112.0170, image: "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400", initialVotes: 112 },
    { name: "Tratto", cuisine: "italian", priceTier: "$$$", address: "1502 E Camelback Rd, Uptown, Phoenix", lat: 33.5099, lng: -112.0477, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 122 },
  ],

  "austin-tx-extras": [
    // Chinese
    { name: "Din Ho Chinese BBQ", cuisine: "chinese", priceTier: "$", address: "8557 Research Blvd, Austin", lat: 30.3691, lng: -97.7215, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 115 },
    { name: "First Chinese BBQ", cuisine: "chinese", priceTier: "$", address: "10901 N Lamar Blvd, Austin", lat: 30.3853, lng: -97.7145, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400", initialVotes: 108 },
    { name: "Chinatown Restaurant", cuisine: "chinese", priceTier: "$$", address: "3407 Greystone Dr, Austin", lat: 30.3529, lng: -97.7449, image: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400", initialVotes: 95 },
    // Thai
    { name: "Madam Mam's", cuisine: "thai", priceTier: "$", address: "2514 Guadalupe St, University, Austin", lat: 30.2891, lng: -97.7424, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 128 },
    { name: "Thai Fresh", cuisine: "thai", priceTier: "$$", address: "909 W Mary St, Bouldin Creek, Austin", lat: 30.2540, lng: -97.7595, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 118 },
    { name: "Titaya's Thai Cuisine", cuisine: "thai", priceTier: "$$", address: "5501 N Lamar Blvd, North Loop, Austin", lat: 30.3159, lng: -97.7219, image: "https://images.unsplash.com/photo-1562565652-a0d8f0c59eb4?w=400", initialVotes: 108 },
    { name: "Thai Passion", cuisine: "thai", priceTier: "$$", address: "620 Congress Ave, Downtown Austin", lat: 30.2672, lng: -97.7434, image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400", initialVotes: 95 },
    // Italian
    { name: "Uchi", cuisine: "italian", priceTier: "$$$", address: "801 S Lamar Blvd, Bouldin Creek, Austin", lat: 30.2573, lng: -97.7621, image: "https://images.unsplash.com/photo-1498579150354-977475b7ea0b?w=400", initialVotes: 115 },
    { name: "Bufalina", cuisine: "italian", priceTier: "$$", address: "1519 E Cesar Chavez St, East Austin", lat: 30.2530, lng: -97.7241, image: "https://images.unsplash.com/photo-1551183053-bf91a1d81141?w=400", initialVotes: 108 },
    { name: "Italic", cuisine: "italian", priceTier: "$$$", address: "1001 E 6th St, East Austin", lat: 30.2616, lng: -97.7297, image: "https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=400", initialVotes: 98 },
    // Indian
    { name: "Clay Pit", cuisine: "indian", priceTier: "$$$", address: "1601 Guadalupe St, Downtown Austin", lat: 30.2787, lng: -97.7437, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 115 },
    { name: "G'raj Mahal", cuisine: "indian", priceTier: "$$", address: "73 Rainey St, Rainey, Austin", lat: 30.2571, lng: -97.7384, image: "https://images.unsplash.com/photo-1574653853027-5382a3d23a15?w=400", initialVotes: 105 },
    { name: "Bombay Dhaba", cuisine: "indian", priceTier: "$", address: "6507 N Lamar Blvd, North Loop, Austin", lat: 30.3252, lng: -97.7200, image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=400", initialVotes: 92 },
    // Seafood
    { name: "Perla's Seafood & Oyster Bar", cuisine: "seafood", priceTier: "$$$", address: "1400 S Congress Ave, South Congress, Austin", lat: 30.2491, lng: -97.7511, image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?w=400", initialVotes: 128 },
    { name: "Clark's Oyster Bar", cuisine: "seafood", priceTier: "$$$", address: "1200 W 6th St, Clarksville, Austin", lat: 30.2755, lng: -97.7565, image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=400", initialVotes: 115 },
    { name: "Parkside", cuisine: "seafood", priceTier: "$$$", address: "301 E 6th St, Downtown Austin", lat: 30.2650, lng: -97.7399, image: "https://images.unsplash.com/photo-1551248429-40975aa4de74?w=400", initialVotes: 108 },
    // Vegetarian
    { name: "Bouldin Creek Café", cuisine: "vegetarian", priceTier: "$", address: "1900 S 1st St, Bouldin Creek, Austin", lat: 30.2506, lng: -97.7581, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 138 },
    { name: "Counter Culture", cuisine: "vegetarian", priceTier: "$$", address: "2337 E Cesar Chavez St, East Austin", lat: 30.2528, lng: -97.7190, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 118 },
    { name: "Citizen Eatery", cuisine: "vegetarian", priceTier: "$$", address: "509 Pressler St, West Campus, Austin", lat: 30.2888, lng: -97.7497, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400", initialVotes: 105 },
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

    // Merge ALL arrays for this city: base + any "-extras", "-extras2", "-gap-fill", etc.
    const cityRestaurants = Object.keys(RESTAURANTS)
      .filter(k => k === city.slug || k.startsWith(`${city.slug}-`))
      .flatMap(k => RESTAURANTS[k]);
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

    // Create PowerRanks per cuisine and seed scores
    for (const [cuisine] of cuisineGroups.entries()) {
      // Get or create power rank for this cuisine/locality
      const existingRanks = await storage.getHungryPowerRanks(locality.id, cuisine);
      let rank: any;
      if (existingRanks.length > 0) {
        rank = existingRanks[0];
      } else {
        const cuisineLabel = cuisine.charAt(0).toUpperCase() + cuisine.slice(1);
        rank = await storage.createHungryPowerRank({
          localityId: locality.id,
          cuisine,
          title: `Best ${cuisineLabel} in ${city.name.split(",")[0]}`,
          isLive: true,
        });
        rankCount++;
      }

      // Get new venues for this cuisine that don't already have a score row
      const newVenuesForCuisine = newVenues
        .filter((nv) => nv.def.cuisine === cuisine)
        .map((nv) => ({ id: nv.venue.id, votes: nv.def.initialVotes || 50 }));

      if (newVenuesForCuisine.length === 0) continue;

      // Check which venues already have scores to avoid duplicates
      const existingScores = await db.select({ venueId: hungryVenueScores.venueId })
        .from(hungryVenueScores)
        .where(eq(hungryVenueScores.powerRankId, rank.id));
      const scoredVenueIds = new Set(existingScores.map((s) => s.venueId));

      const unscoredVenues = newVenuesForCuisine.filter((v) => !scoredVenueIds.has(v.id));
      if (unscoredVenues.length === 0) continue;

      // Bulk insert scores sorted by initialVotes (higher = better rank)
      const sorted = [...unscoredVenues].sort((a, b) => b.votes - a.votes);
      const existingRankOffset = scoredVenueIds.size;

      await db.insert(hungryVenueScores).values(
        sorted.map((v, idx) => ({
          powerRankId: rank.id,
          venueId: v.id,
          points: v.votes * (sorted.length - idx),
          votes: Math.round(v.votes * 0.9),
          rank: existingRankOffset + idx + 1,
        }))
      );

      // Update ballot count on the power rank
      const newTotalBallots = (rank.totalBallots || 0) + Math.round(sorted[0].votes / 3);
      await db.update(hungryPowerRanks)
        .set({ totalBallots: newTotalBallots, updatedAt: new Date() })
        .where(eq(hungryPowerRanks.id, rank.id));
    }
  }

  console.log(`🎉 FEED ME seed complete:`);
  console.log(`   ${localityCount} new cities`);
  console.log(`   ${venueCount} new restaurants`);
  console.log(`   ${rankCount} new PowerRanks`);

  return { localityCount, venueCount, rankCount };
}
