import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { Breadcrumbs, FavoriteButton } from './catalog.jsx';
import { calculateCheckout, deliveryMethods, demoPromoCode, paymentMethods, pickupPoints, validateCheckout } from './checkout.js';
import { formatPrice, products, productUrl } from './products.js';
import { maxCartQuantity, useShop } from './shop-state.jsx';

function CartItems({ items }) {
  const { changeCartQuantity, removeCartItem } = useShop();

  return (
    <ul className="cart-list" aria-label="Товары в корзине">
      {items.map(({ product, size, quantity }) => {
        const label = `${product.name}, размер ${size}`;
        return (
          <li className="cart-item" key={`${product.slug}:${size}`}>
            <Link className="cart-item__image" to={productUrl(product)} aria-label={product.name}>
              <img src={product.image} alt="" width="150" height="150" />
            </Link>
            <div className="cart-item__description">
              <h2 className="cart-item__title"><Link to={productUrl(product)}>{product.name}</Link></h2>
              <dl className="cart-item__details">
                <dt>Размер</dt><dd>{size}</dd>
                <dt>Цвет</dt><dd>{product.color.name}</dd>
                <dt>Бренд</dt><dd>{product.brand}</dd>
              </dl>
            </div>
            <div className="cart-item__actions">
              <div className="cart-item__quantity" role="group" aria-label={`Количество: ${label}`}>
                <button className="cart-item__icon-button" type="button" aria-label={`Уменьшить количество: ${label}`} disabled={quantity === 1} onClick={() => changeCartQuantity(product.slug, size, -1)}>
                  <Minus size={17} aria-hidden="true" />
                </button>
                <span className="cart-item__number" aria-live="polite">{quantity}</span>
                <button className="cart-item__icon-button" type="button" aria-label={`Увеличить количество: ${label}`} disabled={quantity >= maxCartQuantity} onClick={() => changeCartQuantity(product.slug, size, 1)}>
                  <Plus size={17} aria-hidden="true" />
                </button>
              </div>
              <FavoriteButton product={product} className="cart-item__favorite" label={label} />
              <button className="cart-item__icon-button" type="button" aria-label={`Удалить из корзины: ${label}`} onClick={() => removeCartItem(product.slug, size)}>
                <Trash2 size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="cart-item__price">
              <strong>{formatPrice(product.price * quantity)}</strong>
              {product.oldPrice && <del>{formatPrice(product.oldPrice * quantity)}</del>}
              {quantity > 1 && <span className="cart-item__unit">{formatPrice(product.price)} за шт.</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function MethodOptions({ name, options, value, onChange }) {
  return (
    <div className="checkout__options">
      {options.map(({ id, label }) => (
        <label className="checkout-option" key={id}>
          <input type="radio" name={name} value={id} checked={value === id} onChange={() => onChange(id)} />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
}

function CheckoutField({ name, label, errors, onChange, ...props }) {
  const id = `checkout-${name}`;

  return (
    <div className="checkout-field">
      <label htmlFor={id}>{label}</label>
      <input
        {...props}
        id={id}
        required
        name={name}
        aria-invalid={errors[name] ? 'true' : undefined}
        aria-describedby={errors[name] ? `error-${name}` : undefined}
        onChange={(event) => onChange(name, event.target.value)}
      />
      {errors[name] && <span className="checkout-field__error" id={`error-${name}`}>{errors[name]}</span>}
    </div>
  );
}

function CheckoutCredit({ name, title, hint, placeholder, inputMode, active, appliedLabel, validate, onApply, onRemove }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function apply() {
    const result = validate(value.trim());
    setError(result.error ?? '');
    if (!result.error) {
      onApply(result.value);
      setValue('');
    }
  }

  return (
    <section className="checkout__group" aria-labelledby={`${name}-title`}>
      <h2 className="checkout__heading" id={`${name}-title`}>{title}</h2>
      <p className="checkout__hint" id={`${name}-hint`}>{hint}</p>
      {active ? (
        <div className="checkout__credit">
          <span className="checkout__applied" role="status"><Check size={17} aria-hidden="true" />{appliedLabel}</span>
          <button className="checkout__text-button" type="button" onClick={onRemove}>Убрать <span className="visually-hidden">{name === 'promo' ? 'промокод' : 'бонусы'}</span></button>
        </div>
      ) : (
        <>
          <div className="checkout__credit">
            <input
              className="checkout__credit-input"
              type="text"
              inputMode={inputMode}
              autoComplete="off"
              maxLength={24}
              aria-label={title}
              aria-describedby={error ? `${name}-hint error-${name}` : `${name}-hint`}
              aria-invalid={error ? 'true' : undefined}
              placeholder={placeholder}
              value={value}
              onChange={(event) => {
                setValue(event.target.value);
                setError('');
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  apply();
                }
              }}
            />
            <button className="button checkout__apply-button" type="button" aria-label={name === 'promo' ? 'Применить промокод' : 'Применить бонусы'} onClick={apply}>Применить</button>
          </div>
          {error && <p className="checkout-field__error" id={`error-${name}`} role="alert">{error}</p>}
        </>
      )}
    </section>
  );
}

function CheckoutSummary({ quote, deliveryLabel, paymentLabel }) {
  return (
    <section className="checkout__group" aria-labelledby="checkout-total-title">
      <h2 className="checkout__heading" id="checkout-total-title">Итого</h2>
      <dl className="checkout-summary">
        <dt>Товары, {quote.quantity} шт.</dt><dd>{formatPrice(quote.subtotal)}</dd>
        <dt>Доставка · {deliveryLabel}</dt><dd>{quote.delivery ? formatPrice(quote.delivery) : 'Бесплатно'}</dd>
        {quote.promoDiscount > 0 && <><dt>Скидка по промокоду</dt><dd>−{formatPrice(quote.promoDiscount)}</dd></>}
        {quote.bonusDiscount > 0 && <><dt>Списано бонусов</dt><dd>−{formatPrice(quote.bonusDiscount)}</dd></>}
        <dt>Способ оплаты</dt><dd>{paymentLabel}</dd>
        <dt className="checkout-summary__total">К оплате</dt>
        <dd className="checkout-summary__total"><output aria-live="polite" aria-label="К оплате">{formatPrice(quote.total)}</output></dd>
      </dl>
    </section>
  );
}

function CheckoutForm({ items, onComplete }) {
  const { bonusesRemaining } = useShop();
  const [delivery, setDelivery] = useState('pickup');
  const [payment, setPayment] = useState('card');
  const [pickupPoint, setPickupPoint] = useState('');
  const [address, setAddress] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [bonuses, setBonuses] = useState(0);
  const [errors, setErrors] = useState({});
  const submitted = useRef(false);
  const quote = calculateCheckout(items, delivery, promoApplied, bonuses, bonusesRemaining);
  const deliveryLabel = deliveryMethods.find(({ id }) => id === delivery).label;
  const paymentLabel = paymentMethods.find(({ id }) => id === payment).label;

  function clearError(field) {
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  function chooseDelivery(next) {
    setDelivery(next);
    clearError(next === 'pickup' ? 'address' : 'pickupPoint');
  }

  function placeOrder(event) {
    event.preventDefault();
    if (submitted.current || !items.length) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const errorsFound = validateCheckout(data);
    setErrors(errorsFound);
    const firstField = Object.keys(errorsFound)[0];
    if (firstField) {
      form.querySelector(`[name="${firstField}"]`)?.focus();
      return;
    }

    submitted.current = true;
    onComplete({
      number: `DEMO-${Date.now().toString(36).toUpperCase()}`,
      createdAt: new Date().toISOString(),
      total: quote.total,
      quantity: quote.quantity,
      deliveryLabel,
      paymentLabel,
      bonuses: quote.bonusDiscount,
      lines: items.map(({ product, size, quantity }) => ({
        slug: product.slug, name: product.name, image: product.image, size, quantity, unitPrice: product.price,
      })),
    });
  }

  return (
    <form className="checkout" noValidate onSubmit={placeOrder}>
      <fieldset className="checkout__group">
        <legend className="checkout__heading">Способ доставки</legend>
        <MethodOptions name="delivery" options={deliveryMethods} value={delivery} onChange={chooseDelivery} />
        {delivery === 'pickup' ? (
          <fieldset className="checkout__pickup" aria-describedby={errors.pickupPoint ? 'error-pickupPoint' : undefined}>
            <legend>Выберите пункт выдачи</legend>
            <div className="checkout__pickup-options">
              {pickupPoints.map(({ id, label, city }) => (
                <label className="checkout__pickup-choice" key={id}>
                  <input
                    type="radio"
                    name="pickupPoint"
                    value={id}
                    required
                    checked={pickupPoint === id}
                    aria-invalid={errors.pickupPoint ? 'true' : undefined}
                    onChange={() => {
                      setPickupPoint(id);
                      clearError('pickupPoint');
                    }}
                  />
                  {label} · {city}
                </label>
              ))}
            </div>
            {errors.pickupPoint && <p className="checkout-field__error" id="error-pickupPoint">{errors.pickupPoint}</p>}
          </fieldset>
        ) : <p className="checkout__hint">Курьерская доставка · {formatPrice(quote.delivery)}</p>}
      </fieldset>

      <fieldset className="checkout__group">
        <legend className="checkout__heading">Контактная информация</legend>
        <div className="checkout__contacts">
          <CheckoutField name="name" label="Имя получателя" autoComplete="name" maxLength={100} errors={errors} onChange={clearError} />
          <CheckoutField name="phone" label="Телефон" type="tel" autoComplete="tel" maxLength={32} errors={errors} onChange={clearError} />
          {delivery === 'courier' && (
            <CheckoutField
              name="address" label="Адрес доставки" autoComplete="street-address" maxLength={200}
              value={address} errors={errors}
              onChange={(name, value) => {
                setAddress(value);
                clearError(name);
              }}
            />
          )}
          <CheckoutField name="email" label="Электронная почта" type="email" autoComplete="email" maxLength={254} errors={errors} onChange={clearError} />
        </div>
      </fieldset>

      <fieldset className="checkout__group">
        <legend className="checkout__heading">Способ оплаты</legend>
        <MethodOptions name="payment" options={paymentMethods} value={payment} onChange={setPayment} />
        <p className="checkout__hint">Тестовый режим. Оплата не проводится, платёжные данные не требуются.</p>
      </fieldset>

      <CheckoutCredit
        name="promo"
        title="Промокод"
        hint={`Код ${demoPromoCode} даёт 10% скидки на товары в тестовом заказе.`}
        placeholder="Введите промокод"
        active={promoApplied}
        appliedLabel={`${demoPromoCode} применён`}
        validate={(value) => value.toUpperCase() === demoPromoCode ? { value: true } : { error: 'Промокод не найден.' }}
        onApply={setPromoApplied}
        onRemove={() => setPromoApplied(false)}
      />

      <CheckoutCredit
        name="bonuses"
        title="Ваши бонусы"
        hint={`Тестовый баланс — ${bonusesRemaining}. Сейчас можно списать до ${quote.bonusLimit}, 1 бонус равен 1 ₽.`}
        placeholder="Введите количество"
        inputMode="numeric"
        active={bonuses > 0}
        appliedLabel={`Бонусов к списанию: ${quote.bonusDiscount}`}
        validate={(value) => /^\d+$/.test(value) && Number(value) > 0 && Number(value) <= quote.bonusLimit
          ? { value: Number(value) }
          : { error: quote.bonusLimit ? `Введите целое число от 1 до ${quote.bonusLimit}.` : 'Нет доступных бонусов.' }}
        onApply={setBonuses}
        onRemove={() => setBonuses(0)}
      />

      <CheckoutSummary quote={quote} deliveryLabel={deliveryLabel} paymentLabel={paymentLabel} />
      <div className="checkout__submit">
        <label className="checkout__confirm">
          <input
            type="checkbox"
            name="confirmed"
            required
            aria-invalid={errors.confirmed ? 'true' : undefined}
            aria-describedby={errors.confirmed ? 'error-confirmed' : undefined}
            onChange={() => clearError('confirmed')}
          />
          <span>Я подтверждаю, что оформляю тестовый заказ.</span>
        </label>
        {errors.confirmed && <p className="checkout-field__error" id="error-confirmed">{errors.confirmed}</p>}
        {Object.keys(errors).length > 0 && <p className="visually-hidden" role="alert">Проверьте отмеченные поля формы.</p>}
        <button className="button checkout__submit-button" type="submit">Оформить заказ</button>
      </div>
    </form>
  );
}

function OrderConfirmation({ receipt }) {
  const headingRef = useRef(null);
  useEffect(() => headingRef.current.focus(), []);

  return (
    <section className="cart-result" aria-labelledby="order-confirmation">
      <Check className="cart-result__icon" size={26} aria-hidden="true" />
      <h1 className="cart__title" id="order-confirmation" ref={headingRef} tabIndex={-1}>Тестовый заказ оформлен</h1>
      <p>Номер заказа {receipt.number}. Оплата не проводилась.</p>
      <dl className="checkout-summary checkout-summary_receipt">
        <dt>Товары</dt><dd>{receipt.quantity} шт.</dd>
        <dt>Доставка</dt><dd>{receipt.deliveryLabel}</dd>
        <dt>Способ оплаты</dt><dd>{receipt.paymentLabel}</dd>
        <dt className="checkout-summary__total">Итого</dt><dd className="checkout-summary__total">{formatPrice(receipt.total)}</dd>
      </dl>
      <div className="cart-result__links">
        <Link className="button" to="/catalog">Продолжить покупки</Link>
        <Link className="cart-result__orders" to="/account/orders">История покупок</Link>
      </div>
    </section>
  );
}

export function CartPage() {
  const { cart, recordOrder } = useShop();
  const [receipt, setReceipt] = useState(null);
  const items = cart.flatMap((entry) => {
    const product = products.find(({ slug }) => entry.slug === slug);
    return product ? [{ ...entry, product }] : [];
  });

  function completeOrder(order) {
    setReceipt(order);
    recordOrder(order);
    window.scrollTo(0, 0);
  }

  return (
    <div className="cart container">
      <Breadcrumbs items={[{ title: 'Корзина' }]} />
      {receipt && !items.length ? <OrderConfirmation receipt={receipt} /> : (
        <>
          <h1 className="cart__title">Корзина</h1>
          {items.length ? (
            <>
              <CartItems items={items} />
              <CheckoutForm items={items} onComplete={completeOrder} />
            </>
          ) : (
            <section className="cart-result">
              <ShoppingBag className="cart-result__icon" size={26} aria-hidden="true" />
              <h2 className="checkout__heading">Корзина пуста</h2>
              <p>Добавьте товары из каталога, чтобы оформить заказ.</p>
              <Link className="button" to="/catalog">Перейти в каталог</Link>
            </section>
          )}
        </>
      )}
    </div>
  );
}
