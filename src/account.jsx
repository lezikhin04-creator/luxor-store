import { createContext, useContext, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowRight, Copy, Heart, LockKeyhole, LogOut, Package, Percent, Send } from 'lucide-react';
import { Breadcrumbs, FavoriteProducts } from './catalog.jsx';
import { demoBonusBalance } from './checkout.js';
import { formatPrice } from './products.js';
import { useShop } from './shop-state.jsx';
import { accountNavigation } from './store.js';

const demoPassword = 'luxor-demo';
const DemoAccount = createContext(null);
const orderDate = new Intl.DateTimeFormat('ru-RU', { dateStyle: 'medium', timeZone: 'Asia/Qyzylorda' });

export function DemoAccountProvider({ children }) {
  const [password, setPassword] = useState(demoPassword);
  const [signedIn, setSignedIn] = useState(false);

  return (
    <DemoAccount.Provider value={{ password, setPassword, signedIn, setSignedIn }}>
      {children}
    </DemoAccount.Provider>
  );
}

function AccountShell({ title, children }) {
  const page = title === 'Личный кабинет' ? [{ title }] : [{ title: 'Личный кабинет', to: '/account' }, { title }];

  return (
    <section className="account container">
      <Breadcrumbs items={page} />
      <nav className="account__tabs" aria-label="Разделы личного кабинета">
        {accountNavigation.map(({ to, title: name }) => <NavLink key={to} to={to} end>{name}</NavLink>)}
      </nav>
      <h1 className="account__title">{title}</h1>
      {children}
    </section>
  );
}

function DemoSignIn() {
  const { password, setSignedIn } = useContext(DemoAccount);
  const [error, setError] = useState('');

  function signIn(event) {
    event.preventDefault();
    const entered = new FormData(event.currentTarget).get('password');
    if (entered !== password) {
      setError('Демонстрационный пароль не совпадает.');
      return;
    }
    setSignedIn(true);
  }

  return (
    <form className="account-auth" onSubmit={signIn}>
      <h2 className="account-auth__heading">Войти в аккаунт</h2>
      <p className="account-auth__hint">
        Тестовый вход действует до обновления страницы. {password === demoPassword ? <>Используйте пароль <code>{demoPassword}</code>.</> : 'Используйте пароль, заданный в тестовом сбросе.'}
      </p>
      <button className="button button_telegram account-auth__telegram" type="button" onClick={() => setSignedIn(true)}>
        <span>Telegram · тестовый вход</span><Send size={17} aria-hidden="true" />
      </button>
      <div className="account-auth__field">
        <label htmlFor="demo-password">Пароль для демо-входа</label>
        <input id="demo-password" name="password" type="password" autoComplete="off" required maxLength={80} onChange={() => setError('')} aria-invalid={error ? 'true' : undefined} aria-describedby={error ? 'demo-login-error' : undefined} />
      </div>
      {error && <p className="account-auth__error" id="demo-login-error" role="alert">{error}</p>}
      <button className="button account-auth__submit" type="submit">Войти</button>
      <Link className="account-auth__link" to="/account/reset">Сбросить пароль</Link>
    </form>
  );
}

export function AccountHomePage() {
  const { signedIn, setSignedIn } = useContext(DemoAccount);
  const { favorites, orders, bonusesRemaining } = useShop();

  return (
    <AccountShell title="Личный кабинет">
      {signedIn ? (
        <div className="account__session">
          <p role="status">Тестовая сессия активна.</p>
          <button className="account__logout" type="button" onClick={() => setSignedIn(false)}><LogOut size={17} aria-hidden="true" /> Выйти</button>
        </div>
      ) : <DemoSignIn />}
      <div className="account__shortcuts">
        <Link className="account-shortcut" to="/account/favorites"><Heart aria-hidden="true" /><span>Избранное</span><strong>{favorites.length}</strong></Link>
        <Link className="account-shortcut" to="/account/orders"><Package aria-hidden="true" /><span>История покупок</span><strong>{orders.length}</strong></Link>
        <Link className="account-shortcut" to="/account/bonuses"><Percent aria-hidden="true" /><span>Бонусы</span><strong>{bonusesRemaining}</strong></Link>
      </div>
    </AccountShell>
  );
}

