import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  CheckCircle2,
  ChevronRight,
  FileText,
  Info,
  MapPin,
  Package,
  Scale,
  UploadCloud,
  AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const PRIORITY_OPTIONS = [
  {
    value: 'Low',
    label: 'Low',
    hint: 'Standard handling',
    activeClass: 'border-slate-300 bg-slate-50 text-slate-700 shadow-sm',
  },
  {
    value: 'Medium',
    label: 'Medium',
    hint: 'Preferred handling',
    activeClass: 'border-brand bg-brand/5 text-brand shadow-sm',
  },
  {
    value: 'High',
    label: 'High',
    hint: 'Urgent dispatch',
    activeClass: 'border-red-300 bg-red-50 text-red-700 shadow-sm',
  },
];

function FieldLabel({ children, required = false, hint = '' }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <label className="text-sm font-medium text-slate-800">
        {children}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {hint ? <span className="text-xs text-slate-400">{hint}</span> : null}
    </div>
  );
}

function TextField({
  name,
  type = 'text',
  placeholder,
  required = false,
  leftIcon = null,
  rightText = '',
}) {
  return (
    <div className="relative">
      {leftIcon ? (
        <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
          {leftIcon}
        </div>
      ) : null}

      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        className={`w-full rounded-xl border border-slate-200 bg-white py-3 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10 ${
          leftIcon ? 'pl-10 pr-4' : 'px-4'
        } ${rightText ? 'pr-12' : ''}`}
      />

      {rightText ? (
        <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400">
          {rightText}
        </span>
      ) : null}
    </div>
  );
}

function UploadCard({ title, fileName, onChange, inputName }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-3">
        <p className="text-sm font-medium text-slate-800">{title}</p>
        <p className="mt-1 text-xs text-slate-500">Accepted as reference attachment for dispatch review</p>
      </div>

      <label
        className={`flex h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed transition ${
          fileName
            ? 'border-brand bg-brand/5'
            : 'border-slate-300 bg-slate-50 hover:border-brand/40 hover:bg-white'
        }`}
      >
        {fileName ? (
          <div className="px-4 text-center">
            <CheckCircle2 size={24} className="mx-auto mb-2 text-brand" />
            <div className="text-sm font-medium text-slate-800">{fileName}</div>
            <div className="mt-1 text-xs text-slate-500">File attached</div>
          </div>
        ) : (
          <div className="px-4 text-center">
            <UploadCloud size={24} className="mx-auto mb-2 text-slate-400" />
            <div className="text-sm font-medium text-slate-700">Upload file</div>
            <div className="mt-1 text-xs text-slate-500">Click to browse</div>
          </div>
        )}

        <input
          type="file"
          name={inputName}
          className="hidden"
          onChange={(e) => onChange(e.target.files?.[0]?.name || '')}
        />
      </label>
    </div>
  );
}

