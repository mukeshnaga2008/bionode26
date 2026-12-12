const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'bionode26.db');
const db = new Database(dbPath);

console.log('Connecting to database at:', dbPath);

const departments = [
  'Biotechnology',
  'Bioinformatics',
  'Biomedical Engineering',
  'Artificial Intelligence & Data Science',
  'Computer Science & Engineering',
  'Food Technology',
];

const OFFICIAL_TRACKS = [
  'Genomics & Computational Biology',
  'Healthcare AI & Clinical Decision Support',
  'Biomaterials & Medical Device Innovation',
  'Digital Health & Remote Patient Monitoring',
  'Bioprocess & Metabolic Engineering',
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

const problems = [
  'PS01', 'PS02', 'PS03', 'PS04', 'PS05',
  'PS06', 'PS07', 'PS08', 'PS09', 'PS10'
];

db.transaction(() => {
  // Clear any existing evaluation scores to ensure 0 marks / clean slate
  db.prepare('DELETE FROM round1_scores').run();
  db.prepare('DELETE FROM round2_scores').run();
  db.prepare('DELETE FROM final_results').run();
  db.prepare('DELETE FROM problem_assignments').run();
  db.prepare('DELETE FROM teams').run();

  // Reset event state to clean PRE_EVENT with 0 published
  db.prepare(`
    UPDATE event_state SET
      publication_state = 'PRE_EVENT',
      round1_published = 0,
      round1_published_at = NULL,
      final_results_published = 0,
      final_results_published_at = NULL,
      active_display_scene = 'DEFAULT',
      emergency_active = 0,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `).run();

  const insertTeam = db.prepare(`
    INSERT INTO teams (
      team_id, team_name, registration_id, department, track, members, leader_name, leader_email, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertAssignment = db.prepare(`
    INSERT INTO problem_assignments (team_id, problem_id, assigned_by, assigned_at, locked)
    VALUES (?, ?, 'SYSTEM_SEED', CURRENT_TIMESTAMP, 1)
  `);

  for (let i = 0; i < teamNames.length; i++) {
    const num = i + 1;
    const team_id = `BN-${String(num).padStart(2, '0')}`;
    const registration_id = `BN26-${String(num).padStart(4, '0')}`;
    const team_name = teamNames[i];
    const department = departments[i % departments.length];
    const track = OFFICIAL_TRACKS[i % OFFICIAL_TRACKS.length];
    const leader_name = leaders[i] || `Student Leader ${num}`;
    const leader_email = `${leader_name.toLowerCase().replace(/[^a-z0-9]/g, '.')}@bitsathy.ac.in`;

    const members = JSON.stringify([
      { name: leader_name, register_number: `7376221${department.slice(0, 2).toUpperCase()}${100 + num}`, department, email: leader_email },
      { name: `Member A-${num}`, register_number: `7376221${department.slice(0, 2).toUpperCase()}${200 + num}`, department, email: `member1.${num}@bitsathy.ac.in` },
      { name: `Member B-${num}`, register_number: `7376221${department.slice(0, 2).toUpperCase()}${300 + num}`, department, email: `member2.${num}@bitsathy.ac.in` },
    ]);

    insertTeam.run(team_id, team_name, registration_id, department, track, members, leader_name, leader_email, 'MAPPED');

    const problem_id = problems[i % problems.length];
    insertAssignment.run(team_id, problem_id);
  }

  db.prepare(`
    INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_value, reason)
    VALUES ('SYSTEM_INIT', 'ROSTER_RESET_AND_SEEDED', 'TEAMS', 'BN-01_TO_BN-45', '45 official teams registered, all scores reset to 0', 'Official Team Roster Configuration')
  `).run();
})();

console.log('Successfully seeded 45 teams (BN-01 to BN-45) with clean 0 marks!');

const teams = db.prepare('SELECT team_id, team_name FROM teams ORDER BY team_id ASC').all();
console.log('Teams count:', teams.length);
console.log('First 5:', teams.slice(0, 5));
console.log('Last 5:', teams.slice(-5));
const r1 = db.prepare('SELECT count(*) as cnt FROM round1_scores').get();
const r2 = db.prepare('SELECT count(*) as cnt FROM round2_scores').get();
const finalRes = db.prepare('SELECT count(*) as cnt FROM final_results').get();
console.log('Scores check -> R1:', r1.cnt, 'R2:', r2.cnt, 'Final:', finalRes.cnt);
