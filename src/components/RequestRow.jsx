import React from 'react';

export default function RequestRow({ req, onClick }) {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer px-6 py-4 hover:bg-gray-50 transition flex justify-between items-center"
    >
      <div className="space-y-1">
        <div className="font-semibold text-gray-900">
          {req.title || 'Untitled Request'}
        </div>
        <div className="text-sm text-gray-500">
          {req.origin || '-'} → {req.destination || '-'}
        </div>
      </div>

      <div className="text-right">
        <div className="text-sm font-medium text-gray-700">
          {req.status || 'New'}
        </div>
        <div className="text-xs text-gray-400">
          {req.dateRequested || ''}
        </div>
      </div>
    </div>
  );
}