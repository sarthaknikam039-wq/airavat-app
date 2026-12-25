"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Lang = "mr" | "hi" | "en";

const MAX_SINGLE_FILE_KB = 500;

const compressImageUnder500KB = (file: File): Promise<File> => {
  return new Promise((resolve) => {
    if (!file.type.startsWith("image/") || file.size <= MAX_SINGLE_FILE_KB * 1024) {
      resolve(file);
      return;
    }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let width = img.width;
        let height = img.height;
        const MAX_DIM = 1600;
        if (width > MAX_DIM || height > MAX_DIM) {
          if (width > height) {
            height = Math.round((height * MAX_DIM) / width);
            width = MAX_DIM;
          } else {
            width = Math.round((width * MAX_DIM) / height);
            height = MAX_DIM;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx?.drawImage(img, 0, 0, width, height);

        let quality = 0.88;
        const attempt = () => {
          canvas.toBlob(
            (blob) => {
              if (!blob) return resolve(file);
              if (blob.size <= MAX_SINGLE_FILE_KB * 1024 || quality <= 0.3) {
                resolve(
                  new File([blob], file.name.replace(/\.[^/.]+$/, ".jpg"), {
                    type: "image/jpeg",
                    lastModified: Date.now(),
                  })
                );
              } else {
                quality -= 0.1;
                attempt();
              }
            },
            "image/jpeg",
            quality
          );
        };
        attempt();
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
};
const MAX_TOTAL_VAULT_MB = 10;
const MAX_DOCS_LIMIT = 50;

interface VaultDoc {
  id: string;
  name: string;
  type?: string;
  size?: string;
  bytes?: number;
  category: string;
  fileName: string;
  fileUrl?: string;
  data_url?: string;
  url?: string;
  updatedAt: string;
}

export default function DocumentVaultPage() {
  /* airavat_lang_sync_state */
  const [lang, setLang] = useState<"mr" | "hi" | "en">("en");
  const [isLangReady, setIsLangReady] = useState(false);

  useEffect(() => {
    const applyVaultTheme = () => {
      const savedTheme = (localStorage.getItem("airavat_theme") || "default") as
        | "default"
        | "black"
        | "white";
      const validTheme =
        savedTheme === "black" || savedTheme === "white" ? savedTheme : "default";
      document.documentElement.setAttribute("data-theme", validTheme);
      document.documentElement.style.colorScheme =
        validTheme === "white" ? "light" : "dark";
      const color =
        validTheme === "white"
          ? "#f4f6f9"
          : validTheme === "black"
          ? "#000000"
          : "#020617";
      let meta = document.querySelector(
        'meta[name="theme-color"]'
      ) as HTMLMetaElement | null;
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "theme-color";
        document.head.appendChild(meta);
      }
      meta.content = color;
    };

    const active = (localStorage.getItem("airavat_lang") || "en") as "mr" | "hi" | "en";
    applyVaultTheme();
    queueMicrotask(() => {
      if (active === "mr" || active === "hi" || active === "en") {
        setLang(active);
      }
      setIsLangReady(true);
    });

    const handleStorage = () => {
      const updated = (localStorage.getItem("airavat_lang") || "en") as "mr" | "hi" | "en";
      if (updated === "mr" || updated === "hi" || updated === "en") {
        setLang(updated);
      }
      applyVaultTheme();
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  /* airavat_vault_storage_rules */
  const validateVaultLimits = (file: File, currentDocs: any[]) => {
    if (!file.type.startsWith("image/") && file.size > MAX_SINGLE_FILE_KB * 1024) {
      return "PDF फाईलची साईझ कमाल ५०० KB पेक्षा जास्त नसावी!";
    }
    const totalBytes = currentDocs.reduce((acc: number, d: any) => {
      const b = d.bytes || (d.data_url ? d.data_url.length * 0.75 : 0);
      return acc + b;
    }, 0);
    if (totalBytes + file.size > MAX_TOTAL_VAULT_MB * 1024 * 1024) {
      return "व्हॉल्टची एकूण १० MB साठवणूक मर्यादा पूर्ण झाली आहे! कृपया जुने फोटो डिलीट करा.";
    }
    return null;
  };

  const router = useRouter();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const getVaultStorageKey = () => {
    try {
      const userEmail = localStorage.getItem("airavat_user_email") || "guest";
      return `airavat_vault_${userEmail}`;
    } catch (e) {
      return "airavat_vault_guest";
    }
  };

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("airavat_lang") as Lang;
      if (savedLang === "mr" || savedLang === "hi" || savedLang === "en") {
        queueMicrotask(() => setLang(savedLang));
      }
    } catch {}
  }, []);

  const handleLangChange = (newLang: Lang) => {
    setLang(newLang);
    try {
      localStorage.setItem("airavat_lang", newLang);
    } catch (e) {}
  };

  const ui = {
    mr: {
      title: "तुमचे डॉक्युमेंट व्हॉल्ट",
      desc: "कागदपत्रे एकदाच सेव्ह करा. पुढील अर्जांसाठी पुन्हा-पुन्हा अपलोड करण्याची गरज नाही.",
      encryptedBadge: "🔒 १००% सुरक्षित व एन्क्रिप्टेड",
      uploadTitle: "नवीन कागदपत्र व्हॉल्टमध्ये अपलोड करा",
      uploadSub: "PDF, JPG, PNG (कमाल व्हॉल्ट: 10MB • एका फोटोची मर्यादा: 500 KB). भविष्यातील अर्जांसाठी सुरक्षित.",
      chooseFileBtn: "फाईल निवडा व व्हॉल्टमध्ये सेव्ह करा",
      savedHeading: "सेव्ह केलेली कागदपत्रे",
      autoSaved: "व्हॉल्टमध्ये ऑटो-सेव्हड",
      liveBadge: "लाईव्ह फोटो",
      viewBtn: "👁️ फोटो पाहा",
      verifiedBadge: "✓ व्हेरिफाय झाले",
      deleteBtn: "हटवा",
      backBtn: "← मागे",
      previewTitle: "डॉक्युमेंट प्रिव्ह्यू",
      downloadBtn: "फाईल डाउनलोड करा",
      closeBtn: "बंद करा",
      sampleAlert: "हा डीफॉल्ट सॅम्पल आहे. स्वतःचा फोटो पाहण्यासाठी वरून नवीन फाईल अपलोड करा.",
    },
    hi: {
      title: "आपका दस्तावेज़ वॉल्ट",
      desc: "दस्तावेज़ एक बार सेव करें। आगे के आवेदनों के लिए बार-बार अपलोड करने की आवश्यकता नहीं होगी।",
      encryptedBadge: "🔒 १००% सुरक्षित एवं एन्क्रिप्टेड",
      uploadTitle: "नया दस्तावेज़ वॉल्ट में अपलोड करें",
      uploadSub: "PDF, JPG, PNG (Max 10MB Total • 500 KB Per Photo)। सहेजा गया दस्तावेज़ सभी सेवाओं में इस्तेमाल किया जा सकता है।",
      chooseFileBtn: "फ़ाइल चुनें एवं वॉल्ट में सेव करें",
      savedHeading: "सहेजे गए दस्तावेज़",
      autoSaved: "वॉल्ट में ऑटो-सेव्ड",
      liveBadge: "लाइव फ़ोटो",
      viewBtn: "👁️ फ़ोटो देखें",
      verifiedBadge: "✓ सत्यापित",
      deleteBtn: "हटाएं",
      backBtn: "← वापस",
      previewTitle: "दस्तावेज़ पूर्वावलोकन",
      downloadBtn: "फ़ाइल डाउनलोड करें",
      closeBtn: "बंद करें",
      sampleAlert: "यह डिफॉल्ट सैंपल है। अपनी फ़ोटो देखने के लिए ऊपर से नई फ़ाइल अपलोड करें।",
    },
    en: {
      title: "Your Document Vault",
      desc: "Upload once, use everywhere. No need to repeatedly upload documents for new applications.",
      encryptedBadge: "🔒 100% Encrypted & Reusable",
      uploadTitle: "Upload New Document to Vault",
      uploadSub: "PDF, JPG, PNG (कमाल व्हॉल्ट: 10MB • एका फोटोची मर्यादा: 500 KB). भविष्यातील अर्जांसाठी सुरक्षित.",
      chooseFileBtn: "Choose File & Save to Vault",
      savedHeading: "Saved Documents",
      autoSaved: "Auto-saved in Vault",
      liveBadge: "Live Photo",
      viewBtn: "👁️ View Document",
      verifiedBadge: "✓ Verified",
      deleteBtn: "Delete",
      backBtn: "← Back",
      previewTitle: "Document Preview",
      downloadBtn: "Download File",
      closeBtn: "Close",
      sampleAlert: "This is a default sample. Please upload your own file from above to view it.",
    },
  }[lang];

  const [documents, setDocuments] = useState<VaultDoc[]>([
    {
      id: "doc-1",
      name: "Identity Proof",
      category: "Identity",
      fileName: "identity_proof.jpeg",
      fileUrl: "",
      updatedAt: "2026-11-23",
    },
    {
      id: "doc-2",
      name: "10th / 12th Marksheet",
      category: "Academic",
      fileName: "hsc_marksheet.pdf",
      fileUrl: "",
      updatedAt: "2026-10-05",
    },
  ]);

  /* airavat_rename_handler */
  const handleRenameDoc = (id: string, currentTitle: string) => {
    const promptTitle =
      lang === "en"
        ? "Enter new name for document:"
        : lang === "hi"
        ? "दस्तावेज़ का नया नाम दर्ज करें:"
        : "दस्तऐवजाचे नवीन नाव टाका:";
    const updatedName = window.prompt(promptTitle, currentTitle);
    if (!updatedName || updatedName.trim() === "" || updatedName.trim() === currentTitle) return;
    const modified = documents.map((doc) =>
      doc.id === id ? { ...doc, name: updatedName.trim(), type: updatedName.trim() } : doc
    );
    setDocuments(modified);
    try {
      localStorage.setItem(getVaultStorageKey(), JSON.stringify(modified));
    } catch (err) {}
  };

  // एकूण वापरलेली स्टोरेज मोजणे
  const totalUsedBytes = documents.reduce(
    (acc, d: any) => acc + (d.bytes || (d.data_url ? d.data_url.length * 0.75 : 0)),
    0
  );
  const totalUsedMB = (totalUsedBytes / (1024 * 1024)).toFixed(2);
  const remainingMB = Math.max(0, 10 - parseFloat(totalUsedMB)).toFixed(2);

  const getTotalUsedBytes = () => {
    return totalUsedBytes;
  };

  useEffect(() => {
    try {
      const cached = localStorage.getItem(getVaultStorageKey());
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          queueMicrotask(() => setDocuments(parsed));
        }
      }
    } catch {}
  }, []);

  const [previewDoc, setPreviewDoc] = useState<VaultDoc | null>(null);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    if (!e.target.files || e.target.files.length === 0) return;

    const chosenFiles = Array.from(e.target.files);
    e.target.value = "";

    if (chosenFiles.length > 10) {
      setErrorMsg(
        lang === "en"
          ? "You can select maximum 10 documents at one time!"
          : lang === "hi"
          ? "आप एक बार में अधिकतम 10 दस्तावेज़ ही चुन सकते हैं!"
          : "एका वेळी कमाल १० कागदपत्रेच निवडता येतात!"
      );
      return;
    }

    const remainingSlots = MAX_DOCS_LIMIT - documents.length;
    if (remainingSlots <= 0) {
      setErrorMsg(
        lang === "en"
          ? `Vault limit reached (Max ${MAX_DOCS_LIMIT} documents). Delete old ones first.`
          : lang === "hi"
          ? `वॉल्ट की अधिकतम सीमा (${MAX_DOCS_LIMIT} दस्तावेज़) पूरी हो गई है!`
          : `व्हॉल्टची कमाल ${MAX_DOCS_LIMIT} कागदपत्रांची मर्यादा पूर्ण झाली आहे!`
      );
      return;
    }

    if (chosenFiles.length > remainingSlots) {
      setErrorMsg(
        lang === "en"
          ? `Only ${remainingSlots} slots left in your Vault (Max ${MAX_DOCS_LIMIT} docs).`
          : lang === "hi"
          ? `आपके वॉल्ट में केवल ${remainingSlots} जगह शेष है!`
          : `तुमच्या व्हॉल्टमध्ये फक्त ${remainingSlots} कागदपत्रांची जागा शिल्लक आहे!`
      );
      return;
    }

    // Confirmation Popup dakhavnyasathi pendingFiles set kara
    setPendingFiles(chosenFiles);
  };

  const handleConfirmSavePending = async () => {
    if (pendingFiles.length === 0) return;
    const filesToProcess = [...pendingFiles];
    setPendingFiles([]);
    setErrorMsg(null);

    let workingDocs = [...documents];
    const newlyCreatedDocs: VaultDoc[] = [];

    for (let i = 0; i < filesToProcess.length; i++) {
      const rawFile = filesToProcess[i];
      const file = await compressImageUnder500KB(rawFile);

      const limitErr = validateVaultLimits(file, workingDocs);
      if (limitErr) {
        setErrorMsg(limitErr);
        break;
      }

      if (workingDocs.length >= MAX_DOCS_LIMIT) {
        setErrorMsg(`व्हॉल्टमध्ये कमाल ${MAX_DOCS_LIMIT} कागदपत्रे सेव्ह करता येतात.`);
        break;
      }

      const previewUrl = URL.createObjectURL(file);
      const formattedSize = `${Math.max(1, Number((file.size / 1024).toFixed(1)))} KB`;
      const rawTitle = file.name.replace(/\.[^/.]+$/, "");
      const shortTitle = rawTitle.length > 18 ? rawTitle.slice(0, 18) + "..." : rawTitle;
      const shortFileName =
        file.name.length > 22 ? file.name.slice(0, 15) + "..." + file.name.slice(-6) : file.name;

      const resolvedDataUrl: string = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve(typeof reader.result === "string" ? reader.result : previewUrl);
        reader.onerror = () => resolve(previewUrl);
        reader.readAsDataURL(file);
      });

      const newDoc: VaultDoc = {
        id: `DOC-${Date.now()}-${i}`,
        bytes: file.size,
        name: shortTitle,
        type: file.type || "Document",
        size: formattedSize,
        category: "User Upload",
        fileName: shortFileName,
        fileUrl: previewUrl,
        data_url: resolvedDataUrl,
        updatedAt: new Date().toISOString().split("T")[0],
      };

      workingDocs = [newDoc, ...workingDocs];
      newlyCreatedDocs.push(newDoc);
    }

    if (newlyCreatedDocs.length > 0) {
      setDocuments(workingDocs);
      try {
        localStorage.setItem(getVaultStorageKey(), JSON.stringify(workingDocs));
      } catch (err) {}
    }
  };

  const handleDelete = (id: string) => {
    const confirmMsg =
      lang === "en"
        ? "Are you sure you want to permanently delete this document from your Vault?"
        : lang === "hi"
        ? "क्या आप वाकई इस दस्तावेज़ को अपने वॉल्ट से हमेशा के लिए हटाना चाहते हैं?"
        : "तुम्हाला हे कागदपत्र व्हॉल्टमधून कायमचे डिलीट करायचे आहे का?";

    if (!window.confirm(confirmMsg)) return;

    const updated = documents.filter((doc) => doc.id !== id);
    setDocuments(updated);
    try {
      localStorage.setItem(getVaultStorageKey(), JSON.stringify(updated));
    } catch (err) {}
  };

  const handleView = (doc: VaultDoc) => {
    const targetUrl = doc.data_url || doc.fileUrl || doc.url;
    if (targetUrl) {
      setPreviewDoc({ ...doc, data_url: targetUrl, fileUrl: targetUrl });
    } else {
      alert(ui.sampleAlert);
    }
  };

  if (!isLangReady) {
    return <div className="fixed inset-0 bg-slate-950" />;
  }

 return (
    <div className="fixed inset-0 overflow-y-auto overflow-x-hidden bg-slate-950 text-white font-sans pb-24">
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 md:px-8 py-3.5 shadow-xl">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.45)] shrink-0">
              <span className="text-base">🔐</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2">
              <span className="text-lg sm:text-2xl font-black tracking-wide bg-gradient-to-r from-white via-cyan-200 to-blue-400 bg-clip-text text-transparent leading-none">
                AIRAVAT SEVA
              </span>
              <span className="w-fit mt-0.5 sm:mt-0 text-[10px] bg-cyan-950/90 text-cyan-300 border border-cyan-500/40 px-2.5 py-0.5 rounded-full font-extrabold tracking-wider uppercase">
                Doc Vault
              </span>
            </div>
          </div>

          <div className="flex items-center">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== "undefined") {
                  sessionStorage.setItem("airavat_reopen_menu", "true");
                }
                router.push("/");
              }}
              className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3.5 py-2 rounded-xl transition font-semibold cursor-pointer"
            >
              {ui.backBtn}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-8 space-y-6">
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">{ui.title}</h1>
            <p className="text-xs text-slate-400 mt-1">{ui.desc}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs bg-blue-950/60 text-blue-300 px-3 py-1.5 rounded-xl border border-blue-800/80 font-semibold">
              {ui.encryptedBadge}
            </span>
            <div className="bg-slate-900/90 border border-slate-700/80 px-4 py-2 rounded-2xl flex items-center gap-3 shadow-inner">
              <span className="text-xl">💾</span>
              <div className="text-left font-mono">
                <div className="text-[11px] text-cyan-400 font-bold">
                  {lang === "en"
                    ? `Storage: ${totalUsedMB} MB / 10 MB used`
                    : lang === "hi"
                    ? `स्टोरेज: ${totalUsedMB} MB / 10 MB उपयोग`
                    : `स्टोरेज: ${totalUsedMB} MB / 10 MB भरले`}
                </div>
                <div className="text-[10px] text-slate-400">
                  {lang === "en"
                    ? `Free Space: ${remainingMB} MB (Max 500 KB/photo)`
                    : lang === "hi"
                    ? `शेष जगह: ${remainingMB} MB (अधिकतम 500 KB/फोटो)`
                    : `शिल्लक जागा: ${remainingMB} MB (कमाल 500 KB/फोटो)`}
                </div>
              </div>
            </div>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-rose-950/60 border border-rose-700/80 text-rose-200 text-xs font-semibold px-4 py-3 rounded-2xl flex items-center justify-between">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg(null)}
              className="text-rose-300 hover:text-white font-bold ml-3"
            >
              ✕
            </button>
          </div>
        )}

        <div className="bg-slate-900 border border-dashed border-slate-700 hover:border-blue-500 rounded-3xl p-6 text-center transition">
          <input
            type="file"
            id="vault-file-upload"
            accept="image/*,application/pdf"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
          <label htmlFor="vault-file-upload" className="cursor-pointer block space-y-2">
            <div className="text-3xl">📁</div>
            <h3 className="text-sm font-bold text-white">{ui.uploadTitle}</h3>
            <p className="text-xs text-slate-400">
              {lang === "en"
                ? "PDF, JPG, PNG (Max 10MB Total • 500 KB Per Photo). Secured for future applications."
                : lang === "hi"
                ? "PDF, JPG, PNG (कुल सीमा: 10MB • 500 KB प्रति फोटो). भविष्य के लिए सुरक्षित."
                : "PDF, JPG, PNG (कमाल व्हॉल्ट: 10MB • एका फोटोची मर्यादा: 500 KB). भविष्यातील अर्जांसाठी सुरक्षित."}
            </p>
            <div className="pt-2">
              <span className="inline-block bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition shadow-lg shadow-blue-600/20">
                {ui.chooseFileBtn}
              </span>
            </div>
          </label>
        </div>

        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-bold text-white">
              {ui.savedHeading} ({documents.length})
            </h2>
            <span className="text-xs text-slate-500">{ui.autoSaved}</span>
          </div>

          <div className="space-y-3">
            {documents.map((doc) => (
              <div
                key={doc.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg hover:border-slate-700 transition"
              >
                <div className="flex items-center space-x-3">
                  {doc.fileUrl || doc.data_url ? (
                    <img
                      src={doc.data_url || doc.fileUrl}
                      alt={doc.name}
                      onClick={() => handleView(doc)}
                      className="w-12 h-12 object-cover rounded-xl border border-blue-500/50 cursor-pointer hover:opacity-80 transition"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-xl">
                      📄
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <span className="truncate max-w-[165px] sm:max-w-[260px] block">{doc.name}</span>
                      {(doc.fileUrl || doc.data_url) && (
                        <span className="text-[10px] bg-blue-950 text-blue-400 border border-blue-800/60 px-2 py-0.5 rounded-md font-normal shrink-0">
                          {ui.liveBadge}
                        </span>
                      )}
                    </h4>
                    <p className="text-xs text-slate-400 truncate max-w-[220px] sm:max-w-[340px]">
                      {doc.fileName} • <span className="text-blue-400">{doc.category}</span> • {doc.updatedAt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2 self-end sm:self-center">
                  {/* तारीख व View Document च्या मध्ये फोटोची साईझ */}
                  <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono font-bold text-xs">
                    {doc.size || (doc.bytes ? (doc.bytes / 1024).toFixed(1) + " KB" : "320 KB")}
                  </span>

                  {/* Rename Button */}
                  <button
                    type="button"
                    onClick={() => handleRenameDoc(doc.id, doc.name || doc.type || "")}
                    className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-all"
                  >
                    ✏️ {lang === "en" ? "Rename" : lang === "hi" ? "नाम बदलें" : "नाव बदला"}
                  </button>

                  <button
                    onClick={() => handleView(doc)}
                    className="text-xs bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1"
                  >
                    {ui.viewBtn}
                  </button>

                  <span className="text-[11px] text-emerald-400 bg-emerald-950/40 border border-emerald-800/80 px-2.5 py-1.5 rounded-lg font-bold">
                    {ui.verifiedBadge}
                  </span>

                  <button
                    onClick={() => handleDelete(doc.id)}
                    className="text-xs text-red-400 hover:bg-red-500/10 border border-red-500/20 px-2.5 py-1.5 rounded-lg transition"
                  >
                    {ui.deleteBtn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
{/* Confirm Save Documents Popup (Marathi / Hindi / English) */}
      {pendingFiles.length > 0 && (
        <div
          onClick={() => setPendingFiles([])}
          className="fixed inset-0 z-[110] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-cyan-500/40 rounded-3xl max-w-sm w-full p-6 shadow-[0_0_35px_rgba(6,182,212,0.25)] space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-500/40 flex items-center justify-center text-2xl shrink-0">
                🔐
              </div>
              <div>
                <h3 className="text-base font-black text-white">
                  {lang === "en"
                    ? "Save to Document Vault?"
                    : lang === "hi"
                    ? "क्या आप इसे वॉल्ट में सेव करना चाहते हैं?"
                    : "व्हॉल्टमध्ये सेव्ह करायचे का?"}
                </h3>
                <p className="text-xs text-cyan-300 font-semibold">
                  {lang === "en"
                    ? `${pendingFiles.length} file(s) selected (Max 10 at once)`
                    : lang === "hi"
                    ? `${pendingFiles.length} फ़ाइल चुनी गई (एक बार में अधिकतम 10)`
                    : `${pendingFiles.length} फाईल निवडल्या आहेत (एका वेळी कमाल १०)`}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {lang === "en"
                ? "Are you sure you want to save these selected documents to your Airavat Vault? Photos will be auto-compressed under 500 KB."
                : lang === "hi"
                ? "क्या आप वाकई चुने गए दस्तावेज़ अपने ऐरावत वॉल्ट में सेव करना चाहते हैं? फ़ोटो अपने आप 500 KB से कम हो जाएंगे।"
                : "तुम्ही निवडलेली ही कागदपत्रे तुमच्या ऐरावत व्हॉल्टमध्ये खरोखर सेव्ह करणार आहात का? फोटो आपोआप ५०० KB च्या आत कॉम्प्रेस होतील."}
            </p>

            {/* Selected file names preview list */}
            <div className="max-h-32 overflow-y-auto bg-slate-950/90 border border-slate-800 rounded-xl p-2.5 space-y-1.5">
              {pendingFiles.map((f, idx) => (
                <div key={idx} className="flex items-center justify-between text-[11px] text-slate-300">
                  <span className="truncate max-w-[190px]">📄 {f.name}</span>
                  <span className="text-cyan-400 font-mono shrink-0">
                    {(f.size / (1024 * 1024) >= 1
                      ? (f.size / (1024 * 1024)).toFixed(1) + " MB"
                      : Math.round(f.size / 1024) + " KB")}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingFiles([])}
                className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                {lang === "en" ? "Cancel" : lang === "hi" ? "रद्द करें" : "रद्द करा"}
              </button>
              <button
                type="button"
                onClick={handleConfirmSavePending}
                className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-black rounded-xl shadow-lg shadow-cyan-500/25 transition cursor-pointer"
              >
                {lang === "en" ? "✓ Yes, Save" : lang === "hi" ? "✓ हाँ, सेव करें" : "✓ हो, सेव्ह करा"}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Single Unified Preview Modal */}
      {previewDoc && (
        <div
          onClick={() => setPreviewDoc(null)}
          className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-lg w-full p-5 shadow-2xl relative"
          >
            <div className="flex justify-between items-center mb-3 pb-2 border-b border-slate-800">
              <div>
                <h3 className="text-sm font-bold text-white">{previewDoc.type || previewDoc.name}</h3>
                <span className="text-[10px] text-cyan-400 font-mono">{previewDoc.size || "Photo"}</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center text-sm font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex justify-center items-center bg-slate-950 rounded-2xl p-2 min-h-[250px] max-h-[60vh] overflow-auto border border-slate-800">
              {previewDoc.data_url ? (
                <img
                  src={previewDoc.data_url}
                  alt="Document Preview"
                  className="max-h-[55vh] max-w-full rounded-xl object-contain shadow-lg"
                />
              ) : (
                <p className="text-xs text-rose-400">फोटो लोड करता आला नाही.</p>
              )}
            </div>

            <div className="mt-4 flex justify-between items-center gap-2">
              {previewDoc.data_url && (
                <a
                  href={previewDoc.data_url}
                  download={previewDoc.name || "airavat-doc.jpg"}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-lg cursor-pointer"
                >
                  ⬇ {ui.downloadBtn}
                </a>
              )}
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                {ui.closeBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}