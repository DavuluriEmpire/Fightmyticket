import { ViolationType, State } from '@/types/ticket'

export interface ViolationMeta {
  id: ViolationType
  label: string
  description: string
  in_scope: boolean
  attorney_required_reason?: string
}

export const VIOLATIONS: ViolationMeta[] = [
  {
    id: 'speeding_minor',
    label: 'Speeding (1–20 mph over)',
    description: 'Driving over the posted speed limit by up to 20 mph',
    in_scope: true,
  },
  {
    id: 'red_light_camera',
    label: 'Red Light Camera Ticket',
    description: 'Automated camera citation for running a red light',
    in_scope: true,
  },
  {
    id: 'stop_sign',
    label: 'Failure to Stop at Stop Sign',
    description: 'Rolling stop or failure to fully stop at a stop sign',
    in_scope: true,
  },
  {
    id: 'cell_phone',
    label: 'Cell Phone While Driving',
    description: 'Using a handheld device while operating a vehicle',
    in_scope: true,
  },
  {
    id: 'fix_it',
    label: 'Equipment / Registration Violation',
    description: 'Broken taillight, expired tags, or other equipment issues',
    in_scope: true,
  },
  {
    id: 'dui',
    label: 'DUI / DWI',
    description: 'Driving under the influence of alcohol or drugs',
    in_scope: false,
    attorney_required_reason: 'DUI/DWI is a criminal charge with potential jail time and mandatory license suspension. An attorney is essential.',
  },
  {
    id: 'reckless',
    label: 'Reckless Driving',
    description: 'Driving with willful disregard for safety',
    in_scope: false,
    attorney_required_reason: 'Reckless driving is a criminal offense in most states with serious penalties. An attorney is strongly recommended.',
  },
  {
    id: 'suspended_license',
    label: 'Driving on Suspended License',
    description: 'Operating a vehicle with a suspended or revoked license',
    in_scope: false,
    attorney_required_reason: 'Driving on a suspended license is a criminal charge in most states. An attorney is required.',
  },
  {
    id: 'hit_and_run',
    label: 'Hit and Run',
    description: 'Leaving the scene of an accident',
    in_scope: false,
    attorney_required_reason: 'Hit and run is a serious criminal offense. An attorney is essential.',
  },
  {
    id: 'other',
    label: 'Other Violation',
    description: 'A violation not listed above',
    in_scope: false,
    attorney_required_reason: 'We currently support the most common violations. For other violations, consult a local traffic attorney.',
  },
]

export const IN_SCOPE_VIOLATIONS = VIOLATIONS.filter(v => v.in_scope)
export const OUT_OF_SCOPE_VIOLATIONS = VIOLATIONS.filter(v => !v.in_scope)

export const SUPPORTED_STATES: { code: State; name: string }[] = [
  { code: 'TX', name: 'Texas' },
  { code: 'CA', name: 'California' },
  { code: 'FL', name: 'Florida' },
  { code: 'NY', name: 'New York' },
  { code: 'IL', name: 'Illinois' },
]

export function getViolation(id: ViolationType): ViolationMeta | undefined {
  return VIOLATIONS.find(v => v.id === id)
}

export function isInScope(violationType: ViolationType): boolean {
  return getViolation(violationType)?.in_scope ?? false
}
