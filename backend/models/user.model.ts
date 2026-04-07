import mongoose, { Document, Model } from 'mongoose';

export interface IUser extends Document {
  clerkId: string;
  email?: string;
  name?: string;
  image?: string;
}

const userSchema = new mongoose.Schema<IUser>(
  {
    clerkId: {
      type: String,
      required: true,
      unique: true,
    },
    email: String,
    name: String,
    image: String,
  },
  { timestamps: true }
);

const User: Model<IUser> = mongoose.model<IUser>('User', userSchema);
export default User;
