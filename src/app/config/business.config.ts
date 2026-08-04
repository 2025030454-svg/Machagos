export const BUSINESS_CONFIG = {
  name: 'Machagos',
  whatsappPhone: '526692482829',
  currency: 'MXN',
  locale: 'es-MX',
  instagram: '@machagos.cnc',
  address: 'Plaza de afuera de Oxxo, Calle Ángel Flores, Plazuela de Concordia',
  schedule: 'Sábado y domingo de 5:30 p. m. a 10:00 p. m.',
  slogan: 'Machagos - bebidas con tapioca para alegrar tu día.',
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Calle%20Angel%20Flores%20Plazuela%20de%20Concordia',
};

export const businessInfo = {
  ...BUSINESS_CONFIG,
  phone: '669 248 2829',
  phoneIntl: BUSINESS_CONFIG.whatsappPhone,
  location: BUSINESS_CONFIG.address,
  hours: BUSINESS_CONFIG.schedule,
  tagline: BUSINESS_CONFIG.slogan,
};
