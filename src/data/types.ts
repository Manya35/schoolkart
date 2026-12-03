export type Role = "student" | "parent" | "seller" | "vendor" | "admin";

export type Condition = "New" | "Like New" | "Good" | "Acceptable";

export type ListingStatus = "Draft" | "Pending Review" | "Approved" | "Rejected" | "Sold" | "Inactive";

export type OrderStatus =
  | "Placed"
  | "Payment Pending"
  | "Confirmed"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Cancelled"
  | "Refunded";

export type ArtKey =
  | "uniform"
  | "shirt"
  | "blazer"
  | "trousers"
  | "skirt"
  | "sweater"
  | "tie"
  | "shoes"
  | "socks"
  | "book"
  | "geometry"
  | "backpack"
  | "bottle"
  | "lunchbox"
  | "pencil"
  | "calculator"
  | "notebook";

export interface School {
  id: string;
  name: string;
  short: string;
  board: string;
  city: string;
  state: string;
  color: string;
  classes: string;
  students: number;
  description: string;
}

export interface Note {
  id: string;
  title: string;
  cls: string;
  subject: string;
  schoolId: string;
  uploader: string;
  pages: number;
  sizeMb: number;
  format: "PDF";
  price: number;
  rating: number;
  reviews: number;
  sold: number;
  color: string;
  description: string;
  chapters: string[];
  board: string;
  status: ListingStatus;
}

export interface Product {
  id: string;
  title: string;
  category: string;
  art: ArtKey;
  tint: string;
  schoolId: string | null;
  sellerId: string;
  sellerName: string;
  sellerType: "Vendor" | "Student";
  price: number;
  originalPrice?: number;
  condition: Condition;
  sizes?: string[];
  stock: number;
  rating: number;
  reviews: number;
  description: string;
  brand?: string;
  cls?: string;
  delivery: "Delivery" | "Pickup" | "Delivery or pickup";
  status: ListingStatus;
  createdAt: string;
  images?: string[];
  rejectReason?: string;
}

export interface Vendor {
  id: string;
  name: string;
  area: string;
  rating: number;
  speciality: string;
  products: number;
  color: string;
}

export interface CartItem {
  key: string;
  kind: "product" | "note";
  refId: string;
  qty: number;
  size?: string;
}

export interface OrderItem {
  kind: "product" | "note";
  refId: string;
  title: string;
  qty: number;
  unitPrice: number;
  size?: string;
  sellerName: string;
}

export interface Address {
  name: string;
  phone: string;
  line: string;
  city: string;
  state: string;
  pin: string;
}

export interface Order {
  id: string;
  number: string;
  buyerId: string;
  buyerName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  tax: number;
  total: number;
  paymentMethod: string;
  paymentStatus: "Paid" | "Pending" | "Refunded" | "Cash on delivery";
  status: OrderStatus;
  method: "Delivery" | "Pickup";
  address?: Address;
  createdAt: string;
}

export interface Notification {
  id: string;
  kind: "order" | "listing" | "payment" | "account" | "announcement" | "refund";
  title: string;
  body: string;
  at: string;
  read: boolean;
  link?: string;
}

export interface Ticket {
  id: string;
  category: string;
  subject: string;
  description: string;
  status: "Open" | "In progress" | "Resolved";
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  schoolId: string | null;
  cls: string | null;
  section?: string;
  canSell: boolean;
}
