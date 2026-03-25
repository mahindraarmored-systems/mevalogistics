import React, { useEffect, useMemo, useState } from 'react';
import {
  Truck,
  MapPin,
  Clock,
  Search,
  ChevronRight,
  ArrowLeft,
  CheckCircle2,
  CircleDashed,
  UploadCloud,
  Building,
  AlertCircle,
  FileText,
  Eye,
  Download
} from 'lucide-react';

import { collection, query, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import TimelineModal from '../components/modals/TimelineModal';

export default function LogisticsPortal() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [shipments, setShipments] = useState([]);
  const [selectedShipmentId, setSelectedShipmentId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal control state
  const [activeModalStep, setActiveModalStep] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'shipments'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const liveData = snapshot.docs.map((docItem) => ({
        id: docItem.id,
        ...docItem.data(),
      }));
      setShipments(liveData);
    });

    return () => unsubscribe();
  }, []);

  const selectedShipment = useMemo(() => {
    return shipments.find((s) => s.id === selectedShipmentId) || null;
  }, [shipments, selectedShipmentId]);

  const filteredShipments = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return shipments;

    return shipments.filter((shipment) => {
      const haystack = [
        shipment.displayId,
        shipment.title,
        shipment.initiator,
        shipment.origin,
        shipment.destination,
        shipment.status,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [shipments, searchTerm]);

  const actionRequiredCount = shipments.filter((s) => s.status === 'Action Required').length;
  const inTransitCount = shipments.filter((s) => s.status === 'In Transit').length;
  const deliveredCount = shipments.filter((s) => s.status === 'Delivered').length;

  const viewDetails = (shipment) => {
    setSelectedShipmentId(shipment.id);
    setCurrentView('details');
  };

  const openStepModal = (index, item) => {
    if (!item.completed) {
      setActiveModalStep({ index, ...item });
    }
  };

  const handleSaveTimelineStep = async (stepIndex, uploadedFileName, isVisible, referenceValue) => {
    if (!selectedShipment?.timeline) return;

    const updatedTimeline = selectedShipment.timeline.map((item, index) => {
      if (index === stepIndex) {
        return {
          ...item,
          completed: true,
          date: new Date().toLocaleString(),
          referenceData: referenceValue ? referenceValue : null, 
          document: uploadedFileName ? {
            name: uploadedFileName,
            visibleToInitiator: isVisible
          } : null
        };
      }
      return item;
    });

    let newStatus = 'Action Required';
    if (updatedTimeline[11]?.completed) newStatus = 'Delivered';
    else if (updatedTimeline[8]?.completed) newStatus = 'In Transit';
    else if (updatedTimeline[2]?.completed) newStatus = 'Processing';

    try {
      const shipmentRef = doc(db, 'shipments', selectedShipment.id);
      await updateDoc(shipmentRef, {
        timeline: updatedTimeline,
        status: newStatus,
      });
    } catch (error) {
      console.error('Error updating document: ', error);
      alert('Failed to update status. Please try again.');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 md:p-8">
      {/* DASHBOARD VIEW */}
      {currentView === 'dashboard' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Logistics Command Center</h2>
              <p className="text-sm text-gray-500">
                Manage company-wide transport requests and active shipments.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 hover:border-red-200 transition-colors">
              <div className="p-3 bg-red-50 text-red-600 rounded-lg">
                <AlertCircle size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Action Required</p>
                <p className="text-2xl font-bold text-gray-900">{actionRequiredCount}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 hover:border-brand-200 transition-colors">
              <div className="p-3 bg-brand-50 text-brand rounded-lg">
                <Truck size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">In Transit</p>
                <p className="text-2xl font-bold text-gray-900">{inTransitCount}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 hover:border-green-200 transition-colors">
              <div className="p-3 bg-green-50 text-green-600 rounded-lg">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <p className="text-sm text-gray-500 font-medium">Delivered</p>
                <p className="text-2xl font-bold text-gray-900">{deliveredCount}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
              <div className="relative">
                <Search
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by ID, route, or initiator..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-72 focus:outline-none focus:ring-2 focus:ring-brand transition-shadow"
                />
              </div>
            </div>

            {filteredShipments.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                <Truck className="mx-auto mb-3 text-gray-300" size={40} />
                <p>{shipments.length === 0 ? 'No active movements in the system.' : 'No matching shipments found.'}</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {filteredShipments.map((shipment) => (
                  <div
                    key={shipment.id}
                    onClick={() => viewDetails(shipment)}
                    className="p-4 hover:bg-gray-50 cursor-pointer transition-colors flex items-center justify-between group"
                  >
                    <div className="flex items-start gap-4">
                      <div
                        className={`p-2 rounded-lg transition-colors ${
                          shipment.status === 'Action Required'
                            ? 'bg-red-50 text-red-600 group-hover:bg-red-100'
                            : 'bg-brand-50 text-brand group-hover:bg-brand-100'
                        }`}
                      >
                        <Truck size={24} />
                      </div>

                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <span className="font-semibold text-gray-900">{shipment.displayId}</span>
                          <span
                            className={`px-2.5 py-0.5 text-xs font-medium border rounded-full ${
                              shipment.status === 'Action Required'
                                ? 'bg-red-100 text-red-800 border-red-200'
                                : shipment.status === 'In Transit'
                                ? 'bg-brand-50 text-brand border-brand-200'
                                : shipment.status === 'Delivered'
                                ? 'bg-green-100 text-green-800 border-green-200'
                                : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                            }`}
                          >
                            {shipment.status}
                          </span>
                        </div>

                        <h3 className="text-sm font-medium text-gray-700">{shipment.title}</h3>

                        <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Building size={14} /> {shipment.initiator}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin size={14} /> {shipment.origin} &rarr; {shipment.destination}
                          </span>
                        </div>
                      </div>
                    </div>

                    <ChevronRight className="text-gray-400 group-hover:text-brand transition-colors" size={20} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* DETAILS VIEW */}
      {currentView === 'details' && selectedShipment && (
        <div className="max-w-5xl mx-auto space-y-6 animate-in slide-in-from-right-4 duration-300">
          <button
            onClick={() => {
              setCurrentView('dashboard');
              setSelectedShipmentId(null);
            }}
            className="cursor-pointer flex items-center gap-2 text-gray-600 hover:text-brand transition-colors"
          >
            <ArrowLeft size={18} /> Back to Dashboard
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-1">
                      {selectedShipment.displayId}: {selectedShipment.title}
                    </h2>
                    <p className="text-sm text-gray-500 flex items-center gap-1">
                      <Building size={14} /> Requested by: {selectedShipment.initiator}
                    </p>
                  </div>

                  <span
                    className={`px-3 py-1 text-sm font-medium border rounded-full ${
                      selectedShipment.status === 'Action Required'
                        ? 'bg-red-100 text-red-800 border-red-200'
                        : selectedShipment.status === 'In Transit'
                        ? 'bg-brand-50 text-brand border-brand-200'
                        : selectedShipment.status === 'Delivered'
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : 'bg-yellow-100 text-yellow-800 border-yellow-200'
                    }`}
                  >
                    {selectedShipment.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-lg border border-gray-100 mb-8">
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Origin</p>
                    <p className="font-medium text-gray-900">{selectedShipment.origin || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Destination</p>
                    <p className="font-medium text-gray-900">{selectedShipment.destination || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Weight</p>
                    <p className="font-medium text-gray-900">{selectedShipment.weight || '-'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 mb-1">Dimensions</p>
                    <p className="font-medium text-gray-900">
                      {selectedShipment.dimensions?.length || selectedShipment.dimensions?.width
                        ? `${selectedShipment.dimensions?.length || '-'} × ${selectedShipment.dimensions?.width || '-'} × ${selectedShipment.dimensions?.height || '-'} cm`
                        : 'Not specified'}
                    </p>
                  </div>
                </div>

                {/* STRIPE-GRADE LOGISTICS DOCUMENT HUB */}
                <div className="mt-8">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="h-px bg-slate-200 flex-1"></div>
                    <h3 className="text-sm font-semibold text-slate-800">Logistics Document Hub</h3>
                    <div className="h-px bg-slate-200 flex-1"></div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {/* Packing List Box */}
                    <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-rose-200 bg-rose-50/50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors group">
                      <UploadCloud className="text-rose-500 mb-2 group-hover:scale-110 transition-transform" size={24} />
                     <span className="text-sm font-semibold text-slate-700 mb-0.5">Upload Invoice</span>
                      <span className="text-xs text-slate-500 font-medium">Official Transport Docs</span>
                      <input type="file" className="hidden" />
                    </label>

                    {/* Commercial Invoice Box */}
                    <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-rose-200 bg-rose-50/50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors group">
                      <UploadCloud className="text-rose-500 mb-2 group-hover:scale-110 transition-transform" size={24} />
                      <span className="text-sm font-semibold text-slate-700 mb-0.5">Upload Packing List</span>
                      <span className="text-xs text-slate-500 font-medium">Official Transport Docs</span>
                      <input type="file" className="hidden" />
                    </label>
                  </div>

                  {(() => {
                    const initialDocs = selectedShipment.documents?.map(d => ({ ...d, source: 'Initial Request', visibleToInitiator: true })) || [];
                    const timelineDocs = selectedShipment.timeline?.filter(t => t.document).map(t => ({ ...t.document, source: t.step })) || [];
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
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <p className="text-xs text-slate-500 truncate">From: {doc.source}</p>
                                    {!doc.visibleToInitiator && (
                                      <span className="text-[10px] font-semibold tracking-wide bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded uppercase">Internal</span>
                                    )}
                                  </div>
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
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Update Status</h3>
              <p className="text-sm text-gray-500 mb-6">
                Click a pending step to attach documentation and mark it as complete.
              </p>

              <div className="space-y-4">
                {(selectedShipment.timeline || []).map((item, index) => (
                  <div key={index} className="flex gap-3 relative group">
                    {/* Vertical Line Connector */}
                    {index !== selectedShipment.timeline.length - 1 && (
                      <div
                        className={`absolute left-[13px] top-7 bottom-[-16px] w-[2px] ${
                          item.completed ? 'bg-brand' : 'bg-gray-200'
                        }`}
                      ></div>
                    )}
                    
                    <button
                      onClick={() => openStepModal(index, item)}
                      disabled={item.completed}
                      className="cursor-pointer relative z-10 mt-0.5 flex-shrink-0 focus:outline-none rounded-full bg-white disabled:cursor-default"
                    >
                      {item.completed ? (
                        <CheckCircle2 className="text-brand" size={28} />
                      ) : (
                        <CircleDashed className="text-gray-300 hover:text-brand transition-colors" size={28} />
                      )}
                    </button>

                    <div className="flex flex-col pb-2">
                      <span
                        className={`text-sm font-medium ${
                          item.completed ? 'text-gray-900' : 'text-gray-500 cursor-pointer group-hover:text-brand'
                        } transition-colors`}
                        onClick={() => openStepModal(index, item)}
                      >
                        {item.step}
                      </span>

                      {item.date && (
                        <span className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                          <Clock size={10} /> {item.date}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL COMPONENT */}
      <TimelineModal 
        isOpen={!!activeModalStep} 
        onClose={() => setActiveModalStep(null)} 
        stepData={activeModalStep}
        onSave={handleSaveTimelineStep}
      />
    </div>
  );
}