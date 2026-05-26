export type State = 'TX' | 'CA' | 'FL' | 'NY' | 'IL'

export type ViolationType =
  | 'speeding_minor'
  | 'red_light_camera'
  | 'stop_sign'
  | 'cell_phone'
  | 'fix_it'
  | 'dui'
  | 'reckless'
  | 'suspended_license'
  | 'hit_and_run'
  | 'other'

export type DrivingRecord = 'clean' | 'prior_violations'

export type TicketStatus = 'pending' | 'analyzed' | 'paid' | 'generated'

export type PaymentTier = 'letter_only' | 'full'

export interface ViolationDetails {
  speed_over_limit?: number
  posted_limit?: number
  road_conditions?: string
  time_of_day?: string
  sign_visible?: boolean
  circumstances?: string
  equipment_issue?: string
}

export interface TicketInput {
  state: State
  violation_type: ViolationType
  violation_details: ViolationDetails
  driving_record: DrivingRecord
  fine_amount?: number
  court_date?: string
  is_cdl_holder?: boolean
  prior_violation_count?: number
}

export interface Ticket extends TicketInput {
  id: string
  user_id?: string
  triage_result?: TriageResult
  analysis?: StrategyAnalysis
  status: TicketStatus
  stripe_payment_intent_id?: string
  created_at: string
}

export interface TriageResult {
  can_handle: boolean
  confidence: 'high' | 'medium' | 'low'
  reason: string
  attorney_reason?: string
  risk_flags: string[]
}

export interface Defense {
  name: string
  description: string
  statute_citation: string
  strength: 'strong' | 'moderate' | 'weak'
}

export type Recommendation = 'fight_not_guilty' | 'request_mitigation' | 'driving_class' | 'pay_fine'

export interface StrategyAnalysis {
  violation_summary: string
  defenses: Defense[]
  recommendation: Recommendation
  recommendation_reason: string
  estimated_outcome: string
  urgency_note?: string
}

export interface DocumentChecklist {
  bring: string[]
  say: string[]
  avoid: string[]
}

export interface TicketDocuments {
  id: string
  ticket_id: string
  court_letter: string
  hearing_script: string
  checklist: DocumentChecklist
  letter_pdf_url?: string
  script_pdf_url?: string
  created_at: string
}
