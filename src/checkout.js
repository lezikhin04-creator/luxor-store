export const deliveryMethods = [
  { id: 'pickup', label: 'Пункт выдачи', price: 0 },
  { id: 'courier', label: 'Курьер', price: 490 },
];

export const pickupPoints = [
  { id: 'center', label: 'Тестовый пункт «Центр»', city: 'Москва', operator: 'Почта России' },
  { id: 'north', label: 'Тестовый пункт «Север»', city: 'Санкт-Петербург', operator: 'СДЭК' },
  { id: 'south', label: 'Тестовый пункт «Юг»', city: 'Москва', operator: 'СДЭК' },
];

export const paymentMethods = [
  { id: 'card', label: 'Картой онлайн' },
  { id: 'transfer', label: 'Переводом на карту' },
  { id: 'wallet', label: 'Электронный кошелёк' },
];

export const demoPromoCode = 'LUXOR10';
export const demoBonusBalance = 500;

export function calculateCheckout(items, deliveryId, promoApplied, requestedBonuses, bonusBalance = demoBonusBalance) {
  const subtotal = items.reduce((total, { product, quantity }) => total + product.price * quantity, 0);
  const quantity = items.reduce((total, item) => total + item.quantity, 0);
  const delivery = items.length ? deliveryMethods.find(({ id }) => id === deliveryId)?.price ?? 0 : 0;
  const promoDiscount = promoApplied ? Math.floor(subtotal / 10) : 0;
  const bonusLimit = Math.min(bonusBalance, subtotal - promoDiscount);
  const bonusDiscount = Math.min(Math.max(0, requestedBonuses), bonusLimit);

  return {
    quantity, subtotal, delivery, promoDiscount, bonusLimit, bonusDiscount,
    total: subtotal - promoDiscount - bonusDiscount + delivery,
  };
}

export function validateCheckout(data) {
  const errors = {};
  const name = String(data.get('name') ?? '').trim();
  const phone = String(data.get('phone') ?? '').trim();
  const email = String(data.get('email') ?? '').trim();
  const digits = phone.replace(/\D/g, '');

  if (data.get('delivery') === 'pickup' && !pickupPoints.some(({ id }) => id === data.get('pickupPoint'))) {
    errors.pickupPoint = 'Выберите пункт выдачи.';
  }
  if (name.length < 2) errors.name = 'Введите имя получателя.';
  if (!/^\+?[\d\s().-]+$/.test(phone) || digits.length < 10 || digits.length > 15) {
    errors.phone = 'Введите телефон с кодом страны или региона.';
  }
  if (data.get('delivery') === 'courier' && String(data.get('address') ?? '').trim().length < 5) {
    errors.address = 'Укажите город, улицу и номер дома.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Введите email в формате name@example.com.';
  if (!data.has('confirmed')) errors.confirmed = 'Подтвердите тестовое оформление.';

  return errors;
}
