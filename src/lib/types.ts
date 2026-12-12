export type PublicationState =
  | 'PRE_EVENT'
  | 'ROUND1_EVALUATION'
  | 'ROUND1_READY'
  | 'ROUND1_PUBLISHED'
  | 'ROUND2_EVALUATION'
  | 'FINAL_READY'
  | 'FINAL_PUBLISHED'
  | 'FINAL_LOCKED';

export type DisplayScene =
  | 'DEFAULT'
  | 'ROUND1_REVEAL'
  | 'ROUND1_TABLE'
  | 'WAITING'
  | 'FINAL_REVEAL'
  | 'FINAL_TABLE'
  | 'EMERGENCY';

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'JUDGE' | 'PUBLIC';

export interface TeamMember {
  name: string;
  register_number?: string;
  department?: string;
  email?: string;
}

export interface TeamRecord {
  id: number;
  team_id: string; // e.g. BN-01
  team_name: string;
  registration_id: string;
  department: string;
  track: string;
  members: string; // JSON string of TeamMember[]
  leader_name: string;
  leader_email: string;
  status: 'REGISTERED' | 'MAPPED' | 'ROUND1_EVALUATED' | 'ROUND2_EVALUATED' | 'COMPLETED';
  created_at: string;
  updated_at: string;
}

export interface ProblemRecord {
  id: number;
  problem_id: string; // e.g. PS01
  problem_title: string;
  track: string;
  description: string;
  status: 'ACTIVE' | 'ARCHIVED';
  created_at: string;
}

export interface ProblemAssignmentRecord {
  id: number;
  team_id: string;
  problem_id: string;
  assigned_by: string;
  assigned_at: string;
  locked: number; // 0 or 1
  change_reason?: string | null;
  previous_problem_id?: string | null;
}

export interface Round1ScoreRecord {
  id: number;
  team_id: string;
  judge_id: string;
  problem_understanding: number; // max 5
  biological_input: number; // max 4
  methodology: number; // max 4
  initial_insight: number; // max 3
  innovation: number; // max 2
  communication: number; // max 2
  total_score: number; // max 20
  comments: string;
  status: 'DRAFT' | 'FINALIZED';
  finalized_at?: string | null;
  created_at: string;
}

export interface Round2ScoreRecord {
  id: number;
  team_id: string;
  judge_id: string;
  problem_understanding: number; // max 5
  biological_data: number; // max 10
  analysis: number; // max 15
  biological_insight: number; // max 15
  innovation: number; // max 15
  prototype: number; // max 8
  impact: number; // max 7
  presentation: number; // max 5
  total_score: number; // max 80
  comments: string;
  status: 'DRAFT' | 'FINALIZED';
  finalized_at?: string | null;
  created_at: string;
}

export interface FinalResultRecord {
  id: number;
  team_id: string;
  team_name?: string;
  problem_id?: string;
  problem_title?: string;
  track?: string;
  department?: string;
  round1_score: number; // max 20
  round2_score: number; // max 80
  final_score: number; // max 100 = round1 + round2
  rank: number;
  is_tied: number; // 0 or 1
  tie_reason?: string | null;
  published: number; // 0 or 1
  published_at?: string | null;
}

export interface EventStateRecord {
  id: number;
  publication_state: PublicationState;
  round1_published: number; // 0 or 1
  round1_published_at?: string | null;
  final_results_published: number; // 0 or 1
  final_results_published_at?: string | null;
  active_display_scene: DisplayScene;
  emergency_active: number; // 0 or 1
  emergency_message: string;
  sound_enabled: number; // 0 or 1
  updated_at: string;
}

export interface AuditLogRecord {
  id: number;
  timestamp: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_value?: string | null;
  new_value?: string | null;
  reason?: string | null;
  ip_or_session_reference?: string | null;
}

