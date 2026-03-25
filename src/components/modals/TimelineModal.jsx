import React, { useState } from 'react';
import { X, UploadCloud, CheckCircle2, Truck, FileSignature, DollarSign, Package, FileText } from 'lucide-react';

export default function TimelineModal({ isOpen, onClose, stepData, onSave }) {
  const [fileName, setFileName] = useState('');
  const [referenceValue, setReferenceValue] = useState(''); // NEW: State for the dynamic input
  const [isVisibleToInitiator, setIsVisibleToInitiator] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !stepData) return null;

  const handleSave = async () => {
    setIsSubmitting(true);
    // Notice we are now passing referenceValue back as the 4th argument
    await onSave(stepData.index, fileName, isVisibleToInitiator, referenceValue);
    setIsSubmitting(false);
    onClose();
    
    // Reset state
    setFileName('');
    setReferenceValue('');
    setIsVisibleToInitiator(false);
  };

  // 🎯 DYNAMIC CONTENT & FIELDS CONFIGURATION
  const getStepConfig = (stepName) => {
    switch (stepName) {
      case 'PO Issued':
        return {
          icon: <FileText className="text-slate-400" size={24} />,
          title: 'Upload Purchase Order',
          description: 'Attach the approved PO and enter the official PO Number.',
          requireUpload: false,
          inputLabel: 'Purchase Order (PO) Number',
          inputPlaceholder: 'e.g. PO-2026-892',
          requireInput: true, // Forces them to type the number!
        };
      case 'Vehicle Allocated':
        return {
          icon: <Truck className="text-slate-400" size={24} />,
          title: 'Upload Vehicle Docs',
          description: 'Attach transport docs and log the driver or vehicle details.',
          requireUpload: false,
          inputLabel: 'Vehicle Plate / Driver Name',
          inputPlaceholder: 'e.g. DXB-A-12345 / John Doe',
          requireInput: true,
        };
      case 'Dispatch / Gate-Out':
      case 'In Transit':
        return {
          icon: <Truck className="text-slate-400" size={24} />,
          title: 'Upload Waybill',
          description: 'Attach the waybill and provide the tracking or AWB/BL number.',
          requireUpload: false,
          inputLabel: 'Waybill / Tracking Number',
          inputPlaceholder: 'e.g. AWB-772-12345678',
          requireInput: false,
        };
      case 'Delivered (POD Signed)':
        return {
          icon: <FileSignature className="text-slate-400" size={24} />,
          title: 'Upload Proof of Delivery',
          description: 'CRITICAL: Attach the final signed POD and note the receiver.',
          requireUpload: true, 
          inputLabel: 'Received By (Name)',
          inputPlaceholder: 'e.g. Sarah Jenkins',
          requireInput: true,
        };
      default:
        // Generic fallback for other steps
        return {
          icon: <UploadCloud className="text-slate-400" size={24} />,
          title: 'Upload support document',
          description: 'Attach any relevant documentation for this phase and confirm completion.',
          requireUpload: false,
          inputLabel: null, // No input field shown by default
        };
    }
  };

  const config = getStepConfig(stepData.step);

  // Validation to enable/disable the Save button
  const isSaveDisabled = 
    isSubmitting || 
    (config.requireUpload && !fileName) || 
    (config.requireInput && !referenceValue.trim());

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl animate-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <h3 className="text-lg font-semibold text-slate-900">
            Update: {stepData.step}
          </h3>
          <button 
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-6 space-y-6">
          <p className="text-sm text-slate-500">
            {config.description}
          </p>

          {/* DYNAMIC TEXT FIELD (Only renders if the step config defines an inputLabel) */}
          {config.inputLabel && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-800">
                {config.inputLabel}
                {config.requireInput && <span className="ml-1 text-red-500">*</span>}
              </label>
              <input
                type="text"
                value={referenceValue}
                onChange={(e) => setReferenceValue(e.target.value)}
                placeholder={config.inputPlaceholder}
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
          )}

          {/* Upload Box */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-white py-6 hover:border-brand/50 hover:bg-brand/5 transition-colors">
              {fileName ? (
                <>
                  <CheckCircle2 className="text-brand" size={24} />
                  <span className="text-sm font-medium text-slate-700">{fileName}</span>
                </>
              ) : (
                <>
                  {config.icon}
                  <span className="text-sm font-medium text-slate-700">{config.title}</span>
                  <span className="text-xs text-slate-500">Click to browse</span>
                </>
              )}
              <input 
                type="file" 
                className="hidden" 
                onChange={(e) => setFileName(e.target.files?.[0]?.name || '')}
              />
            </label>
          </div>

          {/* Visibility Toggle */}
          <label className="flex items-center gap-3 cursor-pointer">
            <input 
              type="checkbox" 
              checked={isVisibleToInitiator}
              onChange={(e) => setIsVisibleToInitiator(e.target.checked)}
              className="h-5 w-5 rounded border-slate-300 text-brand focus:ring-brand"
            />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-slate-800">Visible to Initiator</span>
              <span className="text-xs text-slate-500">Allow the requesting department to see this file</span>
            </div>
          </label>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 rounded-b-2xl border-t border-slate-100 bg-slate-50 px-6 py-4">
          <button 
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 transition-colors"
          >
            Cancel
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaveDisabled}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isSubmitting ? 'Saving...' : 'Mark Complete & Save'}
          </button>
        </div>

      </div>
    </div>
  );
}