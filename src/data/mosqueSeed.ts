/**
 * Curated starter list of well-known Dhaka mosques.
 *
 * The live list comes from OpenStreetMap (Overpass), which is slow and occasionally
 * unreachable. These entries paint the page immediately and stay visible when the live
 * request fails. Coordinates are approximate; the UI labels them as unverified so nobody
 * mistakes them for surveyed data.
 */
export interface SeedMosque {
  id: string;
  nameBn: string;
  nameEn: string;
  addressBn: string;
  addressEn: string;
  lat: number;
  lng: number;
}

export const DHAKA_MOSQUE_SEED: SeedMosque[] = [
  {
    id: 'seed-baitul-mukarram',
    nameBn: 'বায়তুল মোকাররম জাতীয় মসজিদ',
    nameEn: 'Baitul Mukarram National Mosque',
    addressBn: 'পল্টন, ঢাকা ১০০০',
    addressEn: 'Paltan, Dhaka 1000',
    lat: 23.7293,
    lng: 90.4134,
  },
  {
    id: 'seed-tara-masjid',
    nameBn: 'তারা মসজিদ',
    nameEn: 'Tara Masjid (Star Mosque)',
    addressBn: 'আরমানিটোলা, ঢাকা ১১০০',
    addressEn: 'Armanitola, Dhaka 1100',
    lat: 23.7181,
    lng: 90.4013,
  },
  {
    id: 'seed-chawkbazar-shahi',
    nameBn: 'চকবাজার শাহী মসজিদ',
    nameEn: 'Chawkbazar Shahi Masjid',
    addressBn: 'চকবাজার, ঢাকা ১২১১',
    addressEn: 'Chawkbazar, Dhaka 1211',
    lat: 23.716,
    lng: 90.3958,
  },
  {
    id: 'seed-hussaini-dalan',
    nameBn: 'হুসেনি দালান',
    nameEn: 'Hussaini Dalan',
    addressBn: 'বকশীবাজার, ঢাকা ১২১১',
    addressEn: 'Bakshi Bazar, Dhaka 1211',
    lat: 23.7194,
    lng: 90.3937,
  },
  {
    id: 'seed-kartalab-khan',
    nameBn: 'কারতালাব খান মসজিদ',
    nameEn: 'Kartalab Khan Masjid',
    addressBn: 'বেগমবাজার, ঢাকা ১২১১',
    addressEn: 'Begum Bazar, Dhaka 1211',
    lat: 23.7198,
    lng: 90.3987,
  },
  {
    id: 'seed-sat-gambuj',
    nameBn: 'সাত গম্বুজ মসজিদ',
    nameEn: 'Sat Gambuj Masjid',
    addressBn: 'মোহাম্মদপুর, ঢাকা ১২০৭',
    addressEn: 'Mohammadpur, Dhaka 1207',
    lat: 23.8007,
    lng: 90.3636,
  },
  {
    id: 'seed-gulshan-central',
    nameBn: 'গুলশান সেন্ট্রাল মসজিদ',
    nameEn: 'Gulshan Central Masjid',
    addressBn: 'গুলশান-২, ঢাকা ১২১২',
    addressEn: 'Gulshan 2, Dhaka 1212',
    lat: 23.7927,
    lng: 90.4159,
  },
  {
    id: 'seed-du-central',
    nameBn: 'ঢাকা বিশ্ববিদ্যালয় কেন্দ্রীয় মসজিদ',
    nameEn: 'Dhaka University Central Masjid',
    addressBn: 'ঢাকা বিশ্ববিদ্যালয়, ঢাকা ১০০০',
    addressEn: 'University of Dhaka, Dhaka 1000',
    lat: 23.7338,
    lng: 90.3929,
  },
  {
    id: 'seed-binat-bibi',
    nameBn: 'বিনত বিবি মসজিদ',
    nameEn: 'Binat Bibi Masjid',
    addressBn: 'নারিন্দা, ঢাকা ১১০০',
    addressEn: 'Narinda, Dhaka 1100',
    lat: 23.7189,
    lng: 90.4212,
  },
  {
    id: 'seed-musa-khan',
    nameBn: 'মুসা খান মসজিদ',
    nameEn: 'Musa Khan Masjid',
    addressBn: 'ঢাকা বিশ্ববিদ্যালয়, ঢাকা ১০০০',
    addressEn: 'University of Dhaka, Dhaka 1000',
    lat: 23.7183,
    lng: 90.3761,
  },
  {
    id: 'seed-gulshan-azad',
    nameBn: 'গুলশান আজাদ মসজিদ',
    nameEn: 'Gulshan Azad Masjid',
    addressBn: 'গুলশান-১, ঢাকা ১২১২',
    addressEn: 'Gulshan 1, Dhaka 1212',
    lat: 23.7802,
    lng: 90.4157,
  },
];
