'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle, Sparkles } from 'lucide-react';
import { EVENT_CONFIG } from '@/lib/config';

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      question: 'Who can participate in BIONODE’26?',
      answer:
        'BIONODE’26 is open to all undergraduate, postgraduate, and research scholars across Biotechnology, Bioinformatics, Computer Science, Artificial Intelligence, Data Science, Biomedical, and related STEM disciplines.',
    },
    {
      question: 'What is the team size requirement?',
      answer:
        'Teams can consist of 1 to 4 members. Interdisciplinary teams combining biological background members and software/hardware developers are highly encouraged.',
    },
    {
      question: 'Is there any registration fee?',
      answer:
        'No! Registration for BIONODE’26 is 100% FREE for all shortlisted participants. Refreshments and hackathon kits are provided on-site.',
    },
    {
      question: 'Can we use pre-existing open-source tools or libraries?',
      answer:
        'Yes. You may use public APIs, open-source libraries, machine learning frameworks (e.g. PyTorch, TensorFlow, HuggingFace), and public biological datasets (e.g. NCBI, UniProt, PDB, gnomAD). However, all primary project code must be developed during the hackathon window.',
    },
    {
      question: 'How will projects be judged?',
      answer:
        'Submissions will be evaluated by an expert panel of biotech researchers and AI architects based on four criteria: Innovation & Novelty (25%), Biological/Healthcare Impact (25%), Technical Feasibility & Execution (25%), and Presentation & Pitch (25%).',
    },
    {
      question: 'Who owns the intellectual property (IP) of the hacks created?',
      answer:
        'You and your team retain 100% ownership of your IP. BIONODE’26 and Bannari Amman Institute of Technology make no claim of ownership over your innovations.',
    },
  ];

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section id="faq" className="relative py-24 sm:py-32 px-4 sm:px-6 lg:px-8 z-10 overflow-hidden bg-[#020914]">
      {/* Background Volumetric Glow */}
      <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-[#00A8FF]/10 rounded-full blur-[160px] pointer-events-none" />

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#031426] border border-[#00A8FF]/30 text-[11px] font-bold tracking-[0.25em] text-[#39D9FF] uppercase mb-4">
            <HelpCircle className="w-3.5 h-3.5 text-[#F5B84B]" />
            <span>KNOWLEDGE BASE</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black tracking-tight text-white font-mono uppercase glow-cyan">
            FREQUENTLY ASKED QUESTIONS
          </h2>

          <p className="mt-4 text-sm sm:text-base text-[#D9E8F5] font-sans">
            Everything you need to know about participating in {EVENT_CONFIG.name}.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={faq.question}
                className="rounded-2xl bg-[#031426]/80 backdrop-blur-xl border border-[#00A8FF]/20 overflow-hidden transition-all duration-300"
              >
                <button
                  onClick={() => toggleAccordion(index)}
                  className="w-full p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#00A8FF]/5 transition-colors"
                >
                  <span className="text-base font-extrabold tracking-wide text-white font-mono">
                    {faq.question}
                  </span>
                  <div
                    className={`p-2 rounded-xl bg-[#020914] border border-[#00A8FF]/30 text-[#39D9FF] transition-transform duration-300 ${
                      isOpen ? 'rotate-180 border-[#F5B84B] text-[#F5B84B]' : ''
                    }`}
                  >
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 text-sm text-[#8FA8BA] leading-relaxed border-t border-[#00A8FF]/10 pt-4 animate-in fade-in duration-200">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Contact Support Note */}
        <div className="mt-12 text-center text-xs text-[#8FA8BA] font-mono">
          STILL HAVE QUESTIONS? REACH OUT AT{' '}
          <a href={EVENT_CONFIG.socials.email} className="text-[#39D9FF] hover:underline font-bold">
            {EVENT_CONFIG.contactEmail}
          </a>
        </div>
      </div>
    </section>
  );
}
