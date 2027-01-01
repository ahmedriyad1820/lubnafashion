import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customer: {
      fullName: { type: String, default: 'Valued Patron' },
      phone: { type: String, default: '' },
      email: { type: String, default: '' },
      address: { type: String, default: '' },
      streetAddress: { type: String, default: '' },
      apartment: { type: String, default: '' },
      thana: { type: String, default: '' },
      district: { type: String, default: '' },
      city: { type: String, default: '' },
      division: { type: String, default: 'Dhaka' },
      deliveryMethod: { type: String, default: 'standard' },
      paymentMethod: { type: String, default: 'cod' },
      paymentSenderNumber: { type: String, default: '' },
      paymentTransactionId: { type: String, default: '' },
      portOfLoading: { type: String, default: 'Chattogram Sea Port (CGP)' },
      deliveryNotes: { type: String, default: '' },
    },
    items: [
      {
        id: { type: String, default: '' },
        _id: { type: String, default: '' },
        name: { type: String, default: 'Haute Couture Garment' },
        price: { type: Number, default: 0 },
        quantity: { type: Number, default: 1 },
        size: { type: String, default: 'Free Size' },
        color: { type: String, default: '' },
        image: { type: String, default: '' },
        productCode: { type: String, default: '' },
      },
    ],
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'],
      default: 'Pending',
    },
    estimatedDelivery: {
      type: String,
      default: '',
    },
    notes: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
