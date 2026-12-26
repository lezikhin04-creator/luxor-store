import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CreditCard, MapPin, Package, Send, Truck, X } from 'lucide-react';
import { Breadcrumbs } from './catalog.jsx';
import { deliveryMethods, paymentMethods, pickupPoints } from './checkout.js';
import { formatPrice } from './products.js';

function InfoPage({ title, children, className = '' }) {
  return (
    <section className={`info-page container ${className}`.trim()}>
      <Breadcrumbs items={[{ title }]} />
      <h1 className="info-page__title">{title}</h1>
      {children}
    </section>
  );
}

export function DeliveryPage() {
  const courier = deliveryMethods.find(({ id }) => id === 'courier');

  return (
    <InfoPage title="Доставка и оплата">
      <p className="info-page__lead">Условия для тестового оформления. Стоимость доставки и доступные варианты отображаются в корзине до подтверждения заказа.</p>
      <section className="delivery-info" aria-labelledby="delivery-methods">
        <h2 id="delivery-methods">Способы доставки</h2>
        <div className="delivery-info__methods">
          <article className="delivery-method">
            <Package aria-hidden="true" />
            <h3>Пункт выдачи</h3>
            <p>Бесплатный самовывоз. Выберите тестовый пункт при оформлении заказа.</p>
            <Link to="/contacts">Пункты выдачи</Link>
          </article>
          <article className="delivery-method">
            <Truck aria-hidden="true" />
            <h3>Курьер · {formatPrice(courier.price)}</h3>
            <p>Укажите город, улицу и номер дома. Стоимость доставки включится в итог.</p>
          </article>
        </div>
      </section>
      <section className="delivery-info" aria-labelledby="payment-methods">
        <h2 id="payment-methods">Способы оплаты</h2>
        <ul className="delivery-info__payments">
          {paymentMethods.map(({ id, label }) => <li key={id}><CreditCard size={18} aria-hidden="true" />{label}</li>)}
        </ul>
        <p>В тестовом режиме платежи не проводятся и реквизиты не запрашиваются.</p>
      </section>
      <section className="delivery-info" aria-labelledby="delivery-discounts">
        <h2 id="delivery-discounts">Промокоды и бонусы</h2>
        <p>Примените промокод или бонусы в корзине. Скидки действуют на товары. Доставка рассчитывается отдельно.</p>
        <div className="delivery-info__links">
          <Link className="button" to="/cart">Перейти в корзину</Link>
          <Link to="/account/bonuses">Мои бонусы</Link>
        </div>
      </section>
    </InfoPage>
  );
}

const cities = [...new Set(pickupPoints.map(({ city }) => city))];
const pinPositions = {
  center: [46, 42],
  north: [62, 35],
  south: [65, 72],
};

