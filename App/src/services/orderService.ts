import type { ShippingAddress } from "../types/order";
import type { Product } from "../types/product";

type CreateOrderInput = {
  products: { product: Product; quantity: number }[];
  shippingAddress: ShippingAddress;
};
type CreatedOrder = { _id: string; total: number; status: string };

export async function createOrder(
  input: CreateOrderInput,
): Promise<CreatedOrder> {
  const token = localStorage.getItem("nova_space_token");
  const response = await fetch(
    `${import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api"}/orders`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({
        items: input.products.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
        shippingAddress: {
          ...input.shippingAddress,
          addressLine: input.shippingAddress.address,
        },
      }),
    },
  );
  const payload = (await response.json()) as {
    data?: CreatedOrder;
    message?: string;
  };
  if (!response.ok || !payload.data)
    throw new Error(payload.message ?? "Unable to create order");
  return payload.data;
}
