import type {
  DhakaArea,
  RawCharger,
  RawFault,
  RawGridPulseDataset,
  RawSession,
  RawStation,
  RawTicket,
} from "../types/gridpulse";

// Deterministic mulberry32 PRNG so dataset is identical across renders & builds
function createRng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const SNAPSHOT_ISO = "2026-12-24T08:30:00+06:00";
export const SNAPSHOT_MS = Date.parse(SNAPSHOT_ISO);
export const DHAKA_OFFSET_MS = 6 * 60 * 60 * 1000;

export const TECHNICIAN_POOL = [
  "Rafiqul Islam",
  "Tanvir Ahmed",
  "Sadia Rahman",
  "Mehedi Hasan",
  "Nusrat Jahan",
  "Kamrul Hossain",
];

const STATION_SEEDS: Array<{
  id: string;
  name: string;
  area: DhakaArea;
  address: string;
  siteType: RawStation["siteType"];
  mapX: number;
  mapY: number;
  gridFeeder: string;
  tariff: number;
  connectors: Array<{ type: "CCS2" | "CHAdeMO" | "Type-2"; kw: number }>;
  demandProfile: number; // 0.3 (underutilized) to 1.48 (hotspot)
}> = [
  // GULSHAN (6 stations)
  {
    id: "DHK-GUL-01",
    name: "Gulshan-1 Circle Hub",
    area: "Gulshan",
    address: "Plot 12, Road 132, Gulshan-1",
    siteType: "Commercial Hub",
    mapX: 62,
    mapY: 44,
    gridFeeder: "DESCO-GUL-F4",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 120 },
      { type: "CHAdeMO", kw: 50 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.48,
  },
  {
    id: "DHK-GUL-02",
    name: "Gulshan Avenue Plaza",
    area: "Gulshan",
    address: "House 45, Gulshan Avenue, Gulshan-2",
    siteType: "Commercial Hub",
    mapX: 65,
    mapY: 36,
    gridFeeder: "DESCO-GUL-F2",
    tariff: 28,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 90 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.38,
  },
  {
    id: "DHK-GUL-03",
    name: "Pink City Basement",
    area: "Gulshan",
    address: "Road 103, Gulshan-2",
    siteType: "Retail Plaza",
    mapX: 61,
    mapY: 32,
    gridFeeder: "DESCO-GUL-F1",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.05,
  },
  {
    id: "DHK-GUL-04",
    name: "Baridhara Diplomatic Gate",
    area: "Gulshan",
    address: "UN Road Edge, Gulshan North",
    siteType: "Residential",
    mapX: 69,
    mapY: 33,
    gridFeeder: "DESCO-BAR-F3",
    tariff: 24,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.72,
  },
  {
    id: "DHK-GUL-05",
    name: "Police Plaza Concord",
    area: "Gulshan",
    address: "Hatirjheel Link, Gulshan-1",
    siteType: "Retail Plaza",
    mapX: 59,
    mapY: 48,
    gridFeeder: "DESCO-GUL-F6",
    tariff: 27,
    connectors: [
      { type: "CCS2", kw: 90 },
      { type: "CCS2", kw: 60 },
      { type: "CHAdeMO", kw: 50 },
    ],
    demandProfile: 1.24,
  },
  {
    id: "DHK-GUL-06",
    name: "Road 71 Lakeview Bay",
    area: "Gulshan",
    address: "Road 71, Gulshan-2",
    siteType: "Residential",
    mapX: 67,
    mapY: 41,
    gridFeeder: "DESCO-GUL-F5",
    tariff: 25,
    connectors: [
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "CCS2", kw: 60 },
    ],
    demandProfile: 0.42,
  },

  // BANANI (5 stations)
  {
    id: "DHK-BAN-01",
    name: "Banani Road 11 Hub",
    area: "Banani",
    address: "Block F, Road 11, Banani",
    siteType: "Retail Plaza",
    mapX: 52,
    mapY: 38,
    gridFeeder: "DESCO-BAN-F1",
    tariff: 27,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 90 },
      { type: "CHAdeMO", kw: 50 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.44,
  },
  {
    id: "DHK-BAN-02",
    name: "Kamal Ataturk Tower",
    area: "Banani",
    address: "42 Kamal Ataturk Ave",
    siteType: "Commercial Hub",
    mapX: 55,
    mapY: 35,
    gridFeeder: "DESCO-BAN-F2",
    tariff: 28,
    connectors: [
      { type: "CCS2", kw: 90 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.18,
  },
  {
    id: "DHK-BAN-03",
    name: "Banani DOHS Annex",
    area: "Banani",
    address: "Road 4, Banani DOHS",
    siteType: "Residential",
    mapX: 46,
    mapY: 34,
    gridFeeder: "DESCO-BAN-F5",
    tariff: 23,
    connectors: [
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "CCS2", kw: 60 },
    ],
    demandProfile: 0.65,
  },
  {
    id: "DHK-BAN-04",
    name: "Chairman Bari Corridor",
    area: "Banani",
    address: "Airport Rd Service Lane, Banani",
    siteType: "Highway Corridor",
    mapX: 49,
    mapY: 42,
    gridFeeder: "DESCO-BAN-F3",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 120 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.32,
  },
  {
    id: "DHK-BAN-05",
    name: "Block K Quiet Lot",
    area: "Banani",
    address: "Road 27, Block K, Banani",
    siteType: "Residential",
    mapX: 56,
    mapY: 42,
    gridFeeder: "DESCO-BAN-F4",
    tariff: 24,
    connectors: [
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "CCS2", kw: 60 },
    ],
    demandProfile: 0.34,
  },

  // DHANMONDI (5 stations)
  {
    id: "DHK-DHN-01",
    name: "Dhanmondi 27 Transit",
    area: "Dhanmondi",
    address: "Mirpur Road, Dhanmondi 27",
    siteType: "Highway Corridor",
    mapX: 35,
    mapY: 63,
    gridFeeder: "DPDC-DHN-F2",
    tariff: 25,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 90 },
      { type: "CHAdeMO", kw: 50 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.35,
  },
  {
    id: "DHK-DHN-02",
    name: "Rabindra Sarobar Edge",
    area: "Dhanmondi",
    address: "Road 8A, Dhanmondi",
    siteType: "Retail Plaza",
    mapX: 40,
    mapY: 69,
    gridFeeder: "DPDC-DHN-F1",
    tariff: 24,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.02,
  },
  {
    id: "DHK-DHN-03",
    name: "Satmasjid Plaza Fast Hub",
    area: "Dhanmondi",
    address: "House 74, Satmasjid Road",
    siteType: "Commercial Hub",
    mapX: 31,
    mapY: 68,
    gridFeeder: "DPDC-DHN-F4",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 60 },
      { type: "CHAdeMO", kw: 50 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.21,
  },
  {
    id: "DHK-DHN-04",
    name: "Shankar Corner Bay",
    area: "Dhanmondi",
    address: "Road 19, West Dhanmondi",
    siteType: "Residential",
    mapX: 28,
    mapY: 64,
    gridFeeder: "DPDC-DHN-F3",
    tariff: 22,
    connectors: [
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "CCS2", kw: 60 },
    ],
    demandProfile: 0.61,
  },
  {
    id: "DHK-DHN-05",
    name: "Jigatola Market Deck",
    area: "Dhanmondi",
    address: "Jigatola Bus Stand Link",
    siteType: "Retail Plaza",
    mapX: 34,
    mapY: 74,
    gridFeeder: "DPDC-DHN-F5",
    tariff: 24,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.88,
  },

  // UTTARA (6 stations)
  {
    id: "DHK-UTT-01",
    name: "Airport Road Express",
    area: "Uttara",
    address: "Jasimuddin Ave, Sector 3, Uttara",
    siteType: "Highway Corridor",
    mapX: 48,
    mapY: 16,
    gridFeeder: "DESCO-UTT-F1",
    tariff: 27,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 120 },
      { type: "CHAdeMO", kw: 50 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.46,
  },
  {
    id: "DHK-UTT-02",
    name: "Sector 7 Mascot Plaza",
    area: "Uttara",
    address: "Sonargaon Janapath, Sector 7",
    siteType: "Retail Plaza",
    mapX: 44,
    mapY: 12,
    gridFeeder: "DESCO-UTT-F2",
    tariff: 25,
    connectors: [
      { type: "CCS2", kw: 90 },
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.15,
  },
  {
    id: "DHK-UTT-03",
    name: "House Building Interchange",
    area: "Uttara",
    address: "Dhaka-Mymensingh Hwy, Sector 6",
    siteType: "Highway Corridor",
    mapX: 52,
    mapY: 11,
    gridFeeder: "DESCO-UTT-F3",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.09,
  },
  {
    id: "DHK-UTT-04",
    name: "Diabari Metro Park & Ride",
    area: "Uttara",
    address: "MRT Line-6 Terminal, Uttara North",
    siteType: "Transit Depot",
    mapX: 34,
    mapY: 10,
    gridFeeder: "DESCO-UTT-F7",
    tariff: 22,
    connectors: [
      { type: "CCS2", kw: 90 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.78,
  },
  {
    id: "DHK-UTT-05",
    name: "Sector 11 Sonargaon West",
    area: "Uttara",
    address: "Garib-e-Nawaz Ave, Sector 11",
    siteType: "Residential",
    mapX: 39,
    mapY: 16,
    gridFeeder: "DESCO-UTT-F4",
    tariff: 23,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.67,
  },
  {
    id: "DHK-UTT-06",
    name: "Sector 12 Zamzam Side",
    area: "Uttara",
    address: "Road 18, Sector 12, Uttara",
    siteType: "Residential",
    mapX: 32,
    mapY: 17,
    gridFeeder: "DESCO-UTT-F6",
    tariff: 23,
    connectors: [
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "CCS2", kw: 60 },
    ],
    demandProfile: 0.31,
  },

  // MIRPUR (5 stations)
  {
    id: "DHK-MIR-01",
    name: "Mirpur 10 Metro Plaza",
    area: "Mirpur",
    address: "Begum Rokeya Sarani, Mirpur 10",
    siteType: "Transit Depot",
    mapX: 28,
    mapY: 36,
    gridFeeder: "DESCO-MIR-F1",
    tariff: 23,
    connectors: [
      { type: "CCS2", kw: 90 },
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.08,
  },
  {
    id: "DHK-MIR-02",
    name: "Mirpur 12 Pallabi Hub",
    area: "Mirpur",
    address: "Pallabi Main Road, Mirpur 12",
    siteType: "Transit Depot",
    mapX: 26,
    mapY: 26,
    gridFeeder: "DESCO-MIR-F3",
    tariff: 22,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.84,
  },
  {
    id: "DHK-MIR-03",
    name: "Agargaon Tech Zone",
    area: "Mirpur",
    address: "IDB Bhaban Link, Sher-e-Bangla Nagar",
    siteType: "Commercial Hub",
    mapX: 33,
    mapY: 46,
    gridFeeder: "DESCO-MIR-F2",
    tariff: 24,
    connectors: [
      { type: "CCS2", kw: 90 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.96,
  },
  {
    id: "DHK-MIR-04",
    name: "Mirpur 1 Sony Square",
    area: "Mirpur",
    address: "Zoo Road Corner, Mirpur 1",
    siteType: "Retail Plaza",
    mapX: 20,
    mapY: 41,
    gridFeeder: "DESCO-MIR-F5",
    tariff: 23,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.71,
  },
  {
    id: "DHK-MIR-05",
    name: "Mirpur 14 Vashantek Depot",
    area: "Mirpur",
    address: "Section 14 Industrial Lot",
    siteType: "Transit Depot",
    mapX: 36,
    mapY: 32,
    gridFeeder: "DESCO-MIR-F6",
    tariff: 21,
    connectors: [
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "CCS2", kw: 60 },
    ],
    demandProfile: 0.28,
  },

  // MOTIJHEEL (4 stations)
  {
    id: "DHK-MOT-01",
    name: "Shapla Chattar Fleet Hub",
    area: "Motijheel",
    address: "18 Motijheel C/A",
    siteType: "Commercial Hub",
    mapX: 59,
    mapY: 84,
    gridFeeder: "DPDC-MOT-F1",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 90 },
      { type: "CHAdeMO", kw: 50 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.29,
  },
  {
    id: "DHK-MOT-02",
    name: "Dilkusha Tower Bay",
    area: "Motijheel",
    address: "29 Dilkusha Commercial Area",
    siteType: "Commercial Hub",
    mapX: 64,
    mapY: 87,
    gridFeeder: "DPDC-MOT-F3",
    tariff: 25,
    connectors: [
      { type: "CCS2", kw: 90 },
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.12,
  },
  {
    id: "DHK-MOT-03",
    name: "Kamalapur Station Lot",
    area: "Motijheel",
    address: "Rail Station North Gate",
    siteType: "Transit Depot",
    mapX: 69,
    mapY: 80,
    gridFeeder: "DPDC-MOT-F4",
    tariff: 23,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.76,
  },
  {
    id: "DHK-MOT-04",
    name: "Paltan Bijoynagar Deck",
    area: "Motijheel",
    address: "VIP Road, Naya Paltan",
    siteType: "Retail Plaza",
    mapX: 55,
    mapY: 78,
    gridFeeder: "DPDC-MOT-F2",
    tariff: 24,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.89,
  },

  // MOHAKHALI (4 stations)
  {
    id: "DHK-MOH-01",
    name: "Mohakhali Flyover Hub",
    area: "Mohakhali",
    address: "Bir Uttam AK Khandakar Rd",
    siteType: "Highway Corridor",
    mapX: 48,
    mapY: 50,
    gridFeeder: "DESCO-MOH-F1",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 90 },
      { type: "CHAdeMO", kw: 50 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.41,
  },
  {
    id: "DHK-MOH-02",
    name: "Tejgaon Industrial Depot",
    area: "Mohakhali",
    address: "Nabisco Link Rd, Tejgaon I/A",
    siteType: "Transit Depot",
    mapX: 45,
    mapY: 57,
    gridFeeder: "DPDC-TEJ-F2",
    tariff: 23,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.04,
  },
  {
    id: "DHK-MOH-03",
    name: "SKS Tower Basement",
    area: "Mohakhali",
    address: "7 VIP Road, Mohakhali",
    siteType: "Commercial Hub",
    mapX: 52,
    mapY: 53,
    gridFeeder: "DESCO-MOH-F3",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.91,
  },
  {
    id: "DHK-MOH-04",
    name: "Niketan South Gate",
    area: "Mohakhali",
    address: "Road 1, Block A, Niketan",
    siteType: "Residential",
    mapX: 55,
    mapY: 58,
    gridFeeder: "DESCO-MOH-F4",
    tariff: 24,
    connectors: [
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "CCS2", kw: 60 },
    ],
    demandProfile: 0.45,
  },

  // BASHUNDHARA (5 stations)
  {
    id: "DHK-BAS-01",
    name: "Jamuna Future Park West",
    area: "Bashundhara",
    address: "Pragati Sarani, Kuril",
    siteType: "Retail Plaza",
    mapX: 73,
    mapY: 26,
    gridFeeder: "DESCO-BAS-F1",
    tariff: 26,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 90 },
      { type: "CHAdeMO", kw: 50 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.33,
  },
  {
    id: "DHK-BAS-02",
    name: "Evercare Medical Plaza",
    area: "Bashundhara",
    address: "Block E, Bashundhara R/A",
    siteType: "Commercial Hub",
    mapX: 81,
    mapY: 31,
    gridFeeder: "DESCO-BAS-F2",
    tariff: 25,
    connectors: [
      { type: "CCS2", kw: 90 },
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 1.07,
  },
  {
    id: "DHK-BAS-03",
    name: "Bashundhara Block D Hub",
    area: "Bashundhara",
    address: "Road 9, Block D, Bashundhara",
    siteType: "Residential",
    mapX: 78,
    mapY: 23,
    gridFeeder: "DESCO-BAS-F3",
    tariff: 24,
    connectors: [
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.68,
  },
  {
    id: "DHK-BAS-04",
    name: "300 Feet Purbachal Entry",
    area: "Bashundhara",
    address: "Purbachal Express Link, Kuril",
    siteType: "Highway Corridor",
    mapX: 85,
    mapY: 19,
    gridFeeder: "DESCO-BAS-F5",
    tariff: 25,
    connectors: [
      { type: "CCS2", kw: 120 },
      { type: "CCS2", kw: 60 },
      { type: "Type-2", kw: 22 },
    ],
    demandProfile: 0.94,
  },
  {
    id: "DHK-BAS-05",
    name: "Gate 3 Annex Lot",
    area: "Bashundhara",
    address: "Block G Outer Ring, Bashundhara",
    siteType: "Residential",
    mapX: 86,
    mapY: 36,
    gridFeeder: "DESCO-BAS-F6",
    tariff: 22,
    connectors: [
      { type: "Type-2", kw: 22 },
      { type: "Type-2", kw: 22 },
      { type: "CCS2", kw: 60 },
    ],
    demandProfile: 0.25,
  },
];

function hoursAgoIso(hoursAgo: number): string {
  return new Date(SNAPSHOT_MS - hoursAgo * 3600_000).toISOString();
}

function minutesAgoIso(minutesAgo: number): string {
  return new Date(SNAPSHOT_MS - minutesAgo * 60_000).toISOString();
}

function dhakaHourAndDay(ms: number): { hour: number; dayOfWeek: number } {
  const d = new Date(ms + DHAKA_OFFSET_MS);
  return { hour: d.getUTCHours(), dayOfWeek: d.getUTCDay() };
}

export function generateRawGridPulseDataset(): RawGridPulseDataset {
  const rng = createRng(20261224);

  const stations: RawStation[] = STATION_SEEDS.map((s, idx) => ({
    id: s.id,
    name: s.name,
    area: s.area,
    address: s.address,
    siteType: s.siteType,
    mapX: s.mapX,
    mapY: s.mapY,
    gridFeeder: s.gridFeeder,
    commissionedDate: `202${4 + (idx % 2)}-${String(((idx * 3) % 11) + 1).padStart(2, "0")}-${String((idx % 24) + 1).padStart(2, "0")}`,
    tariffBdtPerKwh: s.tariff,
    demandProfile: s.demandProfile,
  }));

  // Build physical chargers
  const chargers: RawCharger[] = [];
  const stationChargersMap = new Map<string, RawCharger[]>();

  STATION_SEEDS.forEach((s) => {
    const list: RawCharger[] = s.connectors.map((conn, i) => {
      const chg: RawCharger = {
        id: `${s.id}-C${i + 1}`,
        stationId: s.id,
        label: `${conn.type} #${i + 1}`,
        connectorType: conn.type,
        maxKw: conn.kw,
        status: "available",
        lastHeartbeat: minutesAgoIso(1 + Math.floor(rng() * 8)),
        firmwareVersion: conn.type === "Type-2" ? "v2.4.1" : "v3.8.2",
        installDate: "2024-09-12",
      };
      chargers.push(chg);
      return chg;
    });
    stationChargersMap.set(s.id, list);
  });

  // Helper to get charger
  const getChg = (stationId: string, num1Based: number) =>
    chargers.find((c) => c.id === `${stationId}-C${num1Based}`)!;

  // Set realistic morning live statuses (4 critical stations, 6 warning stations, others active/available)
  // Critical 1: DHK-GUL-02 (Gulshan Avenue Plaza) - DC CCS2 #1 faulted overcurrent 14.2h, #2 offline
  getChg("DHK-GUL-02", 1).status = "faulted";
  getChg("DHK-GUL-02", 1).lastHeartbeat = hoursAgoIso(14.2);
  getChg("DHK-GUL-02", 2).status = "offline";
  getChg("DHK-GUL-02", 2).lastHeartbeat = hoursAgoIso(11.8);
  getChg("DHK-GUL-02", 3).status = "charging";

  // Critical 2: DHK-UTT-01 (Airport Road Express) - 2 fast bays down, high-demand corridor!
  getChg("DHK-UTT-01", 1).status = "offline";
  getChg("DHK-UTT-01", 1).lastHeartbeat = hoursAgoIso(9.5);
  getChg("DHK-UTT-01", 2).status = "faulted";
  getChg("DHK-UTT-01", 2).lastHeartbeat = hoursAgoIso(8.1);
  getChg("DHK-UTT-01", 3).status = "charging";
  getChg("DHK-UTT-01", 4).status = "charging";

  // Critical 3: DHK-MOT-02 (Dilkusha Tower Bay) - repeat ground fault, 19.5h downtime!
  getChg("DHK-MOT-02", 1).status = "faulted";
  getChg("DHK-MOT-02", 1).lastHeartbeat = hoursAgoIso(19.5);
  getChg("DHK-MOT-02", 2).status = "faulted";
  getChg("DHK-MOT-02", 2).lastHeartbeat = hoursAgoIso(7.4);

  // Critical 4: DHK-DHN-03 (Satmasjid Plaza Fast Hub) - faulted CCS2 + stale heartbeat masquerading as "available"!
  getChg("DHK-DHN-03", 1).status = "faulted";
  getChg("DHK-DHN-03", 1).lastHeartbeat = hoursAgoIso(12.6);
  // Intentional Anomaly: marked "available" but heartbeat stale 10.2h!
  getChg("DHK-DHN-03", 2).status = "available";
  getChg("DHK-DHN-03", 2).lastHeartbeat = hoursAgoIso(10.2);
  getChg("DHK-DHN-03", 3).status = "charging";

  // Warning stations (6 stations)
  getChg("DHK-BAN-01", 3).status = "faulted"; // CHAdeMO connector lock stuck
  getChg("DHK-BAN-01", 3).lastHeartbeat = hoursAgoIso(4.5);
  getChg("DHK-BAN-01", 1).status = "charging";
  getChg("DHK-BAN-01", 2).status = "charging";

  getChg("DHK-MOH-01", 2).status = "available"; // STALE HEARTBEAT ANOMALY (8.9h)
  getChg("DHK-MOH-01", 2).lastHeartbeat = hoursAgoIso(8.9);
  getChg("DHK-MOH-01", 1).status = "charging";

  getChg("DHK-BAS-01", 4).status = "maintenance";
  getChg("DHK-BAS-01", 4).lastHeartbeat = hoursAgoIso(2.3);
  getChg("DHK-BAS-01", 1).status = "charging";

  getChg("DHK-MIR-01", 1).status = "faulted"; // AC voltage sag
  getChg("DHK-MIR-01", 1).lastHeartbeat = hoursAgoIso(5.2);

  getChg("DHK-GUL-05", 2).status = "available"; // STALE HEARTBEAT ANOMALY (11.1h)
  getChg("DHK-GUL-05", 2).lastHeartbeat = hoursAgoIso(11.1);
  getChg("DHK-GUL-05", 1).status = "charging";

  getChg("DHK-MOT-04", 1).status = "available"; // STALE HEARTBEAT ANOMALY (7.3h)
  getChg("DHK-MOT-04", 1).lastHeartbeat = hoursAgoIso(7.3);

  // Assign realistic morning charging activity across healthy bays
  STATION_SEEDS.forEach((s) => {
    const chgs = stationChargersMap.get(s.id) ?? [];
    chgs.forEach((c) => {
      if (c.status === "available" && Date.parse(c.lastHeartbeat) > SNAPSHOT_MS - 3600_000) {
        const activeProb = Math.min(0.68, s.demandProfile * 0.36);
        if (rng() < activeProb) {
          c.status = "charging";
        }
      }
    });
  });

  // Active & historical faults
  const faults: RawFault[] = [
    {
      id: "FLT-4101",
      stationId: "DHK-GUL-02",
      chargerId: "DHK-GUL-02-C1",
      code: "E-OC-204",
      title: "DC Overcurrent Trip",
      severity: "critical",
      startedAt: hoursAgoIso(14.2),
      resolvedAt: null,
      description: "IGBT protection latched at 268A during fast ramp-up. Bay auto-isolated.",
    },
    {
      id: "FLT-4102",
      stationId: "DHK-GUL-02",
      chargerId: "DHK-GUL-02-C2",
      code: "E-COM-109",
      title: "OCPP Backhaul Loss",
      severity: "major",
      startedAt: hoursAgoIso(11.8),
      resolvedAt: null,
      description: "4G modem lost carrier heartbeat; local NFC auth unavailable.",
    },
    {
      id: "FLT-4103",
      stationId: "DHK-UTT-01",
      chargerId: "DHK-UTT-01-C1",
      code: "E-PWR-311",
      title: "Rectifier Module Offline",
      severity: "critical",
      startedAt: hoursAgoIso(9.5),
      resolvedAt: null,
      description: "DESCO feeder phase-B dip tripped dual 60kW power stack.",
    },
    {
      id: "FLT-4104",
      stationId: "DHK-UTT-01",
      chargerId: "DHK-UTT-01-C2",
      code: "E-THM-402",
      title: "Cooling Loop Thermal Fault",
      severity: "critical",
      startedAt: hoursAgoIso(8.1),
      resolvedAt: null,
      description: "Liquid-cooled cable exceeded 68°C threshold; derated to stop.",
    },
    {
      id: "FLT-4105",
      stationId: "DHK-MOT-02",
      chargerId: "DHK-MOT-02-C1",
      code: "E-GND-501",
      title: "Repeat Earth Leakage Fault",
      severity: "critical",
      startedAt: hoursAgoIso(19.5),
      resolvedAt: null,
      description: "3rd RCD trip in 72 hours. Moisture suspected in plinth junction box.",
    },
    {
      id: "FLT-4106",
      stationId: "DHK-MOT-02",
      chargerId: "DHK-MOT-02-C2",
      code: "E-INS-512",
      title: "Insulation Resistance Low",
      severity: "major",
      startedAt: hoursAgoIso(7.4),
      resolvedAt: null,
      description: "IMD measured 140 kOhm (< 500 kOhm spec) prior to cable pre-charge.",
    },
    {
      id: "FLT-4107",
      stationId: "DHK-DHN-03",
      chargerId: "DHK-DHN-03-C1",
      code: "E-PLC-220",
      title: "CCS2 Handshake Timeout",
      severity: "critical",
      startedAt: hoursAgoIso(12.6),
      resolvedAt: null,
      description: "ISO 15118 modem unresponsive; drivers unable to initiate DC session.",
    },
    {
      id: "FLT-4108",
      stationId: "DHK-BAN-01",
      chargerId: "DHK-BAN-01-C3",
      code: "E-LCK-118",
      title: "CHAdeMO Latch Actuator Jam",
      severity: "major",
      startedAt: hoursAgoIso(4.5),
      resolvedAt: null,
      description: "Solenoid pin failed to confirm lock state on 4 consecutive attempts.",
    },
    {
      id: "FLT-4109",
      stationId: "DHK-MIR-01",
      chargerId: "DHK-MIR-01-C1",
      code: "E-GRD-304",
      title: "Grid Undervoltage Lockout",
      severity: "minor",
      startedAt: hoursAgoIso(5.2),
      resolvedAt: null,
      description: "Supply sagged to 332V line-to-line; awaiting DESCO stabilization.",
    },
    // Resolved historical faults over the past 30 days
    {
      id: "FLT-4088",
      stationId: "DHK-GUL-01",
      chargerId: "DHK-GUL-01-C2",
      code: "E-COM-102",
      title: "SIM Failover Delay",
      severity: "minor",
      startedAt: hoursAgoIso(122),
      resolvedAt: hoursAgoIso(117),
      description: "Secondary eSIM switched after tower outage.",
    },
    {
      id: "FLT-4089",
      stationId: "DHK-MOH-01",
      chargerId: "DHK-MOH-01-C1",
      code: "E-THM-401",
      title: "Fan Filter Dust Alarm",
      severity: "minor",
      startedAt: hoursAgoIso(240),
      resolvedAt: hoursAgoIso(234),
      description: "Intake mesh cleaned by preventive crew.",
    },
    {
      id: "FLT-4090",
      stationId: "DHK-DHN-01",
      chargerId: "DHK-DHN-01-C1",
      code: "E-OC-201",
      title: "Transient Spike Trip",
      severity: "major",
      startedAt: hoursAgoIso(310),
      resolvedAt: hoursAgoIso(306),
      description: "Cleared remotely after inverter self-test.",
    },
    {
      id: "FLT-4091",
      stationId: "DHK-BAS-01",
      chargerId: "DHK-BAS-01-C1",
      code: "E-PLC-219",
      title: "CCS2 Pilot Signal Drift",
      severity: "major",
      startedAt: hoursAgoIso(415),
      resolvedAt: hoursAgoIso(407),
      description: "Control pilot PCB recalibrated during service.",
    },
    {
      id: "FLT-4092",
      stationId: "DHK-MOT-01",
      chargerId: "DHK-MOT-01-C2",
      code: "E-GND-500",
      title: "Residual Current Warning",
      severity: "major",
      startedAt: hoursAgoIso(520),
      resolvedAt: hoursAgoIso(514),
      description: "Sealant replaced on pedestal cable gland.",
    },
    // Intentional Orphaned Fault Anomalies (test / deleted rigs)
    {
      id: "FLT-9901",
      stationId: "DHK-TST-99",
      chargerId: "DHK-TST-99-C1",
      code: "E-TEST-00",
      title: "Bench Simulation Fault",
      severity: "critical",
      startedAt: hoursAgoIso(3.2),
      resolvedAt: null,
      description: "Staging QA rack leaked into production Kafka export.",
    },
    {
      id: "FLT-9902",
      stationId: "DHK-GUL-01",
      chargerId: "CHG-REMOVED-8",
      code: "E-COM-999",
      title: "Decommissioned Bay Alert",
      severity: "minor",
      startedAt: hoursAgoIso(18.0),
      resolvedAt: null,
      description: "Hardware serial deregistered in Q3 retrofit.",
    },
    {
      id: "FLT-9903",
      stationId: "DHK-LAB-00",
      chargerId: "DHK-LAB-00-C2",
      code: "E-PWR-998",
      title: "Warehouse Burn-in Trip",
      severity: "major",
      startedAt: hoursAgoIso(25.4),
      resolvedAt: null,
      description: "Tejgaon warehouse unit still mapped to live export topic.",
    },
  ];

  // Technician dispatch tickets
  const tickets: RawTicket[] = [
    {
      id: "TKT-8201",
      faultId: "FLT-4101",
      stationId: "DHK-GUL-02",
      priority: "P1",
      status: "en_route",
      assignedTo: "Rafiqul Islam",
      createdAt: hoursAgoIso(13.8),
      slaDueAt: hoursAgoIso(5.8), // OVERDUE!
      etaMinutes: 22,
      notes: "Carrying spare IGBT driver board and clamp meter.",
    },
    {
      id: "TKT-8202",
      faultId: "FLT-4103",
      stationId: "DHK-UTT-01",
      priority: "P1",
      status: "open",
      assignedTo: null, // UNASSIGNED CRITICAL!
      createdAt: hoursAgoIso(9.2),
      slaDueAt: hoursAgoIso(1.2), // OVERDUE!
      etaMinutes: null,
      notes: "Awaiting morning shift assignment; high commuter queue reported.",
    },
    {
      id: "TKT-8203",
      faultId: "FLT-4105",
      stationId: "DHK-MOT-02",
      priority: "P1",
      status: "on_site",
      assignedTo: "Tanvir Ahmed",
      createdAt: hoursAgoIso(19.0),
      slaDueAt: hoursAgoIso(11.0), // OVERDUE!
      etaMinutes: 0,
      notes: "Megger insulation test underway inside basement plinth.",
    },
    {
      id: "TKT-8204",
      faultId: "FLT-4107",
      stationId: "DHK-DHN-03",
      priority: "P1",
      status: "open",
      assignedTo: "Sadia Rahman",
      createdAt: hoursAgoIso(12.1),
      slaDueAt: hoursAgoIso(4.1), // OVERDUE!
      etaMinutes: 48,
      notes: "Leaving Banani warehouse with replacement PLC module.",
    },
    {
      id: "TKT-8205",
      faultId: "FLT-4108",
      stationId: "DHK-BAN-01",
      priority: "P2",
      status: "en_route",
      assignedTo: "Mehedi Hasan",
      createdAt: hoursAgoIso(4.1),
      slaDueAt: hoursAgoIso(-3.9), // Due in 3.9h
      etaMinutes: 35,
      notes: "Connector latch kit packed.",
    },
    {
      id: "TKT-8206",
      faultId: "FLT-4109",
      stationId: "DHK-MIR-01",
      priority: "P3",
      status: "open",
      assignedTo: "Kamrul Hossain",
      createdAt: hoursAgoIso(4.8),
      slaDueAt: hoursAgoIso(-11.2),
      etaMinutes: 95,
      notes: "Coordinating voltage log with DESCO Mirpur control room.",
    },
    {
      id: "TKT-8190",
      faultId: "FLT-4088",
      stationId: "DHK-GUL-01",
      priority: "P3",
      status: "resolved",
      assignedTo: "Nusrat Jahan",
      createdAt: hoursAgoIso(121),
      slaDueAt: hoursAgoIso(105),
      etaMinutes: 0,
      notes: "Failover verified.",
    },
    {
      id: "TKT-8192",
      faultId: "FLT-4090",
      stationId: "DHK-DHN-01",
      priority: "P2",
      status: "resolved",
      assignedTo: "Rafiqul Islam",
      createdAt: hoursAgoIso(309),
      slaDueAt: hoursAgoIso(297),
      etaMinutes: 0,
      notes: "Breaker reset and thermal scan nominal.",
    },
  ];

  // Generate 30 days of charging sessions (Nov 25 00:00 -> Dec 24 08:30 BST)
  // Using authentic Bangladesh diurnal curve + Sun–Thu workweek vs Fri–Sat weekend!
  const sessions: RawSession[] = [];
  let seq = 10000;

  // Hour weights (0..23) for Sun–Thu workweek vs Fri–Sat weekend
  const workweekHourWeights = [
    0.16, 0.11, 0.08, 0.07, 0.08, 0.14, 0.34, 0.56, 0.78, 0.92, 0.95, 0.88,
    0.84, 0.91, 0.86, 0.95, 1.15, 1.38, 1.56, 1.62, 1.44, 1.08, 0.65, 0.32,
  ];
  const weekendHourWeights = [
    0.14, 0.1, 0.07, 0.06, 0.06, 0.09, 0.18, 0.28, 0.42, 0.58, 0.74, 0.86,
    0.78, 0.72, 0.89, 1.08, 1.24, 1.35, 1.39, 1.28, 1.02, 0.72, 0.44, 0.24,
  ];

  const vehicleClasses: RawSession["vehicleClass"][] = [
    "Sedan",
    "SUV",
    "Ride-Share EV",
    "Fleet Van",
  ];
  const payMethods: RawSession["paymentMethod"][] = [
    "bKash",
    "Card",
    "Fleet Account",
    "Nagad",
  ];

  // 30 full day buckets ending on snapshot day 2026-12-24 (dayOffset 29 = Nov 25, dayOffset 0 = Dec 24)
  // Note: compute daily base anchored to Dhaka local midnight
  const snapshotDhaka = new Date(SNAPSHOT_MS + DHAKA_OFFSET_MS);
  const snapshotMidnightDhakaMs =
    Date.UTC(
      snapshotDhaka.getUTCFullYear(),
      snapshotDhaka.getUTCMonth(),
      snapshotDhaka.getUTCDate()
    ) - DHAKA_OFFSET_MS;

  for (let dayOffset = 29; dayOffset >= 0; dayOffset--) {
    const dayStartMs = snapshotMidnightDhakaMs - dayOffset * 86400_000;
    const isToday = dayOffset === 0;
    const maxHour = isToday ? 8 : 23;

    // Week-over-week growth storytelling:
    // Days 29..14 (earlier month): baseline 0.90–0.98
    // Days 13..7 (last week Dec 11–17): 1.00
    // Days 6..0 (this week Dec 18–24): +13.5% stronger momentum (1.135)
    let growthFactor = 0.94;
    if (dayOffset <= 6) {
      growthFactor = 1.16;
    } else if (dayOffset <= 13) {
      growthFactor = 1.01;
    } else if (dayOffset <= 20) {
      growthFactor = 0.95;
    } else {
      growthFactor = 0.89;
    }

    // Slight realistic outage drag yesterday on Dec 23
    if (dayOffset === 1) growthFactor *= 0.96;

    const { dayOfWeek } = dhakaHourAndDay(dayStartMs + 12 * 3600_000);
    const isWeekend = dayOfWeek === 5 || dayOfWeek === 6; // Fri–Sat in Bangladesh!
    const hourWeights = isWeekend ? weekendHourWeights : workweekHourWeights;

    STATION_SEEDS.forEach((s) => {
      const chgs = stationChargersMap.get(s.id) ?? [];
      // Expected sessions/day scaled cleanly by connectors * demandProfile * growth
      const baseDaily = chgs.length * 1.45 * s.demandProfile * growthFactor;
      const noise = 0.82 + rng() * 0.36;
      let countForDay = Math.round(baseDaily * noise);
      if (isToday) countForDay = Math.round(countForDay * 0.28);

      // Slight drop on critical stations during the last 24 hours
      if (
        dayOffset <= 1 &&
        (s.id === "DHK-GUL-02" ||
          s.id === "DHK-UTT-01" ||
          s.id === "DHK-MOT-02" ||
          s.id === "DHK-DHN-03")
      ) {
        countForDay = Math.max(1, Math.round(countForDay * 0.55));
      }

      // Weighted hour picker
      const validWeights = hourWeights.slice(0, maxHour + 1);
      const totalW = validWeights.reduce((acc, w) => acc + w, 0);

      for (let i = 0; i < countForDay; i++) {
        // Pick hour
        let r = rng() * totalW;
        let chosenHour = 0;
        for (let h = 0; h <= maxHour; h++) {
          r -= validWeights[h];
          if (r <= 0) {
            chosenHour = h;
            break;
          }
        }
        const startMin = Math.floor(rng() * 58);
        const startMs = dayStartMs + chosenHour * 3600_000 + startMin * 60_000;
        if (startMs >= SNAPSHOT_MS - 15 * 60_000) continue;

        const chg = chgs[Math.floor(rng() * chgs.length)];
        const isFast = chg.maxKw >= 60;
        const durationMin = isFast
          ? Math.round(22 + rng() * 38)
          : Math.round(68 + rng() * 110);
        const avgPowerFactor = 0.56 + rng() * 0.32;
        const energyKwh = Number(
          Math.min(chg.maxKw * (durationMin / 60) * avgPowerFactor, isFast ? 72 : 44).toFixed(1)
        );
        const revenueBdt = Math.round(energyKwh * s.tariff);
        const endMs = Math.min(startMs + durationMin * 60_000, SNAPSHOT_MS - 2 * 60_000);

        const isInterrupted = rng() < 0.045;
        seq++;
        sessions.push({
          id: `SES-${seq}`,
          stationId: s.id,
          chargerId: chg.id,
          startTime: new Date(startMs).toISOString(),
          endTime: new Date(endMs).toISOString(),
          energyKwh,
          revenueBdt,
          status: isInterrupted ? "interrupted" : "completed",
          vehicleClass: vehicleClasses[Math.floor(rng() * vehicleClasses.length)],
          paymentMethod: payMethods[Math.floor(rng() * payMethods.length)],
          ingestedAt: new Date(endMs + (15 + Math.floor(rng() * 180)) * 1000).toISOString(),
        });
      }
    });
  }

  // ---- INJECT INTENTIONAL RAW DATA ANOMALIES ----
  // 1) 6 Duplicate Session IDs (webhook retry bursts)
  const sampleTargets = [
    sessions[Math.floor(sessions.length * 0.25)],
    sessions[Math.floor(sessions.length * 0.48)],
    sessions[Math.floor(sessions.length * 0.62)],
    sessions[Math.floor(sessions.length * 0.78)],
    sessions[Math.floor(sessions.length * 0.88)],
    sessions[Math.floor(sessions.length * 0.94)],
  ].filter(Boolean);

  sampleTargets.forEach((orig) => {
    sessions.push({
      ...orig,
      ingestedAt: new Date(Date.parse(orig.ingestedAt) + 42_000).toISOString(),
    });
  });

  // 2) 5 Negative or zero-energy meter rollback glitches
  const negConfigs = [
    { stationId: "DHK-GUL-01", chargerId: "DHK-GUL-01-C1", kwh: -42.6, rev: 1108, hAgo: 31 },
    { stationId: "DHK-BAN-01", chargerId: "DHK-BAN-01-C2", kwh: -18.2, rev: 491, hAgo: 58 },
    { stationId: "DHK-DHN-01", chargerId: "DHK-DHN-01-C1", kwh: 0.0, rev: 450, hAgo: 74 },
    { stationId: "DHK-UTT-01", chargerId: "DHK-UTT-01-C1", kwh: -27.4, rev: 0, hAgo: 102 },
    { stationId: "DHK-MOT-01", chargerId: "DHK-MOT-01-C3", kwh: 0.0, rev: 310, hAgo: 145 },
  ];
  negConfigs.forEach((n, i) => {
    const startMs = SNAPSHOT_MS - n.hAgo * 3600_000;
    sessions.push({
      id: `SES-ANOM-NEG-${i + 1}`,
      stationId: n.stationId,
      chargerId: n.chargerId,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(startMs + 28 * 60_000).toISOString(),
      energyKwh: n.kwh,
      revenueBdt: n.rev,
      status: "error",
      vehicleClass: "Ride-Share EV",
      paymentMethod: "bKash",
      ingestedAt: new Date(startMs + 31 * 60_000).toISOString(),
    });
  });

  // 3) 4 Impossible power/duration outliers (meter overflow / stuck contactor)
  const outlierConfigs = [
    { stationId: "DHK-GUL-02", chargerId: "DHK-GUL-02-C1", kwh: 284.5, durMin: 4, rev: 7966, hAgo: 44 },
    { stationId: "DHK-MOH-01", chargerId: "DHK-MOH-01-C1", kwh: 620.0, durMin: 12, rev: 16120, hAgo: 88 },
    { stationId: "DHK-BAS-01", chargerId: "DHK-BAS-01-C1", kwh: 410.2, durMin: 1680, rev: 10665, hAgo: 162 },
    { stationId: "DHK-MIR-01", chargerId: "DHK-MIR-01-C2", kwh: 195.8, durMin: 3, rev: 4503, hAgo: 210 },
  ];
  outlierConfigs.forEach((o, i) => {
    const startMs = SNAPSHOT_MS - o.hAgo * 3600_000;
    sessions.push({
      id: `SES-ANOM-OUT-${i + 1}`,
      stationId: o.stationId,
      chargerId: o.chargerId,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(startMs + o.durMin * 60_000).toISOString(),
      energyKwh: o.kwh,
      revenueBdt: o.rev,
      status: "completed",
      vehicleClass: "SUV",
      paymentMethod: "Card",
      ingestedAt: new Date(startMs + (o.durMin + 1) * 60_000).toISOString(),
    });
  });

  // 4) 3 Future clock-drift timestamps beyond snapshot 2026-12-24
  const futureConfigs = [
    { stationId: "DHK-UTT-02", chargerId: "DHK-UTT-02-C1", daysAhead: 2, kwh: 44.2, rev: 1105 },
    { stationId: "DHK-BAN-02", chargerId: "DHK-BAN-02-C1", daysAhead: 5, kwh: 38.6, rev: 1081 },
    { stationId: "DHK-GUL-03", chargerId: "DHK-GUL-03-C1", daysAhead: 9, kwh: 52.0, rev: 1352 },
  ];
  futureConfigs.forEach((f, i) => {
    const startMs = SNAPSHOT_MS + f.daysAhead * 86400_000;
    sessions.push({
      id: `SES-ANOM-FUT-${i + 1}`,
      stationId: f.stationId,
      chargerId: f.chargerId,
      startTime: new Date(startMs).toISOString(),
      endTime: new Date(startMs + 34 * 60_000).toISOString(),
      energyKwh: f.kwh,
      revenueBdt: f.rev,
      status: "completed",
      vehicleClass: "Sedan",
      paymentMethod: "Nagad",
      ingestedAt: new Date(SNAPSHOT_MS - 3600_000).toISOString(),
    });
  });

  // Sort loosely by start time descending
  sessions.sort((a, b) => Date.parse(b.startTime) - Date.parse(a.startTime));

  return {
    exportedAt: "2026-12-24T08:30:14+06:00",
    snapshotDate: SNAPSHOT_ISO,
    currency: "BDT",
    timezone: "Asia/Dhaka",
    stations,
    chargers,
    sessions,
    faults,
    tickets,
  };
}
