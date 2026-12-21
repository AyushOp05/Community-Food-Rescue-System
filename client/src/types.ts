export const CATEGORIES = [
  'Cooked Meals',
  'Bakery',
  'Fresh Produce',
  'Packaged Food',
  'Dairy & Beverages',
  'Other',
] as const

export type Category = (typeof CATEGORIES)[number]
export type Status = 'pending' | 'in_progress' | 'resolved'
export type UserRole = 'donor' | 'volunteer' | 'receiver'

export interface AuthUser {
  id: number
  name: string
  email: string
  role: UserRole
  organization: string
  createdAt: string
}

export interface EatingPlace {
  id: number
  name: string
  address: string
  lat: number
  lng: number
  openHours: string
  capacityServings: number
}

export interface FoodRecord {
  id: number
  title: string
  category: Category
  location: string
  description: string
  citizenName: string
  servings: number
  status: Status
  supportCount: number
  lat?: number
  lng?: number
  destinationPlaceId?: number
  claimedByName?: string | null
  preparedAt?: string
  expiresAt?: string
  departedAt?: string | null
  etaAt?: string | null
  deliveredAt?: string | null
  handoffOtp?: string | null
  dietaryType?: 'Veg' | 'Non-Veg'
  safetyTags?: string[]
  photoUrl?: string
  createdAt: string
  updatedAt: string
}

export interface NewRecordInput {
  title: string
  category: Category | ''
  location: string
  description: string
  citizenName: string
  servings?: number
  lat?: number
  lng?: number
  destinationPlaceId?: number
  bestBeforeHours?: number
  dietaryType?: 'Veg' | 'Non-Veg'
  safetyTags?: string[]
  photoUrl?: string
}

export interface AlertEntry {
  id: number
  kind: string
  message: string
  createdAt: string
}

export interface LeaderboardEntry {
  name: string
  rescues: number
  meals: number
  streakDays: number
}

export interface RecurringSchedule {
  id: number
  donorName: string
  category: string
  frequency: string
  windowTime: string
  servings: number
  location: string
  createdAt: string
}

export interface Stats {
  totalTickets: number
  resolvedIssues: number
  inProgress: number
  pending: number
  resolutionRate: number
  communityImpactScore: number
  beneficiariesCount: number
  mealsRescued: number
  kgFoodSaved: number
  co2AvoidedKg: number
  totalSupports: number
  averageRating: number
  feedbackCount: number
  byCategory: Record<string, number>
}

export interface FeedbackEntry {
  id: number
  name: string
  rating: number
  comment: string
  createdAt: string
}

export interface RecordFilters {
  status?: Status
  category?: string
  q?: string
}
