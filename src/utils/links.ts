/** Link para a rota de uma atividade. Só aceita endereço da web; qualquer outro vira busca no mapa. */
export const mapLink = (routeUrl: string | undefined, address: string): string =>
  routeUrl && /^https?:\/\//i.test(routeUrl)
    ? routeUrl
    : `https://maps.google.com/?q=${encodeURIComponent(address)}`;