export function ContactsPage() {
  const [city, setCity] = useState(cities[0]);
  const [pointId, setPointId] = useState('');
  const points = pickupPoints.filter((point) => point.city === city);
  const selected = points.find(({ id }) => id === pointId) ?? points[0];

  return (
    <InfoPage title="Контакты">
      <div className="contacts__tools">
        <label className="contacts__select">
          <span>Выберите город</span>
          <select value={city} onChange={(event) => {
            setCity(event.target.value);
            setPointId('');
          }}>
            {cities.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <div className="contacts__legend" aria-label="Обозначения">
          <span><MapPin className="contacts__marker_post" size={18} aria-hidden="true" />Почта России</span>
          <span><MapPin className="contacts__marker_pickup" size={18} aria-hidden="true" />Пункт выдачи СДЭК</span>
        </div>
      </div>
      <div className="contacts-map" role="group" aria-label={`Схема тестовых пунктов выдачи, ${city}`}>
        <div className="contacts-map__river" aria-hidden="true" />
        <span className="contacts-map__city" aria-hidden="true">{city}</span>
        <span className="contacts-map__note">Схема тестовых пунктов</span>
        {points.map(({ id, label, operator }) => {
          const [x, y] = pinPositions[id];
          return (
            <button
              className={`contacts-map__pin contacts-map__pin_${operator === 'СДЭК' ? 'pickup' : 'post'}`}
              key={id}
              type="button"
              style={{ '--pin-x': `${x}%`, '--pin-y': `${y}%` }}
              aria-label={label}
              aria-pressed={selected.id === id}
              onClick={() => setPointId(id)}
            ><MapPin size={30} aria-hidden="true" /></button>
          );
        })}
      </div>
      <div className="contacts__details" aria-live="polite">
        <h2>{selected.label}</h2>
        <p>{selected.city} · {selected.operator}</p>
        <p>При оформлении заказа можно выбрать этот пункт в разделе доставки.</p>
        <Link to="/delivery">Доставка и оплата</Link>
      </div>
    </InfoPage>
  );
}

const reviewExamples = [
  { title: 'Размер подошёл', text: 'Сверил размер с таблицей в карточке товара. Кроссовки подошли.' },
  { title: 'Удобный самовывоз', text: 'Выбрала пункт выдачи при оформлении. Забрала заказ по пути домой.' },
  { title: 'Увидел скидку сразу', text: 'Промокод применился в корзине, итоговая сумма обновилась до оформления.' },
  { title: 'Сохранила в избранное', text: 'Отметила несколько моделей сердечком и вернулась к ним позже.' },
  { title: 'Хорошо видны детали', text: 'Увеличил фото и рассмотрел материал и швы перед выбором.' },
  { title: 'Доставка курьером', text: 'Выбрал курьера и увидел стоимость доставки в итоговой сумме.' },
];

export function ReviewsPage() {
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState(null);
  const dialogRef = useRef(null);
  const visible = Array.from({ length: 4 }, (_, index) => reviewExamples[(active + index) % reviewExamples.length]);

  function move(delta) {
    setActive((current) => (current + delta + reviewExamples.length) % reviewExamples.length);
  }

  function openReview(review) {
    setOpened(review);
    dialogRef.current.showModal();
  }

  return (
    <InfoPage title="Отзывы">
      <p className="info-page__lead">Демонстрационные карточки. Реальные отзывы появятся после подключения источника.</p>
      <section className="reviews" aria-label="Примеры отзывов" aria-roledescription="карусель" onKeyDown={(event) => {
        if (['ArrowLeft', 'ArrowRight'].includes(event.key) && !dialogRef.current.open) {
          event.preventDefault();
          move(event.key === 'ArrowLeft' ? -1 : 1);
        }
      }}>
        <div className="reviews__frame">
          <div className="reviews__cards">
            {visible.map((review) => (
              <button className="review-card" type="button" key={review.title} onClick={() => openReview(review)}>
                <span className="review-card__icon"><Send size={30} aria-hidden="true" /></span>
                <span className="review-card__title">{review.title}</span>
              </button>
            ))}
          </div>
          <button className="hero__arrow hero__arrow_prev" type="button" aria-label="Предыдущий отзыв" onClick={() => move(-1)}><ChevronLeft aria-hidden="true" /></button>
          <button className="hero__arrow hero__arrow_next" type="button" aria-label="Следующий отзыв" onClick={() => move(1)}><ChevronRight aria-hidden="true" /></button>
        </div>
        <div className="hero__indicators" role="group" aria-label="Выбор отзыва">
          {reviewExamples.map(({ title }, index) => (
            <button className={active === index ? 'hero__dot hero__dot_active' : 'hero__dot'} type="button" key={title} aria-label={`Отзыв ${index + 1}`} aria-current={active === index ? 'true' : undefined} onClick={() => setActive(index)} />
          ))}
        </div>
        <dialog className="review-dialog" ref={dialogRef} aria-label="Пример отзыва">
          <button className="review-dialog__close" type="button" aria-label="Закрыть отзыв" onClick={() => dialogRef.current.close()}><X size={20} aria-hidden="true" /></button>
          {opened && <><h2>{opened.title}</h2><p>{opened.text}</p></>}
        </dialog>
      </section>
    </InfoPage>
  );
}
