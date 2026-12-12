import { NextRequest, NextResponse } from 'next/server';
import { createRegistration } from '@/lib/db';
import { sendRegistrationConfirmationEmail } from '@/lib/email';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      team_name,
      leader_name,
      leader_register_number,
      leader_department,
      leader_email,
      contact_number,
      member1_name,
      member1_register_number,
      member1_department,
      member1_email,
      member2_name,
      member2_register_number,
      member2_department,
      member2_email,
      selected_track,
    } = body;

    // Server-side validations
    if (!team_name || !team_name.trim()) {
      return NextResponse.json({ error: 'Team Name is required.' }, { status: 400 });
    }
    if (!leader_name || !leader_name.trim()) {
      return NextResponse.json({ error: 'Team Leader Name is required.' }, { status: 400 });
    }
    if (!leader_register_number || !leader_register_number.trim()) {
      return NextResponse.json({ error: 'Team Leader Register Number is required.' }, { status: 400 });
    }
    if (!leader_department || !leader_department.trim()) {
      return NextResponse.json({ error: 'Team Leader Department is required.' }, { status: 400 });
    }
    if (!leader_email || !leader_email.trim() || !/\S+@\S+\.\S+/.test(leader_email)) {
      return NextResponse.json({ error: 'Valid Team Leader Email is required.' }, { status: 400 });
    }
    if (!contact_number || !contact_number.trim() || !/^[6-9]\d{9}$/.test(contact_number.replace(/[\s-]/g, ''))) {
      return NextResponse.json({ error: 'Valid 10-digit Indian Mobile Number is required.' }, { status: 400 });
    }

    // Member 1 validation if present
    if (member1_name && member1_name.trim()) {
      if (!member1_register_number || !member1_register_number.trim()) {
        return NextResponse.json({ error: 'Member 1 Register Number is required when Member 1 Name is provided.' }, { status: 400 });
      }
      if (!member1_department || !member1_department.trim()) {
        return NextResponse.json({ error: 'Member 1 Department is required.' }, { status: 400 });
      }
      if (!member1_email || !/\S+@\S+\.\S+/.test(member1_email)) {
        return NextResponse.json({ error: 'Valid Member 1 Email is required.' }, { status: 400 });
      }
    }

    // Member 2 validation if present
    if (member2_name && member2_name.trim()) {
      if (!member1_name || !member1_name.trim()) {
        return NextResponse.json({ error: 'Member 1 details must be completed before adding Member 2.' }, { status: 400 });
      }
      if (!member2_register_number || !member2_register_number.trim()) {
        return NextResponse.json({ error: 'Member 2 Register Number is required.' }, { status: 400 });
      }
      if (!member2_department || !member2_department.trim()) {
        return NextResponse.json({ error: 'Member 2 Department is required.' }, { status: 400 });
      }
      if (!member2_email || !/\S+@\S+\.\S+/.test(member2_email)) {
        return NextResponse.json({ error: 'Valid Member 2 Email is required.' }, { status: 400 });
      }
    }

    const validTracks = [
      'Digital Health & Medication Safety',
      'Infectious Disease & Molecular Surveillance',
      'Genomic Diagnostics & Bio-Forensics',
      'Precision Biology & Genomic Intelligence',
      'Drug Discovery & Pharmaceutical Intelligence',
    ];

    if (!selected_track || !validTracks.includes(selected_track)) {
      return NextResponse.json({ error: 'Please select a valid track.' }, { status: 400 });
    }

    // Insert into database and generate BN26-XXXX ID
    const registration = createRegistration({
      team_name,
      leader_name,
      leader_register_number,
      leader_department,
      leader_email,
      contact_number: contact_number.replace(/[\s-]/g, ''),
      member1_name,
      member1_register_number,
      member1_department,
      member1_email,
      member2_name,
      member2_register_number,
      member2_department,
      member2_email,
      selected_track,
    });

    // Send confirmation email
    await sendRegistrationConfirmationEmail(registration);

    return NextResponse.json({
      success: true,
      message: 'Registration completed successfully.',
      registration,
    });
  } catch (error: any) {
    console.error('Registration API Error:', error);
    return NextResponse.json(
      { error: error.message || 'Server error occurred during registration.' },
      { status: 400 }
    );
  }
}
