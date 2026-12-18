'use client';

import { useState } from 'react';
import { MessageSquare } from 'lucide-react';

interface QAItem {
  id: string;
  q: string;
  a: string;
}

const DEFAULT_QA: QAItem[] = [
  {
    id: 'qa1',
    q: 'Is Cash on Delivery available for this item?',
    a: 'Yes, COD and secure UPI are both supported across eligible Indian PIN codes.',
  },
  {
    id: 'qa2',
    q: 'Can I return or exchange if the size does not fit?',
    a: 'Yes, we offer easy 7-day return/exchange support for damaged or wrong-size items.',
  },
];

export default function ProductQA() {
  const [items, setItems] = useState<QAItem[]>(DEFAULT_QA);
  const [question, setQuestion] = useState('');

  const submitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    setItems((prev) => [
      {
        id: String(Date.now()),
        q: question.trim(),
        a: 'Thank you for asking! Our team will update the answer shortly or you can chat on WhatsApp for an instant reply.',
      },
      ...prev,
    ]);
    setQuestion('');
  };

  return (
    <section className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
      <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2038] flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-[#E89A97]" />
        Questions &amp; Answers
      </h2>

      <form onSubmit={submitQuestion} className="flex gap-2">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask about fabric, sizing, or delivery..."
          className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#E89A97]"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#0F2038] text-white text-xs font-bold shrink-0 press-scale"
        >
          Ask
        </button>
      </form>

      <div className="divide-y divide-slate-200/70">
        {items.map((item) => (
          <div key={item.id} className="py-3 space-y-1 text-xs">
            <p className="font-extrabold text-[#0F2038]">Q: {item.q}</p>
            <p className="text-slate-600">A: {item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}