export default function NewRequest() {
  const navigate = useNavigate();

  const [urgency, setUrgency] = useState('Medium');
  const [invoiceName, setInvoiceName] = useState('');
  const [packingListName, setPackingListName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const priorityMeta = useMemo(
    () => PRIORITY_OPTIONS.find((item) => item.value === urgency) || PRIORITY_OPTIONS[1],
    [urgency]
  );

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.target);

    const newReq = {
      displayId: `REQ-${Math.floor(2000 + Math.random() * 900)}`,
      title: formData.get('title'),
      origin: formData.get('origin'),
      destination: formData.get('destination'),
      status: 'Action Required',
      dateRequested: new Date().toISOString().split('T')[0],
      urgency: formData.get('urgency'),
      weight: formData.get('weight') || 'Not specified',
      dimensions: {
        length: formData.get('length') || null,
        width: formData.get('width') || null,
        height: formData.get('height') || null,
      },
      initiator: 'Sarah Jenkins (Sales)',
      documents: [],
      createdAt: serverTimestamp(),
      timeline: [
        { step: 'Request Placed', date: new Date().toLocaleString(), completed: true },
        { step: 'Quotes Gathered', date: null, completed: false },
        { step: 'Vendor Approved', date: null, completed: false },
        { step: 'PO Issued', date: null, completed: false },
        { step: 'Vehicle Allocated', date: null, completed: false },
        { step: 'Gate-In (Origin)', date: null, completed: false },
        { step: 'Loading', date: null, completed: false },
        { step: 'Dispatch / Gate-Out', date: null, completed: false },
        { step: 'In Transit', date: null, completed: false },
        { step: 'Arrival at Destination', date: null, completed: false },
        { step: 'Unloading', date: null, completed: false },
        { step: 'Delivered (POD Signed)', date: null, completed: false },
      ],
    };

    const invoiceFile = formData.get('invoice');
    const packingListFile = formData.get('packingList');

    if (invoiceFile && invoiceFile.size > 0) {
      newReq.documents.push({ name: invoiceFile.name });
    }

    if (packingListFile && packingListFile.size > 0) {
      newReq.documents.push({ name: packingListFile.name });
    }

    try {
      await addDoc(collection(db, 'shipments'), newReq);
      navigate('/initiator');
    } catch (error) {
      console.error('Error adding document:', error);
      alert('Failed to create request. Check console for details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-5xl">
        <button
          onClick={() => navigate('/initiator')}
          className="mb-6 inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
        >
          <ArrowLeft size={16} />
          Back to dashboard
        </button>

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.06)]">
          <div className="border-b border-slate-200 bg-gradient-to-b from-slate-50 to-white px-6 py-6 md:px-8">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
              <div className="max-w-2xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <Box size={14} className="text-brand" />
                  Movement request
                </div>
              </div>

              <div className="min-w-[220px] rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Priority
                </div>
                <div className="flex items-center gap-2">
                  <div
                    className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${priorityMeta.activeClass}`}
                  >
                    {priorityMeta.label}
                  </div>
                  <div className="text-sm text-slate-500">{priorityMeta.hint}</div>
                </div>
              </div>
            </div>
          </div>

          <form onSubmit={handleCreateRequest} className="px-6 py-6 md:px-8 md:py-8">
            <input type="hidden" name="urgency" value={urgency} />

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_0.85fr] mb-6">
              {/* Left Column */}
              <div className="space-y-6">
                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-2xl bg-brand/10 p-2 text-brand">
                      <Package size={18} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Cargo details</h2>
                      <p className="text-sm text-slate-500">Describe the shipment payload clearly for downstream handling.</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <FieldLabel required>Item title / description</FieldLabel>
                      <TextField
                        name="title"
                        required
                        placeholder="e.g. Ballistic Steel Batch C"
                        leftIcon={<Package size={18} />}
                      />
                    </div>

                    <div>
                      <FieldLabel>Total weight</FieldLabel>
                      <TextField
                        name="weight"
                        placeholder="e.g. 150"
                        leftIcon={<Scale size={18} />}
                        rightText="kg"
                      />
                    </div>

                    <div>
                      <FieldLabel hint="Separate values">Dimensions</FieldLabel>
                      <div className="grid grid-cols-3 gap-3">
                        <TextField name="length" type="number" placeholder="Length" rightText="cm" />
                        <TextField name="width" type="number" placeholder="Width" rightText="cm" />
                        <TextField name="height" type="number" placeholder="Height" rightText="cm" />
                      </div>
                    </div>
                  </div>
                </section>

                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="rounded-2xl bg-brand/10 p-2 text-brand">
                      <MapPin size={18} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Route details</h2>
                      <p className="text-sm text-slate-500">Capture pickup and drop-off points exactly as operations will use them.</p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <FieldLabel required>Pickup location</FieldLabel>
                      <TextField
                        name="origin"
                        required
                        placeholder="Origin facility or supplier"
                        leftIcon={<MapPin size={18} />}
                      />
                    </div>

                    <div>
                      <FieldLabel required>Drop-off destination</FieldLabel>
                      <TextField
                        name="destination"
                        required
                        placeholder="Destination facility or client"
                        leftIcon={<MapPin size={18} />}
                      />
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-2xl bg-brand/10 p-2 text-brand">
                      <AlertCircle size={18} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Priority level</h2>
                      <p className="text-sm text-slate-500">Set the urgency expected by logistics and approvals.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {PRIORITY_OPTIONS.map((option) => {
                      const isActive = urgency === option.value;

                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => setUrgency(option.value)}
                          className={`cursor-pointer rounded-2xl border px-4 py-4 text-left transition ${
                            isActive
                              ? option.activeClass
                              : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <div className="text-sm font-semibold">{option.label}</div>
                              <div className="mt-1 text-xs text-slate-500">{option.hint}</div>
                            </div>
                            {isActive ? <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> : null}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-5 flex items-center gap-3">
                    <div className="rounded-2xl bg-brand/10 p-2 text-brand">
                      <FileText size={18} />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">Required documents</h2>
                      <p className="text-sm text-slate-500">Attach commercial and packing references for a complete request package.</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <UploadCard
                      title="Commercial invoice"
                      fileName={invoiceName}
                      onChange={setInvoiceName}
                      inputName="invoice"
                    />

                    <UploadCard
                      title="Packing list"
                      fileName={packingListName}
                      onChange={setPackingListName}
                      inputName="packingList"
                    />
                  </div>
                </section>
              </div>
            </div>

            {/* Spans full width below the grid */}
            <section className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-xl bg-white p-2 text-slate-500 shadow-sm">
                  <Info size={16} />
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-800">Operational note</div>
                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Requesting precise information for quick movement
                  </p>
                </div>
              </div>
            </section>

            <div className="mt-8 flex flex-col gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="text-sm text-slate-500">
                Review required fields before dispatching the request.
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => navigate('/initiator')}
                  className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? 'Submitting...' : 'Send request'}
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}