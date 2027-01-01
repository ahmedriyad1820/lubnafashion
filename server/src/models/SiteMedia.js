import mongoose from 'mongoose';

const siteMediaSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'default_media',
    },
    heroSlides: [
      {
        id: { type: Number },
        tag: { type: String, default: '' },
        title: { type: String, default: '' },
        description: { type: String, default: '' },
        bgImage: { type: String, required: true },
        thumbImage: { type: String, default: '' },
        category: { type: String, default: 'Modest Dresses' },
        bgPosition: { type: String, default: 'center center' },
      },
    ],
    categoryImages: {
      women: { type: String, default: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=700&q=75' },
      men: { type: String, default: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=650&q=75' },
      kids: { type: String, default: 'https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=650&q=75' },
      accessories: { type: String, default: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=650&q=75' },
    },
    newsletterImage: {
      type: String,
      default: '',
    },
    announcementText: {
      type: String,
      default: 'Eid & Spring Collection — Complimentary Nationwide Express Delivery Across Bangladesh on Orders over BDT 1,500',
    },
  },
  {
    timestamps: true,
  }
);

const SiteMedia = mongoose.model('SiteMedia', siteMediaSchema);
export default SiteMedia;
