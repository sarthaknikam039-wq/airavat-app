'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  'https://rczigueskhwrysjuhjsl.supabase.co';

const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJjemlndWVza2h3cnlzanVoanNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzI1MjA0MDAsImV4cCI6MjA0ODA5NjQwMH0.dummy';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

function TrackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderId = searchParams.get('id');

  const [currentOrder, setCurrentOrder] = useState<any>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMsg, setChatMsg] = useState('');
  const [chatList, setChatList] = useState<any[]>([]);

  const userEmail = "sarthaknikam039@gmail.com";

  useEffect(() => {
    if (!orderId) {
      router.push('/');
      return;
    }

    async function loadOrder() {
      const { data } = await supabase
        .from('applications')
        .select('*')
        .eq('id', orderId)
        .single();

      if (data) setCurrentOrder(data);
    }
    loadOrder();

    // Listen to Boss live updates
    const channel = supabase
      .channel(`customer-track-${orderId}`)
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'applications', filter: `id=eq.${orderId}` },
        (payload) => {
          setCurrentOrder(payload.new);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId, router]);

  // Chat Sync
  useEffect(() => {
    if (!orderId) return;

    async function loadChat() {
      const { data } = await supabase
        .from('support_messages')
        .select('*')
        .eq('request_id', String(orderId))
        .order('created_at', { ascending: true });

      if (data) setChatList(data);
    }
    loadChat();

    const chatChannel = supabase
      .channel(`cust-chat-${orderId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'support_messages', filter: `request_id=eq.${orderId}` },
        (payload) => {
          setChatList((prev) => [...prev, payload.new]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(chatChannel);
    };
  }, [orderId]);

  const handleSendChat = async () => {
    if (!chatMsg.trim() || !orderId) return;
    const newEntry = {
      request_id: String(orderId),
      sender_type: 'customer',
      sender_email: userEmail,
      message: chatMsg.trim()
    };
    setChatList((prev) => [...prev, { ...newEntry, id: Date.now() }]);
    setChatMsg('');
    await supabase.from('support_messages').insert([newEntry]);
  };

  if (!orderId) return null;

  const progress = currentOrder?.progress_percent || 25;

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 md:p-8 font-sans pb-24">
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <div>
            <h1 className="text-xl font-bold text-white">AIRAVAT – अर्जाचा थेट मागोवा (Live Tracking)</h1>
            <p className="text-xs text-slate-400 mt-0.5">खाते: {userEmail}</p>
          </div>
          <button 
            onClick={() => router.push('/')}
            className="text-xs px-3 py-1.5 bg-slate-900 border border-slate-700 text-cyan-400 rounded-lg font-semibold"
          >
            ← Back to Dashboard
          </button>
        </div>

        {/* Live Progress Bar Card */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex justify-between items-center">
            <div>
              <span className="font-mono text-xs text-cyan-400 font-bold">Request #{orderId}</span>
              <h2 className="text-lg font-bold text-white mt-0.5">{currentOrder?.service_name || 'सेवा'}</h2>
            </div>
            <span className="px-3.5 py-1.5 text-xs font-bold rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              ● Status: {currentOrder?.status || 'Submitted'}
            </span>
          </div>

          {/* Dynamic Progress Bar */}
          <div className="space-y-1.5 pt-2">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-300">कामाची प्रगती (Progress):</span>
              <span className="text-cyan-400 font-bold font-mono">{progress}% पूर्ण</span>
            </div>
            <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden p-0.5 border border-slate-700">
              <div 
                className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
          <h3 className="text-sm font-semibold text-slate-200">⏱️ Live Timeline टप्पे</h3>
          <div className="relative border-l border-cyan-600/40 ml-4 space-y-4 pl-6 text-xs py-2">
            {[
              'Request Received (अर्ज प्राप्त झाला)',
              'Document Verified (कागदपत्रे तपासली)',
              'Processing Started (फॉर्म भरण्याचे काम सुरू)',
              'Admin Final Review (मालकाकडून तपासणी)',
              'Completed (काम पूर्ण)'
            ].map((step, idx) => (
              <div key={idx} className="relative">
                <span className={`absolute -left-[31px] top-0.5 w-3.5 h-3.5 rounded-full ring-4 ring-slate-950 ${idx * 25 <= progress ? 'bg-cyan-400' : 'bg-slate-700'}`}></span>
                <p className="font-semibold text-slate-200">{step}</p>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Live Chat with Boss */}
      <div className="fixed bottom-6 right-6 z-50">
        {!chatOpen ? (
          <button 
            onClick={() => setChatOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-2xl transition-all cursor-pointer"
          >
            <span className="text-lg">💬</span>
            <span className="text-xs font-bold">AIRAVAT Support Chat</span>
          </button>
        ) : (
          <div className="w-80 h-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-xs">
            <div className="p-3 bg-emerald-700 text-white font-bold flex justify-between items-center">
              <span>💬 Sarthak Boss Support</span>
              <button onClick={() => setChatOpen(false)} className="text-white hover:text-slate-200 font-bold px-2">✕</button>
            </div>
            <div className="flex-1 p-3 overflow-y-auto space-y-2">
              {chatList.map((m, i) => (
                <div key={i} className={`p-2 rounded-xl max-w-[85%] ${m.sender_type === 'customer' ? 'ml-auto bg-blue-600 text-white' : 'bg-slate-800 text-slate-200 border border-slate-700'}`}>
                  <p className="font-semibold text-[10px] text-slate-300">
                    {m.sender_type === 'customer' ? 'You' : 'Sarthak Boss (Admin)'}
                  </p>
                  <p>{m.message}</p>
                </div>
              ))}
            </div>
            <div className="p-2 border-t border-slate-800 flex gap-2">
              <input 
                type="text" 
                value={chatMsg}
                onChange={(e) => setChatMsg(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                placeholder="Type a message..."
                className="flex-1 p-2 bg-slate-800 rounded-xl outline-none text-white border border-slate-700 text-xs"
              />
              <button onClick={handleSendChat} className="px-3 py-1 bg-emerald-600 rounded-xl font-bold text-white">
                Send
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="p-10 text-white">Loading Live Tracking...</div>}>
      <TrackContent />
    </Suspense>
  );
}