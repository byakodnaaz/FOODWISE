export type Language = 'en' | 'kn' | 'hi';

export type UserRole = 'household' | 'farmer';

export interface UserProfile {
  name: string;
  role: UserRole;
  language: Language;
  village?: string;
  district?: string;
  landArea?: string;
  mainCrops?: string;
  onboardedAt: string;
}

export type FoodCategory =
  | 'vegetables'
  | 'fruits'
  | 'grains'
  | 'pulses'
  | 'dairy'
  | 'bakery'
  | 'packaged'
  | 'other';

export type UnitType = 'kg' | 'g' | 'L' | 'mL' | 'pieces' | 'packets';

export type LabelType = 'Best Before' | 'Use By';

export type StorageLocation = 'Fridge' | 'Pantry' | 'Freezer' | 'Counter' | 'Cold Storage';

export type InventoryStatus = 'active' | 'used' | 'donated' | 'discarded';

export type ExpiryBucket = 'fresh' | 'use_today' | 'expiring_soon' | 'expired';

export interface InventoryItem {
  id: string;
  catalogId?: string;
  name: string;
  category: FoodCategory;
  quantity: number;
  unit: UnitType;
  purchaseDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  labelType: LabelType;
  storageLocation: StorageLocation;
  notes?: string;
  status: InventoryStatus;
  createdAt: string;
  updatedAt: string;
}

export type DonationStatus =
  | 'Available'
  | 'Requested'
  | 'Accepted'
  | 'Ready for Pickup'
  | 'Collected'
  | 'Completed';

export interface SurplusListing {
  id: string;
  foodName: string;
  quantity: number;
  unit: UnitType;
  availableTime: string;
  pickupLocation: string;
  contactMethod: string;
  providerName: string;
  providerRole: UserRole | 'vendor' | 'community_kitchen';
  status: DonationStatus;
  linkedInventoryId?: string;
  matchedOrgName?: string;
  requesterName?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export type CropListingStatus = 'Available' | 'Requested' | 'Accepted' | 'Completed';

export interface VendorPurchaseRequest {
  id: string;
  buyerName: string;
  buyerType: 'vendor' | 'wholesaler' | 'community_kitchen' | 'household';
  requestedQty: number;
  offeredPrice: number;
  contactInfo: string;
  message?: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  createdAt: string;
}

export interface CropListing {
  id: string;
  cropName: string;
  quantity: number;
  unit: UnitType;
  expectedPrice: number;
  village: string;
  district: string;
  availableDate: string;
  photoDataUrl?: string;
  farmerName: string;
  status: CropListingStatus;
  requests: VendorPurchaseRequest[];
  createdAt: string;
  updatedAt: string;
}

export interface NgoOrganization {
  id: string;
  name: string;
  location: string;
  city: string;
  contact: string;
  requirements: string;
  instructions: string;
  lat?: number;
  lon?: number;
  source: 'User Added' | 'OpenStreetMap';
}

export interface CommunityFoodRequest {
  id: string;
  organizationName: string;
  foodNeeded: string;
  quantity: number;
  unit: UnitType;
  location: string;
  requiredDate: string;
  status: 'Open' | 'Offered' | 'Accepted' | 'Fulfilled';
  responderName?: string;
  responseNote?: string;
  createdAt: string;
}

export interface PriceEntry {
  id: string;
  productName: string;
  marketOrVendor: string;
  price: number;
  unit: UnitType;
  location: string;
  updatedAt: string;
  sourceType: 'market' | 'farmer_listing';
}

export interface MealSlot {
  title: string;
  availableIngredients: string[];
  missingIngredients: string[];
  ingredientsUsedConfirmed?: boolean;
}

export interface MealPlanDay {
  dayKey: 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
  breakfast: MealSlot;
  lunch: MealSlot;
  dinner: MealSlot;
}

export interface Recipe {
  id: string;
  title: string;
  prepTime: string;
  estimatedCost: string;
  priorityIngredients: string[];
  ingredients: { name: string; amount: string }[];
  steps: string[];
  wasteTip?: string;
}

export interface AppNotification {
  id: string;
  kind:
    | 'use_today'
    | 'expiring_soon'
    | 'best_before'
    | 'expired'
    | 'inventory_update'
    | 'donation_request'
    | 'surplus_available'
    | 'farmer_listing'
    | 'community_request';
  title: string;
  body: string;
  route: string;
  createdAt: string;
  read: boolean;
}

export interface ChatAction {
  type: 'navigate' | 'prepare_inventory_add' | 'prepare_crop_listing' | 'switch_language';
  route?: string;
  language?: Language;
  draft?: Record<string, unknown>;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  action?: ChatAction | null;
  actionConfirmed?: boolean;
  recipes?: Recipe[];
}

export interface ChatSession {
  id: string;
  title: string;
  language: Language;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}

export interface ImpactActivity {
  id: string;
  type: 'used_before_expiry' | 'donated_surplus' | 'rescued_crop' | 'cooked_recipe' | 'discarded';
  itemName: string;
  quantity: number;
  unit: UnitType;
  estimatedKg: number;
  date: string; // ISO string
}

export interface FoodwiseWorkspaceState {
  deviceId: string;
  profile: UserProfile | null;
  inventory: InventoryItem[];
  surplusListings: SurplusListing[];
  cropListings: CropListing[];
  ngos: NgoOrganization[];
  communityRequests: CommunityFoodRequest[];
  priceEntries: PriceEntry[];
  mealPlan: MealPlanDay[];
  notifications: AppNotification[];
  readNotificationIds: string[];
  chatSessions: ChatSession[];
  activeChatId: string | null;
  impactActivities: ImpactActivity[];
  lastCloudSyncAt: string | null;
}
