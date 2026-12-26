export const categories = [
  { id: 'men', title: 'Для мужчин', image: '/media/men.jpg' },
  { id: 'women', title: 'Для женщин', image: '/media/women.jpg' },
  { id: 'kids', title: 'Для детей', image: '/media/kids.jpg' },
];

export const navigation = [
  { to: '/delivery', title: 'Доставка и оплата' },
  { to: '/reviews', title: 'Отзывы' },
  { to: '/contacts', title: 'Контакты' },
];

export const accountNavigation = [
  { to: '/account', title: 'Личный кабинет' },
  { to: '/account/favorites', title: 'Избранное' },
  { to: '/account/orders', title: 'История покупок' },
  { to: '/account/bonuses', title: 'Бонусы' },
  { to: '/account/reset', title: 'Сброс пароля' },
];

export function catalogUrl(params = {}) {
  const query = new URLSearchParams(params).toString();
  return query ? `/catalog?${query}` : '/catalog';
}
