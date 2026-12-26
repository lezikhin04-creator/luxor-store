import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { Header, Footer } from './layout.jsx';
import { HomePage } from './home.jsx';
import { CatalogPage } from './catalog.jsx';
import { ProductPage } from './product.jsx';
import { CartPage } from './cart.jsx';
import { ShopProvider } from './shop-state.jsx';
import { AccountBonusesPage, AccountFavoritesPage, AccountHomePage, AccountOrdersPage, AccountResetPage, DemoAccountProvider } from './account.jsx';
import { ContactsPage, DeliveryPage, ReviewsPage } from './info.jsx';
import './styles.css';
import './catalog.css';
import './cart.css';
import './account.css';
import './info.css';

function Layout() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (hash === '#catalog-results') document.getElementById('catalog-results')?.scrollIntoView();
  }, [hash, search]);

  return (
    <>
      <a className="skip-link" href="#main">К содержимому</a>
      <Header key={pathname} />
      <main className="site-main" id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

function NotFoundPage() {
  return (
    <section className="section-page container">
      <h1 className="section-page__title">Страница не найдена</h1>
      <Link to="/">На главную</Link>
    </section>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ShopProvider>
      <DemoAccountProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Routes>
            <Route element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="catalog" element={<CatalogPage />} />
              <Route path="catalog/:slug" element={<ProductPage />} />
              <Route path="delivery" element={<DeliveryPage />} />
              <Route path="reviews" element={<ReviewsPage />} />
              <Route path="contacts" element={<ContactsPage />} />
              <Route path="cart" element={<CartPage />} />
              <Route path="account" element={<AccountHomePage />} />
              <Route path="account/favorites" element={<AccountFavoritesPage />} />
              <Route path="account/orders" element={<AccountOrdersPage />} />
              <Route path="account/bonuses" element={<AccountBonusesPage />} />
              <Route path="account/reset" element={<AccountResetPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </DemoAccountProvider>
    </ShopProvider>
  </StrictMode>,
);
