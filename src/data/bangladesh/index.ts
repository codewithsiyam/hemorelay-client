// Normalized from https://github.com/nuhil/bangladesh-geocode
export const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export const DISTRICTS: readonly string[] = [
  "Bagerhat",
  "Bandarban",
  "Barguna",
  "Barishal",
  "Bhola",
  "Bogura",
  "Brahmanbaria",
  "Chandpur",
  "Chapainababganj",
  "Chattogram",
  "Chuadanga",
  "Cox's Bazar",
  "Cumilla",
  "Dhaka",
  "Dinajpur",
  "Faridpur",
  "Feni",
  "Gaibandha",
  "Gazipur",
  "Gopalganj",
  "Habiganj",
  "Jamalpur",
  "Jashore",
  "Jhalokati",
  "Jhenaidah",
  "Joypurhat",
  "Khagrachhari",
  "Khulna",
  "Kishoreganj",
  "Kurigram",
  "Kushtia",
  "Lakshmipur",
  "Lalmonirhat",
  "Madaripur",
  "Magura",
  "Manikganj",
  "Meherpur",
  "Moulvibazar",
  "Munshiganj",
  "Mymensingh",
  "Naogaon",
  "Narail",
  "Narayanganj",
  "Narsingdi",
  "Natore",
  "Netrakona",
  "Nilphamari",
  "Noakhali",
  "Pabna",
  "Panchagarh",
  "Patuakhali",
  "Pirojpur",
  "Rajbari",
  "Rajshahi",
  "Rangamati",
  "Rangpur",
  "Satkhira",
  "Shariatpur",
  "Sherpur",
  "Sirajganj",
  "Sunamganj",
  "Sylhet",
  "Tangail",
  "Thakurgaon"
];

