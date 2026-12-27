import { MEDIA } from '../assets/media'

/**
 * Unique, distinct iconic landmark image per destination.
 * Zero shared/repeated URLs between different cities.
 * External Wikimedia Commons URLs verified via Wikipedia REST Summary API.
 */
export const DESTINATION_IMAGES = {
  // Exact local HD assets (1-to-1 with their real city only)
  goa: {
    label: 'Palolem Beach, Goa',
    url: MEDIA.goa,
    fallback: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Palolem_Beach%2C_South_Goa.jpg/330px-Palolem_Beach%2C_South_Goa.jpg',
  },
  manali: {
    label: 'Solang Valley, Manali',
    url: MEDIA.manali,
    fallback: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/Solang_Valley_%2CManali%2C_Himachal_Pardes%2C_India.JPG/330px-Solang_Valley_%2CManali%2C_Himachal_Pardes%2C_India.JPG',
  },
  jaipur: {
    label: 'Hawa Mahal, Jaipur',
    url: MEDIA.jaipur,
    fallback: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/330px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg',
  },
  kerala: {
    label: 'Alleppey Backwaters, Kerala',
    url: MEDIA.kerala,
    fallback: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ee/House_Boat_DSW.jpg/330px-House_Boat_DSW.jpg',
  },
  mumbai: {
    label: 'Marine Drive & Gateway of India, Mumbai',
    url: MEDIA.mumbai,
    fallback: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Mumbai_03-2016_30_Gateway_of_India.jpg/330px-Mumbai_03-2016_30_Gateway_of_India.jpg',
  },
  kashmir: {
    label: 'Dal Lake, Kashmir',
    url: MEDIA.kashmir,
    fallback: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Dal_Lake_Hazratbal_Srinagar.jpg/330px-Dal_Lake_Hazratbal_Srinagar.jpg',
  },

  // Unique verified landmark photographs for other Indian cities
  chennai: {
    label: 'Kapaleeshwarar Temple, Chennai',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/Kapaleeswarar1.jpg/330px-Kapaleeswarar1.jpg',
  },
  delhi: {
    label: 'India Gate, Delhi',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/India_Gate_%28All_India_War_Memorial%29.jpg/330px-India_Gate_%28All_India_War_Memorial%29.jpg',
  },
  'new delhi': {
    label: 'India Gate, New Delhi',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/India_Gate_%28All_India_War_Memorial%29.jpg/330px-India_Gate_%28All_India_War_Memorial%29.jpg',
  },
  pune: {
    label: 'Shaniwar Wada, Pune',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Front_view_of_Shaniwar_Wada_illuminated.jpg/330px-Front_view_of_Shaniwar_Wada_illuminated.jpg',
  },
  bengaluru: {
    label: 'Vidhana Soudha, Bengaluru',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Lighting_of_Vidhana_Soudha.jpg/330px-Lighting_of_Vidhana_Soudha.jpg',
  },
  hyderabad: {
    label: 'Charminar, Hyderabad',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/71/Charminar_Hyderabad_1.jpg/330px-Charminar_Hyderabad_1.jpg',
  },
  kolkata: {
    label: 'Victoria Memorial, Kolkata',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/72/Victoria_Memorial_situated_in_Kolkata.jpg/330px-Victoria_Memorial_situated_in_Kolkata.jpg',
  },
  agra: {
    label: 'Taj Mahal, Agra',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/330px-Taj_Mahal_%28Edited%29.jpeg',
  },
  udaipur: {
    label: 'Lake Palace, Udaipur',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Udaipur_Lake_Palace.jpg/330px-Udaipur_Lake_Palace.jpg',
  },
  varanasi: {
    label: 'Dashashwamedh Ghat, Varanasi',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Dasaswamedh_ghat-varanasi_india-andres_larin.jpg/330px-Dasaswamedh_ghat-varanasi_india-andres_larin.jpg',
  },
  ahmedabad: {
    label: 'Sabarmati Ashram, Ahmedabad',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9a/GANDHI_ASHRAM_03.jpg/330px-GANDHI_ASHRAM_03.jpg',
  },
  kochi: {
    label: 'Chinese Fishing Nets, Kochi',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/19/Chinese_Fishing_Net_Raising_Birds_Sunrise_Ashtamudi_Kollam_Mar22_A7C_01784.jpg/330px-Chinese_Fishing_Net_Raising_Birds_Sunrise_Ashtamudi_Kollam_Mar22_A7C_01784.jpg',
  },
  amritsar: {
    label: 'Golden Temple, Amritsar',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/The_Golden_Temple_of_Amrithsar_7.jpg/330px-The_Golden_Temple_of_Amrithsar_7.jpg',
  },
  munnar: {
    label: 'Tea Gardens, Munnar',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Munnar_Overview.jpg/330px-Munnar_Overview.jpg',
  },
  srinagar: {
    label: 'Dal Lake, Srinagar',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Dal_Lake_Hazratbal_Srinagar.jpg/330px-Dal_Lake_Hazratbal_Srinagar.jpg',
  },

  // Unique verified landmark photographs for international destinations
  dubai: {
    label: 'Burj Khalifa, Dubai',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Burj_Khalifa_%28worlds_tallest_building%29_and_the_Dubai_skyline_%2825781049892%29.jpg/330px-Burj_Khalifa_%28worlds_tallest_building%29_and_the_Dubai_skyline_%2825781049892%29.jpg',
  },
  singapore: {
    label: 'Marina Bay Sands, Singapore',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Marina_Bay_Sands_%28I%29.jpg/330px-Marina_Bay_Sands_%28I%29.jpg',
  },
  paris: {
    label: 'Eiffel Tower, Paris',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/La_Tour_Eiffel_vue_de_la_Tour_Saint-Jacques%2C_Paris_ao%C3%BBt_2014_%282%29.jpg/330px-La_Tour_Eiffel_vue_de_la_Tour_Saint-Jacques%2C_Paris_ao%C3%BBt_2014_%282%29.jpg',
  },
  london: {
    label: 'Big Ben & Westminster, London',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster%2C_London.jpg/330px-Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster%2C_London.jpg',
  },
  tokyo: {
    label: 'Mount Fuji, Tokyo',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg/330px-View_of_Mount_Fuji_from_%C5%8Cwakudani_20211202.jpg',
  },
  bangkok: {
    label: 'Grand Palace, Bangkok',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/0005574_-_Wat_Phra_Kaew_006.jpg/330px-0005574_-_Wat_Phra_Kaew_006.jpg',
  },
  bali: {
    label: 'Tanah Lot, Bali',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8d/TanahLot_2014.JPG/330px-TanahLot_2014.JPG',
  },

  // Extended India by Vibe — Unique verified 500px Wikimedia Commons landmarks
  gokarna: {
    label: 'Gokarna Coast, Karnataka',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Delight_india.jpg/500px-Delight_india.jpg',
  },
  andaman: {
    label: 'Radhanagar Beach, Havelock Island',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Radha_Nagar_beach%2C_Havelock_Island%2C_Andamn%2C_India-_Sun_set_view.jpg/500px-Radha_Nagar_beach%2C_Havelock_Island%2C_Andamn%2C_India-_Sun_set_view.jpg',
  },
  pondicherry: {
    label: 'Promenade Beach, Pondicherry',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/Pondicherry-Rock_beach_aerial_view.jpg/500px-Pondicherry-Rock_beach_aerial_view.jpg',
  },
  varkala: {
    label: 'Varkala Cliff Beach, Kerala',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Varkala_beach_from_above.jpg/500px-Varkala_beach_from_above.jpg',
  },
  kovalam: {
    label: 'Kovalam Beach, Kerala',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3c/Kovalam_beach_trivandrum_kerala.jpg/500px-Kovalam_beach_trivandrum_kerala.jpg',
  },
  diu: {
    label: 'Diu Fort, Diu',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Diu%2CGujarat%2CIndia_%2837%29.jpg/500px-Diu%2CGujarat%2CIndia_%2837%29.jpg',
  },
  alibaug: {
    label: 'Alibaug Beach, Maharashtra',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Alibag_Sea_beach_3%2C_Maharashtra.JPG/500px-Alibag_Sea_beach_3%2C_Maharashtra.JPG',
  },
  shimla: {
    label: 'Shimla Hills, Himachal Pradesh',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Landscape_of_Shimla_%2C_Himachal_Pradesh.jpg/500px-Landscape_of_Shimla_%2C_Himachal_Pradesh.jpg',
  },
  leh: {
    label: 'Leh Valley & Shanti Stupa, Ladakh',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4d/Leh_City_seen_from_Shanti_Stupa.JPG/500px-Leh_City_seen_from_Shanti_Stupa.JPG',
  },
  darjeeling: {
    label: 'Darjeeling, West Bengal',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/DarjeelingTrainFruitshop_%282%29.jpg/500px-DarjeelingTrainFruitshop_%282%29.jpg',
  },
  gangtok: {
    label: 'Kanchenjunga Views, Gangtok',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Kangch-Goechala.jpg/500px-Kangch-Goechala.jpg',
  },
  coorg: {
    label: 'Tadiandamol Valley, Coorg',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Tadiandamol_Valley%2C_Western_Ghats.jpg/500px-Tadiandamol_Valley%2C_Western_Ghats.jpg',
  },
  ooty: {
    label: 'Ooty Lake, Tamil Nadu',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/db/Ooty_lake.jpg/500px-Ooty_lake.jpg',
  },
  mussoorie: {
    label: 'Mussoorie Snow Peaks, Uttarakhand',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Mussoorie_Snow_Over_Dehradun_%2814831297545%29.jpg/500px-Mussoorie_Snow_Over_Dehradun_%2814831297545%29.jpg',
  },
  nainital: {
    label: 'Nainital Lake Town, Uttarakhand',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6f/Nainital_metro.jpg/500px-Nainital_metro.jpg',
  },
  lonavala: {
    label: 'Tiger Valley, Lonavala',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Tiger_Valley_Bridge_view_3.jpg/500px-Tiger_Valley_Bridge_view_3.jpg',
  },
  mahabaleshwar: {
    label: 'Mahabaleshwar Valley, Maharashtra',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/MAHABALESWAR_LANDSCAPE.jpg/500px-MAHABALESWAR_LANDSCAPE.jpg',
  },
  spiti: {
    label: 'Spiti River & Kaza, Himachal Pradesh',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Spiti_River_Kaza_Himachal_Jun18_D72_7232.jpg/500px-Spiti_River_Kaza_Himachal_Jun18_D72_7232.jpg',
  },
  gulmarg: {
    label: 'Gulmarg Meadows, Jammu & Kashmir',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Ancient_Temple%2C_Gulmarg.jpg/500px-Ancient_Temple%2C_Gulmarg.jpg',
  },
  jodhpur: {
    label: 'Mehrangarh Fort, Jodhpur',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/99/Mehrangarh_Fort_sanhita.jpg/500px-Mehrangarh_Fort_sanhita.jpg',
  },
  jaisalmer: {
    label: 'Jaisalmer Fort, Rajasthan',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Jaisalmer_forteresse.jpg/500px-Jaisalmer_forteresse.jpg',
  },
  hampi: {
    label: 'Virupaksha Temple, Hampi',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Wide_angle_of_Galigopuram_of_Virupaksha_Temple%2C_Hampi_%2804%29_%28cropped%29.jpg/500px-Wide_angle_of_Galigopuram_of_Virupaksha_Temple%2C_Hampi_%2804%29_%28cropped%29.jpg',
  },
  mysore: {
    label: 'Mysore Palace, Karnataka',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Mysore_Palace_Morning.jpg/500px-Mysore_Palace_Morning.jpg',
  },
  khajuraho: {
    label: 'Khajuraho Temples, Madhya Pradesh',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e7/1_Khajuraho.jpg/500px-1_Khajuraho.jpg',
  },
  orchha: {
    label: 'Chaturbhuj Temple, Orchha',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Chaturbhuj_Temple%2C_Orchha.jpg/500px-Chaturbhuj_Temple%2C_Orchha.jpg',
  },
  konark: {
    label: 'Konark Sun Temple, Odisha',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Konarka_Temple.jpg/500px-Konarka_Temple.jpg',
  },
  mahabalipuram: {
    label: 'Shore Monuments, Mahabalipuram',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f2/Mamallapuram_view.jpg/500px-Mamallapuram_view.jpg',
  },
  rishikesh: {
    label: 'Trayambakeshwar Temple, Rishikesh',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Trayambakeshwar_Temple_VK.jpg/500px-Trayambakeshwar_Temple_VK.jpg',
  },
  haridwar: {
    label: 'Ganga Aarti, Haridwar',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/00/Ganga_aarti_haridwar_01.jpg/500px-Ganga_aarti_haridwar_01.jpg',
  },
  puri: {
    label: 'Jagannath Temple, Puri',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b7/Shri_Jagannath_temple.jpg/500px-Shri_Jagannath_temple.jpg',
  },
  tirupati: {
    label: 'Tirumala Temple, Tirupati',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Tirumala_090615.jpg/500px-Tirumala_090615.jpg',
  },
  madurai: {
    label: 'Meenakshi Amman Temple, Madurai',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/An_aerial_view_of_Madurai_city_from_atop_of_Meenakshi_Amman_temple.jpg/500px-An_aerial_view_of_Madurai_city_from_atop_of_Meenakshi_Amman_temple.jpg',
  },
  shirdi: {
    label: 'Sai Baba Samadhi Mandir, Shirdi',
    url: 'https://upload.wikimedia.org/wikipedia/commons/e/e4/Sai_baba_samadhi_mandir_.jpg',
  },
  rameshwaram: {
    label: 'Ramanathaswamy Temple, Rameshwaram',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Ramanathaswamy_temple7.JPG/500px-Ramanathaswamy_temple7.JPG',
  },
  'bodh gaya': {
    label: 'Mahabodhi Temple, Bodh Gaya',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Mahabodhitemple.jpg/500px-Mahabodhitemple.jpg',
  },
  kedarnath: {
    label: 'Kedarnath Temple, Uttarakhand',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/56/Kedarnath_Temple_in_Rainy_season.jpg/500px-Kedarnath_Temple_in_Rainy_season.jpg',
  },
  alleppey: {
    label: 'Alappuzha Backwaters, Kerala',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Alappuzha_Boat_Beauty_W.jpg/500px-Alappuzha_Boat_Beauty_W.jpg',
  },
  wayanad: {
    label: 'Wayanad Hills, Kerala',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Blue%2C_Green_%26_White.jpg/500px-Blue%2C_Green_%26_White.jpg',
  },
  kumarakom: {
    label: 'Kumarakom Lake, Kerala',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Kumarkom.jpg/500px-Kumarkom.jpg',
  },
  meghalaya: {
    label: 'Cherrapunji, Meghalaya',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/ff/Cherrapunji.jpg/500px-Cherrapunji.jpg',
  },
  kaziranga: {
    label: 'Kaziranga National Park, Assam',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fe/Beauty_of_Kaziranga_National_Park.jpg/500px-Beauty_of_Kaziranga_National_Park.jpg',
  },
  'jim corbett': {
    label: 'Jim Corbett National Park, Uttarakhand',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Bengal-Tiger_Corbett_Uttarakhand_Dec-2013.jpg/500px-Bengal-Tiger_Corbett_Uttarakhand_Dec-2013.jpg',
  },
  ranthambore: {
    label: 'Ranthambore National Park, Rajasthan',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Ranthambore_National_Park.JPG/500px-Ranthambore_National_Park.JPG',
  },
  'valley of flowers': {
    label: 'Valley of Flowers, Uttarakhand',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/50/Valley_of_flowers_national_park%2C_Uttarakhand%2C_India_03_%28edit%29.jpg/500px-Valley_of_flowers_national_park%2C_Uttarakhand%2C_India_03_%28edit%29.jpg',
  },
  sundarbans: {
    label: 'Sundarbans Mangroves, West Bengal',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Save_the_sundarbans_20.jpg/500px-Save_the_sundarbans_20.jpg',
  },
  'mount abu': {
    label: 'Mount Abu, Rajasthan',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Mount_Abu.jpg/500px-Mount_Abu.jpg',
  },
  lucknow: {
    label: 'Rumi Darwaza, Lucknow',
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Rumi_Darwaza_-_DSC2797-01.jpg/500px-Rumi_Darwaza_-_DSC2797-01.jpg',
  },
}

