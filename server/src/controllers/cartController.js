import { Product } from '../models/Product.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getOrCreateCart,
  validateItemAgainstProduct,
  buildCartResponse,
} from '../services/cartService.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  res.json({ success: true, data: await buildCartResponse(cart) });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const { product: productId, size, color, quantity, printType, printLocation, designUrl } =
    req.body;

  const product = await Product.findById(productId);
  await validateItemAgainstProduct(product, { size, color, printType, quantity });

  const cart = await getOrCreateCart(req.user._id);

  const existing = cart.items.find(
    (item) =>
      item.product.toString() === productId &&
      item.size === size &&
      item.color === color &&
      item.printType === printType &&
      item.printLocation === printLocation &&
      item.designUrl === (designUrl ?? null)
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    cart.items.push({ product: productId, size, color, quantity, printType, printLocation, designUrl });
  }

  await cart.save();
  res.status(201).json({ success: true, data: await buildCartResponse(cart) });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.id);
  if (!item) throw ApiError.notFound('Cart item not found');

  const product = await Product.findById(item.product);
  if (!product || product.stock < req.body.quantity) {
    throw ApiError.badRequest('Insufficient stock for requested quantity');
  }

  item.quantity = req.body.quantity;
  await cart.save();
  res.json({ success: true, data: await buildCartResponse(cart) });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await getOrCreateCart(req.user._id);
  const item = cart.items.id(req.params.id);
  if (!item) throw ApiError.notFound('Cart item not found');

  item.deleteOne();
  await cart.save();
  res.json({ success: true, data: await buildCartResponse(cart) });
});
