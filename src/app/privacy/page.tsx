import React from 'react';

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 animate-fade-in">
      <h1 className="text-3xl font-black text-slate-900 mb-8">Privacy Policy</h1>
      
      <div className="space-y-8 text-slate-600 leading-relaxed">
        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">Data Collection</h2>
          <p>
            Book Intelligence is designed to be a research-first platform. We do not require account creation for casual browsing. 
            We may collect anonymous usage data such as which book collections are visited and general traffic patterns via Google Analytics.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">Cookies</h2>
          <p>
            We use essential cookies to maintain site performance and analytics. You can disable cookies in your browser 
            settings, though some features of the site may be affected.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">Affiliate Disclosure</h2>
          <p>
            Some links on Book Intelligence are affiliate links (e.g. Amazon or Bookshop.org). If you click one of these 
            links and make a purchase, we may receive a small commission at no extra cost to you. This helps support 
            our independent AI research.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-slate-900 mb-3">AI Processing</h2>
          <p>
            We use large language models (via OpenRouter) to process and summarize book metadata. No personally 
            identifiable information is sent to these models during your browsing session.
          </p>
        </section>
      </div>
    </div>
  );
}