export const UPAZILAS_BY_DISTRICT: Record<string, readonly string[]> = {
  "Bagerhat": [
    "Bagerhat Sadar",
    "Chitalmari",
    "Fakirhat",
    "Kachua",
    "Mollahat",
    "Mongla",
    "Morelganj",
    "Rampal",
    "Sharankhola"
  ],
  "Bandarban": [
    "Alikadam",
    "Bandarban Sadar",
    "Lama",
    "Naikkhongchhari",
    "Rowangchhari",
    "Ruma",
    "Thanchi"
  ],
  "Barguna": [
    "Amtali",
    "Bamna",
    "Barguna Sadar",
    "Betagi",
    "Patharghata",
    "Taltali"
  ],
  "Barishal": [
    "Agailjhara",
    "Babuganj",
    "Bakerganj",
    "Banaripara",
    "Barishal Sadar (Kotwali)",
    "Gaurnadi",
    "Hijla",
    "Mehendiganj",
    "Muladi",
    "Ujirpur"
  ],
  "Bhola": [
    "Bhola Sadar",
    "Borhanuddin",
    "Charfasson",
    "Daulatkhan",
    "Lalmohan",
    "Monpura",
    "Tazumuddin"
  ],
  "Bogura": [
    "Adamdighi",
    "Bogura Sadar",
    "Dhunat",
    "Dupchachia",
    "Gabtali",
    "Kahaloo",
    "Nandigram",
    "Sariakandi",
    "Shajahanpur",
    "Sherpur",
    "Shibganj",
    "Sonatala"
  ],
  "Brahmanbaria": [
    "Akhaura",
    "Ashuganj",
    "Banchharampur",
    "Bijoynagar",
    "Brahmanbaria Sadar",
    "Kasba",
    "Nabinagar",
    "Nasirnagar",
    "Sarail"
  ],
  "Chandpur": [
    "Chandpur Sadar",
    "Faridganj",
    "Haimchar",
    "Hajiganj",
    "Kachua",
    "Matlab Dakkhin",
    "Matlab Uttar",
    "Shahrasti"
  ],
  "Chapainababganj": [
    "Bholahat",
    "Chapainawabganj Sadar",
    "Gomastapur",
    "Nachole",
    "Shibganj"
  ],
  "Chattogram": [
    "Anwara",
    "Banshkhali",
    "Boalkhali",
    "Chandanaish",
    "Fatikchhari",
    "Hathazari",
    "Karnaphuli",
    "Lohagara",
    "Mirsarai",
    "Patiya",
    "Rangunia",
    "Raozan",
    "Sandwip",
    "Satkania",
    "Sitakunda"
  ],
  "Chuadanga": [
    "Alamdanga",
    "Chuadanga Sadar",
    "Damurhuda",
    "Jibannagar"
  ],
  "Cox's Bazar": [
    "Chakaria",
    "Coxs Bazar Sadar",
    "Eidgaon",
    "Kutubdia",
    "Maheshkhali",
    "Pekua",
    "Ramu",
    "Teknaf",
    "Ukhia"
  ],
  "Cumilla": [
    "Adarsha Sadar",
    "Barura",
    "Brahmanpara",
    "Burichang",
    "Chandina",
    "Chauddagram",
    "Daudkandi",
    "Debidwar",
    "Homna",
    "Laksam",
    "Lalmai",
    "Manoharganj",
    "Meghna",
    "Muradnagar",
    "Nangalkot",
    "Sadar Dakkhin",
    "Titas"
  ],
  "Dhaka": [
    "Dhamrai",
    "Dohar",
    "Keraniganj",
    "Nawabganj",
    "Savar"
  ],
  "Dinajpur": [
    "Birampur",
    "Birganj",
    "Birol",
    "Bochaganj",
    "Chirirbandar",
    "Dinajpur Sadar",
    "Fulbari",
    "Ghoraghat",
    "Hakimpur",
    "Kaharole",
    "Khansama",
    "Nababganj",
    "Parbatipur"
  ],
  "Faridpur": [
    "Alfadanga",
    "Bhanga",
    "Boalmari",
    "Char Bhadrasan",
    "Faridpur Sadar",
    "Madhukhali",
    "Nagarkanda",
    "Sadarpur",
    "Saltha"
  ],
  "Feni": [
    "Chhagalnaiya",
    "Daganbhuiyan",
    "Feni Sadar",
    "Fulgazi",
    "Parashuram",
    "Sonagazi"
  ],
  "Gaibandha": [
    "Fulchhari",
    "Gaibandha Sadar",
    "Gobindaganj",
    "Palashbari",
    "Sadullapur",
    "Saghata",
    "Sundarganj"
  ],
  "Gazipur": [
    "Gazipur Sadar",
    "Kaliakair",
    "Kaliganj",
    "Kapasia",
    "Sreepur"
  ],
  "Gopalganj": [
    "Gopalganj Sadar",
    "Kashiani",
    "Kotalipara",
    "Muksudpur",
    "Tungipara"
  ],
  "Habiganj": [
    "Ajmiriganj",
    "Bahubal",
    "Baniachong",
    "Chunarughat",
    "Habiganj Sadar",
    "Lakhai",
    "Madhabpur",
    "Nabiganj",
    "Shayestaganj"
  ],
  "Jamalpur": [
    "Bakshiganj",
    "Dewanganj",
    "Islampur",
    "Jamalpur Sadar",
    "Madarganj",
    "Melandaha",
    "Sarishabari"
  ],
  "Jashore": [
    "Abhaynagar",
    "Bagharpara",
    "Chaugachha",
    "Jashore Sadar",
    "Jhikargachha",
    "Keshabpur",
    "Manirampur",
    "Sharsha"
  ],
  "Jhalokati": [
    "Jhalokathi Sadar",
    "Kanthalia",
    "Nalchhity",
    "Rajapur"
  ],
  "Jhenaidah": [
    "Harinakundu",
    "Jhenaidah Sadar",
    "Kaliganj",
    "Kotchandpur",
    "Maheshpur",
    "Shailkupa"
  ],
  "Joypurhat": [
    "Akkelpur",
    "Joypurhat Sadar",
    "Kalai",
    "Khetlal",
    "Panchbibi"
  ],
  "Khagrachhari": [
    "Dighinala",
    "Guimara",
    "Khagrachhari Sadar",
    "Lakkhichhari",
    "Mahalchhari",
    "Manikchhari",
    "Matiranga",
    "Panchhari",
    "Ramgarh"
  ],
  "Khulna": [
    "Batiaghata",
    "Dacope",
    "Dighalia",
    "Dumuria",
    "Koyra",
    "Paikgachha",
    "Phultala",
    "Rupsa",
    "Terokhada"
  ],
  "Kishoreganj": [
    "Austagram",
    "Bajitpur",
    "Bhairab",
    "Hossainpur",
    "Itna",
    "Karimganj",
    "Katiadi",
    "Kishoreganj Sadar",
    "Kuliarchar",
    "Mithamain",
    "Nikli",
    "Pakundia",
    "Tarail"
  ],
  "Kurigram": [
    "Bhurungamari",
    "Chilmari",
    "Kurigram Sadar",
    "Nageshwari",
    "Phulbari",
    "Rajarhat",
    "Rajibpur",
    "Roumari",
    "Ulipur"
  ],
  "Kushtia": [
    "Bheramara",
    "Daulatpur",
    "Khoksa",
    "Kumarkhali",
    "Kushtia Sadar",
    "Mirpur"
  ],
  "Lakshmipur": [
    "Kamalnagar",
    "Lakshmipur Sadar",
    "Raipur",
    "Ramganj",
    "Ramgati"
  ],
  "Lalmonirhat": [
    "Aditmari",
    "Hatibandha",
    "Kaliganj",
    "Lalmonirhat Sadar",
    "Patgram"
  ],
  "Madaripur": [
    "Dasar",
    "Kalkini",
    "Madaripur Sadar",
    "Rajoir",
    "Shibchar"
  ],
  "Magura": [
    "Magura Sadar",
    "Mohammadpur",
    "Shalikha",
    "Sreepur"
  ],
  "Manikganj": [
    "Daulatpur",
    "Ghior",
    "Harirampur",
    "Manikganj Sadar",
    "Saturia",
    "Shibalay",
    "Singair"
  ],
  "Meherpur": [
    "Gangni",
    "Meherpur Sadar",
    "Mujibnagar"
  ],
  "Moulvibazar": [
    "Baralekha",
    "Juri",
    "Kamalganj",
    "Kulaura",
    "Moulvibazar Sadar",
    "Rajnagar",
    "Sreemangal"
  ],
  "Munshiganj": [
    "Gazaria",
    "Louhajang",
    "Munshiganj Sadar",
    "Sirajdikhan",
    "Sreenagar",
    "Tongibari"
  ],
  "Mymensingh": [
    "Bhaluka",
    "Dhobaura",
    "Fulbaria",
    "Fulpur",
    "Gafargaon",
    "Gouripur",
    "Haluaghat",
    "Ishwarganj",
    "Muktagachha",
    "Mymensingh Sadar",
    "Nandail",
    "Tarakanda",
    "Trishal"
  ],
  "Naogaon": [
    "Atrai",
    "Badalgachhi",
    "Dhamoirhat",
    "Mahadebpur",
    "Manda",
    "Naogaon Sadar",
    "Niamatpur",
    "Patnitala",
    "Porsha",
    "Raninagar",
    "Sapahar"
  ],
  "Narail": [
    "Kalia",
    "Lohagara",
    "Narail Sadar"
  ],
  "Narayanganj": [
    "Araihazar",
    "Bandar",
    "Narayanganj Sadar",
    "Rupganj",
    "Sonargaon"
  ],
  "Narsingdi": [
    "Belabo",
    "Manohardi",
    "Narsingdi Sadar",
    "Palash",
    "Raipura",
    "Shibpur"
  ],
  "Natore": [
    "Bagatipara",
    "Baraigram",
    "Gurudaspur",
    "Lalpur",
    "Naldanga",
    "Natore Sadar",
    "Singra"
  ],
  "Netrakona": [
    "Atpara",
    "Barhatta",
    "Durgapur",
    "Kalmakanda",
    "Kendua",
    "Khaliajuri",
    "Madan",
    "Mohanganj",
    "Netrakona Sadar",
    "Purbadhala"
  ],
  "Nilphamari": [
    "Dimla",
    "Domar",
    "Jaldhaka",
    "Kishoreganj",
    "Nilphamari Sadar",
    "Saidpur"
  ],
  "Noakhali": [
    "Begumganj",
    "Chatkhil",
    "Companiganj",
    "Hatiya",
    "Kabirhat",
    "Noakhali Sadar",
    "Senbag",
    "Sonaimuri",
    "Subarnachar"
  ],
  "Pabna": [
    "Atgharia",
    "Bera",
    "Bhangura",
    "Chatmohar",
    "Faridpur",
    "Ishwardi",
    "Pabna Sadar",
    "Santhia",
    "Sujanagar"
  ],
  "Panchagarh": [
    "Atowari",
    "Boda",
    "Debiganj",
    "Panchagarh Sadar",
    "Tentulia"
  ],
  "Patuakhali": [
    "Bauphal",
    "Dashmina",
    "Dumki",
    "Galachipa",
    "Kalapara",
    "Mirzaganj",
    "Patuakhali Sadar",
    "Rangabali"
  ],
  "Pirojpur": [
    "Bhandaria",
    "Indurkani",
    "Kawkhali",
    "Mathbaria",
    "Nazirpur",
    "Nesarabad (Swarupkathi)",
    "Pirojpur Sadar"
  ],
  "Rajbari": [
    "Baliakandi",
    "Goalanda",
    "Kalukhali",
    "Pangsha",
    "Rajbari Sadar"
  ],
  "Rajshahi": [
    "Bagha",
    "Bagmara",
    "Charghat",
    "Durgapur",
    "Godagari",
    "Mohanpur",
    "Paba",
    "Puthia",
    "Tanore"
  ],
  "Rangamati": [
    "Baghaichhari",
    "Barkal",
    "Belaichhari",
    "Jurachhari",
    "Kaptai",
    "Kawkhali",
    "Langadu",
    "Naniarchar",
    "Rajasthali",
    "Rangamati Sadar"
  ],
  "Rangpur": [
    "Badarganj",
    "Gangachara",
    "Kaunia",
    "Mithapukur",
    "Pirgachha",
    "Pirganj",
    "Rangpur Sadar",
    "Taraganj"
  ],
  "Satkhira": [
    "Ashashuni",
    "Debhata",
    "Kalaroa",
    "Kaliganj",
    "Satkhira Sadar",
    "Shyamnagar",
    "Tala"
  ],
  "Shariatpur": [
    "Bhedarganj",
    "Damudya",
    "Gosairhat",
    "Naria",
    "Shariatpur Sadar",
    "Zajira"
  ],
  "Sherpur": [
    "Jhenaigati",
    "Nakla",
    "Nalitabari",
    "Sherpur Sadar",
    "Sreebardi"
  ],
  "Sirajganj": [
    "Belkuchi",
    "Chouhali",
    "Kamarkhanda",
    "Kazipur",
    "Rayganj",
    "Shahjadpur",
    "Sirajganj Sadar",
    "Tarash",
    "Ullapara"
  ],
  "Sunamganj": [
    "Bishwambharpur",
    "Chhatak",
    "Derai",
    "Dharmapasha",
    "Dowarabazar",
    "Jagannathpur",
    "Jamalganj",
    "Madhyanagar",
    "Shalla",
    "Shantiganj",
    "Sunamganj Sadar",
    "Tahirpur"
  ],
  "Sylhet": [
    "Balaganj",
    "Beanibazar",
    "Bishwanath",
    "Companiganj",
    "Dakkhin Surma",
    "Fenchuganj",
    "Golapganj",
    "Gowainghat",
    "Jaintapur",
    "Kanaighat",
    "Osmaninagar",
    "Sylhet Sadar",
    "Zakiganj"
  ],
  "Tangail": [
    "Basail",
    "Bhuanpur",
    "Delduar",
    "Dhanbari",
    "Ghatail",
    "Gopalpur",
    "Kalihati",
    "Madhupur",
    "Mirzapur",
    "Nagarpur",
    "Sakhipur",
    "Tangail Sadar"
  ],
  "Thakurgaon": [
    "Baliadangi",
    "Haripur",
    "Pirganj",
    "Ranishankail",
    "Thakurgaon Sadar"
  ]
};

