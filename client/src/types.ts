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
