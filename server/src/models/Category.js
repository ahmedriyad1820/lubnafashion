import mongoose from 'mongoose';

const subcategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  matchKey: {
    type: String,
    default: '',
    trim: true,
  },
  legacyMatch: {
    type: String,
    default: '',
    trim: true,
  },
  defaultCount: {
    type: Number,
    default: 0,
  }
}, { _id: false });

const categorySchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    shortName: {
      type: String,
      default: '',
      trim: true,
    },
    itemEstimate: {
      type: String,
      default: '100+ Items',
      trim: true,
    },
    defaultCount: {
      type: Number,
      default: 0,
    },
    subcategories: [subcategorySchema],
  },
  {
    timestamps: true,
  }
);

const Category = mongoose.model('Category', categorySchema);
export default Category;
