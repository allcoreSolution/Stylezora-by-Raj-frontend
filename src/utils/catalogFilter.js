import { MASTER_CATEGORIES, OCCASION_COLLECTIONS } from '../data/masterCatalogue.js';

const LEGACY_FLAT_NAV_NAMES = new Set([
  'lehengas',
  'sarees',
  'gowns',
  'anarkalis',
  'menswear',
  'accessories',
  'kids',
  'watches',
  'shirts',
  'jeans',
  'ladies',
]);

const BEAUTY_STUDIO_CATS = [
  'Makeup & Beauty',
  'Hair Styling & Hair Accessories',
  'Skincare & Beauty Tools',
  "Grooming & Men's Beauty",
  'Bridal Beauty',
  'Professional Makeup Artist Equipment',
  'Lifestyle & Event Accessories',
];

export function buildMegaCatalogMenu(dynamicCategories) {
  const sourceCats =
    Array.isArray(dynamicCategories) && dynamicCategories.length
      ? dynamicCategories.filter(
          (c) =>
            c.active !== false &&
            (!LEGACY_FLAT_NAV_NAMES.has(String(c.name || '').toLowerCase()) ||
              (Array.isArray(c.subcategories) && c.subcategories.length > 0))
        )
      : MASTER_CATEGORIES;

  const primaryCats = sourceCats.filter((c) => !BEAUTY_STUDIO_CATS.includes(c.name));
  const beautyCats = sourceCats.filter((c) => BEAUTY_STUDIO_CATS.includes(c.name));

  const menu = [
    {
      id: 'All',
      label: 'All Catalog',
      cats: [],
      subcategories: [],
      occasions: OCCASION_COLLECTIONS.map((o) => ({ label: o.name, filter: o.name })),
      desc: 'Every luxury outfit, beauty kit, styling tool, MUA gear, footwear, bag & jewellery for rent',
    },
    ...primaryCats.map((mc) => ({
      id: mc.name,
      label: mc.name,
      image: mc.image || '',
      cats: (mc.subcategories || []).map((s) => s.name),
      subcategories: mc.subcategories || [],
      occasions:
        mc.name === 'Women'
          ? [
              { label: 'Bridal & Wedding', filter: 'Women:Wedding Wear' },
              { label: 'Party & Cocktail', filter: 'Women:Party Wear' },
              { label: 'Sarees & Drapes', filter: 'Women:Sarees' },
              { label: 'Lehenga Cholis', filter: 'Women:Lehenga' },
              { label: 'Bridal Beauty', filter: 'Bridal Beauty' },
              { label: 'Makeup & Beauty', filter: 'Makeup & Beauty' },
            ]
          : mc.name === 'Men'
          ? [
              { label: 'Wedding Sherwanis', filter: 'Men:Wedding Wear' },
              { label: 'Formal & Tuxedos', filter: 'Men:Formal Wear' },
              { label: 'Party Wear', filter: 'Men:Party Wear' },
              { label: 'Ethnic Kurtas', filter: 'Men:Ethnic Wear' },
              { label: "Grooming & Men's Beauty", filter: "Grooming & Men's Beauty" },
            ]
          : mc.name === 'Boys'
          ? [
              { label: 'Boys Wedding Wear', filter: 'Boys:Wedding Wear' },
              { label: 'Boys Party Wear', filter: 'Boys:Party Wear' },
            ]
          : mc.name === 'Girls'
          ? [
              { label: 'Girls Wedding & Lehenga', filter: 'Girls:Wedding Wear' },
              { label: 'Girls Party & Gowns', filter: 'Girls:Party Wear' },
            ]
          : [],
      desc: mc.desc || '',
    })),
  ];

  if (beautyCats.length > 0) {
    menu.push({
      id: 'Beauty & Studio',
      label: 'Beauty & Studio',
      isGroup: true,
      image: beautyCats[0]?.image || '',
      cats: beautyCats.map((c) => c.name),
      subcategories: beautyCats.map((c) => ({
        name: c.name,
        filterId: c.name,
        image: c.image || '',
      })),
      occasions: [
        { label: 'Bridal Beauty', filter: 'Bridal Beauty' },
        { label: 'Makeup & Beauty', filter: 'Makeup & Beauty' },
        { label: "Grooming & Men's Beauty", filter: "Grooming & Men's Beauty" },
        { label: 'MUA Pro Equipment', filter: 'Professional Makeup Artist Equipment' },
      ],
      desc: 'Makeup kits, hair stylers, skincare devices, bridal beauty & professional MUA studio equipment for rent',
    });
  }

  return menu;
}

export const MEGA_CATALOG_MENU = buildMegaCatalogMenu(MASTER_CATEGORIES);

const WOMEN_LEGACY_CATS = ['Lehengas', 'Sarees', 'Gowns', 'Anarkalis', 'Ladies'];
const MEN_LEGACY_CATS = ['Menswear', 'Shirts', 'Jeans'];

