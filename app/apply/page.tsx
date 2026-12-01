"use client";

export const dynamic = 'force-dynamic';
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

type Lang = "mr" | "hi" | "en";

interface RequiredDocItem {
  id: string;
  name: string;
  vaultKey: string;
}

function ApplyForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service") || "New PAN Card";
  const feeParam = searchParams.get("fee") || "107";

  const [lang, setLang] = useState<Lang>("mr");

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("airavat_lang") as Lang;
      if (savedLang === "mr" || savedLang === "hi" || savedLang === "en") {
        setLang(savedLang);
      }
    } catch (e) {}
  }, []);

  const [fullName, setFullName] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [instructions, setInstructions] = useState("");
  const [paymentUtr, setPaymentUtr] = useState("");

  // Vault auto-check state
  const [vaultDocs, setVaultDocs] = useState<string[]>([]);
  // Multiple files state
  const [uploadedFiles, setUploadedFiles] = useState<{ [docId: string]: File }>({});
  const [uploading, setUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successToken, setSuccessToken] = useState<string | null>(null);

  // Load user's saved Vault docs to auto-skip upload
  useEffect(() => {
    // In actual flow, you fetch from database/vault state
    const savedVaultNames = ["Identity Proof", "photo k", "10th / 12th Marksheet"];
    setVaultDocs(savedVaultNames);
  }, []);

  // Define required document list according to service
  const getRequiredList = (): RequiredDocItem[] => {
    const s = serviceParam.toLowerCase();
    if (s.includes("pan") || s.includes("पॅन")) {
      return [
        { id: "pan_id", name: lang === "en" ? "Identity Proof" : "ओळख पुरावा (Photo ID)", vaultKey: "Identity Proof" },
        { id: "pan_photo", name: lang === "en" ? "Passport Photo" : "पासपोर्ट साईज फोटो", vaultKey: "photo k" },
        { id: "pan_sign", name: lang === "en" ? "Signature Specimen" : "स्वाक्षरी (Signature)", vaultKey: "Signature" }
      ];
    }
    if (s.includes("income") || s.includes("उत्पन्न") || s.includes("आय")) {
      return [
        { id: "inc_ration", name: lang === "en" ? "Ration Card" : "रेशन कार्ड", vaultKey: "Ration Card" },
        { id: "inc_report", name: lang === "en" ? "Talathi / Income Report" : "तलाठी अहवाल / फॉर्म नं १६", vaultKey: "Talathi Report" },
        { id: "inc_id", name: lang === "en" ? "Identity Proof" : "ओळख पुरावा (Photo ID)", vaultKey: "Identity Proof" }
      ];
    }
    if (s.includes("licence") || s.includes("लायसन्स")) {
      return [
        { id: "lic_mark", name: lang === "en" ? "10th Marksheet / Age Proof" : "१० वी गुणपत्रिका / वय पुरावा", vaultKey: "10th / 12th Marksheet" },
        { id: "lic_photo", name: lang === "en" ? "Passport Photo" : "पासपोर्ट साईज फोटो", vaultKey: "photo k" },
        { id: "lic_addr", name: lang === "en" ? "Address Proof" : "पत्ता पुरावा (Address Proof)", vaultKey: "Address Proof" }
      ];
    }
    return [
      { id: "gen_id", name: lang === "en" ? "Identity Proof" : "ओळख पुरावा (Photo ID)", vaultKey: "Identity Proof" },
      { id: "gen_photo", name: lang === "en" ? "Passport Photo" : "पासपोर्ट फोटो", vaultKey: "photo k" }
    ];
  };

  const reqDocs = getRequiredList();

  const handleIndividualFileChange = (docId: string, file: File | null) => {
    if (!file) return;
    setUploadedFiles((prev) => ({
      ...prev,
      [docId]: file,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!paymentUtr || paymentUtr.trim().length < 6) {
      setErrorMsg("कृपया किमान ६ ते १२ अंकी वैध UPI UTR नंबर टाका.");
      return;
    }

    setUploading(true);
    const finalDocsList: { docName: string; fileUrl: string; source: "vault" | "uploaded" }[] = [];

    try {
      // 1. Process each required document
      for (const item of reqDocs) {
        const isAlreadyInVault = vaultDocs.some((vd) =>
          vd.toLowerCase().includes(item.vaultKey.toLowerCase())
        );

        if (isAlreadyInVault && !uploadedFiles[item.id]) {
          // Attached from Vault
          finalDocsList.push({
            docName: item.name,
            fileUrl: "Attached directly from Secure Vault",
            source: "vault"
          });
        } else if (uploadedFiles[item.id]) {
          // Upload to Supabase Storage
          const currentFile = uploadedFiles[item.id];
          const fileExt = currentFile.name.split(".").pop();
          const fileName = `${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

          const { error: uploadError } = await supabase.storage
            .from("documents")
            .upload(fileName, currentFile);

          let publicUrl = "Upload Completed";
          if (!uploadError) {
            const { data } = supabase.storage.from("documents").getPublicUrl(fileName);
            publicUrl = data.publicUrl;
          }

          finalDocsList.push({
            docName: item.name,
            fileUrl: publicUrl,
            source: "uploaded"
          });
        }
      }

      const trackingToken = `AIR-${Math.floor(100000 + Math.random() * 900000)}`;

      // 2. Save application with structured documents JSON
      const { data, error } = await supabase
        .from("service_requests")
        .insert([
          {
            tracking_id: trackingToken,
            full_name: fullName.trim(),
            mobile_number: mobileNumber.trim(),
            service_name: serviceParam,
            category: "Citizen Service",
            service_fee: Number(feeParam) || 0,
            instructions: instructions.trim(),
            payment_utr: paymentUtr.trim(),
            document_url: finalDocsList[0]?.fileUrl || null,
            documents_json: finalDocsList,
            status: "Pending",
          },
        ])
        .select()
        .single();

      setUploading(false);

      if (error) {
        setErrorMsg(error.message);
      } else {
        setSuccessToken(trackingToken);
        setTimeout(() => {
          router.push(`/track?id=${data.id}`);
        }, 1200);
      }
    } catch (err: any) {
      setUploading(false);
      setErrorMsg(err.message || "सबमिट करताना एरर आला.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 text-white font-sans p-4 md:p-8 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-slate-900 border border-slate-800 p-6 md:p-8 rounded-3xl shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center border-b border-slate-800 pb-3">
          <div>
            <h2 className="text-lg font-bold text-white">
              {lang === "en" ? "Service Application Form" : "अर्ज फॉर्म (Service Application)"}
            </h2>
            <p className="text-xs text-blue-400 font-semibold">{serviceParam}</p>
          </div>
          <button
            onClick={() => router.push("/")}
            className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-1.5 rounded-xl border border-slate-700 transition"
          >
            ← डॅशबोर्ड
          </button>
        </div>

        {errorMsg && (
          <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-center">
            {errorMsg}
          </div>
        )}

        {successToken ? (
          <div className="bg-green-500/10 border border-green-500/20 p-6 rounded-2xl text-center space-y-2">
            <span className="text-2xl">🎉</span>
            <h3 className="text-base font-bold text-green-400">अर्ज यशस्वीरित्या स्वीकारला गेला आहे!</h3>
            <p className="text-xs text-slate-300">तुमचा ट्रॅकिंग आयडी:</p>
            <span className="text-2xl font-mono font-black text-white tracking-widest">{successToken}</span>
            <p className="text-[11px] text-slate-400 pt-2">थेट लाईव्ह चॅट स्क्रीनवर घेऊन जात आहोत...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5 text-xs">
            {/* Customer Details */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">पूर्ण नाव</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="उदा. सार्थक निकम"
                  className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded-xl text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">मोबाईल नंबर (WhatsApp)</label>
                <input
                  type="tel"
                  required
                  maxLength={10}
                  value={mobileNumber}
                  onChange={(e) => setMobileNumber(e.target.value)}
                  placeholder="9876543210"
                  className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded-xl text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            {/* Smart Documents Upload & Vault Auto-Check Section */}
            <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  📁 आवश्यक कागदपत्रे तपासणी (Vault & Upload System)
                </span>
                <span className="text-[10px] text-blue-400 font-mono">
                  {reqDocs.length} Documents Required
                </span>
              </div>

              <div className="space-y-2.5 pt-1">
                {reqDocs.map((doc) => {
                  const isInVault = vaultDocs.some((vd) =>
                    vd.toLowerCase().includes(doc.vaultKey.toLowerCase())
                  );
                  const isUploadedLocally = Boolean(uploadedFiles[doc.id]);

                  return (
                    <div
                      key={doc.id}
                      className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div>
                        <span className="font-semibold text-white block">{doc.name}</span>
                        {isInVault && !isUploadedLocally ? (
                          <span className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5 font-bold">
                            ✓ Vault मध्ये आधीपासून उपलब्ध आहे (Upload ची गरज नाही)
                          </span>
                        ) : isUploadedLocally ? (
                          <span className="text-[10px] text-blue-400 flex items-center gap-1 mt-0.5">
                            ✓ फाईल निवडली: {uploadedFiles[doc.id].name}
                          </span>
                        ) : (
                          <span className="text-[10px] text-amber-400 block mt-0.5">
                            ⚠️ हे कागदपत्र Vault मध्ये नाही. कृपया खालील बटनाने अपलोड करा.
                          </span>
                        )}
                      </div>

                      {/* File Upload Button for this specific document */}
                      <div>
                        <input
                          type="file"
                          id={`file-${doc.id}`}
                          accept="image/*,application/pdf"
                          onChange={(e) =>
                            handleIndividualFileChange(
                              doc.id,
                              e.target.files ? e.target.files[0] : null
                            )
                          }
                          className="hidden"
                        />
                        <label
                          htmlFor={`file-${doc.id}`}
                          className={`cursor-pointer inline-block text-[11px] font-bold px-3 py-1.5 rounded-lg border transition ${
                            isInVault && !isUploadedLocally
                              ? "bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700"
                              : "bg-blue-600 hover:bg-blue-500 text-white border-blue-500 shadow-md shadow-blue-600/20"
                          }`}
                        >
                          {isInVault && !isUploadedLocally
                            ? "बदलायचे असल्यास निवडा"
                            : isUploadedLocally
                            ? "फाईल बदलली ✓"
                            : "Upload Document"}
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Note */}
            <div>
              <label className="block text-slate-400 mb-1">विशेष सूचना (पर्यायी)</label>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="उदा. नावाच्या स्पेलिंगमध्ये बदल हवा आहे..."
                rows={2}
                className="w-full bg-slate-950 border border-slate-700 p-2.5 rounded-xl text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            {/* Payment Details */}
            <div className="bg-slate-950 border border-blue-900/40 p-4 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-bold text-white">ऑनलाइन पेमेंट</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">₹{feeParam}</span>
              </div>
              <div className="bg-slate-900 border border-slate-800 p-2 rounded-xl text-center font-mono text-xs text-blue-300">
                UPI ID: <strong className="text-white">airavat@upi</strong>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">पेमेंट UTR / Reference नंबर</label>
                <input
                  type="text"
                  required
                  value={paymentUtr}
                  onChange={(e) => setPaymentUtr(e.target.value)}
                  placeholder="उदा. 423456789012"
                  className="w-full bg-slate-900 border border-slate-700 font-mono text-center p-2.5 rounded-xl text-amber-300 tracking-wider focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl text-sm transition shadow-xl shadow-blue-600/20"
            >
              {uploading ? "कागदपत्रे अपलोड व सबमिट होत आहे..." : "अर्ज पूर्ण करा व सबमिट करा →"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}

export default function ApplyPage() {
  return (
    <Suspense fallback={<div className="p-4 text-center text-xs text-white">Loading...</div>}>
      <ApplyForm />
    </Suspense>
  );
}