/**
 * Product imagery accessor. Each product carries an editorial photo (see
 * src/data/products.js); cards, the cart, and the quick-view all read it here
 * so there is a single place to swap the source later.
 */
export function getThumb(product) {
  return product.image;
}
