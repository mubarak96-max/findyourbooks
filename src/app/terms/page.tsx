import React from 'react';

export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 animate-fade-in">
      <h1 className="text-3xl font-black text-slate-900 mb-8">Terms of Service</h1>
      
      <div className="space-y-8 text-slate-600 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">1. Use of Platform</h2>
          <p>
            By using Book Intelligence, you agree to use the platform for informational and research purposes only. 
            We provide thematic analysis and emotional context for literature to help you discover your next read.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">2. AI-Generated Content</h2>
          <p>
            The book reviews, thematic insights, moods, and comparisons on this site are generated or assisted by Artificial Intelligence. 
            While we strive for accuracy, AI can occasionally produce hallucinations or incorrect data. 
            Always verify book details and trigger warnings before committing to a read.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">3. Intellectual Property</h2>
          <p>
            All book covers, titles, and author names are the property of their respective copyright holders. 
            Book Intelligence is an independent review platform and is not necessarily affiliated with every author or publisher featured.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">4. Liability</h2>
          <p>
            Book Intelligence shall not be held liable for any decisions made or actions taken based on the information provided 
            through our platform, including emotional responses to suggested literature.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">5. Changes to Terms</h2>
          <p>
            We reserve the right to modify these terms at any time. Continued use of the site constitutes acceptance 
            of the updated terms.
          </p>
        </section>
      </div>
    </div>
  );
}
