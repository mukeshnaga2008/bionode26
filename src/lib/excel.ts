import * as XLSX from 'xlsx';
import {
  getAllTeams,
  getAllProblems,
  getAssignments,
  getRound1Scores,
  getRound2Scores,
  getFinalResults,
  getAuditLogs,
  createTeam,
  getDb,
  addAuditLog,
} from './db';
import { OFFICIAL_TRACKS, OFFICIAL_PROBLEMS } from './types';

// -------------------------------------------------------------
// EXPORT COMPLETE EVENT WORKBOOK
// -------------------------------------------------------------

export function generateEventBackupWorkbook(): Buffer {
  const wb = XLSX.utils.book_new();

  // 1. Teams
  const teams = getAllTeams().map((t) => {
    let membersList = '';
    try {
      const parsed = JSON.parse(t.members);
      membersList = parsed.map((m: any) => `${m.name} (${m.department || ''})`).join('; ');
    } catch {
      membersList = t.members;
    }
    return {
      'Team ID': t.team_id,
      'Team Name': t.team_name,
      'Registration ID': t.registration_id,
      'Department': t.department,
      'Track': t.track,
      'Assigned Problem': t.problem_title || 'Unassigned',
      'Problem ID': t.problem_id || '',
      'Status': t.status,
      'Leader Name': t.leader_name,
      'Leader Email': t.leader_email,
      'All Members': membersList,
      'Created At': t.created_at,
    };
  });
  const wsTeams = XLSX.utils.json_to_sheet(teams);
  XLSX.utils.book_append_sheet(wb, wsTeams, 'Teams');

  // 2. Problems
  const problems = getAllProblems().map((p) => ({
    'Problem ID': p.problem_id,
    'Problem Title': p.problem_title,
    'Track': p.track,
    'Description': p.description,
    'Status': p.status,
  }));
  const wsProblems = XLSX.utils.json_to_sheet(problems);
  XLSX.utils.book_append_sheet(wb, wsProblems, 'Problems');

  // 3. Problem Assignments
  const assignments = getAssignments().map((a) => ({
    'Team ID': a.team_id,
    'Team Name': a.team_name,
    'Problem ID': a.problem_id,
    'Problem Title': a.problem_title,
    'Track': a.track,
    'Department': a.department,
    'Locked': a.locked ? 'YES (🔒)' : 'NO',
    'Assigned By': a.assigned_by,
    'Assigned At': a.assigned_at,
    'Change Reason': a.change_reason || '',
  }));
  const wsAssignments = XLSX.utils.json_to_sheet(assignments);
  XLSX.utils.book_append_sheet(wb, wsAssignments, 'Problem Assignments');

  // 4. Round 1 Scores
  const r1Scores = getRound1Scores().map((s) => ({
    'Team ID': s.team_id,
    'Team Name': s.team_name,
    'Problem ID': s.problem_id || '',
    'Problem Title': s.problem_title || '',
    'Track': s.track || '',
    'Judge ID': s.judge_id,
    'Problem Understanding (/5)': s.problem_understanding,
    'Biological Input (/4)': s.biological_input,
    'Methodology (/4)': s.methodology,
    'Initial Insight (/3)': s.initial_insight,
    'Innovation (/2)': s.innovation,
    'Communication (/2)': s.communication,
    'TOTAL (/20)': s.total_score,
    'Status': s.status,
    'Comments': s.comments,
    'Finalized At': s.finalized_at || '',
  }));
  const wsR1 = XLSX.utils.json_to_sheet(r1Scores);
  XLSX.utils.book_append_sheet(wb, wsR1, 'Round 1 Scores');

  // 5. Round 2 Scores
  const r2Scores = getRound2Scores().map((s) => ({
    'Team ID': s.team_id,
    'Team Name': s.team_name,
    'Problem ID': s.problem_id || '',
    'Problem Title': s.problem_title || '',
    'Track': s.track || '',
    'Judge ID': s.judge_id,
    'Problem Understanding (/5)': s.problem_understanding,
    'Biological Data (/10)': s.biological_data,
    'Analysis (/15)': s.analysis,
    'Biological Insight (/15)': s.biological_insight,
    'Innovation (/15)': s.innovation,
    'Prototype (/8)': s.prototype,
    'Impact (/7)': s.impact,
    'Presentation (/5)': s.presentation,
    'TOTAL (/80)': s.total_score,
    'Status': s.status,
    'Comments': s.comments,
    'Finalized At': s.finalized_at || '',
  }));
  const wsR2 = XLSX.utils.json_to_sheet(r2Scores);
  XLSX.utils.book_append_sheet(wb, wsR2, 'Round 2 Scores');

  // 6. Final Results
  const finalResults = getFinalResults(true).map((r) => ({
    'Rank': r.rank,
    'Team ID': r.team_id,
    'Team Name': r.team_name,
    'Problem Title': r.problem_title,
    'Track': r.track,
    'Department': r.department,
    'Round 1 Score (/20)': r.round1_score,
    'Round 2 Score (/80)': r.round2_score,
    'FINAL SCORE (/100)': r.final_score,
    'Tie Status': r.is_tied ? 'TIED' : 'RESOLVED',
    'Tie Reason': r.tie_reason || '',
    'Published': r.published ? 'YES' : 'NO',
  }));
  const wsFinal = XLSX.utils.json_to_sheet(finalResults);
  XLSX.utils.book_append_sheet(wb, wsFinal, 'Final Results');

  // 7. Audit Log
  const logs = getAuditLogs(500).map((l) => ({
    'ID': l.id,
    'Timestamp': l.timestamp,
    'User': l.user_id,
    'Action': l.action,
    'Entity Type': l.entity_type,
    'Entity ID': l.entity_id,
    'Old Value': l.old_value || '',
    'New Value': l.new_value || '',
    'Reason': l.reason || '',
  }));
  const wsLogs = XLSX.utils.json_to_sheet(logs);
  XLSX.utils.book_append_sheet(wb, wsLogs, 'Audit Log');

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// -------------------------------------------------------------
// INDIVIDUAL EXPORTS
// -------------------------------------------------------------

export function generateSingleExport(type: 'teams' | 'problems' | 'assignments' | 'round1' | 'round2' | 'final' | 'audit'): Buffer {
  const wb = XLSX.utils.book_new();

  if (type === 'teams') {
    const teams = getAllTeams().map((t) => ({
      'Team ID': t.team_id,
      'Team Name': t.team_name,
      'Registration ID': t.registration_id,
      'Department': t.department,
      'Track': t.track,
      'Leader Name': t.leader_name,
      'Leader Email': t.leader_email,
      'Status': t.status,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(teams), 'Teams');
  } else if (type === 'problems') {
    const problems = getAllProblems().map((p) => ({
      'Problem ID': p.problem_id,
      'Title': p.problem_title,
      'Track': p.track,
      'Description': p.description,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(problems), 'Problems');
  } else if (type === 'assignments') {
    const assignments = getAssignments().map((a) => ({
      'Team ID': a.team_id,
      'Team Name': a.team_name,
      'Problem ID': a.problem_id,
      'Problem Title': a.problem_title,
      'Track': a.track,
      'Locked': a.locked ? 'YES' : 'NO',
      'Assigned At': a.assigned_at,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(assignments), 'Assignments');
  } else if (type === 'round1') {
    const r1 = getRound1Scores().map((s) => ({
      'Team ID': s.team_id,
      'Team Name': s.team_name,
      'Problem Title': s.problem_title,
      'Score (/20)': s.total_score,
      'Status': s.status,
      'Finalized At': s.finalized_at || '',
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(r1), 'Round 1 Scores');
  } else if (type === 'round2') {
    const r2 = getRound2Scores().map((s) => ({
      'Team ID': s.team_id,
      'Team Name': s.team_name,
      'Problem Title': s.problem_title,
      'Score (/80)': s.total_score,
      'Status': s.status,
      'Finalized At': s.finalized_at || '',
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(r2), 'Round 2 Scores');
  } else if (type === 'final') {
    const final = getFinalResults(true).map((r) => ({
      'Rank': r.rank,
      'Team ID': r.team_id,
      'Team Name': r.team_name,
      'Problem Title': r.problem_title,
      'Round 1 (/20)': r.round1_score,
      'Round 2 (/80)': r.round2_score,
      'FINAL (/100)': r.final_score,
      'Tie': r.is_tied ? 'YES' : 'NO',
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(final), 'Final Results');
  } else if (type === 'audit') {
    const logs = getAuditLogs(1000).map((l) => ({
      'Timestamp': l.timestamp,
      'User': l.user_id,
      'Action': l.action,
      'Entity': `${l.entity_type}:${l.entity_id}`,
      'Old Value': l.old_value,
      'New Value': l.new_value,
      'Reason': l.reason,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(logs), 'Audit Log');
  }

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// -------------------------------------------------------------
// DOWNLOADABLE TEMPLATES
// -------------------------------------------------------------

export function generateTemplate(type: 'teams' | 'problems' | 'evaluation'): Buffer {
  const wb = XLSX.utils.book_new();

  if (type === 'teams') {
    const data = [
      {
        'Team Name': 'BioX Synthetic',
        'Department': 'Biotechnology',
        'Track': 'Digital Health & Medication Safety',
        'Leader Name': 'Aarav Patel',
        'Leader Email': 'aarav.patel@bitsathy.ac.in',
        'Member 1 Name': 'Rohan Sharma',
        'Member 1 Department': 'Biotechnology',
        'Member 2 Name': 'Sneha Menon',
        'Member 2 Department': 'Bioinformatics',
      },
      {
        'Team Name': 'GeneCore Intelligence',
        'Department': 'Bioinformatics',
        'Track': 'Genomic Diagnostics & Bio-Forensics',
        'Leader Name': 'Priya Dharshini',
        'Leader Email': 'priya.d@bitsathy.ac.in',
        'Member 1 Name': 'Karthik S',
        'Member 1 Department': 'Computer Science & Engineering',
        'Member 2 Name': '',
        'Member 2 Department': '',
      },
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), 'Teams Template');
  } else if (type === 'problems') {
    const data = OFFICIAL_PROBLEMS.map((p) => ({
      'Problem ID': p.problem_id,
      'Problem Title': p.problem_title,
      'Track': p.track,
      'Description': p.description,
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), 'Problems Template');
  } else if (type === 'evaluation') {
    const data = [
      {
        'Team ID': 'BN-01',
        'Judge ID': 'Judge_1',
        'R1 Problem Understanding (/5)': 4.5,
        'R1 Biological Input (/4)': 3.5,
        'R1 Methodology (/4)': 3.5,
        'R1 Initial Insight (/3)': 2.5,
        'R1 Innovation (/2)': 1.5,
        'R1 Communication (/2)': 1.5,
        'R1 Comments': 'Excellent pitch and relevance.',
      },
    ];
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(data), 'Evaluation Template');
  }

  return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
}

// -------------------------------------------------------------
// EXCEL / CSV IMPORT VALIDATOR & IMPORTER
// -------------------------------------------------------------

export interface ImportValidationResult {
  valid: boolean;
  totalRows: number;
  previewRows: any[];
  errors: string[];
  duplicateCount: number;
}

export function validateTeamsImport(fileBuffer: Buffer): ImportValidationResult {
  const wb = XLSX.read(fileBuffer, { type: 'buffer' });
  const firstSheetName = wb.SheetNames[0];
  const sheet = wb.Sheets[firstSheetName];
  const rows: any[] = XLSX.utils.sheet_to_json(sheet);

  const errors: string[] = [];
  const existingTeams = getAllTeams();
  const existingNames = new Set(existingTeams.map((t) => t.team_name.toLowerCase().trim()));
  const existingEmails = new Set(existingTeams.map((t) => t.leader_email.toLowerCase().trim()));

  const seenInFileNames = new Set<string>();
  const seenInFileEmails = new Set<string>();
  let duplicateCount = 0;

  if (rows.length === 0) {
    errors.push('Uploaded spreadsheet contains no data rows.');
    return { valid: false, totalRows: 0, previewRows: [], errors, duplicateCount: 0 };
  }

  rows.forEach((row, idx) => {
    const rowNum = idx + 2;
    const teamName = row['Team Name'] || row['team_name'] || row['Team'];
    const leaderName = row['Leader Name'] || row['leader_name'] || row['Leader'];
    const leaderEmail = row['Leader Email'] || row['leader_email'] || row['Email'];
    const track = row['Track'] || row['track'];

    if (!teamName) {
      errors.push(`Row ${rowNum}: Missing required "Team Name"`);
    } else {
      const lower = String(teamName).toLowerCase().trim();
      if (existingNames.has(lower) || seenInFileNames.has(lower)) {
        errors.push(`Row ${rowNum}: Duplicate Team Name "${teamName}"`);
        duplicateCount++;
      }
      seenInFileNames.add(lower);
    }

    if (!leaderName) {
      errors.push(`Row ${rowNum}: Missing required "Leader Name"`);
    }

    if (!leaderEmail) {
      errors.push(`Row ${rowNum}: Missing required "Leader Email"`);
    } else {
      const emailLower = String(leaderEmail).toLowerCase().trim();
      if (existingEmails.has(emailLower) || seenInFileEmails.has(emailLower)) {
        errors.push(`Row ${rowNum}: Duplicate Leader Email "${leaderEmail}"`);
        duplicateCount++;
      }
      seenInFileEmails.add(emailLower);
    }
  });

  return {
    valid: errors.length === 0,
    totalRows: rows.length,
    previewRows: rows.slice(0, 5),
    errors,
    duplicateCount,
  };
}

export function commitTeamsImport(fileBuffer: Buffer, adminUser = 'ADMIN'): { importedCount: number } {
  const validation = validateTeamsImport(fileBuffer);
  if (!validation.valid) {
    throw new Error(`Validation failed with ${validation.errors.length} errors. Fix the errors before committing.`);
  }

  const wb = XLSX.read(fileBuffer, { type: 'buffer' });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows: any[] = XLSX.utils.sheet_to_json(sheet);

  let importedCount = 0;
  for (const row of rows) {
    const teamName = String(row['Team Name'] || row['team_name'] || row['Team']).trim();
    const leaderName = String(row['Leader Name'] || row['leader_name'] || row['Leader']).trim();
    const leaderEmail = String(row['Leader Email'] || row['leader_email'] || row['Email']).trim();
    const department = String(row['Department'] || row['department'] || 'Biotechnology').trim();
    const track = String(row['Track'] || row['track'] || OFFICIAL_TRACKS[0]).trim();

    const members = [
      { name: leaderName, email: leaderEmail, department },
    ];

    if (row['Member 1 Name'] || row['member_1_name']) {
      members.push({
        name: String(row['Member 1 Name'] || row['member_1_name']).trim(),
        department: String(row['Member 1 Department'] || row['member_1_dept'] || department).trim(),
        email: String(row['Member 1 Email'] || '').trim(),
      });
    }

    if (row['Member 2 Name'] || row['member_2_name']) {
      members.push({
        name: String(row['Member 2 Name'] || row['member_2_name']).trim(),
        department: String(row['Member 2 Department'] || row['member_2_dept'] || department).trim(),
        email: String(row['Member 2 Email'] || '').trim(),
      });
    }

    createTeam({
      team_name: teamName,
      department,
      track,
      leader_name: leaderName,
      leader_email: leaderEmail,
      members,
      user_id: adminUser,
    });
    importedCount++;
  }

  addAuditLog({
    user_id: adminUser,
    action: 'BATCH_TEAMS_IMPORTED',
    entity_type: 'TEAMS',
    entity_id: `${importedCount}_TEAMS`,
    new_value: `Imported ${importedCount} teams from Excel spreadsheet`,
    reason: 'Admin Excel Batch Import',
  });

  return { importedCount };
}
