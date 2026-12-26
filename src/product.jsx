import { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play, Share2, X, ZoomIn } from 'lucide-react';
import { Breadcrumbs, FavoriteButton, ProductCard } from './catalog.jsx';
import { formatPrice, products, productTypes } from './products.js';
import { maxCartQuantity, useShop } from './shop-state.jsx';
import { catalogUrl } from './store.js';

function Dialog({ dialogRef, title, className = '', children }) {
  return (
    <dialog
      ref={dialogRef}
      className={`product-dialog ${className}`.trim()}
      aria-label={title}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          const bounds = event.currentTarget.getBoundingClientRect();
          if (event.clientX < bounds.left || event.clientX > bounds.right
            || event.clientY < bounds.top || event.clientY > bounds.bottom) event.currentTarget.close();
        }
      }}
    >
      <button className="product-dialog__close" type="button" aria-label="Закрыть" onClick={() => dialogRef.current.close()}>
        <X aria-hidden="true" />
      </button>
      {children}
    </dialog>
  );
}

export function ProductGallery({ product }) {
  const [active, setActive] = useState(0);
  const dialogRef = useRef(null);
  const photos = product.gallery.filter(({ type }) => type === 'image');
  const videos = product.gallery.filter(({ type }) => type === 'video');
  const gallery = [...photos, ...videos];
  const item = gallery[active];

  function move(delta) {
    setActive((index) => (index + delta + gallery.length) % gallery.length);
  }

  function handleKeys(event) {
    if (gallery.length < 2 || !['ArrowLeft', 'ArrowRight'].includes(event.key) || event.target.tagName === 'VIDEO') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  function arrows() {
    return gallery.length > 1 && (
      <>
        <button className="product-gallery__arrow product-gallery__arrow_prev" type="button" aria-label="Предыдущий кадр" onClick={() => move(-1)}><ChevronLeft aria-hidden="true" /></button>
        <button className="product-gallery__arrow product-gallery__arrow_next" type="button" aria-label="Следующий кадр" onClick={() => move(1)}><ChevronRight aria-hidden="true" /></button>
      </>
    );
  }

  return (
    <section className="product-gallery" aria-label={`Галерея: ${product.name}`} onKeyDown={handleKeys}>
      <div className="product-gallery__stage">
        {item.type === 'video'
          ? <video className="product-gallery__media" controls preload="metadata" src={item.src} poster={item.poster} />
          : (
            <button className="product-gallery__zoom" type="button" aria-label="Увеличить фотографию" onClick={() => dialogRef.current.showModal()}>
              <img className={`product-gallery__media${item.detail ? ' product-gallery__media_detail' : ''}`} src={item.src} alt={`${product.name} — ${item.label}`} fetchPriority="high" />
              <span className="product-gallery__zoom-icon"><ZoomIn size={18} aria-hidden="true" /></span>
            </button>
          )}
        {arrows()}
      </div>
      {gallery.length > 1 && (
        <div className="product-gallery__thumbs" role="group" aria-label="Выбор кадра">
          {gallery.map((entry, index) => (
            <button className="product-gallery__thumb" type="button" aria-current={active === index ? 'true' : undefined} aria-label={entry.label} key={index} onClick={() => setActive(index)}>
              {entry.type === 'video' ? <Play size={19} aria-hidden="true" /> : <img src={entry.src} className={entry.detail ? 'product-gallery__media_detail' : undefined} alt="" />}
            </button>
          ))}
        </div>
      )}
      <Dialog dialogRef={dialogRef} title="Увеличенная галерея" className="product-dialog_gallery">
        <div className="product-gallery__lightbox">
          {item.type === 'video'
            ? <video className="product-gallery__enlarged" controls preload="none" src={item.src} poster={item.poster} />
            : <img className={`product-gallery__enlarged${item.detail ? ' product-gallery__media_detail' : ''}`} src={item.src} alt={`${product.name} — ${item.label}`} />}
          {arrows()}
        </div>
      </Dialog>
    </section>
  );
}

export function SizePicker({ product, size, setSize, error, firstSizeRef }) {
  const dialogRef = useRef(null);
  const isShoe = product.type === 'shoes';

  return (
    <div className="size-picker">
      <fieldset className="size-picker__fieldset" aria-describedby={error ? 'size-error' : undefined}>
        <legend className="product-detail__label">{product.sizes.length === 1 ? 'Размер' : 'Выберите размер'}</legend>
        <div className="size-picker__options">
          {product.sizes.map((value, index) => (
            <label className="size-picker__option" key={value}>
              <input ref={index === 0 ? firstSizeRef : undefined} type="radio" name="size" value={value} checked={size === value} onChange={() => setSize(value)} />
              <span>{value}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {product.sizes.length > 1 && <button className="size-picker__guide" type="button" onClick={() => dialogRef.current.showModal()}>Таблица размеров</button>}
      {error && <p className="size-picker__error" id="size-error" role="alert">{error}</p>}
      <Dialog dialogRef={dialogRef} title="Таблица размеров">
        <h2 className="product-dialog__title">Таблица размеров</h2>
        <p>{product.name}</p>
        <table className="size-picker__table">
          <caption>{isShoe ? 'Ориентировочная сетка для демонстрационного товара' : 'Размерный ряд модели'}</caption>
          <thead>
            <tr><th scope="col">Размер</th>{isShoe && <th scope="col">Длина стопы, см</th>}</tr>
          </thead>
          <tbody>
            {product.sizes.map((value) => (
              <tr key={value}><th scope="row">{value}</th>{isShoe && <td>{((Number(value) - 2) * 2 / 3).toLocaleString('ru-RU', { maximumFractionDigits: 1 })}</td>}</tr>
            ))}
          </tbody>
        </table>
        {isShoe && <p>Измерьте расстояние от пятки до кончика самого длинного пальца.</p>}
      </Dialog>
    </div>
  );
}

function RelatedProducts({ product }) {
  const recommended = products.filter((item) => item.slug !== product.slug && item.type === product.type).slice(0, 5);
  const type = productTypes.find(({ id }) => id === product.type);
  const links = [
    { title: type.title, to: catalogUrl({ type: product.type }) },
    { title: `${type.title} · ${product.brand}`, to: catalogUrl({ type: product.type, brand: product.brand }) },
    { title: `Все товары ${product.brand}`, to: catalogUrl({ brand: product.brand }) },
  ];

  return (
    <>
      <section className="related-products" aria-labelledby="related-title">
        <h2 className="section-title" id="related-title">С этим товаром покупают</h2>
        <div className="related-products__grid">
          {recommended.map((item) => <ProductCard product={item} key={item.slug} />)}
        </div>
      </section>
      <section className="similar-searches" aria-labelledby="similar-title">
        <h2 className="section-title" id="similar-title">Похожие запросы</h2>
        <div className="similar-searches__links">
          {links.map(({ title, to }) => <Link key={to} to={to}>{title}<ChevronRight size={18} aria-hidden="true" /></Link>)}
        </div>
      </section>
    </>
  );
}

function ProductDetail({ product }) {
  const { addToCart, cart } = useShop();
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : '');
  const [sizeError, setSizeError] = useState('');
  const [notice, setNotice] = useState('');
  const [shareUrl, setShareUrl] = useState('');
  const firstSizeRef = useRef(null);

  function handleAdd(event) {
    event.preventDefault();
    if (!product.inStock) return;
    if (!size) {
      setSizeError('Выберите размер перед добавлением в корзину.');
      firstSizeRef.current?.focus();
      return;
    }
    const line = cart.find((item) => item.slug === product.slug && item.size === size);
    if (line?.quantity >= maxCartQuantity) {
      setNotice(`В корзине уже ${maxCartQuantity} шт. этого размера.`);
      return;
    }
    addToCart(product.slug, size);
    setNotice(`${product.name}, размер ${size}, добавлен в корзину.`);
  }

  async function share() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Ссылка на товар скопирована.');
    } catch {
      setShareUrl(url);
    }
  }

  return (
    <div className="product-detail container">
      <Breadcrumbs items={[{ title: 'Каталог', to: '/catalog' }, { title: product.subcategory, to: catalogUrl({ type: product.type }) }, { title: product.name }]} />
      <div className="product-detail__layout">
        <h1 className="product-detail__title">{product.name}</h1>
        <ProductGallery product={product} />
        <form className="product-detail__form" id="product-purchase" onSubmit={handleAdd}>
          <div className="product-detail__pricing">
            <p className="product-detail__label">Цена</p>
            <strong className="product-detail__price">{formatPrice(product.price)}</strong>
            {product.oldPrice && <del className="product-card__old-price">{formatPrice(product.oldPrice)}</del>}
          </div>
          <SizePicker product={product} size={size} error={sizeError} firstSizeRef={firstSizeRef} setSize={(value) => {
            setSize(value);
            setSizeError('');
          }} />
          <div className="product-detail__color">
            <p className="product-detail__label">Цвет</p>
            <span className="product-detail__swatch" style={{ '--swatch-color': product.color.value }} aria-hidden="true" />
            {product.color.name}
          </div>
          <div className="product-detail__description">
            <h2 className="product-detail__label">Описание</h2>
            <p>{product.description ?? `${product.subcategory} · ${product.brand}.`}</p>
            <dl className="product-detail__attributes">
              <dt>Бренд</dt><dd>{product.brand}</dd>
              <dt>Категория</dt><dd>{product.subcategory}</dd>
              <dt>Наличие</dt><dd>{product.inStock ? 'В наличии' : 'Нет в наличии'}</dd>
            </dl>
          </div>
          {shareUrl && <label className="product-detail__share-url">Ссылка на товар<input type="url" value={shareUrl} readOnly onFocus={(event) => event.target.select()} /></label>}
        </form>
        <div className="product-detail__actions">
          <button className="button product-detail__buy" type="submit" form="product-purchase" disabled={!product.inStock}>{product.inStock ? 'В корзину' : 'Нет в наличии'}</button>
          <FavoriteButton className="product-detail__favorite" product={product} />
          <button className="button button_telegram product-detail__share" type="button" aria-label="Скопировать ссылку на товар" onClick={share}><Share2 size={18} aria-hidden="true" /></button>
        </div>
      </div>
      <div className="product-detail__notice" role="status">
        {notice && <div className="product-detail__toast">
          <span>{notice}</span>
          {notice.endsWith('в корзину.') && <Link to="/cart">Открыть корзину</Link>}
          <button type="button" aria-label="Скрыть уведомление" onClick={() => setNotice('')}><X size={17} aria-hidden="true" /></button>
        </div>}
      </div>
      <RelatedProducts product={product} />
    </div>
  );
}

export function ProductPage() {
  const { slug } = useParams();
  const product = products.find((item) => item.slug === slug);

  if (!product) {
    return (
      <section className="section-page container">
        <h1 className="section-page__title">Товар не найден</h1>
        <Link to="/catalog">Вернуться в каталог</Link>
      </section>
    );
  }

  return <ProductDetail key={product.slug} product={product} />;
}