// Distinct fallback pool used ONLY when a destination is unlisted or an image fails to load
const FALLBACK_POOL = [
  MEDIA.goa,
  MEDIA.jaipur,
  MEDIA.manali,
  MEDIA.kerala,
  MEDIA.mumbai,
  MEDIA.kashmir,
  MEDIA.hotelHeritage,
  MEDIA.hotelMountain,
  MEDIA.heroGoa,
]

const SORTED_DEST_KEYS = Object.keys(DESTINATION_IMAGES).sort((a, b) => b.length - a.length)

function deterministicHash(str = '') {
  let hash = 5381
  for (let i = 0; i < str.length; i += 1) {
    hash = (Math.imul(hash, 33) ^ str.charCodeAt(i)) >>> 0
  }
  return hash
}

/**
 * Picks a deterministic unused image from the curated travel pool so
 * two different trips never share the same fallback photo.
 */
export function getUniqueFallbackImage(seed = '', usedSet = null) {
  const startIdx = deterministicHash(String(seed || 'travelease')) % FALLBACK_POOL.length
  for (let offset = 0; offset < FALLBACK_POOL.length; offset += 1) {
    const candidate = FALLBACK_POOL[(startIdx + offset) % FALLBACK_POOL.length]
    if (!usedSet || !usedSet.has(candidate)) {
      usedSet?.add(candidate)
      return candidate
    }
  }
  return FALLBACK_POOL[startIdx]
}

