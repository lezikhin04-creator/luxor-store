import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { categories, catalogUrl } from './store.js';

const slides = [
  { image: import.meta.env.BASE_URL + 'media/hero.jpg', alt: 'Платья и другая одежда на вешалках' },
  { image: import.meta.env.BASE_URL + 'media/hero-rack.jpg', alt: 'Одежда в торговом зале' },
  { image: import.meta.env.BASE_URL + 'media/hero-store.jpg', alt: 'Интерьер магазина одежды' },
];

const brands = ['adidas', 'befree', 'PUMA', 'ТВОЁ', 'Nike', 'GUESS'];

function HeroCarousel() {
  const [current, setCurrent] = useState(0);
  const slide = slides[current];

  function move(offset) {
    setCurrent((index) => (index + offset + slides.length) % slides.length);
  }

  function handleArrowKeys(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }

  return (
    <section className="hero" aria-label="Баннеры магазина" aria-roledescription="карусель" onKeyDown={handleArrowKeys}>
      <div className="hero__frame">
        <Link className="hero__link" to={catalogUrl()} aria-label="Перейти в каталог">
          <img className="hero__image" src={slide.image} alt={slide.alt} fetchPriority={current === 0 ? 'high' : 'auto'} />
        </Link>
        <button className="hero__arrow hero__arrow_prev" type="button" aria-label="Предыдущий слайд" onClick={() => move(-1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <button className="hero__arrow hero__arrow_next" type="button" aria-label="Следующий слайд" onClick={() => move(1)}>
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className="hero__indicators" role="group" aria-label="Выбор слайда">
        {slides.map(({ image }, index) => (
          <button
            className={index === current ? 'hero__dot hero__dot_active' : 'hero__dot'}
            key={image}
            type="button"
            aria-label={`Слайд ${index + 1}`}
            aria-current={index === current ? 'true' : undefined}
            onClick={() => setCurrent(index)}
          />
        ))}
      </div>
      <p className="visually-hidden" aria-live="polite">Слайд {current + 1} из {slides.length}</p>
    </section>
  );
}

function CategorySection() {
  return (
    <section className="categories" aria-labelledby="categories-title">
      <h2 className="section-title" id="categories-title">Выберите интересующий вас раздел</h2>
      <div className="categories__grid">
        {categories.map(({ id, title, image }) => (
          <Link className="category-card" key={id} to={catalogUrl({ category: id })}>
            <img className="category-card__image" src={image} alt="" loading="lazy" />
            <span className="category-card__title">{title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function BrandSection() {
  return (
    <section className="brands" aria-labelledby="brands-title">
      <div className="container">
        <h2 className="section-title" id="brands-title">Популярные бренды</h2>
        <ul className="brands__list">
          {brands.map((brand) => (
            <li key={brand}>
              <Link className="brands__item" to={catalogUrl({ brand })}>{brand}</Link>
            </li>
          ))}
        </ul>
        <Link className="button" to={catalogUrl()}>Смотреть всё</Link>
      </div>
    </section>
  );
}

export function HomePage() {
  return (
    <div className="home">
      <div className="container">
        <HeroCarousel />
        <section className="intro" aria-labelledby="intro-title">
          <h1 className="section-title section-title_main" id="intro-title">Одежда, обувь и аксессуары</h1>
          <p className="intro__description">В Luxor можно подобрать одежду, обувь и аксессуары для всей семьи. Выбирайте раздел, чтобы найти вещи для повседневных образов, спорта и особых случаев.</p>
        </section>
        <CategorySection />
        <div className="home__information">
          <section className="info-card">
            <h2 className="section-title">Как выбрать размер</h2>
            <p>В карточке товара можно свериться с таблицей размеров. Перед заказом сравните свои мерки с таблицей выбранной модели.</p>
          </section>
          <section className="info-card">
            <h2 className="section-title">Как оформить заказ</h2>
            <p>Выберите товар и размер, добавьте покупку в корзину и укажите способ доставки. Условия доставки и оплаты собраны в отдельном разделе.</p>
          </section>
        </div>
      </div>
      <BrandSection />
      <div className="home__promos container">
        <section className="offer">
          <h2 className="section-title">Дополнительная скидка <span className="offer__value">15%</span></h2>
          <div className="offer__links">
            <Link className="button" to={catalogUrl({ category: 'men' })}>Для мужчин</Link>
            <Link className="button button_accent" to={catalogUrl({ category: 'women' })}>Для женщин</Link>
          </div>
        </section>
        <section className="telegram">
          <img className="telegram__image" src={import.meta.env.BASE_URL + 'media/telegram.jpg'} alt="" loading="lazy" />
          <div className="telegram__content">
            <h2 className="telegram__title">Наш Telegram-бот поможет вам оформить заказ</h2>
            <Link className="button button_telegram" to="/contacts"><Send size={15} aria-hidden="true" /> Как связаться</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
