import mongoose, { Schema, Document } from 'mongoose';

export interface IUserProfile extends Document {
  name: string;
  email: string;
  role: string; // 'Senior Teacher', 'Head of Department', 'Principal', etc.
  avatar: string;
  department?: string;
  bio?: string;
  schoolId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserProfileSchema = new Schema<IUserProfile>(
  {
    name: { type: String, required: true, trim: true, default: 'John Doe' },
    email: { type: String, required: true, trim: true, default: 'john.doe@dps.edu.in' },
    role: { type: String, default: 'Senior Teacher' },
    avatar: { type: String, default: '/avatar-monkey-large.jpg' },
    department: { type: String, default: 'Science & Mathematics' },
    bio: { type: String, default: 'Passionate STEM educator focused on interactive assessments.' },
    schoolId: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model<IUserProfile>('UserProfile', UserProfileSchema);
