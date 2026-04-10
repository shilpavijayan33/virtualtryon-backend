"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatCurrency } from "../lib/format";
import { readCart, writeCart, type StoredCartItem } from "../lib/cart-storage";

export function CartPageContent() {
  const [items, setItems] = useState<StoredCartItem[]>([]);

  useEffect(() => {
    setItems(readCart());
  }, []);

  function updateQuantity(productId: string, quantity: number) {
    const nextItems = items
      .map((item) => (item.productId === productId ? { ...item, quantity } : item))
      .filter((item) => item.quantity > 0);

    setItems(nextItems);
    writeCart(nextItems);
  }

  function removeItem(productId: string) {
    const nextItems = items.filter((item) => item.productId !== productId);
    setItems(nextItems);
    writeCart(nextItems);
  }

  function clearCart() {
    setItems([]);
    writeCart([]);
  }

  const total = items.reduce((sum, item) => {
    const price = Number(item.price);
    return sum + (Number.isNaN(price) ? 0 : price * item.quantity);
  }, 0);

  return (
    <>
      {items.length === 0 ? (
        <section className="panel-card empty-state">
          <h2>Your cart is empty</h2>
          <p>Start by browsing products and adding items to the cart.</p>
          <Link className="cta-button link-button" href="/products">
            Browse products
          </Link>
        </section>
      ) : (
        <>
          <section className="panel-card">
            <p className="eyebrow">Your items</p>
            <div className="cart-list">
              {items.map((item) => (
                <article className="cart-row" key={item.productId}>
                  <div>
                    <h2>{item.name}</h2>
                    <p>{formatCurrency(item.price, item.currency)}</p>
                  </div>
                  <div className="cart-actions">
                    <label>
                      <span>Qty</span>
                      <input
                        min={1}
                        onChange={(event) =>
                          updateQuantity(
                            item.productId,
                            Number(event.target.value) || 1,
                          )
                        }
                        type="number"
                        value={item.quantity}
                      />
                    </label>
                    <button
                      className="ghost-link-inline"
                      onClick={() => removeItem(item.productId)}
                      type="button"
                    >
                      Remove
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="panel-card cart-summary">
            <div>
              <p className="eyebrow">Summary</p>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.02em' }}>{formatCurrency(String(total), items[0]?.currency ?? "INR")}</h2>
              <p className="data-note">
                Checkout will connect to the order API once customer auth is
                wired into the storefront.
              </p>
            </div>
            <div className="summary-actions">
              <button className="ghost-link-inline" onClick={clearCart} type="button">
                Clear cart
              </button>
              <Link className="cta-button link-button" href="/checkout">
                Proceed to checkout
              </Link>
            </div>
          </section>
        </>
      )}
    </>
  );
}