export function matchesCategoryFilter(product, category) {
  if (!category || category === 'All') return true;
  const cat = String(product?.category || '');
  const mainCat = String(product?.mainCategory || '');
  const subCat = String(product?.subcategory || '');
  const pType = String(product?.productType || '');
  const col = String(product?.collection || '');
  const gender = String(product?.gender || '');
  const text = `${product?.name || ''} ${product?.desc || ''} ${col} ${subCat} ${pType}`.toLowerCase();

  if (category.includes(':')) {
    const [scope, sub] = category.split(':');
    return matchesCategoryFilter(product, scope) && matchesCategoryFilter(product, sub);
  }

  if (category === 'Men') {
    if (['Women', 'Girls', 'Baby Girls', 'Boys', 'Baby Boys', 'Kids'].includes(gender)) return false;
    if (['Women', 'Girls', 'Baby Girls', 'Boys', 'Baby Boys'].includes(mainCat)) return false;
    if (['Kids', 'Ladies', 'Lehengas', 'Sarees', 'Anarkalis', 'Gowns'].includes(cat)) return false;
    if (mainCat === 'Men' || gender === 'Men') return true;
    if (MEN_LEGACY_CATS.includes(cat)) return true;
    return false;
  }

  if (category === 'Women') {
    if (['Men', 'Boys', 'Baby Boys', 'Girls', 'Baby Girls', 'Kids'].includes(gender)) return false;
    if (['Men', 'Boys', 'Baby Boys', 'Girls', 'Baby Girls'].includes(mainCat)) return false;
    if (['Kids', 'Menswear'].includes(cat)) return false;
    if (mainCat === 'Women' || gender === 'Women') return true;
    if (WOMEN_LEGACY_CATS.includes(cat)) {
      return !/\b(mens|men's|sherwani|groom|tuxedo|boy|boys|kids)\b/i.test(text);
    }
    return false;
  }

  if (category === 'Boys') {
    if (['Men', 'Women', 'Girls', 'Baby Boys', 'Baby Girls'].includes(gender)) return false;
    if (['Men', 'Women', 'Girls', 'Baby Boys', 'Baby Girls'].includes(mainCat)) return false;
    if (mainCat === 'Boys' || gender === 'Boys') return true;
    if (cat === 'Kids' && /\b(boy|boys|kurta|bandhgala|jacket)\b/i.test(text) && !/\bgirl/i.test(text)) return true;
    return false;
  }

  if (category === 'Girls') {
    if (['Men', 'Women', 'Boys', 'Baby Boys', 'Baby Girls'].includes(gender)) return false;
    if (['Men', 'Women', 'Boys', 'Baby Boys', 'Baby Girls'].includes(mainCat)) return false;
    if (mainCat === 'Girls' || gender === 'Girls') return true;
    if (cat === 'Kids' && /\b(girl|girls|princess|tulle|lehenga|frock|pastel)\b/i.test(text) && !/\bboy/i.test(text)) return true;
    return false;
  }

  if (category === 'Baby Boys') {
    if (['Men', 'Women', 'Boys', 'Girls', 'Baby Girls'].includes(gender)) return false;
    if (['Men', 'Women', 'Boys', 'Girls', 'Baby Girls'].includes(mainCat)) return false;
    return mainCat === 'Baby Boys' || gender === 'Baby Boys' || cat === 'Baby Boys';
  }

  if (category === 'Baby Girls') {
    if (['Men', 'Women', 'Boys', 'Girls', 'Baby Boys'].includes(gender)) return false;
    if (['Men', 'Women', 'Boys', 'Girls', 'Baby Boys'].includes(mainCat)) return false;
    return mainCat === 'Baby Girls' || gender === 'Baby Girls' || cat === 'Baby Girls';
  }

  if (category === 'Kids') {
    return cat === 'Kids' || ['Boys', 'Girls', 'Baby Boys', 'Baby Girls'].includes(mainCat);
  }

  if (category === 'Footwear') {
    return cat === 'Footwear' || mainCat === 'Footwear';
  }

  if (category === 'Bags & Luggage') {
    return mainCat === 'Bags & Luggage' || cat === 'Bags & Luggage' || /\b(bag|potli|clutch|tote|suitcase|backpack|luggage)\b/i.test(text);
  }

  if (category === 'Jewellery') {
    return (
      mainCat === 'Jewellery' ||
      cat === 'Jewellery' ||
      (cat === 'Accessories' && /\b(jewel|choker|necklace|jhumka|kundan|polki|bangle|maang|ring|earring|brooch)\b/i.test(text))
    );
  }

  if (category === 'Fashion Accessories' || category === 'Watches & Accessories') {
    return (
      mainCat === 'Fashion Accessories' ||
      cat === 'Watches' ||
      (cat === 'Accessories' && !/\b(potli|clutch|bag)\b/i.test(text))
    );
  }

  if (category === 'Beauty & Studio') {
    return BEAUTY_STUDIO_CATS.some((bc) => matchesCategoryFilter(product, bc));
  }

  if (
    [
      'Makeup & Beauty',
      'Hair Styling & Hair Accessories',
      'Skincare & Beauty Tools',
      "Grooming & Men's Beauty",
      'Bridal Beauty',
      'Professional Makeup Artist Equipment',
      'Lifestyle & Event Accessories',
    ].includes(category)
  ) {
    if (mainCat === category || cat === category) return true;
    const mc = MASTER_CATEGORIES.find((m) => m.name === category);
    if (mc && (mc.subcategories || []).some((s) => s.name === subCat || s.name === cat)) {
      return true;
    }
    if (category === 'Lifestyle & Event Accessories' && ['Watches', 'Sunglasses'].includes(cat)) {
      return true;
    }
    return false;
  }

  if (subCat.toLowerCase() === category.toLowerCase() || pType.toLowerCase() === category.toLowerCase()) {
    return true;
  }
  if (cat.toLowerCase() === category.toLowerCase() || col.toLowerCase() === category.toLowerCase()) {
    return true;
  }

  if (category === 'Lehenga') return cat === 'Lehengas' || /\blehenga\b/i.test(text);
  if (category === 'Suits') return cat === 'Anarkalis' || /\b(anarkali|sharara|gharara|palazzo|suit)\b/i.test(text);
  if (category === 'Western Dresses') return ['Gowns', 'Ladies'].includes(cat) || /\b(midi|maxi|mini|bodycon|cocktail|jumpsuit|blazer)\b/i.test(text);
  if (category === 'Wedding Wear' || category === 'Bridal') {
    return col === 'Wedding Collection' || ['Lehengas', 'Sarees', 'Menswear'].includes(cat) || /\b(bridal|wedding|sherwani|lehenga|jodhpuri|banarasi)\b/i.test(text);
  }
  if (category === 'Party Wear' || category === 'Party') {
    return col === 'Glamour Edit' || col === 'Party Collection' || cat === 'Gowns' || /\b(party|cocktail|evening|sequin|tuxedo|glam)\b/i.test(text);
  }
  if (category === 'Ethnic Wear' || category === 'Traditional Wear') {
    return ['Lehengas', 'Sarees', 'Anarkalis', 'Menswear'].includes(cat) || /\b(kurta|ethnic|sherwani|bandhgala|banarasi|saree|lehenga)\b/i.test(text);
  }
  if (category === 'Formal Wear') {
    return /\b(tuxedo|blazer|suit|waistcoat|oxford|derby)\b/i.test(text);
  }
  if (category === 'Casual Wear') {
    return ['Shirts', 'Jeans'].includes(cat) || /\b(casual|linen|denim|sneaker|t-shirt|shirt)\b/i.test(text);
  }

  return text.includes(category.toLowerCase());
}

export function getContextPills(category) {
  const scope = String(category || 'All').includes(':') ? String(category).split(':')[0] : category;
  if (scope === 'Beauty & Studio') {
    const beautyCats = MASTER_CATEGORIES.filter((m) => BEAUTY_STUDIO_CATS.includes(m.name));
    return [
      { id: 'Beauty & Studio', label: 'All Beauty & Studio', image: beautyCats[0]?.image || '' },
      ...beautyCats.map((c) => ({
        id: c.name,
        label: c.name,
        image: c.image || '',
      })),
    ];
  }
  const masterMatch = MASTER_CATEGORIES.find(
    (m) => m.name.toLowerCase() === String(scope || '').toLowerCase()
  );

  if (masterMatch) {
    return [
      { id: masterMatch.name, label: `All ${masterMatch.name}`, image: masterMatch.image || '' },
      ...masterMatch.subcategories.map((s) => ({
        id: `${masterMatch.name}:${s.name}`,
        label: s.name,
        image: s.image || masterMatch.image || '',
      })),
    ];
  }

  if (WOMEN_LEGACY_CATS.includes(scope)) {
    const womenMaster = MASTER_CATEGORIES.find((m) => m.name === 'Women');
    return [
      { id: 'Women', label: 'All Women', image: womenMaster?.image || '' },
      ...(womenMaster?.subcategories || []).map((s) => ({
        id: `Women:${s.name}`,
        label: s.name,
        image: s.image || womenMaster?.image || '',
      })),
    ];
  }

  if (MEN_LEGACY_CATS.includes(scope)) {
    const menMaster = MASTER_CATEGORIES.find((m) => m.name === 'Men');
    return [
      { id: 'Men', label: 'All Men', image: menMaster?.image || '' },
      ...(menMaster?.subcategories || []).map((s) => ({
        id: `Men:${s.name}`,
        label: s.name,
        image: s.image || menMaster?.image || '',
      })),
    ];
  }

  return [
    { id: 'All', label: 'All Catalog' },
    ...MASTER_CATEGORIES.map((m) => ({ id: m.name, label: m.name })),
  ];
}
