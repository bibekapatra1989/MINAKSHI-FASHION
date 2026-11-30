import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const ROOT = process.cwd();
const IMG_DIR = path.resolve(ROOT, 'src/assets/images');
const OUT_DIR = path.resolve(IMG_DIR, 'products');

fs.mkdirSync(OUT_DIR, { recursive: true });

// Remove any temporary test images
for (const file of fs.readdirSync(OUT_DIR)) {
  if (file.startsWith('_test')) {
    fs.unlinkSync(path.join(OUT_DIR, file));
  }
}

const SRC = {
  crimsonBanarasi: 'saree_crimson_banarasi_1795959513570.jpg',
  marigoldKanjivaram: 'saree_marigold_kanjivaram_1795959513595.jpg',
  emeraldPaithani: 'saree_emerald_paithani_1795959515575.jpg',
  roseOrganza: 'saree_organza_rose_pink_1795961613687.jpg',
  plumGeorgette: 'saree_plum_party_georgette_1795961613331.jpg',
  tealBandhani: 'saree_teal_bandhani_silk_1795961613834.jpg',
  cottonIndigoSaree: 'cotton_handloom_saree_1796046417195.jpg',
  navySequinSaree: 'navy_sequin_party_saree_1796046417340.jpg',
  heroNavyBanner: 'hero_navy_saree_deals_1795963402436.jpg',
  heroPalaceBanner: 'hero_palace_sarees_banner_1795959512542.jpg',

  burgundyKurti: 'womens_burgundy_kurti_set_1795960858496.jpg',
  ivoryAnarkali: 'womens_ivory_anarkali_set_1795959516051.jpg',
  plumSharara: 'womens_plum_sharara_suit_1795961615202.jpg',
  bridalLehenga: 'womens_bridal_lehenga_gown_1795960859167.jpg',
  rosePartyGown: 'womens_rose_party_gown_1795961614440.jpg',
  floralWesternDress: 'womens_floral_western_dress_1795961614999.jpg',
  indigoKurtiPalazzo: 'indigo_cotton_kurti_palazzo_1796046417689.jpg',
  peplumTopCoord: 'womens_peplum_top_coord_1796046419025.jpg',
  emeraldSalwar: 'emerald_festive_salwar_dupatta_1796046418967.jpg',
  bridalPotli: 'bridal_potli_clutch_bag_1796046419200.jpg',

  fashionHandbag: 'fashion_tote_handbag_1795971991883.jpg',
  hairStole: 'hair_accessories_stole_1795971991370.jpg',
  makeupKit: 'beauty_makeup_kit_1795971367742.jpg',
  lipstickFoundation: 'lipstick_foundation_makeup_1795971993233.jpg',
  footwearCollection: 'womens_footwear_collection_1795971367926.jpg',
  mojariSneakers: 'ethnic_mojari_sneakers_1795971993284.jpg',
  cottonLoungewear: 'cotton_loungewear_essentials_1795971992971.jpg',

  girlsEthnic: 'kids_fashion_ethnic_1795971368991.jpg',
  girlsFrock: 'girls_floral_party_frock_1796047026448.jpg',
  boysCasual: 'boys_casual_shirt_shorts_1796047024841.jpg',
  boysKurta: 'boys_ethnic_kurta_pajama_1796047025402.jpg',

  babyEssentials: 'baby_products_essentials_1795971368613.jpg',
  toysPuzzle: 'toys_games_set_1795971369560.jpg',
  teddyBear: 'plush_golden_teddy_bear_1796047025870.jpg',
  buildingBlocks: 'colorful_building_blocks_set_1796047026776.jpg',
  woodenBoardGame: 'family_wooden_board_game_1796047027774.jpg',

  goldJewellery: 'womens_gold_jewellery_1795971368378.jpg',
  kundanChoker: 'bridal_kundan_choker_1795971993660.jpg',
};

