
import React from 'react';

export const CardSkeleton = () => (
  <div className="bg-white p-6 rounded-xl border border-slate-200 card-shadow">
    <div className="h-6 w-3/4 skeleton rounded mb-4"></div>
    <div className="h-4 w-full skeleton rounded mb-2"></div>
    <div className="h-4 w-5/6 skeleton rounded"></div>
  </div>
);

export const FeedbackSkeleton = () => (
  <div className="grid md:grid-cols-2 gap-8">
    <div className="h-64 skeleton rounded-xl bg-white border border-slate-200"></div>
    <div className="space-y-4">
      <div className="h-12 w-24 skeleton rounded"></div>
      <div className="h-32 w-full skeleton rounded"></div>
      <div className="h-24 w-full skeleton rounded"></div>
    </div>
  </div>
);
