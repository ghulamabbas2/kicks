// Cart model — one per user (unique on `user`), holding the lines a customer is
// assembling. Each line references a Product and carries the chosen `size` + `quantity`;
// price/name/stock are NOT stored here — the service hydrates them from the live product
// at read time (see docs/database.md). No `toPublic()` method: building a PublicCart needs
// cross-document product data, so that mapping lives in the cart service instead.
import { model, Schema, type Model, type Types } from 'mongoose';

export interface CartItemSubdocument {
  product: Types.ObjectId;
  size: number;
  quantity: number;
}

export interface CartDocument {
  user: Types.ObjectId;
  items: CartItemSubdocument[];
}

const cartItemSchema = new Schema<CartItemSubdocument>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    size: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false },
);

const cartSchema = new Schema<CartDocument, Model<CartDocument>>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    items: { type: [cartItemSchema], default: [] },
  },
  { strict: true, timestamps: true },
);

export const Cart = model<CartDocument, Model<CartDocument>>('Cart', cartSchema);
