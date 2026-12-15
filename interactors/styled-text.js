import { HTML, Link } from '@interactors/html';

const style = (el, property) => getComputedStyle(el).getPropertyValue(property);

// computed text style: to check how an element looks (bold or normal text, underlined or not)
const styleFilters = {
  fontWeight: (el) => style(el, 'font-weight'),
  textDecorationLine: (el) => style(el, 'text-decoration-line'),
};

export const StyledHTML = HTML.extend('html with computed text style').filters(styleFilters);
export const StyledLink = Link.extend('link with computed text style').filters(styleFilters);
