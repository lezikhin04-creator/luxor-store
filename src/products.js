export const productTypes = [
  { id: 'shoes', title: 'Обувь' },
  { id: 'clothing', title: 'Одежда' },
  { id: 'accessories', title: 'Аксессуары' },
];

const shoeSizes = {
  men: ['39', '40', '41', '42', '43', '44', '45'],
  women: ['35', '36', '37', '38', '39', '40', '41'],
  kids: ['28', '29', '30', '31', '32', '33', '34'],
};

const colors = {
  white: { name: 'Белый', value: '#eeeae4' },
  black: { name: 'Чёрный', value: '#252326' },
  red: { name: 'Красный', value: '#bf332a' },
  beige: { name: 'Бежевый', value: '#bd9d75' },
  blue: { name: 'Синий', value: '#447490' },
  gray: { name: 'Серый', value: '#85888d' },
};

const mediaPath = (image) => `${import.meta.env.BASE_URL}media/catalog/${image}.jpg`;

function product(slug, name, brand, category, type, subcategory, price, image, color, options = {}) {
  const sizes = type === 'shoes' ? shoeSizes[category] : type === 'clothing'
    ? category === 'kids' ? ['110', '116', '122', '128', '134', '140'] : ['XS', 'S', 'M', 'L', 'XL']
    : ['Единый'];

  return {
    slug, name, brand, category, type, subcategory, price, sizes,
    color: colors[color],
    image: mediaPath(image),
    gallery: [{ type: 'image', src: mediaPath(image), label: 'Общий вид' }, ...(options.gallery ?? [])],
    inStock: options.inStock ?? true,
    isNew: options.isNew ?? false,
    oldPrice: options.oldPrice,
    description: options.description,
  };
}

// Демонстрационный ассортимент. Цены, наличие и размерные ряды заданы для локальной версии.
export const products = [
  product('nike-air-force-1', 'Nike Air Force 1', 'Nike', 'men', 'shoes', 'Кроссовки', 12990, 'air', 'white', {
    oldPrice: 15990, isNew: true,
    gallery: [{ type: 'image', src: mediaPath('air'), label: 'Крупный план', detail: true }],
    description: 'Белые кеды с низким силуэтом и шнуровкой. Подойдут для повседневных образов с джинсами и свободными брюками.',
  }),
  product('nike-runner-red', 'Nike Runner', 'Nike', 'men', 'shoes', 'Кроссовки', 9990, 'runner', 'red', { isNew: true }),
  product('nike-street-low', 'Nike Street Low', 'Nike', 'women', 'shoes', 'Кроссовки', 11490, 'street', 'white'),
  product('adidas-city-classic', 'adidas City Classic', 'adidas', 'men', 'shoes', 'Кроссовки', 8490, 'classic', 'beige', { oldPrice: 9990 }),
  product('puma-street-junior', 'PUMA Street Junior', 'PUMA', 'kids', 'shoes', 'Кроссовки', 5490, 'classic', 'beige'),
  product('nike-runner-junior', 'Nike Runner Junior', 'Nike', 'kids', 'shoes', 'Кроссовки', 6990, 'runner', 'red', { inStock: false }),
  product('tvoe-base-tee', 'Футболка ТВОЁ Base', 'ТВОЁ', 'men', 'clothing', 'Футболки', 1490, 'tee', 'white'),
  product('puma-everyday-hoodie', 'Худи PUMA Everyday', 'PUMA', 'women', 'clothing', 'Худи', 4990, 'hoodie', 'gray', { oldPrice: 5990 }),
  product('guess-straight-jeans', 'Джинсы GUESS Straight', 'GUESS', 'women', 'clothing', 'Джинсы', 7990, 'jeans', 'blue', { isNew: true }),
  product('befree-denim-jacket', 'Куртка befree Denim', 'befree', 'men', 'clothing', 'Куртки', 6890, 'jacket', 'blue'),
  product('adidas-city-backpack', 'Рюкзак adidas City', 'adidas', 'men', 'accessories', 'Рюкзаки', 4290, 'bag', 'black'),
  product('nike-club-cap', 'Бейсболка Nike Club', 'Nike', 'men', 'accessories', 'Головные уборы', 2590, 'cap', 'black'),
  product('guess-summer-glasses', 'Очки GUESS Summer', 'GUESS', 'women', 'accessories', 'Очки', 4490, 'sunglasses', 'black'),
  product('tvoe-junior-tee', 'Футболка ТВОЁ Junior', 'ТВОЁ', 'kids', 'clothing', 'Футболки', 1190, 'tee', 'white', { oldPrice: 1690 }),
  product('befree-relaxed-jeans', 'Джинсы befree Relaxed', 'befree', 'men', 'clothing', 'Джинсы', 5190, 'jeans', 'blue'),
  product('puma-junior-backpack', 'Рюкзак PUMA Junior', 'PUMA', 'kids', 'accessories', 'Рюкзаки', 3290, 'bag', 'black', { isNew: true }),
  product('adidas-casual-hoodie', 'Худи adidas Casual', 'adidas', 'men', 'clothing', 'Худи', 5990, 'hoodie', 'gray', { inStock: false }),
  product('befree-studio-cap', 'Кепка befree Studio', 'befree', 'women', 'accessories', 'Головные уборы', 1990, 'cap', 'black'),
];

export const brands = [...new Set(products.map(({ brand }) => brand))].sort((a, b) => a.localeCompare(b, 'ru'));

const rubles = new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 });
export const formatPrice = (price) => rubles.format(price);
export const productUrl = (product) => `/catalog/${product.slug}`;

const normalize = (value) => value.toLocaleLowerCase('ru').replaceAll('ё', 'е');

export function selectProducts(params) {
  const search = normalize(params.get('q') ?? '').trim().split(/\s+/).filter(Boolean);
  const category = params.get('category');
  const type = params.get('type');
  const brand = params.get('brand');
  const stock = params.get('stock');
  const min = readPrice(params.get('min'));
  const max = readPrice(params.get('max'));

  const results = products.filter((item) => {
    const text = normalize([item.name, item.brand, item.subcategory, item.color.name, item.description].join(' '));
    return (!category || item.category === category)
      && (!type || item.type === type)
      && (!brand || normalize(item.brand) === normalize(brand))
      && (stock !== '1' || item.inStock)
      && (min === null || item.price >= min)
      && (max === null || item.price <= max)
      && search.every((word) => text.includes(word) || (word.length > 3 && text.includes(word.slice(0, -1))));
  });

  switch (params.get('sort')) {
    case 'price-asc': return results.sort((a, b) => a.price - b.price);
    case 'price-desc': return results.sort((a, b) => b.price - a.price);
    case 'new': return results.sort((a, b) => Number(b.isNew) - Number(a.isNew));
    default: return results;
  }
}

function readPrice(value) {
  return value && /^\d+$/.test(value) && Number.isSafeInteger(Number(value)) ? Number(value) : null;
}
