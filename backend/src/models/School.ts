import mongoose, { Schema, Document } from 'mongoose';

export interface ISchool extends Document {
  name: string;
  city: string;
  board: string; // e.g., 'CBSE', 'ICSE', 'State Board', 'IB', 'Cambridge'
  tagline?: string;
  logo: string;
  isDefault?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const SchoolSchema = new Schema<ISchool>(
  {
    name: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    board: { type: String, default: 'CBSE', trim: true },
    tagline: { type: String, default: 'Excellence in Education' },
    logo: { type: String, default: '/delhi-public-school-logo-compact.png' },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model<ISchool>('School', SchoolSchema);
