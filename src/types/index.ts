/** DB-aligned domain types — update when API schema is provided */

export interface User {
  id: number
  uuid: number
  username: string
  email: string
  created_at: string
  updated_at: string
  deleted_at: string | null
}

export interface Role {
  id: number
  role_name: string
}

export interface Policy {
  id: number
  action: string
  description: string
}

export interface UserRole {
  id: number
  user_id: number
  role_id: number
}

export interface RolePolicy {
  role_id: number
  policy_id: number
}

export interface PracticeOnboarding {
  id: number
  practice_name: string
  email: string
  location_type: string
  organization_type: string
  onboarding_status: string
}

export interface Location {
  id: number
  practice_id: number
  location_name: string
  address: string
}

export interface ImplementationPractice {
  iid: number
  user_role_id: number
  practice_id: number
}

export interface AdminPractice {
  user_id: number
  practice_id: number
}

export interface Task {
  id: number
  iid: number
  task_title: string
  task_description: string
  task_status: string
}

export interface Document {
  id: number
  practice_id: number
  location_id: number
  document_type: string
  file_url: string
}

export interface PhoneDetails {
  id: number
  practice_id: number
  location_id: number
  phone_number: string
  extension: string
}

export interface AgentDetails {
  id: number
  practice_id: number
  location_id: number
  agent_name: string
  agent_status: string
}

export interface PagingDetails {
  id: number
  practice_id: number
  location_id: number
  paging_config: string
}

export interface DeviceDetails {
  id: number
  location_id: number
  device_type: string
  mac_address: string
}

export interface CallFlowDetails {
  id: number
  location_id: number
  flow_routing_logic: string
}

export interface Meeting {
  id: number
  location_id: number
  meeting_time: string
  meeting_link: string
}

/** App-level enums — refine when API schema is available */
export type AppRole = 'internal' | 'implementation' | 'customer'

export type OnboardingStatus = string
