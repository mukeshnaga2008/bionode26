import Database from 'better-sqlite3';
import path from 'path';
import {
  TeamRecord,
  ProblemRecord,
  ProblemAssignmentRecord,
  Round1ScoreRecord,
  Round2ScoreRecord,
  FinalResultRecord,
  EventStateRecord,
  AuditLogRecord,
  OFFICIAL_PROBLEMS,
  OFFICIAL_TRACKS,
  ROUND1_MAX_SCORES,
  ROUND2_MAX_SCORES,
  PublicationState,
  DisplayScene,
} from './types';

const dbPath = path.join(process.cwd(), 'bionode26.db');
type DatabaseInstance = ReturnType<typeof Database>;
let db: DatabaseInstance | null = null;

export function getDb(): DatabaseInstance {
  if (!db) {
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
    initTables(db);
  }
  return db;
}

function initTables(database: DatabaseInstance) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS teams (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id TEXT UNIQUE NOT NULL,
      team_name TEXT NOT NULL,
      registration_id TEXT NOT NULL,
      department TEXT NOT NULL,
      track TEXT NOT NULL,
      members TEXT NOT NULL, -- JSON array of TeamMember
      leader_name TEXT NOT NULL,
      leader_email TEXT NOT NULL,
      status TEXT DEFAULT 'REGISTERED',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS problems (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      problem_id TEXT UNIQUE NOT NULL,
      problem_title TEXT NOT NULL,
      track TEXT NOT NULL,
      description TEXT NOT NULL,
      status TEXT DEFAULT 'ACTIVE',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS problem_assignments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id TEXT UNIQUE NOT NULL,
      problem_id TEXT NOT NULL,
      assigned_by TEXT NOT NULL,
      assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      locked INTEGER DEFAULT 0,
      change_reason TEXT,
      previous_problem_id TEXT
    );

    CREATE TABLE IF NOT EXISTS round1_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id TEXT UNIQUE NOT NULL,
      judge_id TEXT NOT NULL,
      problem_understanding REAL DEFAULT 0,
      biological_input REAL DEFAULT 0,
      methodology REAL DEFAULT 0,
      initial_insight REAL DEFAULT 0,
      innovation REAL DEFAULT 0,
      communication REAL DEFAULT 0,
      total_score REAL DEFAULT 0,
      comments TEXT DEFAULT '',
      status TEXT DEFAULT 'DRAFT',
      finalized_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS round2_scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id TEXT UNIQUE NOT NULL,
      judge_id TEXT NOT NULL,
      problem_understanding REAL DEFAULT 0,
      biological_data REAL DEFAULT 0,
      analysis REAL DEFAULT 0,
      biological_insight REAL DEFAULT 0,
      innovation REAL DEFAULT 0,
      prototype REAL DEFAULT 0,
      impact REAL DEFAULT 0,
      presentation REAL DEFAULT 0,
      total_score REAL DEFAULT 0,
      comments TEXT DEFAULT '',
      status TEXT DEFAULT 'DRAFT',
      finalized_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS final_results (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      team_id TEXT UNIQUE NOT NULL,
      round1_score REAL NOT NULL,
      round2_score REAL NOT NULL,
      final_score REAL NOT NULL,
      rank INTEGER NOT NULL,
      is_tied INTEGER DEFAULT 0,
      tie_reason TEXT,
      published INTEGER DEFAULT 0,
      published_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS event_state (
      id INTEGER PRIMARY KEY,
      publication_state TEXT DEFAULT 'PRE_EVENT',
      round1_published INTEGER DEFAULT 0,
      round1_published_at DATETIME,
      final_results_published INTEGER DEFAULT 0,
      final_results_published_at DATETIME,
      active_display_scene TEXT DEFAULT 'DEFAULT',
      emergency_active INTEGER DEFAULT 0,
      emergency_message TEXT DEFAULT 'PLEASE STAND BY — EVALUATION IN PROGRESS',
      sound_enabled INTEGER DEFAULT 1,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      user_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      old_value TEXT,
      new_value TEXT,
      reason TEXT,
      ip_or_session_reference TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Ensure event_state singleton exists
  const stateCheck = database.prepare('SELECT COUNT(*) as cnt FROM event_state').get() as { cnt: number };
  if (stateCheck.cnt === 0) {
    database.prepare(`
      INSERT INTO event_state (id, publication_state, round1_published, final_results_published, active_display_scene, emergency_active, emergency_message, sound_enabled)
      VALUES (1, 'PRE_EVENT', 0, 0, 'DEFAULT', 0, 'PLEASE STAND BY — EVALUATION IN PROGRESS', 1)
    `).run();
  }

  // Ensure official problem statements exist
  const probCount = database.prepare('SELECT COUNT(*) as cnt FROM problems').get() as { cnt: number };
  if (probCount.cnt === 0) {
    const insertProb = database.prepare(`
      INSERT INTO problems (problem_id, problem_title, track, description)
      VALUES (?, ?, ?, ?)
    `);
    for (const p of OFFICIAL_PROBLEMS) {
      insertProb.run(p.problem_id, p.problem_title, p.track, p.description);
    }
  }

  // Seed 45 realistic competition teams if teams table is empty
  const teamCount = database.prepare('SELECT COUNT(*) as cnt FROM teams').get() as { cnt: number };
  if (teamCount.cnt === 0) {
    seedInitial45Teams(database);
  }
}

function seedInitial45Teams(database: DatabaseInstance) {
  const departments = [
    'Biotechnology',
    'Bioinformatics',
    'Biomedical Engineering',
    'Artificial Intelligence & Data Science',
    'Computer Science & Engineering',
    'Food Technology',
  ];

  const teamNames = [
    'Novacore',
    'VITAL SYNC',
    'BIOSPARKS',
    'BIOSPARKS',
    'BioFlux',
    'BioBytes',
    'GENE HACK',
    'BIO SIGMA',
    'Mech_X',
    'TEAM MZ 01',
    'TEAM MZ 02',
    'Zentrix',
    'BioSpark',
    'Innovatex',
    'APEX INNOVATION',
    'ASCEND',
    'MECH X',
    'BioNex',
    'CellCrafters',
    'Pathosense',
    'PATHONEX',
    'MEDINEXA',
    'Binary minds',
    'Helix Hackers',
    'BioNovaX',
    'GeneForge',
    'LIFELINK',
    'LifeLink',
    'HELIXORA',
    'RETRO CODERS',
    "Tech Warrior's",
    'Datahelix',
    'TEAM DYNAMICS',
    'Nexus',
    'GENEFORGE',
    'Biorynth',
    'Intellix nova',
    'NEXT GEN INNOVATORS',
    'BIOVEXA',
    'Nova lites',
    'TEAM NOVA',
    'TEAM APEX',
    'Vision',
    'CodeX',
    'Innovexa',
  ];

  const leaders = [
    'Aarav Patel', 'Priya Dharshini', 'Rohan Sharma', 'Ananya Iyer', 'Aditya Nair',
    'Sneha Menon', 'Vikramaditya Rao', 'Meera Krishnan', 'Karthik Subramanian', 'Deepika Sundaram',
    'Harish V', 'Divya Balaji', 'Siddharth Raj', 'Swetha Raman', 'Naveen Kumar',
    'Janani S', 'Arun Prasath', 'Shruti Vijay', 'Gautam Ramesh', 'Preethi Mohan',
    'Vigneshwaran M', 'Archana Natarajan', 'Rahul Dev', 'Pavithra R', 'Tarun Verma',
    'Kavitha S', 'Manoj Prabhakar', 'Sindhuja R', 'Ashwin Chandran', 'Nithya Lakshmi',
    'Suresh K', 'Lavanya B', 'Gokulnath P', 'Sandhya R', 'Dinesh Babu',
    'Akshaya Mohan', 'Sanjay Kumar', 'Keerthana V', 'Ajith Kumar', 'Monisha S',
    'Pranav R', 'Madhumitha K', 'Rithvik S', 'Dharshini G', 'Surya Prakash',
  ];

  const insertTeam = database.prepare(`
    INSERT INTO teams (
      team_id, team_name, registration_id, department, track, members, leader_name, leader_email, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAssignment = database.prepare(`
    INSERT INTO problem_assignments (team_id, problem_id, assigned_by, assigned_at, locked)
    VALUES (?, ?, 'SYSTEM_SEED', CURRENT_TIMESTAMP, 1)
  `);

  const insertAudit = database.prepare(`
    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_value, reason)
    VALUES ('SYSTEM_INIT', 'SEED_TEAMS_INITIALIZED', 'TEAMS', '45_TEAMS', 'Official 45 BIONODE ’26 teams seeded (BN-01 to BN-45) with 0 marks', 'Official Roster Update')
  `);

  for (let i = 0; i < 45; i++) {
    const num = i + 1;
    const team_id = `BN-${String(num).padStart(2, '0')}`;
    const registration_id = `BN26-${String(num).padStart(4, '0')}`;
    const team_name = teamNames[i] || `Team BioNode-${num}`;
    const department = departments[i % departments.length];
    const track = OFFICIAL_TRACKS[i % OFFICIAL_TRACKS.length];
    const leader_name = leaders[i] || `Student Leader ${num}`;
    const leader_email = `${leader_name.toLowerCase().replace(/\s+/g, '.')}@bitsathy.ac.in`;

    const members = JSON.stringify([
      { name: leader_name, register_number: `7376221${department.slice(0, 2).toUpperCase()}${100 + num}`, department, email: leader_email },
      { name: `Member A-${num}`, register_number: `7376221${department.slice(0, 2).toUpperCase()}${200 + num}`, department, email: `member1.${num}@bitsathy.ac.in` },
      { name: `Member B-${num}`, register_number: `7376221${department.slice(0, 2).toUpperCase()}${300 + num}`, department, email: `member2.${num}@bitsathy.ac.in` },
    ]);

    insertTeam.run(team_id, team_name, registration_id, department, track, members, leader_name, leader_email, 'MAPPED');

    // Assign to one of 10 official problems
    const problem = OFFICIAL_PROBLEMS[i % OFFICIAL_PROBLEMS.length];
    insertAssignment.run(team_id, problem.problem_id);
  }

  insertAudit.run();
}

// -------------------------------------------------------------
// EVENT STATE ACCESSORS
// -------------------------------------------------------------

export function getEventState(): EventStateRecord {
  const database = getDb();
  return database.prepare('SELECT * FROM event_state WHERE id = 1').get() as EventStateRecord;
}

export function updateEventState(updates: Partial<EventStateRecord>, userId = 'ADMIN', reason = 'Manual State Update'): EventStateRecord {
  const database = getDb();
  const current = getEventState();

  const fields: string[] = [];
  const values: any[] = [];

  for (const [key, val] of Object.entries(updates)) {
    if (key !== 'id' && key !== 'updated_at') {
      fields.push(`${key} = ?`);
      values.push(val);
    }
  }

  if (fields.length > 0) {
    values.push(new Date().toISOString());
    database.prepare(`UPDATE event_state SET ${fields.join(', ')}, updated_at = ? WHERE id = 1`).run(...values);

    addAuditLog({
      user_id: userId,
      action: 'EVENT_STATE_UPDATED',
      entity_type: 'EVENT_STATE',
      entity_id: 'GLOBAL',
      old_value: JSON.stringify(current),
      new_value: JSON.stringify(updates),
      reason,
    });
  }

  return getEventState();
}

// -------------------------------------------------------------
// TEAMS
// -------------------------------------------------------------

export function getAllTeams(): (TeamRecord & {
  problem_id?: string;
  problem_title?: string;
  assignment_locked?: number;
  round1_score?: number;
  round1_status?: string;
  round2_score?: number;
  round2_status?: string;
  final_score?: number;
  total_score?: number;
  rank?: number;
})[] {
  const database = getDb();
  const query = `
    SELECT t.*,
           pa.problem_id, p.problem_title, pa.locked as assignment_locked,
           r1.total_score as round1_score, r1.status as round1_status,
           r2.total_score as round2_score, r2.status as round2_status,
           COALESCE(fr.final_score, ROUND(COALESCE(r1.total_score, 0) + COALESCE(r2.total_score, 0), 2)) as final_score,
           COALESCE(fr.final_score, ROUND(COALESCE(r1.total_score, 0) + COALESCE(r2.total_score, 0), 2)) as total_score,
           fr.rank
    FROM teams t
    LEFT JOIN problem_assignments pa ON t.team_id = pa.team_id
    LEFT JOIN problems p ON pa.problem_id = p.problem_id
    LEFT JOIN round1_scores r1 ON t.team_id = r1.team_id
    LEFT JOIN round2_scores r2 ON t.team_id = r2.team_id
    LEFT JOIN final_results fr ON t.team_id = fr.team_id
    ORDER BY t.id ASC
  `;
  return database.prepare(query).all() as any[];
}

export function getTeamById(team_id: string): (TeamRecord & {
  problem_id?: string;
  problem_title?: string;
  problem_description?: string;
  assignment_locked?: number;
  round1_score?: number;
  round1_status?: string;
  round2_score?: number;
  round2_status?: string;
  final_score?: number;
  total_score?: number;
  rank?: number;
}) | undefined {
  const database = getDb();
  const query = `
    SELECT t.*,
           pa.problem_id, p.problem_title, p.description as problem_description, pa.locked as assignment_locked,
           r1.total_score as round1_score, r1.status as round1_status,
           r2.total_score as round2_score, r2.status as round2_status,
           COALESCE(fr.final_score, ROUND(COALESCE(r1.total_score, 0) + COALESCE(r2.total_score, 0), 2)) as final_score,
           COALESCE(fr.final_score, ROUND(COALESCE(r1.total_score, 0) + COALESCE(r2.total_score, 0), 2)) as total_score,
           fr.rank
    FROM teams t
    LEFT JOIN problem_assignments pa ON t.team_id = pa.team_id
    LEFT JOIN problems p ON pa.problem_id = p.problem_id
    LEFT JOIN round1_scores r1 ON t.team_id = r1.team_id
    LEFT JOIN round2_scores r2 ON t.team_id = r2.team_id
    LEFT JOIN final_results fr ON t.team_id = fr.team_id
    WHERE t.team_id = ? OR t.registration_id = ?
  `;
  return database.prepare(query).get(team_id, team_id) as any;
}

export function createTeam(team: {
  team_name: string;
  department: string;
  track: string;
  leader_name: string;
  leader_email: string;
  members?: any[];
  user_id?: string;
}): TeamRecord {
  const database = getDb();
  const lastRow = database.prepare('SELECT id FROM teams ORDER BY id DESC LIMIT 1').get() as { id: number } | undefined;
  const nextNum = (lastRow?.id || 0) + 1;
  const team_id = `BN-${String(nextNum).padStart(2, '0')}`;
  const registration_id = `BN26-${String(nextNum).padStart(4, '0')}`;

  const membersJson = JSON.stringify(team.members || [
    { name: team.leader_name, email: team.leader_email, department: team.department }
  ]);

  database.prepare(`
    INSERT INTO teams (team_id, team_name, registration_id, department, track, members, leader_name, leader_email, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'REGISTERED')
  `).run(team_id, team.team_name, registration_id, team.department, team.track, membersJson, team.leader_name, team.leader_email);

  addAuditLog({
    user_id: team.user_id || 'ADMIN',
    action: 'TEAM_CREATED',
    entity_type: 'TEAM',
    entity_id: team_id,
    new_value: `${team.team_name} (${registration_id})`,
    reason: 'Manual Team Registration',
  });

  return getTeamById(team_id)!;
}

// -------------------------------------------------------------
// PROBLEMS
// -------------------------------------------------------------

export function getAllProblems(): ProblemRecord[] {
  const database = getDb();
  return database.prepare('SELECT * FROM problems ORDER BY problem_id ASC').all() as ProblemRecord[];
}

// -------------------------------------------------------------
// PROBLEM ASSIGNMENTS & LOCKS
// -------------------------------------------------------------

export function getAssignments(): (ProblemAssignmentRecord & { team_name: string; problem_title: string; track: string; department: string })[] {
  const database = getDb();
  const query = `
    SELECT pa.*, t.team_name, t.track, t.department, p.problem_title
    FROM problem_assignments pa
    JOIN teams t ON pa.team_id = t.team_id
    JOIN problems p ON pa.problem_id = p.problem_id
    ORDER BY t.id ASC
  `;
  return database.prepare(query).all() as (ProblemAssignmentRecord & { team_name: string; problem_title: string; track: string; department: string })[];
}

export function assignProblem(team_id: string, problem_id: string, assigned_by: string, reason?: string) {
  const database = getDb();
  const existing = database.prepare('SELECT * FROM problem_assignments WHERE team_id = ?').get(team_id) as ProblemAssignmentRecord | undefined;

  if (existing && existing.locked === 1) {
    if (!reason || reason.trim().length < 5) {
      throw new Error('This problem assignment is LOCKED. Providing an administrative reason (min 5 chars) is mandatory.');
    }
  }

  const now = new Date().toISOString();

  if (existing) {
    database.prepare(`
      UPDATE problem_assignments
      SET problem_id = ?, previous_problem_id = ?, change_reason = ?, assigned_by = ?, assigned_at = ?
      WHERE team_id = ?
    `).run(problem_id, existing.problem_id, reason || null, assigned_by, now, team_id);

    addAuditLog({
      user_id: assigned_by,
      action: 'PROBLEM_REASSIGNED',
      entity_type: 'ASSIGNMENT',
      entity_id: team_id,
      old_value: existing.problem_id,
      new_value: problem_id,
      reason: reason || 'Reassignment by admin',
    });
  } else {
    database.prepare(`
      INSERT INTO problem_assignments (team_id, problem_id, assigned_by, assigned_at, locked, change_reason)
      VALUES (?, ?, ?, ?, 0, ?)
    `).run(team_id, problem_id, assigned_by, now, reason || null);

    database.prepare("UPDATE teams SET status = 'MAPPED' WHERE team_id = ?").run(team_id);

    addAuditLog({
      user_id: assigned_by,
      action: 'PROBLEM_ASSIGNED',
      entity_type: 'ASSIGNMENT',
      entity_id: team_id,
      new_value: problem_id,
      reason: reason || 'Initial Problem Assignment',
    });
  }

  return database.prepare('SELECT * FROM problem_assignments WHERE team_id = ?').get(team_id) as ProblemAssignmentRecord;
}

export function lockAssignment(team_id: string, assigned_by: string, reason: string) {
  const database = getDb();
  database.prepare('UPDATE problem_assignments SET locked = 1 WHERE team_id = ?').run(team_id);

  addAuditLog({
    user_id: assigned_by,
    action: 'PROBLEM_LOCKED',
    entity_type: 'ASSIGNMENT',
    entity_id: team_id,
    new_value: 'LOCKED',
    reason,
  });
}

export function unlockAssignment(team_id: string, assigned_by: string, reason: string) {
  const database = getDb();
  database.prepare('UPDATE problem_assignments SET locked = 0 WHERE team_id = ?').run(team_id);

  addAuditLog({
    user_id: assigned_by,
    action: 'PROBLEM_UNLOCKED',
    entity_type: 'ASSIGNMENT',
    entity_id: team_id,
    old_value: 'LOCKED',
    new_value: 'UNLOCKED',
    reason,
  });
}

// -------------------------------------------------------------
// ROUND 1 SCORING (/20)
// -------------------------------------------------------------

export function getRound1Scores(): (Round1ScoreRecord & { team_name: string; problem_id: string; problem_title: string; track: string })[] {
  const database = getDb();
  const query = `
    SELECT r1.*, t.team_name, t.track, pa.problem_id, p.problem_title
    FROM round1_scores r1
    JOIN teams t ON r1.team_id = t.team_id
    LEFT JOIN problem_assignments pa ON t.team_id = pa.team_id
    LEFT JOIN problems p ON pa.problem_id = p.problem_id
    ORDER BY r1.total_score DESC
  `;
  return database.prepare(query).all() as (Round1ScoreRecord & { team_name: string; problem_id: string; problem_title: string; track: string })[];
}

export function getRound1ScoreByTeam(team_id: string): Round1ScoreRecord | undefined {
  const database = getDb();
  return database.prepare('SELECT * FROM round1_scores WHERE team_id = ?').get(team_id) as Round1ScoreRecord | undefined;
}

export function saveRound1Score(input: {
  team_id: string;
  judge_id: string;
  problem_understanding: number;
  biological_input: number;
  methodology: number;
  initial_insight: number;
  innovation: number;
  communication: number;
  comments?: string;
  finalize?: boolean;
  allow_edit?: boolean;
}): Round1ScoreRecord {
  const database = getDb();

  // Validate bounds
  const pu = Math.max(0, Math.min(ROUND1_MAX_SCORES.problem_understanding, Number(input.problem_understanding) || 0));
  const bi = Math.max(0, Math.min(ROUND1_MAX_SCORES.biological_input, Number(input.biological_input) || 0));
  const me = Math.max(0, Math.min(ROUND1_MAX_SCORES.methodology, Number(input.methodology) || 0));
  const ii = Math.max(0, Math.min(ROUND1_MAX_SCORES.initial_insight, Number(input.initial_insight) || 0));
  const inno = Math.max(0, Math.min(ROUND1_MAX_SCORES.innovation, Number(input.innovation) || 0));
  const com = Math.max(0, Math.min(ROUND1_MAX_SCORES.communication, Number(input.communication) || 0));

  const total = Number((pu + bi + me + ii + inno + com).toFixed(2));
  const status = input.finalize ? 'FINALIZED' : 'DRAFT';
  const now = new Date().toISOString();
  const finalized_at = input.finalize ? now : null;

  const existing = getRound1ScoreByTeam(input.team_id);

  if (existing && existing.status === 'FINALIZED' && !input.finalize && !input.allow_edit) {
    throw new Error('This Round 1 score is already FINALIZED and cannot be modified without administrator unlock.');
  }

  if (existing) {
    database.prepare(`
      UPDATE round1_scores
      SET judge_id = ?, problem_understanding = ?, biological_input = ?, methodology = ?, initial_insight = ?,
          innovation = ?, communication = ?, total_score = ?, comments = ?, status = ?, finalized_at = ?
      WHERE team_id = ?
    `).run(input.judge_id, pu, bi, me, ii, inno, com, total, input.comments || '', status, finalized_at || existing.finalized_at, input.team_id);
  } else {
    database.prepare(`
      INSERT INTO round1_scores (
        team_id, judge_id, problem_understanding, biological_input, methodology, initial_insight,
        innovation, communication, total_score, comments, status, finalized_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(input.team_id, input.judge_id, pu, bi, me, ii, inno, com, total, input.comments || '', status, finalized_at);
  }

  if (input.finalize) {
    database.prepare("UPDATE teams SET status = 'ROUND1_EVALUATED' WHERE team_id = ?").run(input.team_id);
  }

  addAuditLog({
    user_id: input.judge_id,
    action: input.finalize ? 'ROUND1_SCORE_FINALIZED' : 'ROUND1_SCORE_SAVED_DRAFT',
    entity_type: 'ROUND1_SCORE',
    entity_id: input.team_id,
    old_value: existing ? `${existing.total_score}/20 (${existing.status})` : null,
    new_value: `${total}/20 (${status})`,
    reason: input.finalize ? 'Round 1 Scoring Complete' : 'Judge Draft Save',
  });

  // Recalculate cumulative results dynamically
  calculateFinalResults();

  // Check if all teams are finalized to transition event_state
  checkAndUpdateRound1Progress();

  return getRound1ScoreByTeam(input.team_id)!;
}

export function checkAndUpdateRound1Progress(): { totalTeams: number; finalized: number; isReady: boolean } {
  const database = getDb();
  const totalTeams = (database.prepare('SELECT COUNT(*) as cnt FROM teams').get() as { cnt: number }).cnt;
  const finalized = (database.prepare("SELECT COUNT(*) as cnt FROM round1_scores WHERE status = 'FINALIZED'").get() as { cnt: number }).cnt;
  const isReady = totalTeams > 0 && finalized >= totalTeams;

  const state = getEventState();
  if (isReady && state.publication_state === 'ROUND1_EVALUATION') {
    updateEventState({ publication_state: 'ROUND1_READY' }, 'SYSTEM', 'All Round 1 scores finalized');
  }

  return { totalTeams, finalized, isReady };
}

export function unlockRound1Score(team_id: string, judge_id: string, reason = 'Jury requested edit access'): Round1ScoreRecord {
  const database = getDb();
  const existing = getRound1ScoreByTeam(team_id);
  if (!existing) {
    throw new Error(`No Round 1 score found for team ${team_id}`);
  }

  database.prepare(`
    UPDATE round1_scores
    SET status = 'DRAFT'
    WHERE team_id = ?
  `).run(team_id);

  addAuditLog({
    user_id: judge_id,
    action: 'ROUND1_SCORE_UNLOCKED',
    entity_type: 'ROUND1_SCORE',
    entity_id: team_id,
    old_value: `${existing.total_score}/20 (FINALIZED)`,
    new_value: `${existing.total_score}/20 (DRAFT)`,
    reason,
  });

  return getRound1ScoreByTeam(team_id)!;
}

// -------------------------------------------------------------
// ROUND 2 SCORING (/80)
// -------------------------------------------------------------

export function getRound2Scores(): (Round2ScoreRecord & { team_name: string; problem_id: string; problem_title: string; track: string })[] {
  const database = getDb();
  const query = `
    SELECT r2.*, t.team_name, t.track, pa.problem_id, p.problem_title
    FROM round2_scores r2
    JOIN teams t ON r2.team_id = t.team_id
    LEFT JOIN problem_assignments pa ON t.team_id = pa.team_id
    LEFT JOIN problems p ON pa.problem_id = p.problem_id
    ORDER BY r2.total_score DESC
  `;
  return database.prepare(query).all() as (Round2ScoreRecord & { team_name: string; problem_id: string; problem_title: string; track: string })[];
}

export function getRound2ScoreByTeam(team_id: string): Round2ScoreRecord | undefined {
  const database = getDb();
  return database.prepare('SELECT * FROM round2_scores WHERE team_id = ?').get(team_id) as Round2ScoreRecord | undefined;
}

export function saveRound2Score(input: {
  team_id: string;
  judge_id: string;
  problem_understanding: number;
  biological_data: number;
  analysis: number;
  biological_insight: number;
  innovation: number;
  prototype: number;
  impact: number;
  presentation: number;
  comments?: string;
  finalize?: boolean;
  allow_edit?: boolean;
}): Round2ScoreRecord {
  const database = getDb();

  const pu = Math.max(0, Math.min(ROUND2_MAX_SCORES.problem_understanding, Number(input.problem_understanding) || 0));
  const bd = Math.max(0, Math.min(ROUND2_MAX_SCORES.biological_data, Number(input.biological_data) || 0));
  const an = Math.max(0, Math.min(ROUND2_MAX_SCORES.analysis, Number(input.analysis) || 0));
  const bi = Math.max(0, Math.min(ROUND2_MAX_SCORES.biological_insight, Number(input.biological_insight) || 0));
  const inno = Math.max(0, Math.min(ROUND2_MAX_SCORES.innovation, Number(input.innovation) || 0));
  const pr = Math.max(0, Math.min(ROUND2_MAX_SCORES.prototype, Number(input.prototype) || 0));
  const im = Math.max(0, Math.min(ROUND2_MAX_SCORES.impact, Number(input.impact) || 0));
  const pres = Math.max(0, Math.min(ROUND2_MAX_SCORES.presentation, Number(input.presentation) || 0));

  const total = Number((pu + bd + an + bi + inno + pr + im + pres).toFixed(2));
  const status = input.finalize ? 'FINALIZED' : 'DRAFT';
  const now = new Date().toISOString();
  const finalized_at = input.finalize ? now : null;

  const existing = getRound2ScoreByTeam(input.team_id);

  if (existing && existing.status === 'FINALIZED' && !input.finalize && !input.allow_edit) {
    throw new Error('This Round 2 score is already FINALIZED and cannot be modified without administrator unlock.');
  }

  if (existing) {
    database.prepare(`
      UPDATE round2_scores
      SET judge_id = ?, problem_understanding = ?, biological_data = ?, analysis = ?, biological_insight = ?,
          innovation = ?, prototype = ?, impact = ?, presentation = ?, total_score = ?, comments = ?,
          status = ?, finalized_at = ?
      WHERE team_id = ?
    `).run(input.judge_id, pu, bd, an, bi, inno, pr, im, pres, total, input.comments || '', status, finalized_at || existing.finalized_at, input.team_id);
  } else {
    database.prepare(`
      INSERT INTO round2_scores (
        team_id, judge_id, problem_understanding, biological_data, analysis, biological_insight,
        innovation, prototype, impact, presentation, total_score, comments, status, finalized_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(input.team_id, input.judge_id, pu, bd, an, bi, inno, pr, im, pres, total, input.comments || '', status, finalized_at);
  }

  if (input.finalize) {
    database.prepare("UPDATE teams SET status = 'ROUND2_EVALUATED' WHERE team_id = ?").run(input.team_id);
  }

  addAuditLog({
    user_id: input.judge_id,
    action: input.finalize ? (existing?.status === 'FINALIZED' ? 'ROUND2_SCORE_UPDATED' : 'ROUND2_SCORE_FINALIZED') : 'ROUND2_SCORE_SAVED_DRAFT',
    entity_type: 'ROUND2_SCORE',
    entity_id: input.team_id,
    old_value: existing ? `${existing.total_score}/80 (${existing.status})` : null,
    new_value: `${total}/80 (${status})`,
    reason: input.allow_edit ? 'Jury Score Edit / Revision' : (input.finalize ? 'Round 2 Scoring Complete' : 'Judge Draft Save'),
  });

  // Calculate cumulative scores dynamically
  calculateFinalResults();

  // Check progress
  checkAndUpdateRound2Progress();

  return getRound2ScoreByTeam(input.team_id)!;
}

export function unlockRound2Score(team_id: string, judge_id: string, reason = 'Jury requested edit access'): Round2ScoreRecord {
  const database = getDb();
  const existing = getRound2ScoreByTeam(team_id);
  if (!existing) {
    throw new Error(`No Round 2 score found for team ${team_id}`);
  }

  database.prepare(`
    UPDATE round2_scores
    SET status = 'DRAFT'
    WHERE team_id = ?
  `).run(team_id);

  addAuditLog({
    user_id: judge_id,
    action: 'ROUND2_SCORE_UNLOCKED',
    entity_type: 'ROUND2_SCORE',
    entity_id: team_id,
    old_value: `${existing.total_score}/80 (FINALIZED)`,
    new_value: `${existing.total_score}/80 (DRAFT)`,
    reason,
  });

  return getRound2ScoreByTeam(team_id)!;
}

export function checkAndUpdateRound2Progress(): { totalTeams: number; finalized: number; isReady: boolean } {
  const database = getDb();
  const totalTeams = (database.prepare('SELECT COUNT(*) as cnt FROM teams').get() as { cnt: number }).cnt;
  const finalized = (database.prepare("SELECT COUNT(*) as cnt FROM round2_scores WHERE status = 'FINALIZED'").get() as { cnt: number }).cnt;
  const isReady = totalTeams > 0 && finalized >= totalTeams;

  const state = getEventState();
  if (isReady && (state.publication_state === 'ROUND2_EVALUATION' || state.publication_state === 'ROUND1_PUBLISHED')) {
    updateEventState({ publication_state: 'FINAL_READY' }, 'SYSTEM', 'All Round 2 scores finalized — Final ranking ready');
  }

  return { totalTeams, finalized, isReady };
}

// -------------------------------------------------------------
// FINAL SCORE & RANKING ENGINE (R1 + R2 = 100)
// -------------------------------------------------------------

export function calculateFinalResults(): FinalResultRecord[] {
  const database = getDb();

  // Fetch teams with both round scores (both finalized and newly entered)
  const query = `
    SELECT 
      t.team_id,
      COALESCE(r1.total_score, 0) as r1_score,
      COALESCE(r2.total_score, 0) as r2_score
    FROM teams t
    LEFT JOIN round1_scores r1 ON t.team_id = r1.team_id
    LEFT JOIN round2_scores r2 ON t.team_id = r2.team_id
    ORDER BY (COALESCE(r1.total_score, 0) + COALESCE(r2.total_score, 0)) DESC, r2.total_score DESC, r1.total_score DESC
  `;

  const rows = database.prepare(query).all() as Array<{
    team_id: string;
    r1_score: number;
    r2_score: number;
  }>;

  const state = getEventState();
  const isPublished = state.final_results_published;

  database.prepare('DELETE FROM final_results').run();

  const insertResult = database.prepare(`
    INSERT INTO final_results (team_id, round1_score, round2_score, final_score, rank, is_tied, tie_reason, published, published_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  let currentRank = 1;
  const results: FinalResultRecord[] = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const finalScore = Number((row.r1_score + row.r2_score).toFixed(2));

    // Check tie with previous or next
    let isTied = 0;
    let tieReason: string | null = null;

    if (i > 0) {
      const prev = rows[i - 1];
      const prevFinal = Number((prev.r1_score + prev.r2_score).toFixed(2));
      if (prevFinal === finalScore) {
        isTied = 1;
        tieReason = `Equal final score (${finalScore}/100) with ${prev.team_id}. Requires Jury Committee tie-break confirmation.`;
      }
    }
    if (i < rows.length - 1) {
      const next = rows[i + 1];
      const nextFinal = Number((next.r1_score + next.r2_score).toFixed(2));
      if (nextFinal === finalScore) {
        isTied = 1;
        tieReason = `Equal final score (${finalScore}/100) with ${next.team_id}. Requires Jury Committee tie-break confirmation.`;
      }
    }

    // Standard ranking (equal ranks for identical scores)
    if (i > 0) {
      const prev = rows[i - 1];
      const prevFinal = Number((prev.r1_score + prev.r2_score).toFixed(2));
      if (prevFinal !== finalScore) {
        currentRank = i + 1;
      }
    } else {
      currentRank = 1;
    }

    insertResult.run(
      row.team_id,
      row.r1_score,
      row.r2_score,
      finalScore,
      currentRank,
      isTied,
      tieReason,
      isPublished,
      state.final_results_published_at
    );
  }

  return getFinalResults(true);
}

export function getFinalResults(includeUnpublished = true): (FinalResultRecord & {
  team_name: string;
  department: string;
  track: string;
  problem_id: string;
  problem_title: string;
})[] {
  const database = getDb();
  const countCheck = database.prepare('SELECT COUNT(*) as cnt FROM final_results').get() as { cnt: number };
  if (countCheck.cnt === 0) {
    calculateFinalResults();
  }

  const query = `
    SELECT fr.*, t.team_name, t.department, t.track, pa.problem_id, p.problem_title
    FROM final_results fr
    JOIN teams t ON fr.team_id = t.team_id
    LEFT JOIN problem_assignments pa ON t.team_id = pa.team_id
    LEFT JOIN problems p ON pa.problem_id = p.problem_id
    ORDER BY fr.rank ASC, fr.final_score DESC, fr.round2_score DESC
  `;

  return database.prepare(query).all() as (FinalResultRecord & {
    team_name: string;
    department: string;
    track: string;
    problem_id: string;
    problem_title: string;
  })[];
}

// -------------------------------------------------------------
// PUBLICATION ACTIONS
// -------------------------------------------------------------

export function publishRound1Results(adminUser: string): EventStateRecord {
  const progress = checkAndUpdateRound1Progress();
  if (progress.finalized === 0) {
    throw new Error('Cannot publish Round 1 results. At least 1 team must have evaluated marks.');
  }

  const now = new Date().toISOString();
  const updated = updateEventState({
    publication_state: 'ROUND1_PUBLISHED',
    round1_published: 1,
    round1_published_at: now,
    active_display_scene: 'ROUND1_REVEAL',
  }, adminUser, 'OFFICIAL_ROUND1_PUBLICATION_TRIGGERED');

  addAuditLog({
    user_id: adminUser,
    action: 'ROUND1_RESULTS_PUBLISHED',
    entity_type: 'RESULTS',
    entity_id: 'ROUND1',
    new_value: 'PUBLISHED',
    reason: `Admin triggered official publication and live display reveal (${progress.finalized}/${progress.totalTeams} teams evaluated)`,
  });

  return updated;
}

export function publishFinalResults(adminUser: string): EventStateRecord {
  const database = getDb();
  const scoredCount = (database.prepare("SELECT COUNT(*) as cnt FROM round1_scores WHERE total_score > 0").get() as { cnt: number }).cnt;
  if (scoredCount === 0) {
    throw new Error('Cannot announce final winners. No teams have scores recorded yet.');
  }

  // Recalculate and persist
  calculateFinalResults();

  const now = new Date().toISOString();
  database.prepare('UPDATE final_results SET published = 1, published_at = ?').run(now);

  const updated = updateEventState({
    publication_state: 'FINAL_PUBLISHED',
    final_results_published: 1,
    final_results_published_at: now,
    active_display_scene: 'FINAL_REVEAL',
  }, adminUser, 'OFFICIAL_FINAL_RESULTS_ANNOUNCEMENT_TRIGGERED');

  addAuditLog({
    user_id: adminUser,
    action: 'FINAL_RESULTS_PUBLISHED',
    entity_type: 'RESULTS',
    entity_id: 'FINAL',
    new_value: 'PUBLISHED',
    reason: 'Admin triggered official Final Winner Announcement on Live Projector',
  });

  return updated;
}

// -------------------------------------------------------------
// AUDIT LOGS
// -------------------------------------------------------------

export function addAuditLog(log: {
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  old_value?: string | null;
  new_value?: string | null;
  reason?: string | null;
  ip_or_session_reference?: string | null;
}) {
  const database = getDb();
  database.prepare(`
    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_value, new_value, reason, ip_or_session_reference)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    log.user_id,
    log.action,
    log.entity_type,
    log.entity_id,
    log.old_value || null,
    log.new_value || null,
    log.reason || null,
    log.ip_or_session_reference || null
  );
}

export function getAuditLogs(limit = 100): AuditLogRecord[] {
  const database = getDb();
  return database.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT ?').all(limit) as AuditLogRecord[];
}

// -------------------------------------------------------------
// REHEARSAL & SIMULATION TOOLS
// -------------------------------------------------------------

export function simulateRound1Scores(adminUser = 'SIMULATOR') {
  const database = getDb();
  const teams = getAllTeams();

  // Seed realistic distributed scores (range 13.0 to 19.5 out of 20)
  const scores = [
    18.5, 18.0, 17.5, 17.0, 16.5, 16.0, 15.5, 15.0, 14.5, 14.0,
    19.0, 18.5, 18.0, 17.5, 17.0, 16.5, 16.0, 15.5, 15.0, 14.5,
    18.0, 17.5, 17.0, 16.5, 16.0, 15.5, 15.0, 14.5, 14.0, 13.5,
    17.5, 17.0, 16.5, 16.0, 15.5, 15.0, 14.5, 14.0, 13.5, 13.0,
    19.5, 18.5, 17.5, 16.5, 15.5
  ];

  teams.forEach((team, index) => {
    const targetTotal = scores[index % scores.length];
    // Decompose into the 6 criteria
    const pu = 4.5; // /5
    const bi = 3.5; // /4
    const me = 3.5; // /4
    const ii = 2.5; // /3
    const inno = 1.5; // /2
    const com = Number((targetTotal - (pu + bi + me + ii + inno)).toFixed(1)); // remainder into communication /2

    saveRound1Score({
      team_id: team.team_id,
      judge_id: `Judge_${(index % 3) + 1}`,
      problem_understanding: pu,
      biological_input: bi,
      methodology: me,
      initial_insight: ii,
      innovation: inno,
      communication: Math.max(0.5, Math.min(2.0, com)),
      comments: `Strong biological justification and methodological clarity demonstrated by ${team.team_name}.`,
      finalize: true,
    });
  });

  updateEventState({ publication_state: 'ROUND1_READY' }, adminUser, 'Simulated all 45 Round 1 scores finalized');
}

export function simulateRound2Scores(adminUser = 'SIMULATOR') {
  const teams = getAllTeams();

  // Seed realistic distributed scores (range 55.0 to 76.5 out of 80)
  const scores = [
    76.0, 74.5, 73.0, 71.5, 70.0, 68.5, 67.0, 65.5, 64.0, 62.5,
    75.5, 74.0, 72.5, 71.0, 69.5, 68.0, 66.5, 65.0, 63.5, 62.0,
    74.5, 73.0, 71.5, 70.0, 68.5, 67.0, 65.5, 64.0, 62.5, 61.0,
    73.5, 72.0, 70.5, 69.0, 67.5, 66.0, 64.5, 63.0, 61.5, 60.0,
    77.0, 75.0, 72.0, 69.0, 65.0
  ];

  teams.forEach((team, index) => {
    const targetTotal = scores[index % scores.length];
    // Decompose into the 8 criteria
    // 5 + 10 + 15 + 15 + 15 + 8 + 7 + 5 = 80
    const pu = 4.5; // /5
    const bd = 9.0; // /10
    const an = 13.5; // /15
    const bi = 13.5; // /15
    const inno = 13.5; // /15
    const pr = 7.0; // /8
    const im = 6.0; // /7
    const pres = Number((targetTotal - (pu + bd + an + bi + inno + pr + im)).toFixed(1)); // /5

    saveRound2Score({
      team_id: team.team_id,
      judge_id: `Judge_${(index % 3) + 1}`,
      problem_understanding: pu,
      biological_data: bd,
      analysis: an,
      biological_insight: bi,
      innovation: inno,
      prototype: pr,
      impact: im,
      presentation: Math.max(1.0, Math.min(5.0, pres)),
      comments: `Comprehensive prototype and sound biological defence presented by ${team.team_name}.`,
      finalize: true,
    });
  });

  calculateFinalResults();
  updateEventState({ publication_state: 'FINAL_READY' }, adminUser, 'Simulated all 45 Round 2 scores finalized');
}

export function resetToSeedData(adminUser = 'ADMIN') {
  const database = getDb();
  database.exec(`
    DELETE FROM final_results;
    DELETE FROM round2_scores;
    DELETE FROM round1_scores;
    DELETE FROM problem_assignments;
    DELETE FROM teams;
    DELETE FROM problems;
    DELETE FROM audit_logs;
  `);

  database.prepare(`
    UPDATE event_state
    SET publication_state = 'PRE_EVENT',
        round1_published = 0,
        round1_published_at = NULL,
        final_results_published = 0,
        final_results_published_at = NULL,
        active_display_scene = 'DEFAULT',
        emergency_active = 0,
        emergency_message = 'PLEASE STAND BY — EVALUATION IN PROGRESS',
        sound_enabled = 1,
        updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run();

  // Re-seed official problems
  const insertProb = database.prepare(`
    INSERT INTO problems (problem_id, problem_title, track, description)
    VALUES (?, ?, ?, ?)
  `);
  for (const p of OFFICIAL_PROBLEMS) {
    insertProb.run(p.problem_id, p.problem_title, p.track, p.description);
  }

  // Re-seed 45 teams
  seedInitial45Teams(database);

  addAuditLog({
    user_id: adminUser,
    action: 'DATABASE_RESET_TO_SEED',
    entity_type: 'DATABASE',
    entity_id: 'ALL',
    new_value: 'RESET_SUCCESSFUL',
    reason: 'Admin requested database reset to initial 45 teams seed',
  });
}

// -------------------------------------------------------------
// LEGACY REGISTRATION HANDLERS (BACKWARD COMPATIBILITY)
// -------------------------------------------------------------

export interface RegistrationInput {
  team_name: string;
  leader_name: string;
  leader_register_number: string;
  leader_department: string;
  leader_email: string;
  contact_number: string;
  member1_name?: string;
  member1_register_number?: string;
  member1_department?: string;
  member1_email?: string;
  member2_name?: string;
  member2_register_number?: string;
  member2_department?: string;
  member2_email?: string;
  selected_track: string;
}

export interface RegistrationRecord {
  id: number;
  registration_id: string;
  team_name: string;
  leader_name: string;
  leader_register_number: string;
  leader_department: string;
  leader_email: string;
  contact_number: string;
  member1_name: string | null;
  member1_register_number: string | null;
  member1_department: string | null;
  member1_email: string | null;
  member2_name: string | null;
  member2_register_number: string | null;
  member2_department: string | null;
  member2_email: string | null;
  team_size: number;
  selected_track: string;
  status: 'REGISTERED' | 'VERIFIED' | 'CANCELLED';
  created_at: string;
  updated_at: string;
}

export function createRegistration(data: RegistrationInput): RegistrationRecord {
  const database = getDb();

  let team_size = 1;
  if (data.member1_name?.trim()) team_size++;
  if (data.member2_name?.trim()) team_size++;

  const lastRow = database.prepare('SELECT id FROM registrations ORDER BY id DESC LIMIT 1').get() as { id: number } | undefined;
  const nextNumber = (lastRow?.id || 0) + 1;
  const registration_id = `BN26-${String(nextNumber).padStart(4, '0')}`;

  const stmt = database.prepare(`
    INSERT INTO registrations (
      registration_id, team_name, leader_name, leader_register_number, leader_department, leader_email,
      contact_number, member1_name, member1_register_number, member1_department, member1_email,
      member2_name, member2_register_number, member2_department, member2_email,
      team_size, selected_track, status
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, 'REGISTERED'
    )
  `);

  stmt.run(
    registration_id,
    data.team_name.trim(),
    data.leader_name.trim(),
    data.leader_register_number.trim().toUpperCase(),
    data.leader_department.trim(),
    data.leader_email.trim().toLowerCase(),
    data.contact_number.trim(),
    data.member1_name?.trim() || null,
    data.member1_register_number?.trim().toUpperCase() || null,
    data.member1_department?.trim() || null,
    data.member1_email?.trim().toLowerCase() || null,
    data.member2_name?.trim() || null,
    data.member2_register_number?.trim().toUpperCase() || null,
    data.member2_department?.trim() || null,
    data.member2_email?.trim().toLowerCase() || null,
    team_size,
    data.selected_track.trim()
  );

  return database.prepare('SELECT * FROM registrations WHERE registration_id = ?').get(registration_id) as RegistrationRecord;
}

export function getAllRegistrations(): {
  registrations: RegistrationRecord[];
  stats: {
    totalTeams: number;
    totalParticipants: number;
    trackDistribution: Record<string, number>;
  };
} {
  const database = getDb();
  const registrations = database.prepare('SELECT * FROM registrations ORDER BY id DESC').all() as RegistrationRecord[];

  let totalParticipants = 0;
  const trackDistribution: Record<string, number> = {};

  for (const reg of registrations) {
    totalParticipants += reg.team_size;
    trackDistribution[reg.selected_track] = (trackDistribution[reg.selected_track] || 0) + 1;
  }

  return {
    registrations,
    stats: {
      totalTeams: registrations.length,
      totalParticipants,
      trackDistribution,
    },
  };
}

export function updateRegistrationStatus(id: number, status: 'REGISTERED' | 'VERIFIED' | 'CANCELLED'): RegistrationRecord {
  const database = getDb();
  const now = new Date().toISOString();
  database.prepare('UPDATE registrations SET status = ?, updated_at = ? WHERE id = ?').run(status, now, id);
  return database.prepare('SELECT * FROM registrations WHERE id = ?').get(id) as RegistrationRecord;
}

export function deleteRegistration(id: number): void {
  const database = getDb();
  database.prepare('DELETE FROM registrations WHERE id = ?').run(id);
}

