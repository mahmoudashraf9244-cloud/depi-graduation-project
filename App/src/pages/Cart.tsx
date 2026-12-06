import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import Button from "../components/Button";
import { usePreferences } from "../contexts/PreferencesContext";

function Cart() {
  const { items, total, removeItem } = useCart();
  const { language } = usePreferences();
  const ar = language === 'ar';
  if (!items.length)
    return (
      <main>
        <h1>{ar ? 'السلة فارغة' : 'Your cart is empty'}</h1>
        <Link to="/products">{ar ? 'متابعة التسوق' : 'Continue shopping'}</Link>
      </main>
    );
  return (
    <main>
      <h1>{ar ? 'سلة التسوق' : 'Your cart'}</h1>
      <div className="cart-list">
        {items.map(({ product, quantity }) => (
          <article className="cart-line" key={product.id}>
            <div>
              <h2>{product.name}</h2>
              <p>{ar ? 'الكمية' : 'Quantity'}: {quantity}</p>
            </div>
            <div>
              <p>
                {(
                  (product.discountPrice ?? product.price) * quantity
                ).toLocaleString()}{" "}
                EGP
              </p>
              <Button type="button" variant="quiet" onClick={() => removeItem(product.id)}>
                {ar ? 'إزالة' : 'Remove'}
              </Button>
            </div>
          </article>
        ))}
      </div>
      <h2>Total: {total.toLocaleString()} EGP</h2>
      <Link className="button button--primary" to="/checkout">
        {ar ? 'إتمام الشراء' : 'Go to checkout'}
      </Link>
    </main>
  );
}

export default Cart;
