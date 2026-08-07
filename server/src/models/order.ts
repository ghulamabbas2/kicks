// Order model — one document per placed order, owned by the user who placed it (see
// docs/database.md). Line items and the shipping address are *snapshotted* at purchase
// time so the order stays accurate even if the product later changes or is deleted.
// Order status (fulfillment) and payment status (money collected) are separate fields
// (see docs/payments.md). `toPublic()` maps `_id` → `id` and returns the shared PublicOrder.
import { model, Schema, type Model, type Types } from 'mongoose';

import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  type AdminOrder,
  type AdminOrderCustomer,
  type OrderStatus,
  type PaymentMethod,
  type PaymentStatus,
  type PublicOrder,
  type ShippingAddress,
} from '@kicks/shared';

export interface OrderItemSubdocument {
  product: Types.ObjectId;
  name: string;
  image: string;
  size: number;
  quantity: number;
  price: number;
  lineTotal: number;
}

export interface OrderDocument {
  user: Types.ObjectId;
  items: OrderItemSubdocument[];
  total: number;
  shippingAddress: ShippingAddress;
  paymentMethod: PaymentMethod;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  stripePaymentIntentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface OrderMethods {
  toPublic(): PublicOrder;
  toAdmin(customer: AdminOrderCustomer): AdminOrder;
}

const orderItemSchema = new Schema<OrderItemSubdocument>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    image: { type: String, required: true },
    size: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const shippingAddressSchema = new Schema<ShippingAddress>(
  {
    fullName: { type: String, required: true, trim: true },
    line1: { type: String, required: true, trim: true },
    line2: { type: String, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    postalCode: { type: String, required: true, trim: true },
    country: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
  },
  { _id: false },
);

const orderSchema = new Schema<
  OrderDocument,
  Model<OrderDocument, object, OrderMethods>,
  OrderMethods
>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    items: { type: [orderItemSchema], required: true },
    total: { type: Number, required: true, min: 0 },
    shippingAddress: { type: shippingAddressSchema, required: true },
    paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    status: { type: String, enum: ORDER_STATUSES, required: true, default: 'pending', index: true },
    paymentStatus: { type: String, enum: PAYMENT_STATUSES, required: true, default: 'pending' },
    stripePaymentIntentId: { type: String, index: true, sparse: true },
  },
  {
    strict: true,
    timestamps: true,
    methods: {
      toPublic(): PublicOrder {
        return {
          id: this._id.toString(),
          items: this.items.map((item) => ({
            productId: item.product.toString(),
            name: item.name,
            image: item.image,
            size: item.size,
            quantity: item.quantity,
            price: item.price,
            lineTotal: item.lineTotal,
          })),
          total: this.total,
          status: this.status,
          paymentStatus: this.paymentStatus,
          paymentMethod: this.paymentMethod,
          shippingAddress: {
            fullName: this.shippingAddress.fullName,
            line1: this.shippingAddress.line1,
            line2: this.shippingAddress.line2,
            city: this.shippingAddress.city,
            state: this.shippingAddress.state,
            postalCode: this.shippingAddress.postalCode,
            country: this.shippingAddress.country,
            phone: this.shippingAddress.phone,
          },
          createdAt: this.createdAt.toISOString(),
        };
      },
      // Admin view: the public order plus who placed it and when it last changed. The
      // customer is passed in (resolved from the populated/looked-up User) so the model
      // stays decoupled from how the caller loads it.
      toAdmin(customer: AdminOrderCustomer): AdminOrder {
        return {
          ...this.toPublic(),
          customer,
          updatedAt: this.updatedAt.toISOString(),
        };
      },
    },
  },
);

export const Order = model<OrderDocument, Model<OrderDocument, object, OrderMethods>>(
  'Order',
  orderSchema,
);