export function AccountResetPage() {
  const { setPassword, setSignedIn } = useContext(DemoAccount);
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);

  function reset(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const password = String(data.get('newPassword') ?? '');
    if (password.trim().length < 8) {
      setError('Введите минимум 8 символов.');
      form.elements.newPassword.focus();
      return;
    }
    if (password !== data.get('confirmation')) {
      setError('Пароли должны совпадать.');
      form.elements.confirmation.focus();
      return;
    }
    setPassword(password);
    setSignedIn(false);
    form.reset();
    setComplete(true);
  }

  return (
    <AccountShell title="Сброс пароля">
      {complete ? (
        <section className="account-auth">
          <p role="status">Тестовый пароль изменён до обновления страницы.</p>
          <Link className="button" to="/account">Ко входу</Link>
        </section>
      ) : (
        <form className="account-auth" onSubmit={reset}>
          <p className="account-auth__hint"><LockKeyhole size={17} aria-hidden="true" /> Введите вымышленный пароль. Он действует только в текущем демо-сеансе.</p>
          <div className="account-auth__field">
            <label htmlFor="demo-new-password">Новый тестовый пароль</label>
            <input id="demo-new-password" name="newPassword" type="password" autoComplete="off" required maxLength={80} onChange={() => setError('')} aria-describedby={error ? 'demo-reset-error' : undefined} />
          </div>
          <div className="account-auth__field">
            <label htmlFor="demo-confirm-password">Подтвердите пароль</label>
            <input id="demo-confirm-password" name="confirmation" type="password" autoComplete="off" required maxLength={80} onChange={() => setError('')} aria-describedby={error ? 'demo-reset-error' : undefined} />
          </div>
          {error && <p className="account-auth__error" id="demo-reset-error" role="alert">{error}</p>}
          <button className="button account-auth__submit" type="submit">Сбросить</button>
          <Link className="account-auth__link" to="/account">Вернуться ко входу</Link>
        </form>
      )}
    </AccountShell>
  );
}

export function AccountFavoritesPage() {
  return <AccountShell title="Избранное"><FavoriteProducts /></AccountShell>;
}

export function AccountOrdersPage() {
  const { orders } = useShop();

  return (
    <AccountShell title="История покупок">
      {orders.length ? (
        <ul className="order-history">
          {orders.map((order) => (
            <li className="order-card" key={order.number}>
              <div className="order-card__heading">
                <h2 className="order-card__title">Заказ {order.number}</h2>
                <time dateTime={order.createdAt}>{orderDate.format(new Date(order.createdAt))}</time>
              </div>
              <ul className="order-card__items">
                {order.lines.map((item) => (
                  <li className="order-card__item" key={`${item.slug}:${item.size}`}>
                    <Link className="order-card__image" to={`/catalog/${item.slug}`} aria-label={item.name}><img src={item.image} alt="" width="76" height="76" loading="lazy" /></Link>
                    <div>
                      <Link className="order-card__name" to={`/catalog/${item.slug}`}>{item.name}</Link>
                      <p>Размер {item.size} · {item.quantity} шт.</p>
                    </div>
                    <span className="order-card__price">{formatPrice(item.unitPrice * item.quantity)}</span>
                  </li>
                ))}
              </ul>
              <div className="order-card__summary">
                <span>{order.deliveryLabel} · {order.paymentLabel}</span>
                <strong>Сумма заказа: {formatPrice(order.total)}</strong>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="catalog__empty"><p>Здесь появятся оформленные в этом браузере тестовые заказы.</p><Link className="button" to="/catalog">Перейти в каталог</Link></div>
      )}
    </AccountShell>
  );
}

export function AccountBonusesPage() {
  const { bonusesRemaining } = useShop();
  const [copyNotice, setCopyNotice] = useState('');
  const referral = new URL(import.meta.env.BASE_URL + '?ref=luxor-demo', window.location.origin).href;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(referral);
      setCopyNotice('Ссылка скопирована.');
    } catch {
      setCopyNotice('Выделите ссылку и скопируйте её вручную.');
    }
  }

  return (
    <AccountShell title="Бонусы">
      <div className="account-bonuses">
        <div className="account-bonuses__referral">
          <label htmlFor="referral">Тестовая реферальная ссылка</label>
          <div className="account-bonuses__copy">
            <input id="referral" type="url" value={referral} readOnly onFocus={(event) => event.target.select()} />
            <button className="button" type="button" onClick={copyLink}><Copy size={16} aria-hidden="true" />Копировать ссылку</button>
          </div>
          <p className="account-bonuses__notice" role="status">{copyNotice}</p>
        </div>
        <p className="account-bonuses__balance">Ваши бонусы: <strong>{bonusesRemaining}</strong></p>
        <div className="account-bonuses__description">
          <h2>Как тратить бонусы?</h2>
          <p>Демо-баланс начинается с {demoBonusBalance} бонусов. Укажите нужное количество в корзине: 1 бонус уменьшает стоимость товаров на 1 ₽. Бонусы списываются после оформления тестового заказа.</p>
          <p>Переход по демонстрационной реферальной ссылке не начисляет бонусы.</p>
          <Link to="/cart">Перейти в корзину <ArrowRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </AccountShell>
  );
}