export interface UserRecord {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

// Criteria bounds constants
export const ROUND1_MAX_SCORES = {
  problem_understanding: 5,
  biological_input: 4,
  methodology: 4,
  initial_insight: 3,
  innovation: 2,
  communication: 2,
  total: 20,
} as const;

export const ROUND2_MAX_SCORES = {
  problem_understanding: 5,
  biological_data: 10,
  analysis: 15,
  biological_insight: 15,
  innovation: 15,
  prototype: 8,
  impact: 7,
  presentation: 5,
  total: 80,
} as const;

export const OFFICIAL_TRACKS = [
  'Digital Health & Medication Safety',
  'Infectious Disease & Molecular Surveillance',
  'Genomic Diagnostics & Bio-Forensics',
  'Precision Biology & Genomic Intelligence',
  'Drug Discovery & Pharmaceutical Intelligence',
] as const;

export const OFFICIAL_PROBLEMS = [
  {
    problem_id: 'PS01',
    problem_title: 'THE FIVE MEDICINES',
    track: 'Digital Health & Medication Safety',
    description:
      'Analyzing multi-drug interaction pathways, polypharmacy conflict matrices, and adverse metabolomic variance in complex chronic healthcare regimens.',
  },
  {
    problem_id: 'PS02',
    problem_title: 'THE ANTIBIOTIC THAT CHANGED',
    track: 'Infectious Disease & Molecular Surveillance',
    description:
      'Detecting emergent antimicrobial resistance gene mutations, horizontal gene transfer vectors, and molecular lineage drift in clinical isolate genomes.',
  },
  {
    problem_id: 'PS03',
    problem_title: 'UNKNOWN_01',
    track: 'Genomic Diagnostics & Bio-Forensics',
    description:
      'Unbiased metagenomic deconvolution and novel pathogen sequence assembly from complex environmental and biological forensic samples.',
  },
  {
    problem_id: 'PS04',
    problem_title: 'SOMETHING CHANGED',
    track: 'Precision Biology & Genomic Intelligence',
    description:
      'Deciphering cryptic non-coding variant impacts on alternative splicing, chromatin conformational states, and tissue-specific gene regulation.',
  },
  {
    problem_id: 'PS05',
    problem_title: 'WHICH ONE IS REAL?',
    track: 'Genomic Diagnostics & Bio-Forensics',
    description:
      'Distinguishing true somatic mosaicism from low-frequency sequencing artifacts and clonal hematopoiesis in liquid biopsy data.',
  },
  {
    problem_id: 'PS06',
    problem_title: 'THE FAMILY PATTERN',
    track: 'Precision Biology & Genomic Intelligence',
    description:
      'Pedigree-informed segregation analysis of rare inherited syndromic variants with incomplete penetrance and oligogenic modifiers.',
  },
  {
    problem_id: 'PS07',
    problem_title: 'THE HIDDEN CONNECTION',
    track: 'Drug Discovery & Pharmaceutical Intelligence',
    description:
      'Uncovering allosteric binding pockets and cryptic conformational modulators across multi-protein oncogenic signaling cascades.',
  },
  {
    problem_id: 'PS08',
    problem_title: 'FOLLOW THE TRAIL',
    track: 'Infectious Disease & Molecular Surveillance',
    description:
      'Phylodynamic spatiotemporal tracking and transmission chain reconstruction from wastewater and sentinel clinical sequencing.',
  },
  {
    problem_id: 'PS09',
    problem_title: 'NOTHING CHANGED',
    track: 'Drug Discovery & Pharmaceutical Intelligence',
    description:
      'Investigating phenotypic drug resistance where target sequencing reveals wild-type genetics — mapping epigenetic and bypass pathway activation.',
  },
  {
    problem_id: 'PS10',
    problem_title: 'THE BOX AT THE BACK',
    track: 'Digital Health & Medication Safety',
    description:
      'Audit and algorithmic validation of dark clinical data repositories, expired lot telemetry, and thermal degradation markers across cold-chain biologics.',
  },
] as const;
