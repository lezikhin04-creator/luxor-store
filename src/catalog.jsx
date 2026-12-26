import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Grid2X2, Grid3X3, Heart, SlidersHorizontal, X } from 'lucide-react';
import { brands, formatPrice, products, productTypes, productUrl, selectProducts } from './products.js';
import { useShop } from './shop-state.jsx';
import { categories, catalogUrl } from './store.js';

const PAGE_SIZE = 12;
const sortOptions = [
  ['', 'По популярности'],
  ['price-asc', 'Сначала дешевле'],
  ['price-desc', 'Сначала дороже'],
  ['new', 'Сначала новинки'],
];

export function Breadcrumbs({ items }) {
  return (
    <nav className="breadcrumbs" aria-label="Путь к странице">
      <ol className="breadcrumbs__list">
        <li><Link to="/">Главная</Link></li>
        {items.map(({ title, to }) => (
          <li key={title}>
            {to ? <Link to={to}>{title}</Link> : <span aria-current="page">{title}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function FavoriteButton({ product, className = '', label = product.name }) {
  const { favorites, toggleFavorite } = useShop();
  const active = favorites.includes(product.slug);

  return (
    <button
      className={`favorite-button${active ? ' favorite-button_active' : ''} ${className}`.trim()}
      type="button"
      aria-label={`Избранное: ${label}`}
      aria-pressed={active}
      onClick={() => toggleFavorite(product.slug)}
    >
      <Heart size={20} fill={active ? 'currentColor' : 'none'} aria-hidden="true" />
    </button>
  );
}

export function ProductCard({ product }) {
  return (
    <article className="product-card">
      <Link className="product-card__link" to={productUrl(product)} aria-label={product.name}>
        <div className="product-card__media">
          <img className="product-card__image" src={product.image} alt="" width="400" height="460" loading="lazy" />
          <div className="product-card__badges">
            {product.inStock && <span className="product-card__badge product-card__badge_stock">В наличии</span>}
            {product.isNew && <span className="product-card__badge product-card__badge_new">Новинка</span>}
            {product.oldPrice && <span className="product-card__badge product-card__badge_sale">−{Math.round(100 * (1 - product.price / product.oldPrice))}%</span>}
          </div>
        </div>
        <div className="product-card__body">
          <div className="product-card__prices">
            <strong className={product.oldPrice ? 'product-card__price product-card__price_sale' : 'product-card__price'}>{formatPrice(product.price)}</strong>
            {product.oldPrice && <del className="product-card__old-price">{formatPrice(product.oldPrice)}</del>}
          </div>
          <p className="product-card__category">{product.subcategory}</p>
          <h2 className="product-card__title">{product.name}</h2>
          <p className="product-card__sizes">{product.inStock ? `Размеры: ${product.sizes.join(' · ')}` : 'Нет в наличии'}</p>
        </div>
      </Link>
      <FavoriteButton className="product-card__favorite" product={product} />
    </article>
  );
}

function CatalogFilters({ params, update, expanded }) {
  return (
    <aside className={`catalog-filters${expanded ? ' catalog-filters_expanded' : ''}`} id="catalog-filters" aria-label="Фильтры каталога">
      <label className="catalog-filters__field">
        Раздел
        <select value={params.get('category') ?? ''} onChange={(event) => update('category', event.target.value)}>
          <option value="">Все разделы</option>
          {categories.map(({ id, title }) => <option key={id} value={id}>{title}</option>)}
        </select>
      </label>
      <fieldset className="catalog-filters__group">
        <legend>Категория</legend>
        {[{ id: '', title: 'Все категории' }, ...productTypes].map(({ id, title }) => (
          <label className="catalog-filters__choice" key={id}>
            <input type="radio" name="type" checked={(params.get('type') ?? '') === id} onChange={() => update('type', id)} />
            {title}
          </label>
        ))}
      </fieldset>
      <label className="catalog-filters__choice">
        <input type="checkbox" checked={params.get('stock') === '1'} onChange={(event) => update('stock', event.target.checked ? '1' : '')} />
        Только в наличии
      </label>
    </aside>
  );
}

function Pagination({ page, total, pageUrl }) {
  if (total < 2) return null;

  return (
    <nav className="pagination" aria-label="Страницы каталога">
      {page > 1 && <Link className="pagination__direction" to={pageUrl(page - 1)} aria-label="Предыдущая страница"><ChevronLeft size={18} aria-hidden="true" /><span>Предыдущая</span></Link>}
      <div className="pagination__pages">
        {Array.from({ length: total }, (_, index) => index + 1).map((number) => (
          <Link className="pagination__page" key={number} to={pageUrl(number)} aria-current={page === number ? 'page' : undefined}>{number}</Link>
        ))}
      </div>
      {page < total && <Link className="pagination__direction" to={pageUrl(page + 1)} aria-label="Следующая страница"><span>Следующая</span><ChevronRight size={18} aria-hidden="true" /></Link>}
    </nav>
  );
}

export function CatalogPage() {
  const [params, setParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);
  const category = categories.find(({ id }) => id === params.get('category'));
  const query = (params.get('q') ?? '').trim();
  const title = query ? `Результаты поиска «${query}»` : category?.title ?? 'Каталог';
  const results = selectProducts(params);
  const totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) ? Math.min(totalPages, Math.max(1, requestedPage)) : 1;
  const view = params.get('view') === 'roomy' ? 'roomy' : 'compact';
  const visible = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const hasFilters = ['category', 'type', 'stock', 'brand', 'min', 'max', 'sort', 'q'].some((key) => params.has(key));
  const min = params.get('min') ?? '';
  const max = params.get('max') ?? '';
  const invalidRange = min !== '' && max !== '' && Number(min) > Number(max);

  function update(key, value) {
    setParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set(key, value);
      else next.delete(key);
      if (key !== 'view') next.delete('page');
      return next;
    }, { replace: key === 'min' || key === 'max' });
  }

  function pageUrl(number) {
    const next = new URLSearchParams(params);
    if (number === 1) next.delete('page');
    else next.set('page', number);
    return { pathname: '/catalog', search: next.toString(), hash: '#catalog-results' };
  }

  return (
    <div className="catalog container">
      <Breadcrumbs items={[{ title: 'Каталог' }]} />
      <div className="catalog__heading">
        <h1 className="catalog__title">{title}</h1>
        <p className="catalog__count" role="status">Найдено: {results.length}</p>
      </div>
      <div className="catalog__tools">
        <button className="catalog__filters-toggle" type="button" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen((open) => !open)}>
          <SlidersHorizontal size={17} aria-hidden="true" /> Фильтры
        </button>
        <label className="catalog__control">
          <span className="visually-hidden">Сортировка</span>
          <select value={params.get('sort') ?? ''} onChange={(event) => update('sort', event.target.value)}>
            {sortOptions.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <fieldset className="catalog__price">
          <legend>Цена, ₽</legend>
          <input type="number" min="0" step="1" inputMode="numeric" aria-label="Цена от" placeholder="От" value={min} onChange={(event) => update('min', event.target.value)} />
          <span aria-hidden="true">–</span>
          <input type="number" min="0" step="1" inputMode="numeric" aria-label="Цена до" placeholder="До" value={max} onChange={(event) => update('max', event.target.value)} />
        </fieldset>
        <label className="catalog__control">
          <span className="visually-hidden">Бренд</span>
          <select value={params.get('brand') ?? ''} onChange={(event) => update('brand', event.target.value)}>
            <option value="">Все бренды</option>
            {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
          </select>
        </label>
        {hasFilters && <Link className="catalog__reset" to={catalogUrl(view === 'roomy' ? { view } : {})}><X size={15} aria-hidden="true" />Сбросить фильтры</Link>}
        <div className="catalog__view" role="group" aria-label="Вид каталога">
          <button type="button" aria-label="Крупные карточки" aria-pressed={view === 'roomy'} onClick={() => update('view', 'roomy')}><Grid2X2 size={19} aria-hidden="true" /></button>
          <button type="button" aria-label="Компактные карточки" aria-pressed={view === 'compact'} onClick={() => update('view', '')}><Grid3X3 size={19} aria-hidden="true" /></button>
        </div>
      </div>
      {invalidRange && <p className="catalog__error" role="status">Минимальная цена выше максимальной.</p>}
      <div className="catalog__layout">
        <CatalogFilters params={params} update={update} expanded={filtersOpen} />
        <section className="catalog__results" id="catalog-results" aria-label="Товары">
          {visible.length ? (
            <>
              <div className={`product-grid product-grid_${view}`}>
                {visible.map((product) => <ProductCard key={product.slug} product={product} />)}
              </div>
              <Pagination page={page} total={totalPages} pageUrl={pageUrl} />
            </>
          ) : (
            <div className="catalog__empty">
              <h2>Товары не найдены</h2>
              <p>Уточните запрос или измените фильтры.</p>
              <Link className="button" to="/catalog">Весь каталог</Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export function FavoriteProducts() {
  const { favorites } = useShop();
  const saved = products.filter(({ slug }) => favorites.includes(slug));

  return (
    saved.length ? <div className="product-grid account__favorites">{saved.map((product) => <ProductCard key={product.slug} product={product} />)}</div>
      : <div className="catalog__empty"><p>Здесь появятся товары, отмеченные сердечком.</p><Link className="button" to="/catalog">В каталог</Link></div>
  );
}
