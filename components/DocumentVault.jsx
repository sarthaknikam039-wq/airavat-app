'use client';
import { useState } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
);

export default function DocumentVault({ userEmail }) {
  const [uploading, setUploading] = useState(false);
  const [docName, setDocName] = useState('Aadhaar Card');

  const handleFileUpload = async (e) => {
    try {
      const file = e.target.files && e.target.files[0];
      if (!file) return;

      setUploading(true);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `${userEmail || 'common'}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('user-documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: dbError } = await supabase
        .from('document_vault')
        .insert([
          {
            document_name: docName,
            file_path: filePath,
            file_type: fileExt,
            file_size: file.size,
          },
        ]);

      if (dbError) throw dbError;

      alert('कागदपत्र यशस्वीरीत्या Vault मध्ये सेव्ह झाले!');
    } catch (err) {
      alert('अपलोड करताना एरर आला: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="p-5 my-4 border border-slate-800 bg-slate-900/90 rounded-2xl text-white max-w-lg shadow-xl">
      <h3 className="text-base font-semibold mb-3 flex items-center gap-2">
        <span>📁</span> कागदपत्र व्हॉल्ट (Document Vault)
      </h3>
      
      <label className="block text-xs text-slate-400 mb-1.5 font-medium">कागदपत्राचा प्रकार निवडा:</label>
      <select 
        value={docName} 
        onChange={(e) => setDocName(e.target.value)}
        className="w-full p-2.5 mb-4 bg-slate-800 text-sm rounded-xl border border-slate-700 text-slate-200 outline-none focus:border-blue-500"
      >
        <option value="Aadhaar Card">आधार कार्ड (Aadhaar Card)</option>
        <option value="PAN Card">पॅन कार्ड (PAN Card)</option>
        <option value="Income Certificate">उत्पन्नाचा दाखला (Income Certificate)</option>
        <option value="Marksheet">मार्कशीट (Marksheet)</option>
        <option value="Signature">फोटो किंवा सही (Photo / Sign)</option>
      </select>

      <input 
        type="file" 
        onChange={handleFileUpload} 
        disabled={uploading}
        className="block w-full text-xs text-slate-400 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:bg-blue-600 file:text-white file:font-medium hover:file:bg-blue-500 cursor-pointer"
      />

      {uploading && <p className="text-xs text-yellow-400 mt-2 font-medium">कागदपत्र सुरक्षित सेव्ह होत आहे...</p>}
    </div>
  );
}