/**
 * Each spec produces a distinct 600x800 JPG at src/assets/images/products/<id>.jpg
 * Optional fields:
 * - crop: ImageMagick geometry e.g. '450x600+25+200'
 * - extent: e.g. { size: '750x1000', bg: '#EAE5DB' } for centering wide horizontal crops cleanly
 * - flop: boolean (horizontal mirror for editorial variation)
 * - maskFx: HSL hue/sat selector e.g. '(u>0.44 && u<0.82)' so ONLY garment pixels are recolored, preserving skin/backdrop
 * - satMin: minimum saturation for mask (default 0.12)
 * - modulate: [brightness, saturation, hue] (default [100,100,100])
 * - tint: { color: string, amount: number } using -fill <color> -colorize <amount>
 */
const PRODUCT_SPECS = [
  // ==================== SAREES (35) ====================
  { id: 'sar-01-banarasi-silk', src: SRC.crimsonBanarasi },
  { id: 'sar-02-kanjivaram-silk', src: SRC.marigoldKanjivaram },
  { id: 'sar-03-paithani', src: SRC.emeraldPaithani },
  { id: 'sar-04-organza', src: SRC.roseOrganza },
  { id: 'sar-05-georgette', src: SRC.plumGeorgette },
  { id: 'sar-06-cotton', src: SRC.cottonIndigoSaree },
  {
    id: 'sar-07-chiffon',
    src: SRC.cottonIndigoSaree,
    maskFx: '(u>0.44 && u<0.82)',
    satMin: 0.10,
    modulate: [106, 130, 112], // Vivid Cobalt Blue
    crop: '740x986+90+30',
  },
  { id: 'sar-08-party-wear', src: SRC.navySequinSaree },
  {
    id: 'sar-09-wedding',
    src: SRC.heroPalaceBanner,
    crop: '270x535+60+200', // Crimson Bridal Banarasi standing cleanly under palace arch
  },
  {
    id: 'sar-10-designer-silk',
    src: SRC.heroPalaceBanner,
    crop: '270x535+245+200', // Teal Jacquard Banarasi standing cleanly without neighbor edge
  },
  {
    id: 'sar-11-printed',
    src: SRC.heroNavyBanner,
    crop: '555x740+805+20', // Saffron / Orange silk model on navy
  },
  {
    id: 'sar-12-floral',
    src: SRC.cottonIndigoSaree,
    crop: '740x986+15+55',
    maskFx: '(u>0.44 && u<0.82) && (j/h>0.24)',
    satMin: 0.10,
    modulate: [110, 108, 62], // Crisp Mint-Sage botanical handloom jamdani
    flop: true,
  },
  {
    id: 'sar-13-embroidered',
    src: SRC.plumGeorgette,
    maskFx: '(u>0.70 && u<0.98)',
    satMin: 0.12,
    modulate: [95, 115, 62], // Midnight Navy embroidered georgette
    flop: true,
  },
  {
    id: 'sar-14-handloom',
    src: SRC.tealBandhani,
    maskFx: '(u>0.38 && u<0.65)',
    satMin: 0.14,
    modulate: [98, 125, 192], // Warm Copper Rust / Terracotta handloom
    crop: '760x1013+70+30',
  },
  {
    id: 'sar-15-soft-silk',
    src: SRC.emeraldPaithani,
    maskFx: '(u>0.28 && u<0.58)',
    satMin: 0.14,
    modulate: [96, 120, 140], // Peacock Navy soft silk
    flop: true,
  },
  {
    id: 'sar-16-linen',
    src: SRC.cottonIndigoSaree,
    maskFx: '(u>0.44 && u<0.82)',
    satMin: 0.10,
    modulate: [104, 48, 102], // Cool Slate Blue muted flax linen
    flop: true,
  },
  { id: 'sar-17-bandhani', src: SRC.tealBandhani },
  {
    id: 'sar-18-chanderi',
    src: SRC.cottonIndigoSaree,
    maskFx: '(u>0.44 && u<0.82)',
    satMin: 0.10,
    modulate: [108, 95, 72], // Seafoam green Chanderi
    crop: '780x1040+60+40',
    flop: true,
  },
  {
    id: 'sar-19-maheshwari',
    src: SRC.heroPalaceBanner,
    crop: '270x535+245+200',
    maskFx: '(u>0.38 && u<0.65) && (j/h>0.24)',
    satMin: 0.14,
    modulate: [92, 115, 118], // Deep Navy Maheshwari weave
    flop: true,
  },
  {
    id: 'sar-20-patola',
    src: SRC.tealBandhani,
    maskFx: '(u>0.38 && u<0.65)',
    satMin: 0.14,
    modulate: [104, 135, 198], // Tangerine Gold Patola
    flop: true,
  },
  {
    id: 'sar-21-net',
    src: SRC.roseOrganza,
    crop: '740x986+80+40',
    modulate: [100, 72, 114], // Champagne Pearl sheer net
    flop: true,
  },
  {
    id: 'sar-22-tissue',
    src: SRC.heroNavyBanner,
    crop: '525x700+825+25',
    modulate: [100, 52, 116], // Luminous Champagne-Gold metallic tissue
    flop: true,
  },
  {
    id: 'sar-23-ruffle',
    src: SRC.navySequinSaree,
    crop: '740x986+80+40',
    maskFx: '(u>0.48 && u<0.82)',
    satMin: 0.10,
    modulate: [105, 125, 108], // Royal Navy cascade
    flop: true,
  },
  {
    id: 'sar-24-festive',
    src: SRC.heroPalaceBanner,
    crop: '270x535+945+200', // Real Festive Rani-Pink Paithani Silk standing cleanly in palace arch
  },
  {
    id: 'sar-25-daily-wear',
    src: SRC.cottonIndigoSaree,
    maskFx: '(u>0.44 && u<0.82) && (j/h>0.24)',
    satMin: 0.10,
    modulate: [115, 92, 92], // Light Ice Blue airy georgette
    crop: '700x933+100+25',
  },
  {
    id: 'sar-26-traditional',
    src: SRC.heroPalaceBanner,
    crop: '275x535+1095+190', // Emerald Traditional Silk standing cleanly in palace arch (full head)
  },
  {
    id: 'sar-27-kalamkari',
    src: SRC.tealBandhani,
    maskFx: '(u>0.38 && u<0.65)',
    satMin: 0.14,
    modulate: [94, 115, 118], // Deep Indigo & Ochre Kalamkari
    crop: '730x973+95+140',
  },
  {
    id: 'sar-28-mirror-work',
    src: SRC.plumGeorgette,
    maskFx: '(u>0.70 && u<0.98)',
    satMin: 0.12,
    modulate: [106, 125, 152], // Royal Amber / Magenta Mirror Work
    crop: '740x986+80+40',
  },
  {
    id: 'sar-29-satin',
    src: SRC.navySequinSaree,
    maskFx: '(u>0.48 && u<0.82)',
    satMin: 0.10,
    modulate: [110, 140, 114], // Midnight Cobalt Liquid Satin
    crop: '760x1013+70+180',
  },
  {
    id: 'sar-30-wedding-silk',
    src: SRC.marigoldKanjivaram,
    modulate: [98, 125, 92], // Sindoori Orange & Gold Brocade
    crop: '740x986+80+35',
    flop: true,
  },
  {
    id: 'sar-31-south-indian',
    src: SRC.cottonIndigoSaree,
    maskFx: '(u>0.44 && u<0.82)',
    satMin: 0.10,
    modulate: [122, 22, 112], // Pale Ivory Kasavu & border
    crop: '760x1013+70+30',
  },
  {
    id: 'sar-32-designer-party',
    src: SRC.plumGeorgette,
    maskFx: '(u>0.70 && u<0.98)',
    satMin: 0.12,
    modulate: [100, 115, 18], // Forest Emerald cutwork party drape
    crop: '750x1000+75+45',
  },
  {
    id: 'sar-33-lightweight',
    src: SRC.emeraldPaithani,
    maskFx: '(u>0.28 && u<0.58) && (j/h>0.22)',
    satMin: 0.14,
    modulate: [116, 78, 130], // Featherlight Pastel Sky Mint
    crop: '740x986+80+40',
  },
  {
    id: 'sar-34-sequin',
    src: SRC.navySequinSaree,
    crop: '690x920+105+30',
    modulate: [104, 115, 100], // Starlight Navy close-up sequin glisten
  },
  {
    id: 'sar-35-premium-bridal',
    src: SRC.crimsonBanarasi,
    crop: '740x986+75+40',
    modulate: [102, 112, 102], // Maharani Bridal silk close-up
    flop: true,
  },

  // ==================== LADIES FASHION (27) ====================
  { id: 'wom-01-designer-kurti', src: SRC.burgundyKurti },
  { id: 'wom-02-cotton-kurti', src: SRC.indigoKurtiPalazzo },
  { id: 'wom-03-anarkali-kurti', src: SRC.ivoryAnarkali },
  {
    id: 'wom-04-kurti-pant-set',
    src: SRC.indigoKurtiPalazzo,
    maskFx: '(u>0.46 && u<0.80)',
    satMin: 0.14,
    modulate: [88, 120, 106], // Royal Navy 3-piece suit
    flop: true,
  },
  {
    id: 'wom-05-palazzo-suit-set',
    src: SRC.emeraldSalwar,
    maskFx: '(u>0.30 && u<0.58)',
    satMin: 0.16,
    modulate: [100, 120, 118], // Peacock Teal Palazzo Set
    flop: true,
  },
  {
    id: 'wom-06-straight-kurta-set',
    src: SRC.indigoKurtiPalazzo,
    maskFx: '(u>0.46 && u<0.80)',
    satMin: 0.14,
    modulate: [116, 85, 92], // Sky Blue Chikankari kurta
    crop: '740x986+80+40',
  },
  { id: 'wom-07-sharara-suit', src: SRC.plumSharara },
  { id: 'wom-08-salwar-suit', src: SRC.emeraldSalwar },
  { id: 'wom-09-party-gown', src: SRC.rosePartyGown },
  { id: 'wom-10-designer-lehenga', src: SRC.bridalLehenga },
  { id: 'wom-11-western-dress', src: SRC.floralWesternDress },
  {
    id: 'wom-12-floral-maxi-dress',
    src: SRC.floralWesternDress,
    crop: '740x986+75+30',
    modulate: [102, 115, 108], // Warm Coral-Peach sunlit floral maxi
    flop: true,
  },
  { id: 'wom-13-coord-set', src: SRC.peplumTopCoord },
  {
    id: 'wom-14-ethnic-wear-dress',
    src: SRC.plumSharara,
    maskFx: '(u>0.70 && u<0.98) && (j/h>0.23)',
    satMin: 0.14,
    modulate: [102, 120, 42], // Royal Teal/Cobalt flared ethnic gown
    flop: true,
  },
  {
    id: 'wom-15-party-wear-dress',
    src: SRC.rosePartyGown,
    crop: '730x973+85+35',
    modulate: [96, 118, 86], // Deep Wine-Berry pleated cocktail gown (clean 16-bit modulation)
    flop: true,
  },
  {
    id: 'wom-16-womens-tops',
    src: SRC.peplumTopCoord,
    crop: '630x840+135+35', // Tighter torso focus highlighting the ivory schiffli peplum top!
  },
  {
    id: 'wom-17-long-kurti',
    src: SRC.burgundyKurti,
    maskFx: '(u>0.82 || u<0.03) && (j/h>0.24)',
    satMin: 0.16,
    modulate: [88, 120, 34], // Deep Navy Gold-Buttoned Long Kurti
    flop: true,
  },
  {
    id: 'wom-18-short-kurti',
    src: SRC.indigoKurtiPalazzo,
    maskFx: '(u>0.46 && u<0.80)',
    satMin: 0.14,
    modulate: [100, 125, 192], // Coral Peach chikankari short tunic crop
    crop: '645x860+125+25',
  },
  {
    id: 'wom-19-nightwear',
    src: SRC.cottonLoungewear,
    crop: '440x587+35+250',
    modulate: [100, 125, 152], // Soft Rose-Blush cotton pajama set close-up
    flop: true,
  },
  {
    id: 'wom-20-leggings',
    src: SRC.indigoKurtiPalazzo,
    crop: '615x820+145+380', // Waist-down ivory & navy legging/palazzo drape focus
    maskFx: '(u>0.46 && u<0.80)',
    satMin: 0.14,
    modulate: [82, 110, 104], // Deep Navy & Ivory bottom stretch wear
  },
  {
    id: 'wom-21-designer-dupatta',
    src: SRC.emeraldSalwar,
    crop: '660x880+110+260', // Rich zari-woven dupatta drape focus shifted to Midnight Navy & Gold
    maskFx: '(u>0.30 && u<0.58)',
    satMin: 0.16,
    modulate: [90, 120, 138],
  },
  {
    id: 'wom-22-festive-wear-suit',
    src: SRC.ivoryAnarkali,
    crop: '740x986+80+35',
    modulate: [100, 108, 96],
    flop: true,
  },
  {
    id: 'wom-23-wedding-wear-dress',
    src: SRC.bridalLehenga,
    crop: '740x986+75+40',
    flop: true,
  },
  {
    id: 'wom-24-embroidered-suit',
    src: SRC.plumSharara,
    maskFx: '(u>0.70 && u<0.98)',
    satMin: 0.14,
    modulate: [90, 118, 62], // Midnight Navy Kashmiri resham embroidered suit
    crop: '740x986+80+40',
  },
  {
    id: 'wom-25-casual-wear-dress',
    src: SRC.floralWesternDress,
    crop: '710x946+90+25',
    modulate: [100, 82, 88], // Cool twilight cotton everyday tiered midi
  },
  { id: 'wom-26-fashion-accessories-potli', src: SRC.bridalPotli },
  {
    id: 'wom-27-fashion-accessories-jhumka',
    src: SRC.goldJewellery,
    crop: '315x420+570+370', // Chandbali jhumka earrings close-up
  },

  // ==================== FASHION & BEAUTY (3) ====================
  { id: 'fab-01-fashion-bags', src: SRC.fashionHandbag },
  {
    id: 'fab-02-hair-accessories',
    src: SRC.hairStole,
    crop: '780x510+60+45',
    extent: { size: '780x1040', bg: '#ECEAE2' }, // Centered studio flatlay of pearl clips & satin scrunchies
  },
  {
    id: 'fab-03-fashion-accessories-belt-scarf',
    src: SRC.hairStole,
    crop: '750x540+75+585',
    extent: { size: '750x1000', bg: '#ECEAE2' }, // Centered studio flatlay of printed satin silk stole
  },

  // ==================== BEAUTY & MAKEUP (6) ====================
  {
    id: 'bty-01-makeup-kits',
    src: SRC.makeupKit,
    crop: '480x640+20+185', // Velvet gold eyeshadow palette kit
  },
  {
    id: 'bty-02-lipstick',
    src: SRC.lipstickFoundation,
    crop: '315x420+20+490', // Crimson & Rose velvet matte lipsticks duo
  },
  {
    id: 'bty-03-foundation',
    src: SRC.makeupKit,
    crop: '375x500+165+665', // Glass luminous liquid serum foundation bottle
  },
  {
    id: 'bty-04-kajal',
    src: SRC.lipstickFoundation,
    crop: '300x400+385+365', // Jet black waterproof kajal stick
  },
  {
    id: 'bty-05-face-makeup',
    src: SRC.lipstickFoundation,
    crop: '390x520+495+520', // Rose glow blush & mirrored compact palette
  },
  {
    id: 'bty-06-beauty-accessories',
    src: SRC.makeupKit,
    crop: '435x580+455+565', // Soft rose-gold makeup brushes set
  },

  // ==================== SHOES & FOOTWEAR (5) ====================
  {
    id: 'sho-01-womens-sandals',
    src: SRC.footwearCollection,
    crop: '450x600+25+200', // Champagne gold festive strappy sandals
  },
  {
    id: 'sho-02-heels',
    src: SRC.footwearCollection,
    crop: '420x560+45+215',
    modulate: [99, 130, 82], // Rich Copper-Rose block heels (mirrored)
    flop: true,
  },
  {
    id: 'sho-03-flats',
    src: SRC.footwearCollection,
    crop: '410x546+410+295', // Ivory pearl & gold zari embroidered mojari jutti flats
  },
  {
    id: 'sho-04-sneakers',
    src: SRC.mojariSneakers,
    crop: '480x640+400+465', // Crisp white lightweight walking sneakers
  },
  {
    id: 'sho-05-casual-shoes',
    src: SRC.footwearCollection,
    crop: '435x580+440+560',
    modulate: [100, 110, 96], // Clean studio lifestyle sneaker on stone plinth
    flop: true,
  },

  // ==================== WOMEN'S LINGERIE & INNERWEAR (4) ====================
  {
    id: 'lin-01-womens-innerwear',
    src: SRC.cottonLoungewear,
    crop: '440x587+445+280', // Ivory pure combed cotton everyday set
  },
  {
    id: 'lin-02-everyday-essentials',
    src: SRC.cottonLoungewear,
    crop: '405x540+460+265',
    modulate: [101, 130, 92], // Warm blush-cream cotton camisole multipack
    flop: true,
  },
  {
    id: 'lin-03-comfortable-nightwear',
    src: SRC.cottonLoungewear,
    crop: '465x620+20+235', // Powder blue button-down cotton pajama set
  },
  {
    id: 'lin-04-floral-nightdress',
    src: SRC.cottonLoungewear,
    crop: '450x600+30+245',
    modulate: [101, 135, 76], // Fresh mint-sage cotton loungewear
    flop: true,
  },

  // ==================== KIDS FASHION (4 — ZERO SHARED DRESS/MODEL) ====================
  { id: 'kid-01-kids-dresses', src: SRC.girlsFrock },
  {
    id: 'kid-02-girls-clothing',
    src: SRC.girlsEthnic,
    crop: '450x680+65+215',
    extent: { size: '540x720', bg: '#E6DBC9' }, // Strictly the pink floral girls frock on wooden hanger (no boys kurta)
  },
  { id: 'kid-03-boys-clothing', src: SRC.boysCasual },
  { id: 'kid-04-kids-ethnic-wear', src: SRC.boysKurta },

  // ==================== BABY PRODUCTS (3) ====================
  {
    id: 'bab-01-baby-clothing',
    src: SRC.babyEssentials,
    crop: '480x640+35+435', // Soft peach organic cotton newborn romper
  },
  {
    id: 'bab-02-baby-accessories',
    src: SRC.babyEssentials,
    crop: '530x707+340+335', // Muslin swaddle bow, knitted booties & bib
  },
  {
    id: 'bab-03-baby-essentials',
    src: SRC.babyEssentials, // Complete pastel cotton nursery tray
    modulate: [103, 108, 102],
  },

  // ==================== TOYS & GAMES (4 — ZERO SHARED TEDDY BEAR) ====================
  {
    id: 'toy-01-educational-toys',
    src: SRC.toysPuzzle,
    crop: '540x720+340+400', // Wooden counting blocks & shape sorter puzzle ONLY (no teddy bear!)
  },
  { id: 'toy-02-soft-toys', src: SRC.teddyBear },
  { id: 'toy-03-building-toys', src: SRC.buildingBlocks },
  { id: 'toy-04-indoor-games', src: SRC.woodenBoardGame },

  // ==================== WOMEN'S JEWELLERY (7 — 7 DISTINCT JEWELLERY PIECES) ====================
  {
    id: 'jew-01-earrings',
    src: SRC.kundanChoker,
    crop: '300x400+585+590', // Gold kundan & pearl dome jhumka earrings
  },
  {
    id: 'jew-02-necklaces',
    src: SRC.kundanChoker,
    crop: '560x747+168+130', // Bridal layered pearl & kundan choker set
  },
  {
    id: 'jew-03-bangles',
    src: SRC.goldJewellery,
    crop: '430x573+40+580', // Antique gold & ruby stone kada bangles stack
  },
  {
    id: 'jew-04-bracelets',
    src: SRC.kundanChoker,
    crop: '270x360+35+615', // Rose-gold sparkling crystal bracelet
    modulate: [103, 118, 95],
  },
  {
    id: 'jew-05-rings',
    src: SRC.goldJewellery,
    crop: '320x427+440+685', // Floral kundan & pearl cocktail finger ring
  },
  {
    id: 'jew-06-traditional-jewellery',
    src: SRC.goldJewellery,
    crop: '615x820+275+120', // South Indian temple matte gold necklace & jhumkas
  },
  {
    id: 'jew-07-artificial-jewellery',
    src: SRC.kundanChoker,
    crop: '520x693+188+165',
    modulate: [105, 18, 100], // Silver-rhodium American diamond sparkle choker
  },
];

