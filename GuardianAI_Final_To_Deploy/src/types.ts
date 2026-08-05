export interface MedicalCard {
  bloodType: string;
  allergies: string;
  medicalConditions: string;
  medications: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  phone: string;
  medicalCard: MedicalCard;
  createdAt?: string;
  updatedAt?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isPrimary: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface HistoryLog {
  id: string;
  type: 'SOS' | 'Voice' | 'Safety Check';
  timestamp: string;
  description: string;
  severity: 'High' | 'Medium' | 'Low' | 'None';
  status: 'Active' | 'Resolved';
  address?: string;
  confidence?: number;
  createdAt?: string;
}

export interface FirstAidStep {
  title: string;
  description: string;
}

export interface FirstAidGuideItem {
  id: string;
  title: string;
  iconName: string;
  category: string;
  description: string;
  steps: FirstAidStep[];
  warning?: string;
}