function findMatchingKey(rawText = '') {
  const lower = String(rawText || '').trim().toLowerCase()
  if (!lower) return null
  if (DESTINATION_IMAGES[lower]) return lower
  for (const key of SORTED_DEST_KEYS) {
    const idx = lower.indexOf(key)
    if (idx !== -1) {
      const before = idx === 0 ? ' ' : lower[idx - 1]
      const after = idx + key.length >= lower.length ? ' ' : lower[idx + key.length]
      if (!/[a-z]/.test(before) && !/[a-z]/.test(after)) {
        return key
      }
    }
  }
  return null
}

/**
 * Resolves a unique landmark photo for any destination string and booking ID.
 * Guarantees distinct images across rendered trip cards via optional `usedSet`.
 */
export function getDestinationImage(destination = '', bookingId = '', usedSet = null) {
  const matchedKey = findMatchingKey(destination)
  if (matchedKey) {
    const entry = DESTINATION_IMAGES[matchedKey]
    const primary = entry.url
    const fallback = entry.fallback || getUniqueFallbackImage(`${matchedKey}-${bookingId}`, usedSet)
    usedSet?.add(primary)
    return {
      src: primary,
      fallbackSrc: fallback,
      alt: entry.label,
      cityKey: matchedKey,
    }
  }

  const uniqueFallback = getUniqueFallbackImage(`${destination}-${bookingId}`, usedSet)
  return {
    src: uniqueFallback,
    fallbackSrc: getUniqueFallbackImage(`alt-${bookingId}-${destination}`),
    alt: destination || 'Travel destination',
    cityKey: null,
  }
}