export function isValidDistrictUpazila(district: string, upazila: string): boolean {
  const list = UPAZILAS_BY_DISTRICT[district];
  return Array.isArray(list) && list.includes(upazila);
}

/**
 * Approximate district centroids (area-level only) used for the privacy-first
 * request map and to resolve a browser geolocation to the nearest district.
 */
export const DISTRICT_COORDS: Record<string, readonly [number, number]> = {
  Bagerhat: [22.6516, 89.7859],
  Bandarban: [22.1953, 92.2184],
  Barguna: [22.1508, 90.1265],
  Barishal: [22.701, 90.3535],
  Bhola: [22.685, 90.6482],
  Bogura: [24.8465, 89.3776],
  Brahmanbaria: [23.9571, 91.1115],
  Chandpur: [23.2329, 90.6631],
  Chapainababganj: [24.5965, 88.2775],
  Chattogram: [22.3569, 91.7832],
  Chuadanga: [23.6402, 88.8418],
  "Cox's Bazar": [21.4272, 92.0058],
  Cumilla: [23.4607, 91.1809],
  Dhaka: [23.8103, 90.4125],
  Dinajpur: [25.6217, 88.6354],
  Faridpur: [23.607, 89.8429],
  Feni: [23.0159, 91.3976],
  Gaibandha: [25.3288, 89.5286],
  Gazipur: [23.9999, 90.4203],
  Gopalganj: [23.0051, 89.8266],
  Habiganj: [24.3745, 91.4155],
  Jamalpur: [24.9375, 89.9372],
  Jashore: [23.1664, 89.2081],
  Jhalokati: [22.6406, 90.1987],
  Jhenaidah: [23.5448, 89.1539],
  Joypurhat: [25.0947, 89.022],
  Khagrachhari: [23.1193, 91.9847],
  Khulna: [22.8456, 89.5403],
  Kishoreganj: [24.4449, 90.7766],
  Kurigram: [25.8072, 89.6295],
  Kushtia: [23.9013, 89.1206],
  Lakshmipur: [22.9447, 90.8282],
  Lalmonirhat: [25.9923, 89.2847],
  Madaripur: [23.164, 90.1897],
  Magura: [23.4873, 89.4198],
  Manikganj: [23.8617, 90.0003],
  Meherpur: [23.7622, 88.6318],
  Moulvibazar: [24.4829, 91.7774],
  Munshiganj: [23.5422, 90.5305],
  Mymensingh: [24.7471, 90.4203],
  Naogaon: [24.7936, 88.9318],
  Narail: [23.1725, 89.5127],
  Narayanganj: [23.6238, 90.4999],
  Narsingdi: [23.9322, 90.7151],
  Natore: [24.4206, 89.0003],
  Netrakona: [24.8709, 90.7279],
  Nilphamari: [25.931, 88.856],
  Noakhali: [22.8696, 91.099],
  Pabna: [24.0064, 89.2372],
  Panchagarh: [26.3411, 88.5542],
  Patuakhali: [22.3596, 90.3299],
  Pirojpur: [22.5841, 89.972],
  Rajbari: [23.7574, 89.6445],
  Rajshahi: [24.3745, 88.6042],
  Rangamati: [22.6533, 92.1735],
  Rangpur: [25.7439, 89.2752],
  Satkhira: [22.7185, 89.0705],
  Shariatpur: [23.2423, 90.4348],
  Sherpur: [25.0205, 90.0154],
  Sirajganj: [24.4534, 89.7007],
  Sunamganj: [25.0658, 91.395],
  Sylhet: [24.8949, 91.8687],
  Tangail: [24.2513, 89.9167],
  Thakurgaon: [26.0337, 88.4616],
};

/** Great-circle distance in km between two lat/lng points. */
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Returns the district whose centroid is closest to the given coordinates.
 * Only meaningful inside or near Bangladesh; callers should sanity-check the
 * returned distance before trusting it.
 */
export function findNearestDistrict(
  latitude: number,
  longitude: number
): { district: string; distanceKm: number } {
  let best: { district: string; distanceKm: number } | null = null;
  for (const [district, [lat, lng]] of Object.entries(DISTRICT_COORDS)) {
    const distanceKm = haversineKm(latitude, longitude, lat, lng);
    if (!best || distanceKm < best.distanceKm) {
      best = { district, distanceKm };
    }
  }
  return best ?? { district: DISTRICTS[0], distanceKm: Number.POSITIVE_INFINITY };
}