async function buildOne(spec) {
  const inputPath = path.join(IMG_DIR, spec.src);
  const outputPath = path.join(OUT_DIR, `${spec.id}.jpg`);

  if (!fs.existsSync(inputPath)) {
    throw new Error(`Missing source image ${inputPath} for ${spec.id}`);
  }

  const args = [inputPath, '-depth', '16'];

  if (spec.crop) {
    args.push('-crop', spec.crop, '+repage');
  }
  if (spec.extent) {
    args.push('-gravity', 'center', '-background', spec.extent.bg, '-extent', spec.extent.size);
  }
  if (spec.flop) {
    args.push('-flop');
  }

  if (spec.maskFx && spec.modulate) {
    const [b, s, h] = spec.modulate;
    const satMin = spec.satMin ?? 0.12;
    args.push(
      '(', '-clone', '0', '-modulate', `${b},${s},${h}`, ')',
      '(', '-clone', '0', '-colorspace', 'HSL', '-separate',
        '(', '-clone', '0', '-fx', `${spec.maskFx}?1:0`, ')',
        '(', '-clone', '1', '-fx', `(u>${satMin})?1:0`, ')',
        '-delete', '0,1,2', '-compose', 'Multiply', '-composite', '-blur', '0x1.5',
      ')',
      '-compose', 'Over', '-composite'
    );
  } else if (spec.modulate) {
    const [b, s, h] = spec.modulate;
    args.push('-modulate', `${b},${s},${h}`);
  }

  if (spec.tint) {
    args.push('-fill', spec.tint.color, '-colorize', String(spec.tint.amount));
  }

  args.push('-resize', '600x800^', '-gravity', 'center', '-extent', '600x800', '-depth', '8', '-quality', '90', outputPath);

  await execFileAsync('convert', args);
  return spec.id;
}

async function main() {
  const seen = new Set();
  for (const s of PRODUCT_SPECS) {
    if (seen.has(s.id)) throw new Error(`Duplicate spec id: ${s.id}`);
    seen.add(s.id);
  }
  const onlyArg = process.argv.find((a) => a.startsWith('--only='));
  const onlySet = onlyArg
    ? new Set(onlyArg.slice('--only='.length).split(',').map((s) => s.trim()).filter(Boolean))
    : null;
  const targets = onlySet
    ? PRODUCT_SPECS.filter((s) => onlySet.has(s.id))
    : PRODUCT_SPECS;

  console.log(`Generating ${targets.length} unique studio product images...`);

  const concurrency = 6;
  let completed = 0;
  for (let i = 0; i < targets.length; i += concurrency) {
    const batch = targets.slice(i, i + concurrency);
    await Promise.all(batch.map((spec) => buildOne(spec)));
    completed += batch.length;
    process.stdout.write(`\rProcessed ${completed}/${targets.length}`);
  }
  console.log('\nAll unique product images built successfully.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
