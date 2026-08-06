// User model — an account with a role of `customer` (default) or `admin`.
// The password is stored only as a bcrypt hash and is never exposed by `toPublic()`.
import { model, Schema, type Model } from 'mongoose';

import { USER_ROLES, type PublicUser, type UserRole } from '@kicks/shared';

export interface UserDocument {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

interface UserMethods {
  toPublic(): PublicUser;
}

const userSchema = new Schema<UserDocument, Model<UserDocument, object, UserMethods>, UserMethods>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: USER_ROLES, default: 'customer', required: true },
  },
  {
    strict: true,
    timestamps: true,
    methods: {
      toPublic(): PublicUser {
        return {
          id: this._id.toString(),
          name: this.name,
          email: this.email,
          role: this.role,
        };
      },
    },
  },
);

export const User = model<UserDocument, Model<UserDocument, object, UserMethods>>(
  'User',
  userSchema,
);
