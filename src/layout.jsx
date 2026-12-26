import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useMatch, useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronDown, ChevronUp, Heart, House, LockKeyhole, Menu, Package, Percent, Search, ShoppingCart, UserRound, X } from 'lucide-react';
import { accountNavigation, categories, catalogUrl, navigation } from './store.js';
import { useShop } from './shop-state.jsx';

const accountIcons = {
  '/account': UserRound,
  '/account/favorites': Heart,
  '/account/orders': Package,
  '/account/bonuses': Percent,
  '/account/reset': LockKeyhole,
};

function Logo() {
  return (
    <Link className="logo" to="/" aria-label="Luxor — главная">
      <span className="logo__name" aria-hidden="true">LUXOR</span>
      <span className="logo__tagline" aria-hidden="true">be like a diamond</span>
    </Link>
  );
}

function HeaderLink({ to, title, icon: Icon, count = 0 }) {
  return (
    <NavLink className="header__action" to={to}>
      <span className="header__icon">
        <Icon size={20} aria-hidden="true" />
        {count > 0 && <span className="header__badge">{count}</span>}
      </span>
      <span className="header__action-label">{title}</span>
    </NavLink>
  );
}

export function Header() {
  const [panel, setPanel] = useState('');
  const menuRef = useRef(null);
  const searchButtonRef = useRef(null);
  const searchInputRef = useRef(null);
  const catalogRef = useRef(null);
  const accountRef = useRef(null);
  const [params] = useSearchParams();
  const accountMatch = useMatch('/account/*');
  const navigate = useNavigate();
  const { cart } = useShop();
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0);

  useEffect(() => {
    if (panel === 'search') searchInputRef.current?.focus();
  }, [panel]);

  function togglePanel(name) {
    setPanel((current) => current === name ? '' : name);
  }

  function handleEscape(event) {
    if (event.key !== 'Escape' || !panel) return;
    const trigger = { menu: menuRef, search: searchButtonRef, catalog: catalogRef, account: accountRef }[panel];
    setPanel('');
    trigger.current?.focus();
  }

  function submitSearch(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get('q').trim();
    if (query) {
      setPanel('');
      navigate(catalogUrl({ q: query }));
    } else {
      searchInputRef.current?.focus();
    }
  }

  return (
    <>
      <header
        className="header"
        onKeyDown={handleEscape}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setPanel('');
        }}
      >
        <div className="header__bar">
          <div className="header__top container">
            <button ref={menuRef} className="header__mobile-button" type="button" aria-label={panel === 'menu' ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={panel === 'menu'} aria-controls="mobile-menu" onClick={() => togglePanel('menu')}>
              {panel === 'menu' ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
            <div className="header__mobile-logo"><Logo /></div>
            <button ref={searchButtonRef} className="header__mobile-button" type="button" aria-label="Поиск" aria-expanded={panel === 'search'} aria-controls="site-search" onClick={() => togglePanel('search')}>
              <Search aria-hidden="true" />
            </button>
            <nav className="header__navigation" aria-label="Основная навигация">
              <button ref={catalogRef} className="header__nav-button" type="button" aria-expanded={panel === 'catalog'} aria-controls="desktop-catalog" onClick={() => togglePanel('catalog')}>
                Каталог <ChevronDown size={14} aria-hidden="true" />
              </button>
              {navigation.map(({ to, title }) => <NavLink key={to} to={to}>{title}</NavLink>)}
            </nav>
          </div>
          <nav id="desktop-catalog" className="header__catalog" aria-label="Разделы каталога" hidden={panel !== 'catalog'}>
            <div className="header__catalog-links container">
              <Link to={catalogUrl()} onClick={() => setPanel('')}>Весь каталог</Link>
              {categories.map(({ id, title }) => <Link key={id} to={catalogUrl({ category: id })} onClick={() => setPanel('')}>{title}</Link>)}
            </div>
          </nav>
          <nav id="mobile-menu" className="header__mobile-menu" aria-label="Мобильное меню" hidden={panel !== 'menu'}>
            <Link to={catalogUrl()} onClick={() => setPanel('')}>Весь каталог</Link>
            {categories.map(({ id, title }) => <Link key={id} to={catalogUrl({ category: id })} onClick={() => setPanel('')}>{title}</Link>)}
            {navigation.map(({ to, title }) => <Link key={to} to={to} onClick={() => setPanel('')}>{title}</Link>)}
            <Link to="/account" onClick={() => setPanel('')}>Личный кабинет</Link>
          </nav>
        </div>
        <div className={panel === 'search' ? 'header__body header__body_search-open' : 'header__body'}>
          <div className="header__main container">
            <div className="header__desktop-logo"><Logo /></div>
            <form className="search-form" id="site-search" role="search" onSubmit={submitSearch}>
              <input key={params.get('q') ?? ''} ref={searchInputRef} className="search-form__field" name="q" type="search" aria-label="Поиск товара" placeholder="Поиск товара" defaultValue={params.get('q') ?? ''} />
              <button className="search-form__submit" type="submit" aria-label="Найти"><Search size={22} aria-hidden="true" /></button>
            </form>
            <div className="header__actions">
              <div className="header__account">
                <button
                  ref={accountRef}
                  className={`header__action header__account-button${accountMatch ? ' header__account-button_active' : ''}`}
                  type="button"
                  aria-expanded={panel === 'account'}
                  aria-controls="account-menu"
                  onClick={() => togglePanel('account')}
                >
                  <span className="header__icon"><UserRound size={20} aria-hidden="true" /></span>
                  <span className="header__action-label">Аккаунт</span>
                </button>
                <nav className="header__account-menu" id="account-menu" aria-label="Меню аккаунта" hidden={panel !== 'account'}>
                  {accountNavigation.map(({ to, title }) => {
                    const Icon = accountIcons[to];
                    return <NavLink to={to} key={to} end onClick={() => setPanel('')}><Icon size={17} aria-hidden="true" />{title}</NavLink>;
                  })}
                </nav>
              </div>
              <HeaderLink to="/cart" title="Корзина" icon={ShoppingCart} count={cartCount} />
            </div>
          </div>
        </div>
      </header>
      <nav className="mobile-nav" aria-label="Быстрые переходы">
        <HeaderLink to="/" title="Главная" icon={House} />
        <HeaderLink to="/catalog" title="Каталог" icon={Search} />
        <HeaderLink to="/cart" title="Корзина" icon={ShoppingCart} count={cartCount} />
        <HeaderLink to="/account/favorites" title="Избранное" icon={Heart} />
        <HeaderLink to="/account" title="Аккаунт" icon={UserRound} />
      </nav>
    </>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <button className="footer__top" type="button" aria-label="Наверх" onClick={() => window.scrollTo(0, 0)}>
          <ChevronUp size={22} aria-hidden="true" />
        </button>
        <div className="footer__grid">
          <Logo />
          <nav className="footer__column" aria-label="Покупателям">
            <h2 className="footer__heading">Покупателям</h2>
            {navigation.map(({ to, title }) => <Link key={to} to={to}>{title}</Link>)}
            <Link to={catalogUrl()}>Каталог</Link>
          </nav>
          <nav className="footer__column" aria-label="Личный кабинет">
            <h2 className="footer__heading">Личный кабинет</h2>
            <Link to="/account/favorites">Избранное</Link>
            <Link to="/cart">Корзина</Link>
            <Link to="/account/bonuses">Бонусы</Link>
            <Link to="/account/orders">История покупок</Link>
          </nav>
          <div className="footer__column">
            <h2 className="footer__heading">Связь с магазином</h2>
            <Link to="/contacts">Контакты</Link>
            <Link to="/delivery">Способы оплаты</Link>
          </div>
        </div>
        <p className="footer__copyright">© Luxor</p>
      </div>
    </footer>
  );
}
