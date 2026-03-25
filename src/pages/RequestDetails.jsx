import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  AlertCircle,
  FileText,
  Download,
  CheckCircle2,
  CircleDashed,
  Clock,
  Loader2,
  UploadCloud,
  Eye
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

function StatusBadge({ status }) {
  const styles = {
    'Action Required': 'bg-red-100 text-red-800 border-red-200',
    Processing: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'In Transit': 'bg-brand-50 text-brand border-brand-200',
    Delivered: 'bg-green-100 text-green-800 border-green-200',
  };

  return (
    <span className={`px-2.5 py-1 text-xs font-medium border rounded-full ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
}

export default function RequestDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'shipments', id), (snapshot) => {
      if (snapshot.exists()) {
        setRequest({
          id: snapshot.id,
          ...snapshot.data(),
        });
      } else {
        setRequest(null);
      }
      setIsLoading(false); 
    });

    return () => unsubscribe();
  }, [id]);

  if (isLoading) {
    return (
      <div className="w-full max-w-7xl mx-auto p-6 md:p-8 flex justify-center items-center min-h-[50vh]">
        <Loader2 className="animate-spin text-brand" size={32} />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="w-full max-w-7xl mx-auto p-6 md:p-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <button
            onClick={() => navigate('/initiator')}
            className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-brand transition-colors"
          >
            <ArrowLeft size={18} /> Back to Dashboard
          </button>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 text-center">
            <p className="text-gray-500">Request not found.</p>
          </div>
        </div>
      </div>
    );
  }

  const req = request;

  return (
    <div className="w-full max-w-7xl mx-auto p-6 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6 animate-in slide-in-from-right-4 duration-300">
        <button
          onClick={() => navigate('/initiator')}
          className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-brand transition-colors"
        >
          <ArrowLeft size={18} /> Back to Dashboard
        </button>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-gray-50/50 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-2xl font-bold text-gray-900">{req.displayId}</h2>
                <StatusBadge status={req.status} />
              </div>
              <h3 className="text-lg text-gray-700">{req.title}</h3>
            </div>

            {req.urgency === 'High' && (
              <span className="flex items-center text-sm text-red-600 font-medium bg-red-50 px-3 py-1 rounded-md border border-red-100">
                <AlertCircle size={16} className="mr-1.5" /> High Priority
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-gray-200">
            <div className="p-6 col-span-2 space-y-6">
              <div>
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">Route Info</h4>
                <div className="flex items-start gap-4 relative">
                  <div className="flex flex-col items-center mt-1">
                    <div className="w-3 h-3 rounded-full bg-brand ring-4 ring-brand-50"></div>
                    <div className="w-0.5 h-12 bg-gray-200 my-1"></div>
                    <div className="w-3 h-3 rounded-full bg-gray-400 ring-4 ring-gray-50"></div>
                  </div>
                  <div className="space-y-6">
                    <div>
                      <p className="text-xs text-gray-500">Pickup</p>
                      <p className="font-medium text-gray-900">{req.origin}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Drop-off</p>
                      <p className="font-medium text-gray-900">{req.destination}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">Cargo Details</h4>
                <div className="grid grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4 border border-gray-100 mb-8">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Weight</p>
                    <p className="font-medium text-gray-900">{req.weight}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Dimensions</p>
                    <p className="font-medium text-gray-900">
                      {req.dimensions?.length || req.dimensions?.width || req.dimensions?.height
                        ? `${req.dimensions?.length || '-'} × ${req.dimensions?.width || '-'} × ${req.dimensions?.height || '-'} cm`
                        : 'Not specified'}
                    </p>
                  </div>
                </div>
              </div>
              
              {/* STRIPE-GRADE INITIATOR DOCUMENT HUB */}
              <div className="pt-2">
                <div className="flex items-center gap-4 mb-6">
                  <div className="h-px bg-slate-200 flex-1"></div>
                  <h3 className="text-sm font-semibold text-slate-800">Logistics Document Hub</h3>
                  <div className="h-px bg-slate-200 flex-1"></div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  {/* Packing List Box */}
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-rose-200 bg-rose-50/50 rounded-xl cursor-pointer hover:bg-rose-50 transition-colors group">
                    <UploadCloud className="text-rose-500 mb-2 group-hover:scale-110 transition-transform" size={24} />
                    <span className="text-sm font-semibold text-rose-700 mb-0.5">Upload Packing List</span>
                    <span className="text-xs text-rose-500/70 font-medium">PDF, Excel, JPG</span>
                    <input type="file" className="hidden" />
                  </label>

                  {/* Commercial Invoice Box */}
                  <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 bg-slate-50/50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors group">
                    <UploadCloud className="text-slate-400 mb-2 group-hover:scale-110 transition-transform" size={24} />
                    <span className="text-sm font-semibold text-slate-700 mb-0.5">Upload Commercial Invoice</span>
                    <span className="text-xs text-slate-500 font-medium">Official Transport Docs</span>
                    <input type="file" className="hidden" />
                  </label>
                </div>

                {(() => {
                  const initialDocs = req.documents?.map(d => ({ ...d, source: 'Initial Request' })) || [];
                  const timelineDocs = req.timeline?.filter(t => t.document && t.document.visibleToInitiator).map(t => ({ ...t.document, source: t.step })) || [];
                  const allDocs = [...initialDocs, ...timelineDocs];

                  if (allDocs.length === 0) {
                    return (
                      <div className="rounded-xl border border-dashed border-slate-300 bg-transparent py-8 text-center">
                        <p className="text-sm text-slate-500">No documents attached to this movement yet.</p>
                      </div>
                    );
                  }

                  return (
                    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-sm">
                      <ul className="divide-y divide-slate-100">
                        {allDocs.map((doc, idx) => (
                          <li key={idx} className="flex items-center justify-between p-3 sm:px-4 hover:bg-slate-50 transition-colors group">
                            <div className="flex items-center gap-3 overflow-hidden">
                              <div className="p-2 bg-slate-100 text-slate-500 rounded-lg group-hover:bg-brand/10 group-hover:text-brand transition-colors shrink-0">
                                <FileText size={18} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-slate-900 truncate">{doc.name}</p>
                                <p className="text-xs text-slate-500 truncate mt-0.5">Phase: {doc.source}</p>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0 ml-4">
                              <button className="p-2 text-slate-400 hover:text-brand hover:bg-brand/10 rounded-lg transition-colors cursor-pointer" title="View Document">
                                <Eye size={18} />
                              </button>
                              <button className="p-2 text-slate-400 hover:text-brand hover:bg-brand/10 rounded-lg transition-colors cursor-pointer" title="Download Document">
                                <Download size={18} />
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()}
              </div>
            </div>

            <div className="p-6">
              <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">
                Tracking Flow
              </h4>
              <div className="space-y-6">
                {(req.timeline || []).map((item, index) => (
                  <div key={index} className="flex gap-3 relative">
                    {index !== req.timeline.length - 1 && (
                      <div
                        className={`absolute left-[11px] top-6 bottom-[-24px] w-[2px] ${
                          item.completed ? 'bg-brand' : 'bg-gray-200'
                        }`}
                      ></div>
                    )}

                    <div className="relative z-10 mt-0.5">
                      {item.completed ? (
                        <CheckCircle2 className="text-brand bg-white" size={24} />
                      ) : (
                        <CircleDashed className="text-gray-300 bg-white" size={24} />
                      )}
                    </div>

                    <div className="pb-2">
                      <p className={`text-sm font-medium ${item.completed ? 'text-gray-900' : 'text-gray-400'}`}>
                        {item.step}
                      </p>
                      {item.date && (
                        <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                          <Clock size={12} /> {item.date}
                        </p>
                      )}
                      
                      {/* Show the entered reference text (PO Number, AWB, etc) */}
                      {item.referenceData && (
                        <p className="mt-1 text-xs font-semibold text-slate-700 bg-slate-100 w-fit px-2 py-1 rounded">
                          {item.referenceData}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}