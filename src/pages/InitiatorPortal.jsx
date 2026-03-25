import React, { useEffect, useState } from 'react';
import { Package, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase';
import RequestRow from '../components/RequestRow';

export default function InitiatorPortal() {
  const [requests, setRequests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'shipments'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveData = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setRequests(liveData);
    });

    return () => unsubscribe();
  }, []);

  return (
    <div className="w-full max-w-7xl mx-auto p-6 md:p-8">
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Movement Dashboard</h2>
            <p className="text-sm text-gray-500">
              Track your initiated requests and inbound deliveries.
            </p>
          </div>

          <button
            onClick={() => navigate('/initiator/new')}
            className="cursor-pointer flex items-center gap-2 bg-brand hover:bg-brand-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
          >
            <Plus size={18} /> New Request
          </button>
        </div>

        {requests.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200 border-dashed">
            <Package size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No active shipments</h3>
            <p className="text-gray-500 mt-1">Create a new request to get started.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="divide-y divide-gray-200">
              {requests.map((req) => (
                <RequestRow
                  key={req.id}
                  req={req}
                  onClick={() => navigate(`/initiator/request/${req.id}`)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}