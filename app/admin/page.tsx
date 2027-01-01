'use client';
/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';

import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://rczigueskhwrysjuhjsl.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjemlndWVza2h3cnlzanVoanNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTUyNTY1NjksImV4cCI6MjExMDgzMjU2OX0.InH1gXQuuq3mlPS7QQ-2I_2vPKKAMs_wnvjFSggx9nk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
interface ApplicationItem {
  id: string;
  applicantName: string;
  mobile: string;
  serviceId: string;
  serviceName: string;
  gender: string;
  category: string;
  govtFee: number;
  serviceFee: number;
  totalFee: number;
  utr: string;
  paymentProof?: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Rejected';
  rejectionReason?: string;
  createdAt: string;
  docs: any[];
  additionalDocs?: any[];
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'admin';
  text: string;
  time: string;
  date: string;
}

interface UserChatAccount {
  name: string;
  email: string;
  mobile?: string;
  messages: ChatMessage[];
}

function AdminConsole() {
  const [isClientMounted, setIsClientMounted] = useState(false);
  useEffect(() => {
    queueMicrotask(() => setIsClientMounted(true));
  }, []);

  const [activeTab, setActiveTab] = useState<'applications' | 'users' | 'support'>('applications');
  
  // User Management Interactive State
  const [selectedUserEmail, setSelectedUserEmail] = useState<string | null>(null);
  const [userAppFilter, setUserAppFilter] = useState<'All' | 'Pending' | 'In Progress' | 'Completed'>('All');
  // नवीन सर्च, सेंटर मॉडेल आणि स्टेटस फिल्टर स्टेट्स
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userCurrentPage, setUserCurrentPage] = useState<number>(1);
  const USERS_PER_PAGE = 20;
  const [selectedCustomerModal, setSelectedCustomerModal] = useState<any | null>(null);

  useEffect(() => {
    queueMicrotask(() => setUserCurrentPage(1));
  }, [userSearchQuery]);
  const [activeFormFilter, setActiveFormFilter] = useState<'all' | 'pending' | 'progress' | 'completed' | 'rejected'>('all');
  const [isAdminEditingCustomerName, setIsAdminEditingCustomerName] = useState(false);
  const [adminCustomerNameInput, setAdminCustomerNameInput] = useState('');

  // Official Receipt Generator (Master Unified Format)
  const downloadAdminCopyReceipt = (appData: any) => {
    if (!appData) return;
    const reqId = appData.id || appData.req_code || 'ARV-2026';
    const appName = appData.applicantName || appData.applicant_name || 'Customer';
    const mob = appData.mobile || '-';
    const srv = appData.serviceName || appData.service_name || '-';
    const gen = String(appData.gender || appData.details?.gender || 'male').toLowerCase();
    const cat = String(appData.category || appData.details?.category || 'obc').toLowerCase();
    const gFee = appData.govtFee ?? (appData.govt_fee ?? '0');
    const aFee = appData.serviceFee ?? (appData.service_fee ?? '10');
    const tot = String(appData.totalFee || '').replace(/[^0-9]/g, '') || (Number(gFee) + Number(aFee));
    const utr = appData.utr || '-';
    const subDate = appData.date || new Date().toLocaleString('en-IN');

    const receiptHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>AIRAVAT SEVA Receipt - ${reqId}</title><style>body{font-family:system-ui,-apple-system,sans-serif;padding:30px;background:#f8fafc;color:#0f172a}.card{max-width:550px;margin:auto;background:#fff;padding:28px;border-radius:16px;border:1px solid #e2e8f0;box-shadow:0 4px 6px -1px rgba(0,0,0,0.08)}h2{color:#0284c7;margin:0 0 4px 0;font-size:22px}.subtitle{color:#64748b;font-size:12px;margin-bottom:20px;border-bottom:1px solid #f1f5f9;padding-bottom:12px}.row{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #f8fafc;font-size:13px}.row span{color:#64748b}.row b{color:#0f172a;font-weight:600}.total{font-size:15px;font-weight:bold;color:#0f172a;border-top:2px solid #0f172a;margin-top:14px;padding-top:12px}.total b{color:#10b981;font-size:17px}.footer-note{margin-top:22px;text-align:center;font-size:11px;color:#94a3b8}</style></head><body><div class="card"><h2>AIRAVAT SEVA</h2><div class="subtitle">AIRAVAT SEVA - Official Receipt</div><div class="row"><span>Application ID:</span><b>${reqId}</b></div><div class="row"><span>Applicant Name:</span><b>${appName}</b></div><div class="row"><span>Mobile Number:</span><b>${mob}</b></div><div class="row"><span>Service:</span><b>${srv}</b></div><div class="row"><span>Gender & Category:</span><b>${gen} (${cat})</b></div><div class="row"><span>12-Digit UTR:</span><b>${utr}</b></div><div class="row"><span>Govt Fee:</span><b>Rs. ${gFee}</b></div><div class="row"><span>AIRAVAT Fee:</span><b>Rs. ${aFee}</b></div><div class="row total"><span>Total Paid:</span><b>Rs. ${tot}</b></div><div class="row"><span>Submission Date:</span><b>${subDate}</b></div><div class="footer-note">This is an official digital receipt. No signature required.</div></div><script>window.print();</script></body></html>`;

    const blob = new Blob([receiptHtml], { type: 'text/html;charset=utf-8' });
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = `${reqId}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(u);
  };

  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [chatSearch, setChatSearch] = useState<string>('');

  const [currentPage, setCurrentPage] = useState<number>(1);
  const ITEMS_PER_PAGE = 20;

  useEffect(() => {
    queueMicrotask(() => setCurrentPage(1));
  }, [filterStatus, searchQuery]);

  const [applications, setApplications] = useState<ApplicationItem[]>([]);
  const [dbProfiles, setDbProfiles] = useState<any[]>([]);
  const [selectedApp, setSelectedApp] = useState<ApplicationItem | null>(null);
  const [docPreviewModal, setDocPreviewModal] = useState<{ name: string; url: string } | null>(null);

  const [chatAccounts, setChatAccounts] = useState<{ [email: string]: UserChatAccount }>({});
  const [activeChatEmail, setActiveChatEmail] = useState<string>('');
  const [adminReplyText, setAdminReplyText] = useState<string>('');
  const [showDeleteMenu, setShowDeleteMenu] = useState<boolean>(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState<boolean>(false);
  const [selectedMsgIdToDelete, setSelectedMsgIdToDelete] = useState<string | null>(null);
  

 const loadAdminData = async () => {
    try {
      // थेट क्लाउड सुपबेस (Supabase) मधून सर्व युझर्सचे रिअल अर्ज खेचणे
      const { data: dbApps, error } = await (supabase as any)
        .from('applications')
        .select(
          'id, req_code, applicant_name, user_name, mobile, mobile_number, phone_number, contact, user_email, applicant_email, service_name, category, gender, govt_fee, service_fee, airavat_fee, total_fee, utr, payment_proof, docs, documents, uploaded_docs, additional_docs, admin_delivery_docs, status, rejection_reason, is_refunded, refund_amount, created_at, details'
        )
        .order('id', { ascending: false });

      if (error) {
        console.error('Supabase fetch applications error:', error);
        return;
      }

      if (Array.isArray(dbApps)) {
        const formatted = dbApps.map((item: any) => {
          const rawId = String(item.id || '');
          const reqCode = item.req_code || item.requestCode || '';
          const displayId = reqCode || (rawId.startsWith('ARV-') ? rawId : `ARV-${rawId}`);

          const det = item.details || {};

          const normalizeDocList = (raw: any): any[] => {
            let list = raw;
            if (typeof list === 'string') {
              try { list = JSON.parse(list); } catch { return []; }
            }
            if (!Array.isArray(list)) return [];
            return list
              .map((d: any) => {
                if (typeof d === 'string') return { name: d.split('/').pop() || 'Document', url: d };
                if (!d || typeof d !== 'object') return null;
                const url = d.url || d.secure_url || d.file_url || d.data_url || '';
                const name = d.name || d.fileName || d.docName || 'Document';
                return { ...d, name, url };
              })
              .filter(Boolean);
          };

          const normalizeDocListWithStorage = (raw: any): any[] => {
            const baseList = normalizeDocList(raw);
            return baseList.map((d: any) => {
              if (d.url) return d;
              const storagePath = d.path || d.file_path || d.storagePath || '';
              if (storagePath && (supabase as any)?.storage) {
                const { data } = (supabase as any).storage.from('documents').getPublicUrl(storagePath);
                if (data?.publicUrl) {
                  return { ...d, url: data.publicUrl };
                }
              }
              return d;
            });
          };

          let extractedDocs: any[] = [];
          for (const candidate of [
            item.documents,
            item.docs,
            item.uploaded_docs,
            item.files,
            item.attachments,
            det.documents,
            det.docs,
            det.uploaded_docs,
            det.files,
            det.attachments
          ]) {
            const parsed = normalizeDocListWithStorage(candidate);
            if (parsed.length > 0) {
              extractedDocs = parsed;
              break;
            }
          }

          const rawAdditional =
  item.additional_docs ??
  item.additionalDocs ??
  det.additional_docs ??
  det.additionalDocs ??
  [];

const extractedAdditionalDocs = normalizeDocListWithStorage(rawAdditional)
  .filter((additionalDoc: any) => {
    const additionalUrl = String(additionalDoc?.url || '').trim();
    const additionalName = String(
      additionalDoc?.name || additionalDoc?.fileName || ''
    ).trim().toLowerCase();

    return !extractedDocs.some((originalDoc: any) => {
      const originalUrl = String(originalDoc?.url || '').trim();
      const originalName = String(
        originalDoc?.name || originalDoc?.fileName || ''
      ).trim().toLowerCase();

      if (additionalUrl && originalUrl) {
        return additionalUrl === originalUrl;
      }

      if (!additionalUrl && !originalUrl && additionalName && originalName) {
        return additionalName === originalName;
      }

      return false;
    });
  });

          // Fees Calculation (Govt fee 0 hou naye mhanun)
          const sFeeVal = Number(item.service_fee !== undefined && item.service_fee !== null ? item.service_fee : (item.airavat_fee ?? (det.serviceFee ?? 100)));
          const tFeeRaw = item.total_fee ? String(item.total_fee).replace(/[^0-9]/g, '') : '';
          const tFeeVal = Number(tFeeRaw) || (Number(item.govt_fee || 0) + sFeeVal);

          let gFeeVal = Number(item.govt_fee !== undefined && item.govt_fee !== null ? item.govt_fee : (det.govtFee ?? 0));
          if (gFeeVal === 0 && tFeeVal > sFeeVal) {
            gFeeVal = tFeeVal - sFeeVal;
          }

          return {
            id: displayId,
            dbId: item.id,
            req_code: reqCode || (rawId.startsWith('ARV-') ? rawId : ''),
            admin_delivery_docs: normalizeDocList(
              item.admin_delivery_docs ?? det.adminDeliveryDocs ?? []
            ),
           applicantName:
  item.applicant_name ||
  item.applicantName ||
  item.user_name ||
  det.applicant_name ||
  det.applicantName ||
  det.fullName ||
  det.full_name ||
  'Customer',

serviceName: item.service_name || item.serviceName || '-',

mobile:
  item.mobile ||
  item.mobile_number ||
  item.phone_number ||
  item.contact ||
  det.mobile ||
  det.mobile_number ||
  det.phone_number ||
  det.phone ||
  '-',
            email: item.user_email || item.applicant_email || '',
            category: item.category || det.category || 'obc',
            gender: item.gender || det.gender || 'male',
            govtFee: String(gFeeVal),
            serviceFee: String(sFeeVal),
            totalFee: `₹${tFeeVal}`,
            utr: item.utr || det.utr || '-',
            paymentProof: item.payment_proof || det.paymentProof || '',
            docs: extractedDocs,
            documents: extractedDocs,
            additionalDocs: extractedAdditionalDocs,
            additional_docs: extractedAdditionalDocs,
            status: (!item.status || item.status === 'Pending Verification' || item.status === 'Submitted') ? 'Pending' : item.status,
            rejectionReason: item.rejection_reason || '',
            isRefunded: (() => {
              if (item.is_refunded !== undefined && item.is_refunded !== null) return Boolean(item.is_refunded);
              if (typeof window !== 'undefined') {
                return localStorage.getItem(`REFUND_${displayId}`) === 'yes';
              }
              return false;
            })(),
            refundAmount: (() => {
              if (Number(item.refund_amount) > 0) return Number(item.refund_amount);
              if (typeof window !== 'undefined') {
                return Number(localStorage.getItem(`REFUND_AMT_${displayId}`) || 0);
              }
              return 0;
            })(),
            date: item.created_at ? new Date(item.created_at).toLocaleString('en-IN') : '-',
            createdAt: item.created_at || new Date().toISOString(),
            details: det
          } as any;
        });

        setApplications((prev: any[]) => {
          if (!Array.isArray(prev) || prev.length === 0) return formatted as any;
          return formatted.map((nextRow: any) => {
            const oldRow = prev.find(
              (p: any) =>
                (p?.dbId !== undefined && nextRow?.dbId !== undefined && String(p.dbId) === String(nextRow.dbId)) ||
                String(p?.id) === String(nextRow?.id) ||
                (p?.req_code && nextRow?.req_code && String(p.req_code) === String(nextRow.req_code))
            );
            const nextDocs = Array.isArray(nextRow?.admin_delivery_docs) ? nextRow.admin_delivery_docs : [];
            const prevDocs = Array.isArray(oldRow?.admin_delivery_docs) ? oldRow.admin_delivery_docs : [];
            return {
              ...nextRow,
              admin_delivery_docs: nextDocs.length > 0 ? nextDocs : prevDocs
            };
          }) as any;
        });
      }

      // नवीन लॉगिन झालेल्या सर्व युझर्सचे प्रोफाईल आणणे
      const { data: profList } = await (supabase as any)
        .from('profiles')
        .select('id, email, full_name, mobile, created_at');
      if (Array.isArray(profList)) {
        setDbProfiles(profList);
      }
    } catch (err) {
      console.error('loadAdminData error:', err);
    }
  };
useEffect(() => {
  let refreshTimer: ReturnType<typeof setTimeout> | null = null;
  let refreshInFlight = false;
  let refreshRequested = false;
  let isMounted = true;

  const runAdminRefresh = async () => {
    if (!isMounted) return;

    if (refreshInFlight) {
      refreshRequested = true;
      return;
    }

    refreshInFlight = true;

    try {
      await loadAdminData();
    } catch (err) {
      console.error('ADMIN_REALTIME_REFRESH_ERROR:', err);
    } finally {
      refreshInFlight = false;

      if (isMounted && refreshRequested) {
        refreshRequested = false;
        scheduleAdminRefresh();
      }
    }
  };

  const scheduleAdminRefresh = () => {
    if (!isMounted) return;

    if (refreshTimer) {
      clearTimeout(refreshTimer);
    }

    refreshTimer = setTimeout(() => {
      refreshTimer = null;
      void runAdminRefresh();
    }, 800);
  };

  void runAdminRefresh();

  const appChannel = (supabase as any)
    .channel('realtime_applications_sync')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'applications'
      },
      () => {
        scheduleAdminRefresh();
      }
    )
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'profiles'
      },
      (payload: any) => {
        scheduleAdminRefresh();

        if (payload?.new?.email) {
          setSelectedCustomerModal((prev: any) => {
            if (
              prev &&
              (prev.email || '').toLowerCase() ===
                String(payload.new.email).toLowerCase()
            ) {
              return { ...prev, ...payload.new };
            }

            return prev;
          });
        }
      }
    )
    .subscribe((status: string) => {
      console.log('AIRAVAT ADMIN REALTIME STATUS:', status);
    });

  return () => {
    isMounted = false;

    if (refreshTimer) {
      clearTimeout(refreshTimer);
    }

    (supabase as any).removeChannel(appChannel);
  };
}, []);

  const [rejectModalAppId, setRejectModalAppId] = useState<string | null>(null);
  const [customRejectReason, setCustomRejectReason] = useState<string>('');
  const [rejectRefundChoice, setRejectRefundChoice] = useState<'yes' | 'no' | null>(null);
  const [rejectStep, setRejectStep] = useState<'refund' | 'reason'>('refund');
  const [completedStep, setCompletedStep] = useState<'confirm' | 'done'>('confirm');
  const [statusConfirmModal, setStatusConfirmModal] = useState<{
    appId: string;
    newStatus: 'In Progress' | 'Completed';
    applicantName: string;
  } | null>(null);

  const parseAppFee = (appObj: any): number =>
    Number(String(appObj?.totalFee ?? appObj?.total_fee ?? '0').replace(/[^0-9.]/g, '')) || 0;

const updateStatusWithReason = async (
  id: any,
  newStatus: ApplicationItem['status'],
  reason: string = '',
  meta?: { isRefunded?: boolean; refundAmount?: number }
) => {
    const targetId = String(id || '');
    if (!targetId) return;

    // १. UI मध्ये तात्काळ अपडेट दाखवणे
    const updated = applications.map((a: any) => {
      if (String(a.id) === targetId || String(a.dbId) === targetId) {
        return {
          ...a,
          status: newStatus,
          rejectionReason: newStatus === 'Rejected' ? reason : undefined
        };
      }
      return a;
    });

    setApplications((prev: any[]) =>
      prev.map((a: any) => {
        if (String(a.id) === targetId || String(a.dbId) === targetId) {
          return {
            ...a,
            status: newStatus,
            rejectionReason: newStatus === 'Rejected' ? reason : undefined,
            admin_delivery_docs: a.admin_delivery_docs ?? []
          };
        }
        return a;
      }) as any
    );

    if (selectedApp && (String(selectedApp.id) === targetId || String((selectedApp as any).dbId) === targetId)) {
      setSelectedApp((prev: any) =>
        prev
          ? {
              ...prev,
              status: newStatus,
              rejectionReason: newStatus === 'Rejected' ? reason : undefined,
              admin_delivery_docs: prev.admin_delivery_docs ?? []
            }
          : prev
      );
    }

    // २. लोकल स्टेटस सुरक्षित ठेवणे
    const pureNum = targetId.replace(/[^0-9]/g, '');
    if (typeof window !== 'undefined') {
      localStorage.setItem(`STATUS_${targetId}`, newStatus);
      if (pureNum) {
        localStorage.setItem(`STATUS_${pureNum}`, newStatus);
        localStorage.setItem(`STATUS_ARV-${pureNum}`, newStatus);
      }
    }

    // ३. Supabase Database मध्ये थेट अचूक रो अपडेट करणे (Live Alert + Safe Fallback)
    try {
      const targetApp: any = applications.find((a: any) => String(a.id) === targetId || String(a.dbId) === targetId);
      const exactDbId = targetApp?.dbId || (pureNum ? Number(pureNum) : null);

      
      const feeVal = parseAppFee(targetApp);
      const isRefunded = Boolean(meta?.isRefunded);
      const refundAmount = isRefunded ? (meta?.refundAmount ?? feeVal) : 0;

      if (typeof window !== 'undefined') {
        localStorage.setItem(`REFUND_${targetId}`, isRefunded ? 'yes' : 'no');
        localStorage.setItem(`REFUND_AMT_${targetId}`, String(refundAmount));
      }

      setApplications((prev: any[]) =>
        prev.map((a: any) =>
          String(a.id) === targetId || String(a.dbId) === targetId
            ? {
                ...a,
                status: newStatus,
                rejectionReason: newStatus === 'Rejected' ? reason : undefined,
                isRefunded,
                is_refunded: isRefunded,
                refundAmount,
                refund_amount: refundAmount
              }
            : a
        ) as any
      );

      const updateData: any = {
        status: newStatus,
        updated_at: new Date().toISOString(),
        is_refunded: isRefunded,
        refund_amount: refundAmount
      };
      if (newStatus === 'Rejected') {
        updateData.rejection_reason = reason;
      }

      let dbError: any = null;

      if (exactDbId) {
        const { error: err1 } = await (supabase as any)
          .from('applications')
          .update(updateData)
          .eq('id', exactDbId);

        if (err1) {
          console.error("Direct update error, trying status-only:", err1);
          const { error: errFallback } = await (supabase as any)
            .from('applications')
            .update({ status: newStatus, updated_at: new Date().toISOString() })
            .eq('id', exactDbId);
          dbError = errFallback;
        } else {
          if (typeof window !== 'undefined') {
            localStorage.setItem(`REFUND_${targetId}`, isRefunded ? 'yes' : 'no');
            localStorage.setItem(`REFUND_AMT_${targetId}`, String(refundAmount));
          }
        }
      } else {
        const { error: err2 } = await (supabase as any)
          .from('applications')
          .update(updateData)
          .or(`req_code.eq.${targetId},id.eq.${targetId}`);

        if (err2) {
          const { error: errFallback2 } = await (supabase as any)
            .from('applications')
            .update({ status: newStatus, updated_at: new Date().toISOString() })
            .or(`req_code.eq.${targetId},id.eq.${targetId}`);
          dbError = errFallback2;
        }
      }

      if (dbError) {
        alert("⚠️ Supabase Update Blocked: " + (dbError.message || JSON.stringify(dbError)));
      } else {
        console.log(`✅ Status successfully updated to ${newStatus} in Database!`);
      }
    } catch (dbErr: any) {
      console.error('Supabase status permanent update error:', dbErr);
      alert("⚠️ Network/System Error: " + dbErr.message);
    }
  };

  const handleOpenDocument = (docItem: any) => {
    let dName = 'Document';
    let dUrl = '';

    if (typeof docItem === 'string') {
      dName = docItem;
      try {
        const vault = JSON.parse(localStorage.getItem('airavat_vault_docs') || '[]');
        const found = vault.find((v: any) => v.name === docItem || v.fileName === docItem || v.id === docItem);
        if (found && (found.data_url || found.url)) dUrl = found.data_url || found.url;
      } catch (e) {}
    } else if (typeof docItem === 'object' && docItem !== null) {
      dName = docItem.name || docItem.fileName || docItem.label || 'Document';
      dUrl =
        docItem.url ||
        docItem.data_url ||
        docItem.secure_url ||
        docItem.link ||
        docItem.fileUrl ||
        '';
    }

    setDocPreviewModal({ name: dName, url: dUrl });
  };

  const handleDeleteSingleMessage = async (msgId: string) => {
    if (!activeChatEmail || !msgId) return;
    if (!confirm("हा मेसेज कायमस्वरूपी डिलीट करायचा का?")) return;

    try {
      // 1. Supabase database madhun direct delete
      const { error } = await (supabase as any)
        .from('messages')
        .delete()
        .eq('id', msgId);

      if (error) console.error("Supabase single message delete error:", error);

      // 2. UI aani localStorage refresh
      const cur = chatAccounts[activeChatEmail];
      if (cur) {
        const filtered = (cur.messages || []).filter((m: any) => String(m.id) !== String(msgId));
        const updated = { ...chatAccounts, [activeChatEmail]: { ...cur, messages: filtered } };
        setChatAccounts(updated);
        try {
          localStorage.setItem('AIRAVAT_SUPPORT_CHATS', JSON.stringify(updated));
        } catch (e) {}
      }

      if (typeof setSelectedMsgIdToDelete === 'function') setSelectedMsgIdToDelete(null);
      if (typeof setShowDeleteMenu === 'function') setShowDeleteMenu(false);
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  const handleDeleteAllChat = async () => {
    if (!activeChatEmail) return;

    try {
      // 1. Supabase database madhun ya user che sarv messages delete
      const targetEm = activeChatEmail.trim().toLowerCase();
      const { error } = await (supabase as any)
        .from('messages')
        .delete()
        .or(`sender_email.eq.${targetEm},receiver_email.eq.${targetEm}`);

      if (error) console.error("Supabase all messages delete error:", error);

      // 2. UI aani localStorage clear
      const cur = chatAccounts[activeChatEmail];
      if (cur) {
        const updated = { ...chatAccounts, [activeChatEmail]: { ...cur, messages: [] } };
        setChatAccounts(updated);
        try {
          localStorage.setItem('AIRAVAT_SUPPORT_CHATS', JSON.stringify(updated));
        } catch (e) {}
      }

      if (typeof setDeleteConfirmOpen === 'function') setDeleteConfirmOpen(false);
      if (typeof setShowDeleteMenu === 'function') setShowDeleteMenu(false);
    } catch (err) {
      console.error("Delete all failed:", err);
    }
  };

 const handleSendAdminReply = async () => {
    const text = (adminReplyText || "").trim();
    if (!text || !activeChatEmail) return;
    const targetEmail = activeChatEmail.trim().toLowerCase();
    setAdminReplyText('');

    try {
      const { data, error } = await (supabase as any)
        .from('messages')
        .insert([
          {
            sender_email: 'admin',
            receiver_email: targetEmail,
            message: text
          }
        ])
        .select();

      if (!error && data && data.length > 0) {
        const inserted = data[0];
        const newMsg: any = {
          id: String(inserted.id),
          sender: 'admin',
          sender_role: 'admin',
          text: inserted.message,
          message: inserted.message,
          time: new Date(inserted.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          date: new Date(inserted.created_at || Date.now()).toLocaleDateString()
        };

        setChatAccounts((prev: any) => {
          const cur = prev[targetEmail] || { name: targetEmail.split('@')[0], email: targetEmail, messages: [] };
          const already = (cur.messages || []).some((m: any) => String(m.id) === String(newMsg.id));
          if (already) return prev;
          const updated = {
            ...prev,
            [targetEmail]: {
              ...cur,
              messages: [...(cur.messages || []), newMsg]
            }
          };
          try {
            localStorage.setItem('AIRAVAT_SUPPORT_CHATS', JSON.stringify(updated));
          } catch (e) {}
          return updated;
        });
      }
    } catch (err) {
      console.error("Admin send failed:", err);
    }
  };

  const filteredApps = applications.filter(app => {
    if (app.id && String(app.id).startsWith('AIR-')) return false;

    const matchesFilter = filterStatus === 'All' ? true : app.status === filterStatus;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matchesFilter;

    const cleanQ = q.replace(/\s+/g, '');
    const appId = String(app.id || '').toLowerCase();
    const appName = String(app.applicantName || '').toLowerCase();
    const srvName = String(app.serviceName || '').toLowerCase();
    const utrVal = String(app.utr || '').toLowerCase();
    const mobVal = String(app.mobile || '').toLowerCase();

    return matchesFilter && (
      appId.includes(cleanQ) ||
      appName.includes(q) ||
      srvName.includes(q) ||
      utrVal.includes(cleanQ) ||
      mobVal.includes(cleanQ)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filteredApps.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedApps = filteredApps.slice(
    (safeCurrentPage - 1) * ITEMS_PER_PAGE,
    safeCurrentPage * ITEMS_PER_PAGE
  );
  // Supabase messages & chat_users real-time sync (Accounts + Messages direct display)
  useEffect(() => {
    const fetchAllAdminChats = async () => {
      try {
        const map: any = {};

        // 1. Applications table madhil sarv registered emails
        const { data: dbApps } = await (supabase as any)
          .from('applications')
          .select('user_email, applicant_email');

        if (dbApps && Array.isArray(dbApps)) {
          dbApps.forEach((app: any) => {
            const rawEm = (app.user_email || app.applicant_email || '').trim().toLowerCase();
            if (rawEm && rawEm !== 'admin' && rawEm !== 'guest@airavat.in') {
              if (!map[rawEm]) {
                map[rawEm] = {
                  name: rawEm, // Display name mhanun email ch disel
                  email: rawEm,
                  is_online: false,
                  is_blocked: false,
                  messages: []
                };
              }
            }
          });
        }

        // 2. Chat users table madhil emails
        const { data: dbUsers } = await (supabase as any)
          .from('chat_users')
          .select('*');

        if (dbUsers && Array.isArray(dbUsers)) {
          dbUsers.forEach((u: any) => {
            const em = (u.email || '').trim().toLowerCase();
            if (em && em !== 'admin') {
              if (!map[em]) {
                map[em] = {
                  name: em, // Display name mhanun email ch disel
                  email: em,
                  messages: [],
                  is_online: u.is_online || false,
                  is_blocked: u.is_blocked || false
                };
              } else {
                map[em].name = em;
                map[em].is_online = u.is_online || false;
                map[em].is_blocked = u.is_blocked || false;
              }
            }
          });
        }

        // 3. Supabase madhun sarv messages aana
        const { data: allMsgs } = await (supabase as any)
          .from('messages')
          .select('*')
          .order('created_at', { ascending: true });

        if (allMsgs && Array.isArray(allMsgs)) {
          allMsgs.forEach((m: any) => {
            const customerEmail = m.sender_email === 'admin' ? m.receiver_email : m.sender_email;
            if (!customerEmail) return;
            const em = customerEmail.trim().toLowerCase();

            if (!map[em]) {
              map[em] = {
                name: em,
                email: em,
                messages: [],
                is_online: false,
                is_blocked: false
              };
            }

            map[em].messages.push({
              id: String(m.id),
              sender: m.sender_email === 'admin' ? 'admin' : 'user',
              sender_role: m.sender_email === 'admin' ? 'admin' : 'customer',
              text: m.message,
              message: m.message,
              time: new Date(m.created_at || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              created_at: m.created_at
            });
          });
        }

        setChatAccounts(map);

        setActiveChatEmail((prev: string) => {
          const keys = Object.keys(map);
          if (!prev && keys.length > 0) return keys[0];
          return prev;
        });
      } catch (err) {
        console.error("Admin chats sync error:", err);
      }
    };

    fetchAllAdminChats();

    // 1. Automatic 3-second background poll (Ctrl+F5 na dabta live message yeil)
    const adminPollTimer = setInterval(() => {
      fetchAllAdminChats();
    }, 3000);

    // 2. Realtime broadcast channel
    const msgSub = (supabase as any)
      .channel('admin_messages_live_channel')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages' },
        () => {
          fetchAllAdminChats();
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'chat_users' },
        () => {
          fetchAllAdminChats();
        }
      )
      .subscribe();

    return () => {
      clearInterval(adminPollTimer);
      (supabase as any).removeChannel(msgSub);
    };
  }, []);

  const chatEmailsList = Object.keys(chatAccounts);
  const activeChat = chatAccounts[activeChatEmail];
  return (
    <div className="h-screen overflow-hidden bg-slate-950 text-slate-100 flex flex-col font-sans">
      <nav className="h-16 bg-slate-900 border-b border-slate-800 px-6 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div>
            <h1 className="text-base font-bold text-white tracking-wide flex items-center gap-2">
              <img
                src="/airavat-brand-logo.png"
                alt="AIRAVAT SEVA Logo"
                className="w-10 h-10 rounded-xl object-contain border border-cyan-500/30 shadow-[0_0_12px_rgba(6,182,212,0.45)] shrink-0"
              />
              AIRAVAT SEVA
              <span className="text-[10px] bg-rose-500/20 text-rose-400 border border-rose-500/30 px-2 py-0.5 rounded-full font-mono">
                ADMIN PANEL
              </span>
            </h1>
            <p className="text-[11px] text-slate-400">Applications Management & WhatsApp Chat Desk</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 border border-slate-700 transition-all flex items-center gap-1.5"
          >
            <span>🌐</span>
            <span>Customer Portal</span>
          </Link>
          <div className="w-8 h-8 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 flex items-center justify-center text-xs font-bold font-mono">
            AD
          </div>
        </div>
      </nav>

      <div className="flex-1 flex min-h-0 max-w-[1600px] w-full mx-auto p-6 gap-6 overflow-hidden">
        <aside className="w-64 space-y-2 shrink-0">
          <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl mb-4">
            <span className="text-[11px] text-slate-400 font-mono uppercase block">Active Portal</span>
            <span className="text-sm font-bold text-white mt-1 block">AIRAVAT Core v2.0</span>
            <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Live Sync Active</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('applications')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
              activeTab === 'applications'
                ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-300 shadow'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span>📋</span>
              <span>Applications</span>
            </div>
            <span className="bg-slate-800 text-cyan-400 px-2 py-0.5 rounded-full text-[10px] font-mono">
              {isClientMounted ? applications.length : 0}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
              activeTab === 'users'
                ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-300 shadow'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span>👥</span>
              <span>Registered Accounts</span>
            </div>
            <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-mono">
              Live
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('support')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
              activeTab === 'support'
                ? 'bg-cyan-500/10 border-cyan-500/50 text-cyan-300 shadow'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span>💬</span>
              <span>WhatsApp Chat Desk</span>
            </div>
            <span className="bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full text-[10px] font-mono">
              {isClientMounted ? chatEmailsList.length : 0}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('collection' as any)}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
              (activeTab as any) === 'collection'
                ? 'bg-gradient-to-r from-emerald-500/25 via-cyan-500/20 to-fuchsia-500/25 border-emerald-400 text-white shadow-[0_0_24px_rgba(16,185,129,0.35)]'
                : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span>💰</span>
              <span>Total Collection</span>
            </div>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-2 py-0.5 rounded-full text-[10px] font-mono">
              ₹{isClientMounted
                ? (Array.isArray(applications) ? applications : [])
                    .filter((a: any) => a?.status !== 'Rejected')
                    .reduce((s: number, a: any) => s + (Number(String(a?.totalFee ?? a?.total_fee ?? '0').replace(/[^0-9.]/g, '')) || 0), 0)
                    .toLocaleString('en-IN')
                : '0'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setUserCurrentPage(1);
              setActiveTab('refunds' as any);
            }}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-bold border transition-all duration-300 cursor-pointer hover:scale-[1.02] ${
              (activeTab as any) === 'refunds'
                ? 'bg-gradient-to-r from-rose-500/30 via-amber-500/25 to-fuchsia-500/30 border-rose-400 text-white shadow-[0_0_24px_rgba(244,63,94,0.35)]'
                : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:text-white hover:border-rose-500/40'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span className="transition-transform duration-300 group-hover:-translate-x-0.5">↩️</span>
              <span>Refund Requests</span>
            </div>
            <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-0.5 rounded-full text-[10px] font-mono">
              {isClientMounted
                ? (Array.isArray(applications) ? applications : []).filter(
                    (a: any) =>
                      Boolean(
                        a?.refund_requested ??
                          a?.refundRequested ??
                          a?.details?.refundRequested ??
                          a?.refund_status
                      )
                  ).length
                : 0}
            </span>
          </button>
        </aside>

        <main className="flex-1 min-h-0 overflow-y-auto pr-1">
          {(activeTab as any) === 'collection' ? (() => {
            const allApps: any[] = Array.isArray(applications) ? applications : [];
            const parseFee = (a: any) => Number(String(a?.totalFee ?? a?.total_fee ?? '0').replace(/[^0-9.]/g, '')) || 0;

            const activeApps = allApps.filter((a) => a?.status !== 'Rejected');
            const refundedApps = allApps.filter((a) => a?.status === 'Rejected');
            const pendingApps = allApps.filter((a) => a?.status === 'Pending');
            const progressApps = allApps.filter((a) => a?.status === 'In Progress');
            const doneApps = allApps.filter((a) => a?.status === 'Completed');

            const pendingAmount = pendingApps.reduce((s, a) => s + parseFee(a), 0);
            const progressAmount = progressApps.reduce((s, a) => s + parseFee(a), 0);
            const completedAmount = doneApps.reduce((s, a) => s + parseFee(a), 0);
            const rejectedAmount = refundedApps.reduce((s, a) => s + parseFee(a), 0);
            const refundedAmount = allApps
              .filter((a) => Boolean(a?.is_refunded ?? a?.isRefunded))
              .reduce((s, a) => s + (Number(a?.refund_amount ?? a?.refundAmount) || parseFee(a)), 0);
            const netCollection = activeApps.reduce((s, a) => s + parseFee(a), 0);

            const perUserMap: Record<string, { email: string; forms: number; net: number; refund: number; pending: number; progress: number; done: number; rejected: number }> = {};
            allApps.forEach((a) => {
              const em = String(a?.email || a?.user_email || a?.applicant_email || 'guest@airavat.in').trim().toLowerCase();
              if (!perUserMap[em]) {
                perUserMap[em] = { email: em, forms: 0, net: 0, refund: 0, pending: 0, progress: 0, done: 0, rejected: 0 };
              }
              const fee = parseFee(a);
              perUserMap[em].forms += 1;
              if (a?.status === 'Rejected') {
                perUserMap[em].rejected += 1;
                perUserMap[em].refund += fee;
              } else {
                perUserMap[em].net += fee;
                if (a?.status === 'Pending') perUserMap[em].pending += 1;
                if (a?.status === 'In Progress') perUserMap[em].progress += 1;
                if (a?.status === 'Completed') perUserMap[em].done += 1;
              }
            });

            return (
              <div className="space-y-6">
                <div className="p-6 rounded-3xl bg-gradient-to-r from-cyan-950/90 via-indigo-950/90 to-fuchsia-950/90 border border-cyan-400/40 shadow-2xl flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-mono uppercase text-emerald-300">● Live Supabase Sync</span>
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">Total Collection & Refund Analytics</h2>
                    <p className="text-xs text-slate-300">Aata paryanta aalele forms, net collection, ani refund kelele paise</p>
                  </div>
                  <div className="px-4 py-2 rounded-2xl bg-slate-950/70 border border-emerald-400/40 text-emerald-300 font-mono text-xs font-bold">
                    Total Forms: {allApps.length}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  <div className="p-5 rounded-3xl bg-gradient-to-br from-amber-500/25 via-slate-900 to-yellow-600/20 border border-amber-400/50 shadow-[0_0_24px_rgba(245,158,11,0.18)] transition-transform hover:scale-[1.02]">
                    <span className="text-[11px] font-mono uppercase text-amber-300 font-bold">Pending Amount</span>
                    <div className="text-3xl font-black text-amber-300 font-mono mt-1">₹{isClientMounted ? pendingAmount.toLocaleString('en-IN') : '0'}</div>
                    <span className="text-[11px] text-amber-100/80">{pendingApps.length} pending forms</span>
                  </div>
                  <div className="p-5 rounded-3xl bg-gradient-to-br from-sky-500/25 via-slate-900 to-blue-600/25 border border-sky-400/50 shadow-[0_0_24px_rgba(14,165,233,0.18)] transition-transform hover:scale-[1.02]">
                    <span className="text-[11px] font-mono uppercase text-sky-300 font-bold">In Progress Amount</span>
                    <div className="text-3xl font-black text-sky-300 font-mono mt-1">₹{isClientMounted ? progressAmount.toLocaleString('en-IN') : '0'}</div>
                    <span className="text-[11px] text-sky-100/80">{progressApps.length} in-progress forms</span>
                  </div>
                  <div className="p-5 rounded-3xl bg-gradient-to-br from-emerald-500/25 via-slate-900 to-teal-600/25 border border-emerald-400/50 shadow-[0_0_24px_rgba(16,185,129,0.2)] transition-transform hover:scale-[1.02]">
                    <span className="text-[11px] font-mono uppercase text-emerald-300 font-bold">Completed Amount</span>
                    <div className="text-3xl font-black text-emerald-300 font-mono mt-1">₹{isClientMounted ? completedAmount.toLocaleString('en-IN') : '0'}</div>
                    <span className="text-[11px] text-emerald-100/80">{doneApps.length} completed forms</span>
                  </div>
                  <div className="p-5 rounded-3xl bg-gradient-to-br from-rose-500/25 via-slate-900 to-pink-600/20 border border-rose-400/50 shadow-[0_0_24px_rgba(244,63,94,0.2)] transition-transform hover:scale-[1.02]">
                    <span className="text-[11px] font-mono uppercase text-rose-300 font-bold">Rejected Amount</span>
                    <div className="text-3xl font-black text-rose-300 font-mono mt-1">₹{isClientMounted ? rejectedAmount.toLocaleString('en-IN') : '0'}</div>
                    <span className="text-[11px] text-rose-100/80">{refundedApps.length} rejected forms</span>
                  </div>
                  <div className="p-5 rounded-3xl bg-gradient-to-br from-orange-500/30 via-slate-900 to-rose-600/25 border border-orange-400/60 shadow-[0_0_26px_rgba(249,115,22,0.25)] transition-transform hover:scale-[1.02]">
                    <span className="text-[11px] font-mono uppercase text-orange-300 font-bold">Refunded Amount (Live)</span>
                    <div className="text-3xl font-black text-orange-300 font-mono mt-1">₹{isClientMounted ? refundedAmount.toLocaleString('en-IN') : '0'}</div>
                    <span className="text-[11px] text-orange-100/80">Reject + Completed Refund Yes total</span>
                  </div>
                  <div className="p-5 rounded-3xl bg-gradient-to-br from-cyan-500/25 via-indigo-950/70 to-fuchsia-600/25 border border-cyan-400/50 shadow-[0_0_26px_rgba(6,182,212,0.22)] transition-transform hover:scale-[1.02]">
                    <span className="text-[11px] font-mono uppercase text-cyan-300 font-bold">Total Collection (Net)</span>
                    <div className="text-3xl font-black text-white font-mono mt-1">₹{isClientMounted ? netCollection.toLocaleString('en-IN') : '0'}</div>
                    <span className="text-[11px] text-cyan-100/80">Rejected sodun ({activeApps.length} forms)</span>
                  </div>
                </div>

                {(() => {
                  const userCollectionRows = Object.values(perUserMap || {});
                  const pageSize = typeof USERS_PER_PAGE === 'number' && USERS_PER_PAGE > 0 ? USERS_PER_PAGE : 20;
                  const totalCollectionPages = Math.max(1, Math.ceil(userCollectionRows.length / pageSize));
                  const safeCollectionPage = Math.min(Math.max(1, Number(userCurrentPage) || 1), totalCollectionPages);
                  const startIdx = (safeCollectionPage - 1) * pageSize;
                  const paginatedCollectionRows = userCollectionRows.slice(startIdx, startIdx + pageSize);

                  return (
                    <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-3 overflow-x-auto">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-black text-cyan-300 uppercase">User-Wise Live Collection & Status</h3>
                          <span className="text-[10px] font-mono text-slate-400">
                            Showing {userCollectionRows.length === 0 ? 0 : startIdx + 1} -{' '}
                            {Math.min(startIdx + pageSize, userCollectionRows.length)} of{' '}
                            {userCollectionRows.length} accounts
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs">
                          <span className="text-[10px] font-mono text-emerald-300 hidden sm:inline">
                            ● Auto-Synced with Supabase
                          </span>
                          <button
                            type="button"
                            disabled={safeCollectionPage === 1}
                            onClick={() =>
                              setUserCurrentPage((prev: any) => Math.max(1, (Number(prev) || 1) - 1))
                            }
                            className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 font-bold border border-slate-700 cursor-pointer"
                          >
                            ← Previous
                          </button>
                          <span className="px-3 py-1 rounded-xl bg-slate-950 border border-slate-700 text-cyan-400 font-mono font-bold">
                            Page {safeCollectionPage} / {totalCollectionPages}
                          </span>
                          <button
                            type="button"
                            disabled={safeCollectionPage === totalCollectionPages}
                            onClick={() =>
                              setUserCurrentPage((prev: any) =>
                                Math.min(totalCollectionPages, (Number(prev) || 1) + 1)
                              )
                            }
                            className="px-3 py-1 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black cursor-pointer"
                          >
                            Next →
                          </button>
                        </div>
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead className="text-[10px] font-mono uppercase text-slate-400 border-b border-slate-800">
                          <tr>
                            <th className="py-2.5 px-3">User Email</th>
                            <th className="py-2.5 px-3">Forms</th>
                            <th className="py-2.5 px-3">Pending</th>
                            <th className="py-2.5 px-3">Progress</th>
                            <th className="py-2.5 px-3">Done</th>
                            <th className="py-2.5 px-3">Rejected</th>
                            <th className="py-2.5 px-3">Net Fee</th>
                            <th className="py-2.5 px-3">Refunded</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/70 font-mono">
                          {paginatedCollectionRows.map((row: any) => (
                            <tr key={row.email} className="hover:bg-slate-800/40 transition-colors">
                              <td className="py-2.5 px-3 text-cyan-300">{row.email}</td>
                              <td className="py-2.5 px-3 text-white font-bold">{row.forms}</td>
                              <td className="py-2.5 px-3 text-amber-300">{row.pending}</td>
                              <td className="py-2.5 px-3 text-sky-300">{row.progress}</td>
                              <td className="py-2.5 px-3 text-emerald-300">{row.done}</td>
                              <td className="py-2.5 px-3 text-rose-300">{row.rejected}</td>
                              <td className="py-2.5 px-3 text-emerald-400 font-bold">
                                ₹{isClientMounted ? Number(row.net || 0).toLocaleString('en-IN') : '0'}
                              </td>
                              <td className="py-2.5 px-3 text-rose-400 font-bold">
                                ₹{isClientMounted ? Number(row.refund || 0).toLocaleString('en-IN') : '0'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>
            );
          })()
          
           : (activeTab as any) === 'refunds' ? (
            <div className="space-y-5">
              <div className="p-6 rounded-3xl bg-gradient-to-r from-rose-950 to-amber-950 border border-rose-400/40 flex items-center justify-between">
                <h2 className="text-xl font-black text-white">Refund Requests</h2>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setUserCurrentPage((p) => Math.max(1, (Number(p) || 1) - 1))}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-bold cursor-pointer"
                  >
                    Prev
                  </button>
                  <span className="px-3 py-1.5 rounded-xl bg-slate-950 text-amber-300 font-mono">
                    Slide {Math.max(1, Number(userCurrentPage) || 1)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setUserCurrentPage((p) => (Number(p) || 1) + 1)}
                    className="px-3 py-1.5 rounded-xl bg-amber-400 text-slate-950 font-black cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-3">App ID</th>
                      <th className="py-3 px-3">Applicant</th>
                      <th className="py-3 px-3">Service</th>
                      <th className="py-3 px-3">Fee</th>
                      <th className="py-3 px-3">UTR</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {(Array.isArray(applications) ? applications : [])
                      .filter((a: any) =>
                        Boolean(a?.refund_requested ?? a?.refundRequested ?? a?.details?.refundRequested ?? a?.refund_status)
                      )
                      .slice(((Math.max(1, Number(userCurrentPage) || 1)) - 1) * 7, (Math.max(1, Number(userCurrentPage) || 1)) * 7)
                      .map((item: any) => (
                        <tr key={item.id}>
                          <td className="py-3 px-3 text-cyan-300">{item.id}</td>
                          <td className="py-3 px-3 text-white">{item.applicantName}</td>
                          <td className="py-3 px-3 text-slate-200">{item.serviceName}</td>
                          <td className="py-3 px-3 text-emerald-400">{item.totalFee}</td>
                          <td className="py-3 px-3 text-amber-300">{item.utr}</td>
                          <td className="py-3 px-3 text-rose-300">{item.refund_status || item.status}</td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => setSelectedApp({ ...item, _isRefundInspect: true } as any)}
                              className="px-3 py-1 rounded-lg bg-cyan-400 text-slate-950 font-black cursor-pointer"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : activeTab === 'users' ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>👥</span>
                    <span>All Registered Users & Activity Tracking</span>
                  </h2>
                  <p className="text-[11px] text-slate-400">All registered user accounts and their submitted applications</p>
                </div>
              </div>

              {/* Search Bar */}
              <div className="my-2 flex items-center gap-3">
                <div className="relative flex-1 max-w-md">
                  <span className="absolute left-3.5 top-2.5 text-slate-400 text-xs">🔍</span>
                  <input
                    type="text"
                    value={userSearchQuery}
                    onChange={(e) => setUserSearchQuery(e.target.value)}
                    placeholder="Search by name, email, or mobile number..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 shadow-inner"
                  />
                </div>
                {userSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setUserSearchQuery('')}
                    className="text-xs px-2.5 py-1.5 bg-slate-800 text-slate-300 hover:text-white rounded-xl cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

             {(() => {
                // 1. Combine Logged-in Profiles + Chat Users + Applications
                const usersMap: { [key: string]: { name: string; email: string; mobile: string; avatar_url?: string; apps: any[] } } = {};

                // A. First add all logged-in users from profiles table
                (dbProfiles || []).forEach((prof: any) => {
                  const em = (prof.email || '').trim().toLowerCase();
                  if (em && em !== 'admin' && em !== 'guest@airavat.in') {
                    usersMap[em] = {
                      name: prof.full_name || prof.name || em.split('@')[0],
                      email: em,
                      mobile: prof.mobile || '-',
                      avatar_url: prof.avatar_url || '',
                      apps: []
                    };
                  }
                });

                // B. Also add any user who logged in / opened chat
                Object.values(chatAccounts || {}).forEach((acc: any) => {
                  const em = (acc.email || '').trim().toLowerCase();
                  if (em && em !== 'admin' && em !== 'guest@airavat.in' && !usersMap[em]) {
                    usersMap[em] = {
                      name: acc.name && acc.name !== em ? acc.name : em.split('@')[0],
                      email: em,
                      mobile: acc.mobile || '-',
                      apps: []
                    };
                  }
                });

                // C. Attach submitted applications to respective users
                (applications || []).forEach((app: any) => {
                  const em = (app.email || app.user_email || app.applicant_email || 'guest@airavat.in').trim().toLowerCase();
                  if (!usersMap[em]) {
                    usersMap[em] = {
                      name: app.applicantName || app.name || em.split('@')[0],
                      email: em,
                      mobile: app.mobile || '-',
                      apps: []
                    };
                  } else if (usersMap[em].mobile === '-' && app.mobile && app.mobile !== '-') {
                    usersMap[em].mobile = app.mobile;
                  }
                  usersMap[em].apps.push(app);
                });

                const allUsersList = Object.values(usersMap);

                // सर्च फिल्टर लागू करणे
                const filteredUsersList = allUsersList.filter((u: any) => {
                  if (!userSearchQuery.trim()) return true;
                  const q = userSearchQuery.toLowerCase();
                  return (
                    (u.name || '').toLowerCase().includes(q) ||
                    (u.email || '').toLowerCase().includes(q) ||
                    (u.mobile || '').toLowerCase().includes(q)
                  );
                });

                if (filteredUsersList.length === 0) {
                  return (
                    <div className="p-8 text-center text-slate-500 font-mono text-xs">
                      {userSearchQuery ? 'No matching user accounts found for this search.' : 'No user accounts registered yet.'}
                    </div>
                  );
                }

                const totalUserPages = Math.max(1, Math.ceil(filteredUsersList.length / USERS_PER_PAGE));
                const safeUserPage = Math.min(userCurrentPage, totalUserPages);
                const paginatedUsersList = filteredUsersList.slice(
                  (safeUserPage - 1) * USERS_PER_PAGE,
                  safeUserPage * USERS_PER_PAGE
                );

                return (
                  <div className="space-y-4">
                    {/* Top Pagination Bar for Registered Accounts (20 users per page, unlimited pages) */}
                    <div className="px-3.5 py-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400 font-mono">
                        Showing <strong className="text-cyan-400">{(safeUserPage - 1) * USERS_PER_PAGE + 1}</strong> -{' '}
                        <strong className="text-cyan-400">{Math.min(safeUserPage * USERS_PER_PAGE, filteredUsersList.length)}</strong> of{' '}
                        <strong className="text-white">{filteredUsersList.length}</strong> registered accounts
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={safeUserPage === 1}
                          onClick={() => setUserCurrentPage((prev) => Math.max(1, prev - 1))}
                          className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 font-bold border border-slate-700 transition-all cursor-pointer"
                        >
                          ← Previous
                        </button>

                        <span className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-700 text-cyan-400 font-mono font-bold">
                          Page {safeUserPage} / {totalUserPages}
                        </span>

                        <button
                          type="button"
                          disabled={safeUserPage === totalUserPages}
                          onClick={() => setUserCurrentPage((prev) => Math.min(totalUserPages, prev + 1))}
                          className="px-3 py-1 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black transition-all cursor-pointer"
                        >
                          Next →
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {paginatedUsersList.map((usr: any, uIdx: number) => {
                        const totalCount = usr.apps.length;
                        const pendingCount = usr.apps.filter((a: any) => a.status === 'Pending' || a.status === 'Submitted' || a.status === 'Pending Verification').length;
                        const progressCount = usr.apps.filter((a: any) => a.status === 'In Progress').length;
                        const doneCount = usr.apps.filter((a: any) => a.status === 'Completed').length;
                        const rejectedCount = usr.apps.filter((a: any) => a.status === 'Rejected').length;

                        return (
                          /* २. युझर कार्डवर क्लिक केल्यावर १५ मुद्द्यांची प्रोफाईल आणि सेंटर मॉडेल उघडणे (भाग क) */
                          <div
                            key={uIdx}
                            onClick={async () => {
                              const targetEmail = (usr.email || '').trim().toLowerCase();

                              // Fetch latest saved 15-point profile & photo from Supabase
                              let profileData: any = {};
                              try {
                                const { data: profList } = await (supabase as any)
                                  .from('profiles')
                                  .select('*')
                                  .ilike('email', targetEmail)
                                  .limit(1);
                                if (Array.isArray(profList) && profList.length > 0) {
                                  profileData = profList[0];
                                }
                              } catch (e) {
                                console.error('Error fetching profile:', e);
                              }

                              let localAdminProf: Record<string, any> = {};
                              if (typeof window !== 'undefined' && targetEmail) {
                                try {
                                  localAdminProf = JSON.parse(
                                    window.localStorage.getItem(`AIRAVAT_ADMIN_PROFILE_${targetEmail}`) || '{}'
                                  );
                                } catch {
                                  localAdminProf = {};
                                }
                              }

                              const mergedProfile: Record<string, any> = {
                                ...usr,
                                email: targetEmail,
                                ...localAdminProf,
                                ...profileData,
                              };

                              Object.keys(localAdminProf || {}).forEach((k) => {
                                if (k.startsWith('admin_')) {
                                  const dbVal = profileData?.[k];
                                  const localVal = localAdminProf?.[k];
                                  if ((dbVal === undefined || dbVal === null || String(dbVal).trim() === '') && localVal) {
                                    mergedProfile[k] = localVal;
                                  }
                                }
                              });

                              setSelectedCustomerModal(mergedProfile);
                              setAdminCustomerNameInput(profileData.full_name || usr.name || '');
                              setIsAdminEditingCustomerName(false);
                              setActiveFormFilter('all');
                            }}
                            className="p-4 bg-slate-950 border border-slate-800 hover:border-cyan-500/70 rounded-2xl space-y-3 shadow-lg cursor-pointer transition-all hover:scale-[1.01]"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 font-black flex items-center justify-center text-sm shadow-sm uppercase overflow-hidden border border-slate-800 shrink-0">
                                  {usr.avatar_url ? (
                                    <img src={usr.avatar_url} alt={usr.name} className="w-full h-full object-cover" />
                                  ) : (
                                    usr.name.charAt(0)
                                  )}
                                </div>
                                <div>
                                  <span className="text-xs font-bold text-white block uppercase">{usr.name}</span>
                                  <span className="text-[10px] text-cyan-400 font-mono block">{usr.email}</span>
                                  <span className="text-[10px] text-slate-400 font-mono block">{usr.mobile}</span>
                                </div>
                              </div>
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Registered User
                              </span>
                            </div>

                            <div className="grid grid-cols-5 gap-1.5 text-center text-[10px] font-mono bg-slate-900/60 p-2 rounded-xl border border-slate-800/60">
                              <div>
                                <span className="text-slate-400 block">Total</span>
                                <span className="text-white font-bold text-xs">{totalCount}</span>
                              </div>
                              <div>
                                <span className="text-amber-400 block">Pending</span>
                                <span className="text-amber-300 font-bold text-xs">{pendingCount}</span>
                              </div>
                              <div>
                                <span className="text-blue-400 block">Progress</span>
                                <span className="text-blue-300 font-bold text-xs">{progressCount}</span>
                              </div>
                              <div>
                                <span className="text-emerald-400 block">Done</span>
                                <span className="text-emerald-300 font-bold text-xs">{doneCount}</span>
                              </div>
                              <div>
                                <span className="text-rose-400 block">Rejected</span>
                                <span className="text-rose-300 font-bold text-xs">{rejectedCount}</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })()}
            </div>
          ) : activeTab === 'applications' ? (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl">
              <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-800">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-2.5 text-xs text-slate-500">🔍</span>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search exact ARV ID (e.g. ARV-2026-515782), Form Name, Applicant, UTR..."
                    className="w-full pl-9 pr-14 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2 top-1.5 px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] rounded-lg cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-xl p-1 shrink-0 overflow-x-auto">
                  {['All', 'Pending', 'In Progress', 'Completed', 'Rejected'].map(st => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setFilterStatus(st)}
                      className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        filterStatus === st ? 'bg-cyan-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {/* Top Pagination Bar (Unlimited Pages - 20 per page) */}
              {filteredApps.length > 0 && (
                <div className="mb-4 px-3.5 py-2.5 rounded-2xl bg-slate-950/70 border border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400 font-mono">
                    Showing <strong className="text-cyan-400">{(safeCurrentPage - 1) * ITEMS_PER_PAGE + 1}</strong> -{' '}
                    <strong className="text-cyan-400">{Math.min(safeCurrentPage * ITEMS_PER_PAGE, filteredApps.length)}</strong> of{' '}
                    <strong className="text-white">{filteredApps.length}</strong> ({filterStatus})
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={safeCurrentPage === 1}
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                      className="px-3 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed text-slate-200 font-bold border border-slate-700 transition-all cursor-pointer"
                    >
                      ← Previous
                    </button>

                    <span className="px-3 py-1 rounded-xl bg-slate-900 border border-slate-700 text-cyan-400 font-mono font-bold">
                      Page {safeCurrentPage} / {totalPages}
                    </span>

                    <button
                      type="button"
                      disabled={safeCurrentPage === totalPages}
                      onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                      className="px-3 py-1 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-black transition-all cursor-pointer"
                    >
                      Next →
                    </button>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="text-[10px] uppercase font-mono text-slate-400 bg-slate-950/60 border-b border-slate-800">
                    <tr>
                      <th className="py-3 px-3">App ID</th>
                      <th className="py-3 px-3">Applicant</th>
                      <th className="py-3 px-3">Service</th>
                      <th className="py-3 px-3">Date & Time</th>
                      <th className="py-3 px-3">Total Fee</th>
                      <th className="py-3 px-3">12-Digit UTR</th>
                      <th className="py-3 px-3">Status</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60" suppressHydrationWarning>
                    {filteredApps.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-6 text-center text-slate-500 italic">
                          No applications found for current filter.
                        </td>
                      </tr>
                    ) : (
                      paginatedApps.map(item => (
                        <tr key={item.id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-3 px-3 font-mono text-cyan-400 font-bold">{item.id}</td>
                          <td className="py-3 px-3">
                            <div className="font-semibold text-white">{item.applicantName}</div>
                            <div className="text-[10px] text-slate-500 font-mono">{item.mobile}</div>
                          </td>
                          <td className="py-3 px-3">
                            <div className="text-slate-200">{item.serviceName}</div>
                            <div className="text-[10px] text-slate-400">{item.gender} • {item.category}</div>
                          </td>
                          <td className="py-3 px-3 font-mono text-[11px] text-slate-300">
                            {item.createdAt || '25 Nov 2026, 09:50 PM'}
                          </td>
                         <td className="py-3 px-3 font-bold text-emerald-400 font-mono">
                            {String(item.totalFee || '').startsWith('₹') ? item.totalFee : `₹${item.totalFee}`}
                          </td>
                          <td className="py-3 px-3 font-mono text-amber-300 font-bold">
                            {item.utr || 'Pending'}
                          </td>
                          <td className="py-3 px-3">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              item.status === 'Completed'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                                : item.status === 'In Progress'
                                ? 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                                : item.status === 'Rejected'
                                ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                                : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            }`}>
                              {item.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                const anyItem: any = item;
                                setSelectedApp(anyItem);

                                const rawDbId = anyItem?.dbId;
                                const rawId = String(anyItem?.id || '').trim();
                                const rawReq = String(anyItem?.req_code || anyItem?.requestCode || '').trim();
                                const reqCode = rawReq && rawReq.toLowerCase() !== 'undefined' ? rawReq : '';
                                const isArv = /^ARV-/i.test(rawId);
                                const lookupReq = reqCode || (isArv ? rawId : '');
                                const numericId =
                                  typeof rawDbId === 'number' && Number.isFinite(rawDbId)
                                    ? rawDbId
                                    : /^\d+$/.test(String(rawDbId || '').trim())
                                      ? Number(String(rawDbId).trim())
                                      : /^\d+$/.test(rawId)
                                        ? Number(rawId)
                                        : null;

                                if (!(supabase as any)?.from || (numericId === null && !lookupReq)) return;

                                const query = (supabase as any).from('applications').select('*');
                                const { data } =
                                  numericId !== null
                                    ? await query.eq('id', numericId).maybeSingle()
                                    : await query.eq('req_code', lookupReq).maybeSingle();

                                if (data) {
                                  const mergedRow = {
                                    ...anyItem,
                                    ...data,
                                    dbId: data.id ?? anyItem.dbId,
                                    id: anyItem.id,
                                    req_code: data.req_code || lookupReq,
                                    admin_delivery_docs:
                                      data.admin_delivery_docs ?? anyItem.admin_delivery_docs ?? []
                                  };
                                  setSelectedApp(mergedRow);
                                  setApplications((prev: any[]) =>
                                    Array.isArray(prev)
                                      ? prev.map((row: any) =>
                                          (row?.dbId !== undefined && mergedRow?.dbId !== undefined && String(row.dbId) === String(mergedRow.dbId)) ||
                                          String(row?.id) === String(anyItem?.id)
                                            ? { ...row, ...mergedRow }
                                            : row
                                        )
                                      : prev
                                  );
                                }
                              }}
                              className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-bold rounded-lg border border-slate-700 transition-all cursor-pointer"
                            >
                              Inspect
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-xl h-[calc(100vh-170px)] min-h-[460px] w-full max-w-full min-w-0 flex overflow-hidden">
              <div className="w-64 min-h-0 bg-slate-950/80 border-r border-slate-800 flex flex-col shrink-0">
                <div className="p-3.5 border-b border-slate-800 bg-slate-900/70 space-y-2 shrink-0">
                  <span className="text-xs font-bold text-white flex items-center justify-between">
                    <span>Conversations</span>
                    <span className="text-[10px] bg-cyan-500/20 text-cyan-400 font-mono px-2 py-0.5 rounded-full">
                      {isClientMounted ? chatEmailsList.length : 0} Accounts
                    </span>
                  </span>
                  <input
                    type="text"
                    value={chatSearch}
                    onChange={(e) => setChatSearch(e.target.value)}
                    placeholder="Search email..."
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                  />
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-800/60 min-h-0 overscroll-contain">
                  {chatEmailsList
                    .filter((emailKey) => {
                      const q = (chatSearch || '').trim().toLowerCase();
                      if (!q) return true;
                      const acc = chatAccounts[emailKey];
                      return (
                        String(emailKey || '').toLowerCase().includes(q) ||
                        String(acc?.name || '').toLowerCase().includes(q)
                      );
                    })
                    .map(emailKey => {
                    const acc = chatAccounts[emailKey];
                    const lastMsg = acc?.messages?.[acc.messages.length - 1];
                    const isSelected = activeChatEmail === emailKey;
                    return (
                      <button
                        key={emailKey}
                        type="button"
                        onClick={() => setActiveChatEmail(emailKey)}
                        className={`w-full p-3.5 text-left flex items-start gap-3 transition-all cursor-pointer ${
                          isSelected ? 'bg-slate-800/90 border-l-4 border-cyan-400' : 'hover:bg-slate-900/50'
                        }`}
                      >
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-600 to-blue-700 flex items-center justify-center font-bold text-white text-xs shrink-0 shadow-sm">
                          {(acc?.name || emailKey).charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-baseline mb-0.5">
                            <span className="text-xs font-bold text-white truncate max-w-[130px]">
                              {acc?.name || emailKey.split('@')[0]}
                            </span>
                            <span className="text-[9px] text-slate-500 font-mono shrink-0">
                              {lastMsg?.time || ''}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate">
                            {lastMsg ? (lastMsg.sender === 'admin' ? 'You: ' + lastMsg.text : lastMsg.text) : 'No messages'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

             <div className="flex-1 min-w-0 flex flex-col h-full bg-slate-900/40 overflow-hidden">
                {activeChat ? (
                  <>
                    {/* Header with Live Status & Block Button */}
                    <div className="h-14 px-5 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyan-600/30 text-cyan-400 border border-cyan-500/40 flex items-center justify-center font-bold text-xs">
                          {(activeChat.name || activeChat.email).charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-xs font-bold text-white leading-tight">{activeChat.name || activeChat.email}</h3>
                            <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-semibold ${
                              (activeChat as any)?.is_blocked
                                ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                                : (activeChat as any)?.is_online
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-slate-800 text-slate-400'
                            }`}>
                              {(activeChat as any)?.is_blocked ? '🚫 Blocked' : ((activeChat as any)?.is_online ? '● Online' : '○ Offline')}
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 flex items-center gap-1 font-mono">
                            {activeChat.email}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* 🚫 Block / Unblock Button */}
                        <button
                          type="button"
                          onClick={async () => {
                            const isCurrentlyBlocked = !!(activeChat as any)?.is_blocked;
                            const actionMsg = isCurrentlyBlocked 
                              ? "या युझरला UNBLOCK करायचे आहे का? तो पुन्हा मेसेज करू शकेल." 
                              : "या युझरला BLOCK करायचे आहे का? त्याला मेसेज पाठवता येणार नाही.";
                            if (!window.confirm(actionMsg)) return;

                            try {
                              await (supabase as any)
                                .from('chat_users')
                                .upsert({
                                  email: activeChat.email.trim().toLowerCase(),
                                  is_blocked: !isCurrentlyBlocked
                                });
                              alert(isCurrentlyBlocked ? "युझर Unblock केला! ✓" : "युझर Block केला! 🚫");
                            } catch (err) {
                              console.error(err);
                            }
                          }}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                            (activeChat as any)?.is_blocked
                              ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                              : 'bg-rose-600/80 hover:bg-rose-600 text-white border border-rose-500/50'
                          }`}
                        >
                          {(activeChat as any)?.is_blocked ? '✓ Unblock' : '🚫 Block'}
                        </button>

                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setShowDeleteMenu(!showDeleteMenu)}
                            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs font-mono font-bold border border-slate-700 flex items-center gap-1.5 transition-all"
                          >
                            <span>⚙️</span>
                            <span className="text-[9px]">▼</span>
                          </button>

                          {showDeleteMenu && (
                            <div className="absolute right-0 mt-2 w-48 bg-slate-950 border border-slate-800 rounded-2xl shadow-2xl py-1.5 z-50">
                              <button
                                type="button"
                                onClick={() => { setShowDeleteMenu(false); setDeleteConfirmOpen(true); }}
                                className="w-full text-left px-3.5 py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10 flex items-center gap-2"
                              >
                                <span>🗑️</span>
                                <span>Delete All Chat</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                   {/* मेसेज लिस्ट: स्मार्ट ऑटो-स्क्रोल (वर स्क्रोल केल्यास स्क्रीन उडणार नाही) */}
                    <div
                      className="flex-1 p-5 overflow-y-auto space-y-3.5 bg-slate-950/40 min-h-0 overscroll-contain"
                    >
                      {(activeChat.messages || []).map(msg => {
                        const isAdmin = msg.sender === 'admin' || (msg as any).sender_role === 'admin';
                        return (
                          <div key={msg.id} className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}>
                            <div className={`max-w-md px-4 py-2.5 rounded-2xl text-xs leading-relaxed shadow-md ${
                              isAdmin ? 'bg-cyan-600 text-white rounded-tr-none' : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700/80'
                            }`}>
                              <p>{msg.text}</p>
                              <div className="flex items-center justify-between gap-4 mt-1">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSingleMessage(msg.id)}
                                  title="Delete this message"
                                  className="text-[10px] text-rose-400/60 hover:text-rose-400 opacity-60 hover:opacity-100 transition-all font-mono"
                                >
                                  ✕ delete
                                </button>
                                <span className={`text-[9px] font-mono ${isAdmin ? 'text-cyan-100 font-semibold' : 'text-slate-400'}`}>
                                  {msg.time} {isAdmin ? '✓✓' : ''}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* व्हॉट्सॲपसारखा खाली फिक्स इनपुट बार */}
                    <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center gap-2.5 shrink-0">
                      <input
                        type="text"
                        value={adminReplyText}
                        onChange={(e) => setAdminReplyText(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') handleSendAdminReply(); }}
                        placeholder={`Reply directly to ${activeChat.name || 'user'}...`}
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-slate-500 outline-none focus:border-cyan-400"
                      />
                      <button
                        type="button"
                        onClick={handleSendAdminReply}
                        className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black rounded-xl transition-all shadow-md cursor-pointer shrink-0"
                      >
                        Send
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-500 text-xs italic">
                    Select a conversation from the left to start chatting.
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-[160] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center text-lg font-bold">
                ⚠️
              </div>
              <div>
                <h4 className="text-sm font-bold text-white">Chat History Delete?</h4>
                <p className="text-xs text-slate-400">तुम्हाला पूर्ण चॅट डिलीट करायची आहे का?</p>
              </div>
            </div>

            <p className="text-[11px] text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
              ही कृती केल्यावर या युझरचे सर्व मेसेजेस कायमचे निघून जातील.
            </p>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleDeleteAllChat}
                className="flex-1 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl transition-all"
              >
                OK (Delete All)
              </button>
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all"
              >
                Back
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Inspection Modal for Selected Application */}
      {selectedApp && (
        <div
          onClick={() => setSelectedApp(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-end animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-slate-950 border-l border-slate-800 h-full p-6 overflow-y-auto overscroll-contain min-h-0 space-y-5"
          >
            <div className="flex justify-between items-center pb-4 border-b border-slate-800">
              <div>
                <span className="text-[10px] font-mono text-cyan-400">{selectedApp.id}</span>
                <h3 className="text-base font-bold text-white">{selectedApp.serviceName}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApp(null)}
                className="w-8 h-8 rounded-full bg-slate-900 text-slate-400 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Applicant Details */}
            {(() => {
              const appAny: any = selectedApp;
              const det: any = appAny?.details || {};
              const appEmail = String(appAny?.email || appAny?.user_email || appAny?.applicant_email || '').trim().toLowerCase();
              const matchedProfile =
                (dbProfiles || []).find((p: any) => String(p?.email || '').trim().toLowerCase() === appEmail) || {};

              const displayName =
                appAny?.applicantName ||
                appAny?.applicant_name ||
                det?.applicantName ||
                det?.fullName ||
                matchedProfile?.full_name ||
                matchedProfile?.name ||
                'Customer';
              const displayMobile =
                (appAny?.mobile && appAny.mobile !== '-') ? appAny.mobile :
                (det?.mobile || matchedProfile?.mobile || 'Not Provided');
              const displayGender =
                appAny?.gender || det?.gender || matchedProfile?.gender || 'Not Provided';
              const displayCategory =
                appAny?.category || det?.category || matchedProfile?.category || 'Not Provided';

              return (
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 uppercase font-mono">Applicant Information</span>
                    {appEmail && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCustomerModal({
                            email: appEmail,
                            name: displayName,
                            mobile: displayMobile,
                            gender: displayGender,
                            category: displayCategory,
                            ...matchedProfile
                          });
                          setActiveFormFilter('all');
                        }}
                        className="px-2.5 py-1 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/40 rounded-lg text-[10px] font-bold cursor-pointer"
                      >
                        Open Profile
                      </button>
                    )}
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Name:</span>
                    <span className="font-bold text-white">{displayName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Mobile:</span>
                    <span className="font-mono text-white">{displayMobile}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Gender & Category:</span>
                    <span className="text-cyan-300 font-semibold">{displayGender} • {displayCategory}</span>
                  </div>
                </div>
              );
            })()}

            {/* Payment Details */}
            {selectedApp && (
              <>
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-2 text-xs">
                  <span className="text-[10px] text-slate-400 uppercase font-mono block">Payment & Fee Details</span>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Gender & Category:</span>
                    <span className="font-mono text-cyan-300 font-bold uppercase">
                      {String((selectedApp as any)?.gender || (selectedApp as any)?.details?.gender || '-')} / {String((selectedApp as any)?.category || (selectedApp as any)?.details?.category || '-')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Govt Fee:</span>
                    <span className="font-mono text-white">₹{String((selectedApp as any)?.govtFee ?? (selectedApp as any)?.details?.govtFee ?? '0')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">AIRAVAT Fee:</span>
                    <span className="font-mono text-cyan-400">₹{String((selectedApp as any)?.serviceFee ?? (selectedApp as any)?.details?.serviceFee ?? '100')}</span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-slate-800 font-bold text-sm text-emerald-400">
                    <span>Total Amount:</span>
                    <span>
                      {String((selectedApp as any)?.totalFee || '').startsWith('₹')
                        ? (selectedApp as any)?.totalFee
                        : `₹${(selectedApp as any)?.totalFee || (Number((selectedApp as any)?.govtFee || 0) + Number((selectedApp as any)?.serviceFee || 100))}`}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 mt-1 border-t border-slate-800">
                    <span className="text-slate-400">12-Digit UTR:</span>
                    <span className="font-mono font-bold text-amber-300 text-xs bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-800">
                      {(selectedApp as any)?.utr || '-'}
                    </span>
                  </div>
                </div>

               

                <div className="p-3 bg-slate-900 border border-emerald-900/40 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-bold text-emerald-400 block">Customer Payment Receipt</span>
                    <span className="text-[10px] text-slate-400">Download copy given to applicant</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => (downloadAdminCopyReceipt as any)(selectedApp)}
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black rounded-xl transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                  >
                    <span>📥</span>
                    <span>Download Receipt</span>
                  </button>
                </div>
                {(selectedApp as any)?._isRefundInspect && (
              <div className="p-4 rounded-2xl bg-gradient-to-br from-rose-950/70 via-slate-900 to-amber-950/60 border border-rose-400/40 space-y-3 text-xs">
                <div className="text-[10px] font-mono uppercase text-amber-300 font-bold">
                  Customer Refund Scanner & UPI
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="text-slate-400">
                    UPI / Refund Number:{' '}
                    <span className="font-mono text-cyan-300 font-bold">
                      {(selectedApp as any)?.details?.refundUpi ||
                        (selectedApp as any)?.refund_upi ||
                        (selectedApp as any)?.mobile ||
                        '-'}
                    </span>
                  </div>
                  {(selectedApp as any)?.details?.refundQrUrl || (selectedApp as any)?.refund_qr_url ? (
                    <img
                      src={(selectedApp as any)?.details?.refundQrUrl || (selectedApp as any)?.refund_qr_url}
                      alt="Refund QR"
                      className="w-44 h-44 object-contain rounded-xl border border-slate-800 bg-white p-1"
                    />
                  ) : (
                    <div className="text-[11px] text-slate-500 italic">
                      Scanner QR uploaded nahiye; varil UPI/number var payment kara.
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCompletedStep('confirm');
                      setStatusConfirmModal({
                        appId: selectedApp.id,
                        newStatus: 'Completed',
                        applicantName: selectedApp.applicantName,
                      });
                    }}
                    className="py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-400 text-slate-950 font-black cursor-pointer hover:brightness-110 transition-all"
                  >
                    ✓ Refund
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectRefundChoice('no');
                      setRejectStep('reason');
                      setCustomRejectReason('');
                      setRejectModalAppId(selectedApp.id);
                    }}
                    className="py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-fuchsia-600 text-white font-black cursor-pointer hover:brightness-110 transition-all"
                  >
                    ✕ Not Refund
                  </button>
                </div>
              </div>
            )}
              </>
            )}

            
{/* Customer Primary Attached Documents - Collapsible Original Documents */}
<details className="group p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3 text-xs">
  <summary className="flex items-center justify-between cursor-pointer list-none">
    <span className="flex items-center gap-2 text-cyan-300 font-bold">
      <span className="text-lg">📁</span>
      <span>Original Application Documents</span>
    </span>
    <span className="flex items-center gap-2">
      <span className="text-[10px] bg-slate-800 text-cyan-300 px-2 py-1 rounded-full">
        {(selectedApp.docs || []).length} Files
      </span>
      <span className="text-slate-400 group-open:rotate-180 transition-transform">⌄</span>
    </span>
  </summary>

  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 pt-3">
    {(selectedApp.docs || []).map((docItem: any, idx: number) => {
      const docUrl = typeof docItem === 'string'
        ? docItem
        : (docItem?.url || docItem?.data_url || '');

      const isImage = /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(docUrl) ||
        String(docItem?.type || docItem?.mime_type || '').startsWith('image/');

      return (
        <button
          key={idx}
          type="button"
          onClick={() => handleOpenDocument(docItem)}
          className="aspect-square overflow-hidden rounded-xl border border-slate-700 bg-slate-950 hover:border-cyan-400 transition-all cursor-pointer"
          title="Open original document"
        >
          {isImage && docUrl ? (
            <img
              src={docUrl}
              alt={`Original document ${idx + 1}`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-cyan-300">
              <span className="text-3xl">📄</span>
              <span className="text-[10px]">Open file</span>
            </div>
          )}
        </button>
      );
    })}
  </div>

  {(selectedApp.docs || []).length === 0 && (
    <p className="text-slate-500 py-2">No original documents available.</p>
  )}
</details>


{/* Customer Additional Uploaded Documents */}
<details className="p-4 bg-slate-900 border border-cyan-900/40 rounded-2xl space-y-3 text-xs group">
  <summary className="list-none cursor-pointer flex items-center justify-between gap-2">
    <span className="flex items-center gap-2 text-cyan-300 font-bold">
      <span className="text-lg">📎</span>
      <span>Customer Additional Documents</span>
      <span className="text-[10px] bg-cyan-950 text-cyan-300 border border-cyan-800/60 px-2 py-1 rounded-full">
        {(selectedApp.additionalDocs || []).length} Files
      </span>
    </span>

    <span className="w-7 h-7 rounded-lg bg-slate-800 flex items-center justify-center text-cyan-300 font-bold text-lg">
      <span className="group-open:hidden">+</span>
      <span className="hidden group-open:inline">−</span>
    </span>
  </summary>

  <div className="pt-3 border-t border-cyan-900/40">
    {(selectedApp.additionalDocs || []).length === 0 ? (
      <p className="text-[11px] text-slate-500 py-2">
        No additional documents uploaded yet.
      </p>
    ) : (
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {(selectedApp.additionalDocs || []).map((extraDoc: any, xIdx: number) => {
          const docUrl = typeof extraDoc === 'string'
            ? extraDoc
            : (extraDoc?.url || extraDoc?.data_url || '');

          const isImage =
            /\.(jpg|jpeg|png|webp|gif)(\?|$)/i.test(docUrl) ||
            String(extraDoc?.type || extraDoc?.mime_type || '').startsWith('image/') ||
            docUrl.startsWith('data:image/');

          return (
            <button
              key={xIdx}
              type="button"
              onClick={() => handleOpenDocument(extraDoc)}
              className="aspect-square overflow-hidden rounded-xl border border-cyan-900 bg-slate-950 hover:border-cyan-400 transition-all cursor-pointer"
              title="Open additional document"
            >
              {isImage && docUrl ? (
                <img
                  src={docUrl}
                  alt={`Additional document ${xIdx + 1}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-cyan-300">
                  <span className="text-3xl">📄</span>
                  <span className="text-[10px]">Open file</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    )}
  </div>
</details>


           <div className="p-3.5 bg-slate-950/80 border border-cyan-900/50 rounded-2xl space-y-2.5 text-xs">
  {(() => {
    const MAX_ADMIN_DOCS = 100;
    const appAny: any = selectedApp;
    const sb: any = supabase;
    const appList: any[] =
      typeof applications !== 'undefined' && Array.isArray(applications) ? applications : [];

    const cleanId = (val: any) => {
      if (val === undefined || val === null) return '';
      const s = String(val).trim();
      return !s || s.toLowerCase() === 'undefined' || s.toLowerCase() === 'null' ? '' : s;
    };

    const rawDbId = cleanId(appAny?.dbId);
    const rawId = cleanId(appAny?.id);
    const rawReqCode = cleanId(
      appAny?.req_code || appAny?.requestCode || appAny?.request_code
    );
    const isArvCode = /^ARV-/i.test(rawId) || /^ARV-/i.test(rawReqCode);
    const effectiveReqCode = rawReqCode || (isArvCode ? rawId : '');

    const numericDbId = /^\d+$/.test(rawDbId)
      ? Number(rawDbId)
      : /^\d+$/.test(rawId)
        ? Number(rawId)
        : null;

    const hasValidNumericId = numericDbId !== null;
    const hasValidReqCode = Boolean(effectiveReqCode);

    const matchesRow = (a: any) => {
      if (!a) return false;
      const aDbId = cleanId(a?.dbId);
      const aId = cleanId(a?.id);
      const aReq = cleanId(a?.req_code || a?.requestCode || a?.request_code);
      if (hasValidNumericId && ((aDbId && aDbId === String(numericDbId)) || (aId && aId === String(numericDbId)))) {
        return true;
      }
      if (hasValidReqCode && ((aReq && aReq === effectiveReqCode) || (aId && aId === effectiveReqCode))) {
        return true;
      }
      return false;
    };

    const liveRow = appList.find(matchesRow) || appAny;

    const parseDocs = (val: any): { name: string; url: string }[] => {
      const raw = val ?? [];
      const parsed =
        typeof raw === 'string'
          ? (() => {
              try {
                return JSON.parse(raw);
              } catch {
                return [];
              }
            })()
          : raw;
      return Array.isArray(parsed)
        ? parsed.filter((d: any) => d && typeof d.url === 'string' && d.url.trim().length > 0)
        : [];
    };

    const deliveryDocs =
      parseDocs(liveRow?.admin_delivery_docs).length > 0
        ? parseDocs(liveRow?.admin_delivery_docs)
        : parseDocs(liveRow?.details?.adminDeliveryDocs);

    const buildFilter = (query: any) => {
      if (hasValidNumericId) {
        return query.eq('id', numericDbId);
      }
      if (hasValidReqCode) {
        return query.eq('req_code', effectiveReqCode);
      }
      return null;
    };

    const updateLocalCache = (updatedDocs: { name: string; url: string }[], dbRow?: any) => {
      if (typeof setSelectedApp === 'function') {
        setSelectedApp((prev: any) =>
          prev
            ? {
                ...prev,
                ...(dbRow || {}),
                id: prev.id,
                dbId: dbRow?.id ?? prev.dbId,
                admin_delivery_docs: updatedDocs
              }
            : prev
        );
      }
      if (typeof setApplications === 'function') {
        setApplications((prev: any[]) =>
          Array.isArray(prev)
            ? prev.map((a) =>
                matchesRow(a)
                  ? {
                      ...a,
                      ...(dbRow || {}),
                      id: a.id,
                      dbId: dbRow?.id ?? a.dbId,
                      admin_delivery_docs: updatedDocs
                    }
                  : a
              )
            : prev
        );
      }
      try {
        const cacheKey = 'AIRAVAT_ALL_APPLICATIONS';
        const rawCache = window.localStorage.getItem(cacheKey);
        if (rawCache) {
          const parsed = JSON.parse(rawCache);
          if (Array.isArray(parsed)) {
            const nextCache = parsed.map((a: any) =>
              matchesRow(a)
                ? {
                    ...a,
                    ...(dbRow || {}),
                    id: a.id,
                    dbId: dbRow?.id ?? a.dbId,
                    admin_delivery_docs: updatedDocs
                  }
                : a
            );
            window.localStorage.setItem(cacheKey, JSON.stringify(nextCache));
          }
        }
      } catch {
        // Ignore storage errors
      }
    };

    const refreshFromDb = async (fallbackDocs: { name: string; url: string }[]) => {
      updateLocalCache(fallbackDocs);
      if (!sb?.from || (!hasValidNumericId && !hasValidReqCode)) return;

      const selectQuery = buildFilter(sb.from('applications').select('*'));
      if (!selectQuery) return;

      const { data, error } = await selectQuery.maybeSingle();
      if (error || !data) return;

      const dbDocs = parseDocs(data.admin_delivery_docs);
      updateLocalCache(
        dbDocs.length > 0 || Array.isArray(data.admin_delivery_docs) ? dbDocs : fallbackDocs,
        data
      );
    };

    const syncAppState = async (nextDocs: { name: string; url: string }[]) => {
      if (!sb?.from || (!hasValidNumericId && !hasValidReqCode)) {
        alert('Application id / req_code सापडला नाही; DB अपडेट झाले नाही.');
        return false;
      }

      const patch = { admin_delivery_docs: nextDocs };
      const updateQuery = buildFilter(sb.from('applications').update(patch));
      if (!updateQuery) return false;

      const { data, error } = await updateQuery
        .select('id, req_code, admin_delivery_docs')
        .maybeSingle();

      if (error) {
        alert('DB Update Failed: ' + error.message);
        return false;
      }
      if (!data) {
        alert('Supabase मध्ये जुळणारी row सापडली नाही.');
        return false;
      }

      const resolvedDocs = Array.isArray(data.admin_delivery_docs)
        ? parseDocs(data.admin_delivery_docs)
        : nextDocs;

      await refreshFromDb(resolvedDocs);
      return true;
    };

    return (
      <>
        <div className="flex items-center justify-between text-[10px] text-cyan-300 uppercase font-mono font-bold">
          <span>Admin Form Delivery (PDF / Image)</span>
          <span>{deliveryDocs.length} / {MAX_ADMIN_DOCS}</span>
        </div>

        <label className="block p-2.5 bg-slate-900 border border-slate-700 rounded-xl cursor-pointer text-slate-200 truncate text-center font-semibold hover:border-cyan-500/60 transition-all">
          <span>Send PDF / Image</span>
          <input
            type="file"
            multiple
            accept=".pdf,image/*"
            className="hidden"
            onChange={async (e) => {
              const files = Array.from(e.target.files || []);
              const keyFolder = effectiveReqCode || (hasValidNumericId ? String(numericDbId) : '');

              if (!files.length) return;
              if (!sb?.storage) {
                alert('Supabase storage client उपलब्ध नाही.');
                e.target.value = '';
                return;
              }
              if (!keyFolder) {
                alert('Application req_code / id missing आहे.');
                e.target.value = '';
                return;
              }

              const remainingSlots = MAX_ADMIN_DOCS - deliveryDocs.length;
              if (remainingSlots <= 0) {
                alert(`Admin limit reached: maximum ${MAX_ADMIN_DOCS} documents allowed per application.`);
                e.target.value = '';
                return;
              }

              const filesToUpload = files.slice(0, remainingSlots);
              if (files.length > remainingSlots) {
                alert(`Only ${remainingSlots} more file(s) can be added (max ${MAX_ADMIN_DOCS} for admin).`);
              }

              const results = await Promise.all(
                filesToUpload.map(async (f) => {
                  const safeName = f.name.replace(/[^a-zA-Z0-9._-]/g, '_');
                  const path = `admin-delivery/${keyFolder}/${Date.now()}-${safeName}`;
                  const { error: upErr } = await sb.storage
                    .from('documents')
                    .upload(path, f, { upsert: true });
                  if (upErr) {
                    alert(`Upload failed (${f.name}): ${upErr.message}`);
                    return null;
                  }
                  const { data } = sb.storage.from('documents').getPublicUrl(path);
                  return data?.publicUrl ? { name: f.name, url: data.publicUrl } : null;
                })
              );

              const uploaded = results.filter(Boolean) as { name: string; url: string }[];
              if (uploaded.length > 0) {
                const nextDocs = [...deliveryDocs, ...uploaded].slice(0, MAX_ADMIN_DOCS);
                const ok = await syncAppState(nextDocs);
                if (ok) alert('Documents sent successfully!');
              }
              e.target.value = '';
            }}
          />
        </label>

        <div className="space-y-1.5">
          <div className="text-[10px] text-slate-400 uppercase font-mono">
            Sent Documents ({deliveryDocs.length})
          </div>
          {deliveryDocs.length === 0 ? (
            <p className="text-[11px] text-slate-500 italic">No documents sent by admin yet.</p>
          ) : (
            deliveryDocs.map((doc, dIdx) => (
              <div
                key={`${doc.url}-${dIdx}`}
                className="p-2 bg-slate-900 border border-slate-800 rounded-xl flex items-center justify-between gap-2"
              >
                <span className="font-mono text-slate-200 truncate">
                  {doc?.name || `Document ${dIdx + 1}`}
                </span>
                <div className="flex gap-1.5 shrink-0">
                  <a
                    href={doc?.url || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2 py-1 bg-cyan-500/15 text-cyan-300 rounded-lg font-bold"
                  >
                    View Document
                  </a>
                  <a
                    href={doc?.url || '#'}
                    download={doc?.name || `doc-${dIdx + 1}`}
                    className="px-2 py-1 bg-emerald-500/15 text-emerald-300 rounded-lg font-bold"
                  >
                    Download
                  </a>
                  <button
                    type="button"
                    onClick={async () => {
                      const confirmed = window.confirm(
                        `Are you sure you want to delete "${doc?.name || 'this document'}"?`
                      );
                      if (!confirmed) return;
                      const nextDocs = deliveryDocs.filter((_, i) => i !== dIdx);
                      await syncAppState(nextDocs);
                    }}
                    className="px-2 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/40 rounded-lg font-bold cursor-pointer"
                  >
                    ✕ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </>
    );
  })()}
</div>

            {/* Status Control with Confirmation & Reject Reason Capture */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] text-slate-400 uppercase font-mono block">Application Status Control</span>
              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setStatusConfirmModal({
                      appId: selectedApp.id,
                      newStatus: 'In Progress',
                      applicantName: selectedApp.applicantName
                    })
                  }
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer shadow-lg transform active:scale-95 ${
                    selectedApp.status === 'In Progress'
                      ? 'bg-blue-600 text-white ring-2 ring-blue-400 shadow-blue-500/30'
                      : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  ⏳ In Progress (50%)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setStatusConfirmModal({
                      appId: selectedApp.id,
                      newStatus: 'Completed',
                      applicantName: selectedApp.applicantName
                    })
                  }
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer shadow-lg transform active:scale-95 ${
                    selectedApp.status === 'Completed'
                      ? 'bg-emerald-600 text-white ring-2 ring-emerald-400 shadow-emerald-500/30'
                      : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  ✓ Approve / Done (100%)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRejectRefundChoice(null);
                    setRejectStep('refund');
                    setCustomRejectReason('');
                    setRejectModalAppId(selectedApp.id);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer shadow-lg transform active:scale-95 ${
                    selectedApp.status === 'Rejected'
                      ? 'bg-rose-600 text-white ring-2 ring-rose-400 shadow-rose-500/30'
                      : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  ✕ Reject (With Reason)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Document Full View Modal */}
      {docPreviewModal && (
        <div
          onClick={() => setDocPreviewModal(null)}
          className="fixed inset-0 z-[120] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-slate-900 border border-slate-800 rounded-3xl max-w-xl w-full p-5 shadow-2xl relative"
          >
            <div className="flex justify-between items-center pb-3 border-b border-slate-800 mb-3">
              <h3 className="text-sm font-bold text-white truncate max-w-[350px]">
                📄 Attached Document: {docPreviewModal.name}
              </h3>
              <button
                type="button"
                onClick={() => setDocPreviewModal(null)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex justify-center items-center bg-slate-950 rounded-2xl p-4 min-h-[350px] max-h-[70vh] overflow-auto border border-slate-800 mb-4">
              {docPreviewModal.url ? (
                docPreviewModal.url.startsWith('data:application/pdf') ? (
                  <iframe src={docPreviewModal.url} className="w-full h-[60vh] rounded-xl border border-slate-800" title={docPreviewModal.name} />
                ) : (
                  <img src={docPreviewModal.url} alt={docPreviewModal.name} className="max-h-[60vh] max-w-full rounded-xl object-contain shadow-2xl" />
                )
              ) : (
                <div className="flex flex-col items-center justify-center p-8 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-3xl mb-3">📄</div>
                  <span className="text-sm font-bold text-white mb-1">{docPreviewModal.name}</span>
                  <span className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full mt-2">
                    डॉक्युमेंट अपलोड झाले आहे (नवीन फॉर्ममध्ये थेट फोटो दिसेल)
                  </span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              {docPreviewModal.url ? (
                <a
                  href={docPreviewModal.url}
                  download={docPreviewModal.name}
                  className="flex-1 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black rounded-xl text-center shadow-md cursor-pointer transition-all"
                >
                  Download Document
                </a>
              ) : (
                <span className="flex-1 py-2 bg-slate-800/70 text-slate-500 text-xs font-bold rounded-xl text-center">
                  No File URL
                </span>
              )}
              <button
                type="button"
                onClick={() => setDocPreviewModal(null)}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In Progress & Completed Confirmation Modal */}
      {statusConfirmModal && (
        <div className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-cyan-500/40 p-6 rounded-3xl max-w-md w-full space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <span>{statusConfirmModal.newStatus === 'Completed' ? '✅' : '⏳'}</span>
              <span>Confirm Status Update ({statusConfirmModal.newStatus})</span>
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Are you sure you want to mark <strong className="text-white">{statusConfirmModal.applicantName}</strong>&apos;s application (<span className="font-mono text-cyan-400">{statusConfirmModal.appId}</span>) as{' '}
              <strong className={statusConfirmModal.newStatus === 'Completed' ? 'text-emerald-400' : 'text-blue-400'}>
                {statusConfirmModal.newStatus}
              </strong>
              ? This will immediately update on the customer&apos;s dashboard.
            </p>
            <div className="flex gap-2 pt-1">
              {statusConfirmModal.newStatus === 'Completed' && completedStep === 'confirm' ? (
                <div className="flex-1 space-y-2">
                  <p className="text-xs text-amber-300 font-bold text-center">
                    Ya form che paise refund kele aahet ka?
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        const { appId } = statusConfirmModal;
                        const appObj: any = applications.find(
                          (a: any) => String(a.id) === String(appId) || String(a.dbId) === String(appId)
                        );
                        setCompletedStep('confirm');
                        setStatusConfirmModal(null);
                        await updateStatusWithReason(appId, 'Completed', '', {
                          isRefunded: true,
                          refundAmount: parseAppFee(appObj)
                        });
                      }}
                      className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Yes (Refunded)
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        const { appId } = statusConfirmModal;
                        setCompletedStep('confirm');
                        setStatusConfirmModal(null);
                        await updateStatusWithReason(appId, 'Completed', '', {
                          isRefunded: false,
                          refundAmount: 0
                        });
                      }}
                      className="flex-1 py-2.5 bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                    >
                      No
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    const { appId, newStatus } = statusConfirmModal;
                    setCompletedStep('confirm');
                    setStatusConfirmModal(null);
                    await updateStatusWithReason(appId, newStatus, '', {
                      isRefunded: false,
                      refundAmount: 0
                    });
                  }}
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl shadow cursor-pointer transition-all"
                >
                  Yes, Confirm ({statusConfirmModal.newStatus})
                </button>
              )}
              <button
                type="button"
                onClick={() => setStatusConfirmModal(null)}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectModalAppId && (
        <div className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-rose-900/50 p-6 rounded-3xl max-w-md w-full space-y-4 shadow-2xl">
            {rejectStep === 'refund' ? (
              <>
                <h3 className="text-sm font-bold text-amber-300">Refund Confirmation</h3>
                <p className="text-xs text-slate-300">Ya form che paise refund kele aahet ka?</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => { setRejectRefundChoice('yes'); setRejectStep('reason'); }}
                    className="flex-1 py-2.5 bg-emerald-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => { setRejectRefundChoice('no'); setRejectStep('reason'); }}
                    className="flex-1 py-2.5 bg-slate-700 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    No
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => { setRejectModalAppId(null); setRejectRefundChoice(null); setRejectStep('refund'); }}
                  className="w-full py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
              </>
            ) : (
              <>
                <h3 className="text-sm font-bold text-rose-400">Specify Rejection Reason</h3>
                <p className="text-xs text-slate-400">Refund: {rejectRefundChoice === 'yes' ? 'Yes' : 'No'}</p>
                <textarea
                  rows={3}
                  value={customRejectReason}
                  onChange={(e) => setCustomRejectReason(e.target.value)}
                  placeholder="e.g., Document is blurry / Signature mismatch..."
                  className="w-full p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white outline-none focus:border-rose-500"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const targetId = rejectModalAppId;
                      const reason = customRejectReason.trim() || 'Documents are incomplete or invalid.';
                      const appObj: any = applications.find((a: any) => String(a.id) === String(targetId) || String(a.dbId) === String(targetId));
                      const isRef = rejectRefundChoice === 'yes';
                      setRejectModalAppId(null);
                      setRejectRefundChoice(null);
                      setRejectStep('refund');
                      setCustomRejectReason('');
                      if (targetId) {
                        await updateStatusWithReason(targetId, 'Rejected', reason, {
                          isRefunded: isRef,
                          refundAmount: isRef ? parseAppFee(appObj) : 0
                        });
                      }
                    }}
                    className="flex-1 py-2.5 bg-rose-600 text-white text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Confirm Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => { setRejectModalAppId(null); setRejectRefundChoice(null); setRejectStep('refund'); }}
                    className="px-4 py-2.5 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {/* Customer Profile & Applications Modal (100% English + Live 15-Point Sync) */}
      {selectedCustomerModal && (() => {
        const curEmail = (selectedCustomerModal.email || selectedCustomerModal.user_email || '').trim().toLowerCase();

        // All applications for this Gmail account
        const userApps = applications.filter((a: any) =>
          (a.email && a.email.toLowerCase() === curEmail) ||
          (a.applicant_email && a.applicant_email.toLowerCase() === curEmail) ||
          (a.user_email && a.user_email.toLowerCase() === curEmail)
        );

        const pendingApps = userApps.filter((a: any) => a.status === 'Pending' || a.status === 'Pending Verification' || a.status === 'Submitted');
        const progressApps = userApps.filter((a: any) => a.status === 'In Progress');
        const doneApps = userApps.filter((a: any) => a.status === 'Completed');
        const rejectedApps = userApps.filter((a: any) => a.status === 'Rejected');

        const validRevenue = userApps
          .filter((a: any) => a.status !== 'Rejected')
          .reduce((sum: number, curr: any) => {
            const num = Number(String(curr.totalFee || curr.total_fee || '0').replace(/[^0-9]/g, '')) || 0;
            return sum + num;
          }, 0);

        const displayedForms = userApps.filter((a: any) => {
          if (activeFormFilter === 'pending') return a.status === 'Pending' || a.status === 'Pending Verification' || a.status === 'Submitted';
          if (activeFormFilter === 'progress') return a.status === 'In Progress';
          if (activeFormFilter === 'completed') return a.status === 'Completed';
          if (activeFormFilter === 'rejected') return a.status === 'Rejected';
          return true;
        });

        const latestApp = userApps[0] || {};
        const displayFullName = selectedCustomerModal.full_name || selectedCustomerModal.name || latestApp.applicantName || 'Citizen Member';
        const displayMobile = selectedCustomerModal.mobile || latestApp.mobile || 'Not Provided';
        const displayGender = selectedCustomerModal.gender || latestApp.gender || 'Not Provided';
        const displayCategory = selectedCustomerModal.category || latestApp.category || 'Not Provided';

        const isEditingNow = Boolean(selectedCustomerModal._isEditingName);
        const draftNameVal = selectedCustomerModal._draftName ?? displayFullName;

        const handleAdminUpdateName = async () => {
          const newName = String(draftNameVal || '').trim();
          if (!newName || !curEmail) return;

          try {
            await (supabase as any)
              .from('profiles')
              .upsert({ email: curEmail, full_name: newName, updated_at: new Date().toISOString() }, { onConflict: 'email' });

            setSelectedCustomerModal((prev: any) => ({
              ...prev,
              full_name: newName,
              name: newName,
              _isEditingName: false
            }));
            setDbProfiles((prev: any[]) =>
              prev.map((p: any) => ((p.email || '').toLowerCase() === curEmail ? { ...p, full_name: newName, name: newName } : p))
            );
          } catch (err) {
            console.error('Failed to update customer name:', err);
          }
        };

        return (
          <div
            onClick={() => setSelectedCustomerModal(null)}
            className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-700/90 rounded-3xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-white"
            >
              {/* Header: Live Photo, Editable Name & Net Revenue */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/90 shrink-0">
                <div className="flex items-center gap-3.5">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border-2 border-cyan-500 bg-slate-950 flex items-center justify-center shadow-lg shrink-0">
                    {selectedCustomerModal.avatar_url ? (
                      <img src={selectedCustomerModal.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-3xl text-cyan-400">👤</span>
                    )}
                  </div>
                  <div>
                    {isEditingNow ? (
                      <div className="flex items-center gap-2 mb-1">
                        <input
                          type="text"
                          value={draftNameVal}
                          onChange={(e) =>
                            setSelectedCustomerModal((prev: any) => ({ ...prev, _draftName: e.target.value }))
                          }
                          className="bg-slate-900 border border-cyan-400 rounded-lg px-2.5 py-1 text-sm font-bold text-white outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAdminUpdateName}
                          className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black rounded-lg cursor-pointer"
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCustomerModal((prev: any) => ({ ...prev, _isEditingName: false }))
                          }
                          className="px-2 py-1 bg-slate-800 text-slate-300 text-xs rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-white leading-tight">{displayFullName}</h3>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCustomerModal((prev: any) => ({
                              ...prev,
                              _draftName: displayFullName,
                              _isEditingName: true
                            }))
                          }
                          className="px-2.5 py-1 bg-slate-800 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 rounded-lg text-[10px] font-bold cursor-pointer transition-all"
                        >
                          ✎ Edit Name
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCustomerModal((prev: any) => ({
                              ...prev,
                              _showFullProfile: !prev?._showFullProfile
                            }))
                          }
                          className={`px-3 py-1 rounded-lg text-[10px] font-black cursor-pointer transition-all shadow-md border ${
                            selectedCustomerModal._showFullProfile
                              ? 'bg-gradient-to-r from-fuchsia-500 to-amber-500 text-slate-950 border-amber-300/60'
                              : 'bg-gradient-to-r from-cyan-500 via-sky-500 to-indigo-500 text-slate-950 border-cyan-300/60 hover:brightness-110'
                          }`}
                        >
                          Profile
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedCustomerModal((prev: any) =>
                              prev ? { ...prev, _profileSlideOpen: true, _profileMode: 'customer' } : prev
                            )
                          }
                          className="px-2.5 py-1 rounded-lg text-[10px] font-black bg-emerald-400 text-slate-950 cursor-pointer"
                        >
                          15-Point Slide
                        </button>
                      </div>
                    )}
                    <p className="text-xs text-slate-400 font-mono">{curEmail}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800">
                        Verified Applicant Profile
                      </span>
                      <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                        Net Fees Collected: ₹{validRevenue}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedCustomerModal(null)}
                  className="w-8 h-8 rounded-full bg-slate-800 text-slate-300 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer transition-all"
                >
                  ✕
                </button>
              </div>

              {/* Filter Tabs: Total, Pending, In Progress, Done, Rejected */}
              <div className="px-6 py-3 bg-slate-950/50 border-b border-slate-800 flex items-center gap-2 overflow-x-auto shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveFormFilter('all')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    activeFormFilter === 'all' ? 'bg-cyan-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <span>Total</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-950/40 text-[10px]">{userApps.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFormFilter('pending')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    activeFormFilter === 'pending' ? 'bg-amber-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <span>Pending</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-950/40 text-[10px]">{pendingApps.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFormFilter('progress')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    activeFormFilter === 'progress' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <span>In Progress</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-950/40 text-[10px]">{progressApps.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFormFilter('completed')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    activeFormFilter === 'completed' ? 'bg-emerald-500 text-slate-950 shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <span>Done</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-950/40 text-[10px]">{doneApps.length}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveFormFilter('rejected')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-all flex items-center gap-1.5 ${
                    activeFormFilter === 'rejected' ? 'bg-rose-600 text-white shadow-md' : 'bg-slate-800 text-slate-300 hover:text-white'
                  }`}
                >
                  <span>Rejected</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-slate-950/40 text-[10px]">{rejectedApps.length}</span>
                </button>
              </div>
              <div className="px-6 py-3 bg-slate-950/80 border-b border-slate-800 shrink-0">
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-cyan-950/90 via-indigo-950/90 to-fuchsia-950/90 border border-cyan-500/40">
                  <div>
                    <h4 className="text-xs font-black text-cyan-200 uppercase">Citizen Profile Slide (15 Points)</h4>
                    <span className="text-[10px] text-emerald-300 font-mono">
                      {userApps.length} Forms • P:{pendingApps.length} / IP:{progressApps.length} / D:{doneApps.length} / R:{rejectedApps.length}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCustomerModal((prev: any) => (prev ? { ...prev, _profileSlideOpen: true, _profileMode: 'customer' } : prev))}
                      className="px-3.5 py-2 rounded-xl text-xs font-black bg-cyan-400 text-slate-950 cursor-pointer"
                    >
                      Customer Profile
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedCustomerModal((prev: any) => (prev ? { ...prev, _profileSlideOpen: true, _profileMode: 'admin' } : prev))}
                      className="px-3.5 py-2 rounded-xl text-xs font-black bg-fuchsia-400 text-slate-950 cursor-pointer"
                    >
                      Admin Profile
                    </button>
                  </div>
                </div>
              </div>
              {/* Scrollable Content: 1. Customer Applications -> 2. New 15-Point English Profile */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-6 space-y-6 text-xs">
                {/* 1. Applications List */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                    <span>Applications in Category ({displayedForms.length})</span>
                    <span className="text-[10px] text-slate-500 font-normal">Rejected forms are excluded from net revenue</span>
                  </h4>

                  {displayedForms.length === 0 ? (
                    <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-2xl text-center text-slate-500 text-xs">
                      No applications found in this category.
                    </div>
                  ) : (
                    displayedForms.map((app: any) => (
                      <div
                        key={app.id || app.dbId}
                        className="p-3.5 bg-slate-950/80 border border-slate-800 rounded-2xl flex items-center justify-between gap-3 shadow-md"
                      >
                        <div>
                          <div className="font-bold text-white text-sm">{app.serviceName || app.service_name}</div>
                          <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                            ID: {app.id} • Fee: {app.totalFee || `₹${app.total_fee || 0}`} • UTR: {app.utr || '-'}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={app.status}
                            onChange={async (e) => {
                              const newSt = e.target.value as any;
                              if (newSt === 'Rejected') {
                                setRejectModalAppId(app.id);
                                return;
                              }
                              await updateStatusWithReason(app.id, newSt);
                              setSelectedCustomerModal((prev: any) => (prev ? { ...prev } : prev));
                            }}
                            className="bg-slate-900 border border-slate-700 text-xs text-white rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-cyan-400 font-semibold cursor-pointer"
                          >
                            <option value="Pending">Pending</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Completed">Completed</option>
                            <option value="Rejected">Rejected</option>
                          </select>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="px-6 py-2.5 bg-gradient-to-r from-cyan-950/90 via-indigo-950/90 to-fuchsia-950/90 border-b border-cyan-500/40 flex flex-wrap items-center justify-between gap-2 shrink-0">
                <div>
                  <h4 className="text-xs font-black text-cyan-200 uppercase">Citizen Profile Slide (15 Points)</h4>
                  <span className="text-[10px] text-emerald-300 font-mono">
                    {userApps.length} Forms • P:{pendingApps.length} / IP:{progressApps.length} / D:{doneApps.length} / R:{rejectedApps.length}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedCustomerModal((prev: any) => (prev ? { ...prev, _profileSlideOpen: true, _profileMode: 'customer' } : prev))}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-cyan-400 hover:bg-cyan-300 text-slate-950 cursor-pointer"
                  >
                    Customer Profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedCustomerModal((prev: any) => (prev ? { ...prev, _profileSlideOpen: true, _profileMode: 'admin' } : prev))}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-black bg-fuchsia-400 hover:bg-fuchsia-300 text-slate-950 cursor-pointer"
                  >
                    Admin Profile
                  </button>
                </div>
              </div>

                {selectedCustomerModal?._profileSlideOpen ? (
                  <div
                    onClick={() =>
                      setSelectedCustomerModal((prev: any) =>
                        prev ? { ...prev, _profileSlideOpen: false, _isEditing15Profile: false } : prev
                      )
                    }
                    className="fixed inset-0 z-[100000] bg-black/80 backdrop-blur-sm flex justify-end"
                  >
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="w-full max-w-xl bg-slate-950 border-l border-cyan-500/40 h-full flex flex-col overflow-hidden shadow-2xl"
                    >
                      <div className="px-6 py-4 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-11 rounded-xl overflow-hidden border border-cyan-400/50 bg-slate-950 flex items-center justify-center shrink-0">
                            {selectedCustomerModal?.avatar_url ? (
                              <img src={selectedCustomerModal.avatar_url} alt={displayFullName} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-sm font-black text-cyan-300">
                                {String(displayFullName || 'U').charAt(0).toUpperCase()}
                              </span>
                            )}
                          </div>
                          <div>
                            <h3 className="text-sm font-black text-white">{displayFullName}</h3>
                            <p className="text-[11px] text-cyan-300 font-mono">{curEmail}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedCustomerModal((prev: any) =>
                                prev ? { ...prev, _profileMode: 'customer', _isEditing15Profile: false } : prev
                              )
                            }
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black cursor-pointer ${
                              selectedCustomerModal?._profileMode !== 'admin'
                                ? 'bg-cyan-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:text-white'
                            }`}
                          >
                            Customer Profile
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedCustomerModal((prev: any) =>
                                prev ? { ...prev, _profileMode: 'admin' } : prev
                              )
                            }
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-black cursor-pointer ${
                              selectedCustomerModal?._profileMode === 'admin'
                                ? 'bg-fuchsia-400 text-slate-950'
                                : 'bg-slate-800 text-slate-300 hover:text-white'
                            }`}
                          >
                            Admin Profile
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedCustomerModal((prev: any) =>
                                prev ? { ...prev, _profileSlideOpen: false, _isEditing15Profile: false } : prev
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-white cursor-pointer"
                          >
                            ← Back
                          </button>
                        </div>
                      </div>

                      <div className="px-6 py-2.5 bg-slate-950 border-b border-slate-800/80 flex items-center justify-between text-[11px]">
                        <span className="font-mono text-emerald-300">
                          {selectedCustomerModal?._profileMode === 'admin'
                            ? '🔒 Admin Copy (Editable, Customer sync ne badlat nahi)'
                            : '● Live Auto-Sync (Customer update karel tashi update hoil)'}
                        </span>
                        {selectedCustomerModal?._profileMode === 'admin' && (
                          selectedCustomerModal?._isEditing15Profile ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  const targetEmail = String(curEmail || '').trim().toLowerCase();
                                  const d: any = selectedCustomerModal?._profileDraft || {};
                                  const resolvedMobile =
  d.mobile ?? selectedCustomerModal?.mobile ?? selectedCustomerModal?.admin_mobile ?? '';

const payload: Record<string, any> = {
  email: curEmail,
  mobile: resolvedMobile,
  admin_mobile: resolvedMobile,
  admin_father_name: d.father_name ?? '',
  admin_mother_name: d.mother_name ?? '',
  admin_dob: d.dob ?? '',
  admin_gender: d.gender ?? '',
  admin_alt_mobile: d.alt_mobile ?? '',
  admin_pan_no: d.pan_no ?? '',
  admin_category: d.category ?? '',
  admin_caste_name: d.caste_name ?? '',
  admin_annual_income: d.annual_income ?? '',
  admin_address: d.address ?? '',
  admin_taluka: d.taluka ?? '',
  admin_district: d.district ?? '',
  admin_pincode: d.pincode ?? '',
  admin_state: d.state ?? 'Maharashtra',
  updated_at: new Date().toISOString(),
};

                                  if (targetEmail && typeof window !== 'undefined') {
                                    try {
                                      window.localStorage.setItem(
                                        `AIRAVAT_ADMIN_PROFILE_${targetEmail}`,
                                        JSON.stringify(payload)
                                      );
                                    } catch {
                                      // Ignore storage quota errors
                                    }
                                  }

                                  if (targetEmail) {
                                    try {
                                      const sb: any = supabase;
                                      const rowId = selectedCustomerModal?.id;
                                      const updateBody = { ...payload, updated_at: new Date().toISOString() };

                                      const { data: updatedRows, error: updErr } = rowId
                                        ? await sb.from('profiles').update(updateBody).eq('id', rowId).select('id')
                                        : await sb.from('profiles').update(updateBody).ilike('email', targetEmail).select('id');

                                      if (updErr || !Array.isArray(updatedRows) || updatedRows.length === 0) {
                                        const upsertRow: Record<string, any> = { email: targetEmail, ...updateBody };
                                        if (rowId) upsertRow.id = rowId;
                                        const { error: upsErr } = await sb
                                          .from('profiles')
                                          .upsert(upsertRow, { onConflict: 'email' });
                                        if (upsErr) {
                                          console.error('Admin profile save error:', upsErr);
                                        }
                                      }
                                    } catch (err) {
                                      console.error('Admin profile save exception:', err);
                                    }
                                  }

                                  setSelectedCustomerModal((prev: any) =>
                                    prev ? { ...prev, ...payload, _isEditing15Profile: false, _profileDraft: null } : prev
                                  );
                                  setDbProfiles((prev: any[]) =>
                                    Array.isArray(prev)
                                      ? prev.map((p: any) =>
                                          String(p?.email || '').trim().toLowerCase() === targetEmail ? { ...p, ...payload } : p
                                        )
                                      : prev
                                  );
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-400 text-slate-950 font-black cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedCustomerModal((prev: any) =>
                                    prev ? { ...prev, _isEditing15Profile: false, _profileDraft: null } : prev
                                  )
                                }
                                className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                const isAdm = selectedCustomerModal?._profileMode === 'admin';
                                const initialDraft = {
                                  mobile: isAdm ? (selectedCustomerModal?.admin_mobile ?? selectedCustomerModal?.mobile ?? '') : (selectedCustomerModal?.mobile ?? ''),
                                  father_name: isAdm ? (selectedCustomerModal?.admin_father_name ?? selectedCustomerModal?.father_name ?? '') : (selectedCustomerModal?.father_name ?? ''),
                                  mother_name: isAdm ? (selectedCustomerModal?.admin_mother_name ?? selectedCustomerModal?.mother_name ?? '') : (selectedCustomerModal?.mother_name ?? ''),
                                  dob: isAdm ? (selectedCustomerModal?.admin_dob ?? selectedCustomerModal?.dob ?? '') : (selectedCustomerModal?.dob ?? ''),
                                  gender: isAdm ? (selectedCustomerModal?.admin_gender ?? displayGender ?? '') : (displayGender ?? ''),
                                  alt_mobile: isAdm ? (selectedCustomerModal?.admin_alt_mobile ?? selectedCustomerModal?.alt_mobile ?? '') : (selectedCustomerModal?.alt_mobile ?? ''),
                                  pan_no: isAdm ? (selectedCustomerModal?.admin_pan_no ?? selectedCustomerModal?.pan_no ?? '') : (selectedCustomerModal?.pan_no ?? ''),
                                  category: isAdm ? (selectedCustomerModal?.admin_category ?? displayCategory ?? '') : (displayCategory ?? ''),
                                  caste_name: isAdm ? (selectedCustomerModal?.admin_caste_name ?? selectedCustomerModal?.caste_name ?? '') : (selectedCustomerModal?.caste_name ?? ''),
                                  annual_income: isAdm ? (selectedCustomerModal?.admin_annual_income ?? selectedCustomerModal?.annual_income ?? '') : (selectedCustomerModal?.annual_income ?? ''),
                                  address: isAdm ? (selectedCustomerModal?.admin_address ?? selectedCustomerModal?.address ?? '') : (selectedCustomerModal?.address ?? ''),
                                  taluka: isAdm ? (selectedCustomerModal?.admin_taluka ?? selectedCustomerModal?.taluka ?? '') : (selectedCustomerModal?.taluka ?? ''),
                                  district: isAdm ? (selectedCustomerModal?.admin_district ?? selectedCustomerModal?.district ?? '') : (selectedCustomerModal?.district ?? ''),
                                  pincode: isAdm ? (selectedCustomerModal?.admin_pincode ?? selectedCustomerModal?.pincode ?? '') : (selectedCustomerModal?.pincode ?? ''),
                                  state: isAdm ? (selectedCustomerModal?.admin_state ?? selectedCustomerModal?.state ?? 'Maharashtra') : (selectedCustomerModal?.state ?? 'Maharashtra'),
                                };
                                setSelectedCustomerModal((prev: any) =>
                                  prev ? { ...prev, _isEditing15Profile: true, _profileDraft: initialDraft } : prev
                                );
                              }}
                              className="px-2.5 py-1 rounded-lg bg-amber-400/20 text-amber-300 border border-amber-400/40 font-black cursor-pointer"
                            >
                              ✎ Edit Profile
                            </button>
                          )
                        )}
                      </div><div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
                        <div className="bg-gradient-to-br from-slate-950 via-cyan-950/35 to-sky-950/40 p-4 rounded-2xl border border-cyan-500/35 space-y-3">
                          <span className="text-[10px] font-black text-cyan-300 uppercase tracking-wider block">
                            1. Personal & Family Details
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-200">
                            <div className="sm:col-span-2 p-3 rounded-xl bg-slate-900/85 border border-cyan-500/20">
                              <span className="text-cyan-300/80 block text-[10px]">1. Full Name (As per Govt ID):</span>
                              <span className="font-bold text-white text-sm">{displayFullName}</span>
                            </div>
                            {[
                              ['father_name', 'admin_father_name', "2. Father's Name", 'text-sky-300/80'],
                              ['mother_name', 'admin_mother_name', "3. Mother's Name", 'text-fuchsia-300/80'],
                              ['dob', 'admin_dob', '4. Date of Birth', 'text-amber-300/80'],
                              ['gender', 'admin_gender', '5. Gender', 'text-emerald-300/80'],
                            ].map(([cKey, aKey, label, colorClass]) => {
                              const isAdm = selectedCustomerModal?._profileMode === 'admin';
                              const editing = isAdm && Boolean(selectedCustomerModal?._isEditing15Profile);
                              const val = isAdm
                                ? (selectedCustomerModal?.[aKey] ?? selectedCustomerModal?.[cKey] ?? '')
                                : (selectedCustomerModal?.[cKey] ?? '');
                              return (
                                <div key={cKey} className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                                  <span className={`${colorClass} block text-[10px]`}>{label}:</span>
                                  {editing ? (
                                    <input
                                      type="text"
                                      value={selectedCustomerModal?._profileDraft?.[cKey] ?? ''}
                                      onChange={(e) =>
                                        setSelectedCustomerModal((prev: any) =>
                                          prev ? { ...prev, _profileDraft: { ...(prev._profileDraft || {}), [cKey]: e.target.value } } : prev
                                        )
                                      }
                                      className="mt-1 w-full bg-slate-950 border border-cyan-500/40 rounded-lg px-2 py-1 text-white outline-none"
                                    />
                                  ) : (
                                    <span className="text-white capitalize">{val || 'Not Provided'}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-slate-950 via-indigo-950/35 to-fuchsia-950/35 p-4 rounded-2xl border border-indigo-500/35 space-y-3">
                          <span className="text-[10px] font-black text-indigo-300 uppercase tracking-wider block">
                            2. Contact & Official ID Proofs
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-200 font-mono">
                            <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                              <span className="text-emerald-300/80 block text-[10px] font-sans">6. Primary Mobile:</span>
                              <span className="text-emerald-300 font-bold">{displayMobile}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                              <span className="text-cyan-300/80 block text-[10px] font-sans">7. Alt Mobile / WhatsApp:</span>
                              {selectedCustomerModal?._profileMode === 'admin' && selectedCustomerModal?._isEditing15Profile ? (
                                <input
                                  type="text"
                                  value={selectedCustomerModal?._profileDraft?.alt_mobile ?? ''}
                                  onChange={(e) =>
                                    setSelectedCustomerModal((prev: any) =>
                                      prev ? { ...prev, _profileDraft: { ...(prev._profileDraft || {}), alt_mobile: e.target.value } } : prev
                                    )
                                  }
                                  className="mt-1 w-full bg-slate-950 border border-cyan-500/40 rounded-lg px-2 py-1 text-white outline-none"
                                />
                              ) : (
                                <span className="text-cyan-200">
                                  {(selectedCustomerModal?._profileMode === 'admin'
                                    ? (selectedCustomerModal?.admin_alt_mobile ?? selectedCustomerModal?.alt_mobile)
                                    : selectedCustomerModal?.alt_mobile) || 'Not Provided'}
                                </span>
                              )}
                            </div>
                            <div className="sm:col-span-2 p-3 rounded-xl bg-slate-900/85 border border-indigo-500/20">
                              <span className="text-indigo-300/80 block text-[10px] font-sans">8. Registered Email:</span>
                              <span className="text-sky-300 font-bold">{curEmail}</span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                              <span className="text-amber-300/80 block text-[10px] font-sans">9. Aadhaar Card No:</span>
                              <span className="text-amber-300">
                                {selectedCustomerModal?.aadhaar_no ? '[Aadhaar Redacted]' : 'Not Provided'}
                              </span>
                            </div>
                            <div className="p-3 rounded-xl bg-slate-900/85 border border-slate-800">
                              <span className="text-fuchsia-300/80 block text-[10px] font-sans">10. PAN Card No:</span>
                              {selectedCustomerModal?._profileMode === 'admin' && selectedCustomerModal?._isEditing15Profile ? (
                                <input
                                  type="text"
                                  value={selectedCustomerModal?._profileDraft?.pan_no ?? ''}
                                  onChange={(e) =>
                                    setSelectedCustomerModal((prev: any) =>
                                      prev ? { ...prev, _profileDraft: { ...(prev._profileDraft || {}), pan_no: e.target.value } } : prev
                                    )
                                  }
                                  className="mt-1 w-full bg-slate-950 border border-cyan-500/40 rounded-lg px-2 py-1 text-white uppercase outline-none"
                                />
                              ) : (
                                <span className="uppercase text-fuchsia-300 font-bold">
                                  {(selectedCustomerModal?._profileMode === 'admin'
                                    ? (selectedCustomerModal?.admin_pan_no ?? selectedCustomerModal?.pan_no)
                                    : selectedCustomerModal?.pan_no) || 'Not Provided'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-slate-950 via-emerald-950/30 to-teal-950/35 p-4 rounded-2xl border border-emerald-500/35 space-y-3">
                          <span className="text-[10px] font-black text-emerald-300 uppercase tracking-wider block">
                            3. Category, Income & Address
                          </span>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-200">
                            {[
                              ['category', 'admin_category', '11. Category', 'text-amber-300/80'],
                              ['caste_name', 'admin_caste_name', '12. Caste / Sub-Caste', 'text-cyan-300/80'],
                              ['annual_income', 'admin_annual_income', '13. Annual Income (₹)', 'text-emerald-300/80'],
                              ['address', 'admin_address', '14. Permanent Address', 'text-slate-400'],
                              ['taluka', 'admin_taluka', '15a. Taluka', 'text-sky-300/80'],
                              ['district', 'admin_district', '15b. District', 'text-indigo-300/80'],
                              ['pincode', 'admin_pincode', '15c. Pincode', 'text-amber-300/80'],
                              ['state', 'admin_state', '15d. State', 'text-emerald-300/80'],
                            ].map(([cKey, aKey, label, colorClass]) => {
                              const isAdm = selectedCustomerModal?._profileMode === 'admin';
                              const editing = isAdm && Boolean(selectedCustomerModal?._isEditing15Profile);
                              const val = isAdm
                                ? (selectedCustomerModal?.[aKey] ?? selectedCustomerModal?.[cKey] ?? '')
                                : (selectedCustomerModal?.[cKey] ?? '');
                              return (
                                <div
                                  key={cKey}
                                  className={`${cKey === 'annual_income' || cKey === 'address' ? 'sm:col-span-2' : ''} p-3 rounded-xl bg-slate-900/85 border border-slate-800`}
                                >
                                  <span className={`${colorClass} block text-[10px]`}>{label}:</span>
                                  {editing ? (
                                    <input
                                      type="text"
                                      value={selectedCustomerModal?._profileDraft?.[cKey] ?? ''}
                                      onChange={(e) =>
                                        setSelectedCustomerModal((prev: any) =>
                                          prev ? { ...prev, _profileDraft: { ...(prev._profileDraft || {}), [cKey]: e.target.value } } : prev
                                        )
                                      }
                                      className="mt-1 w-full bg-slate-950 border border-emerald-500/40 rounded-lg px-2 py-1 text-white outline-none"
                                    />
                                  ) : (
                                    <span className="text-white">
                                      {cKey === 'annual_income' && val ? `₹${val}` : (val || 'Not Provided')}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Footer */}
              <div className="px-6 py-3.5 border-t border-slate-800 bg-slate-950/90 flex justify-end shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedCustomerModal(null)}
                  className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl cursor-pointer transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

export default function AdminDashboardPage() {
  return <AdminConsole />;
} 