"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";

interface AdminChatBoxProps {
  selectedRequest: any;
}

export default function AdminOrderChatBox({ selectedRequest }: AdminChatBoxProps) {
  const [chats, setChats] = useState<any[]>([]);
  const [replyText, setReplyText] = useState("");

  const loadChats = async (reqId: number) => {
    const { data } = await supabase
      .from("order_chats")
      .select("*")
      .eq("request_id", reqId)
      .order("id", { ascending: true });

    if (data) setChats(data);
  };

  useEffect(() => {
    if (selectedRequest?.id) {
      loadChats(selectedRequest.id);
      const interval = setInterval(() => {
        loadChats(selectedRequest.id);
      }, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedRequest?.id]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedRequest?.id) return;

    const msg = replyText.trim();
    setReplyText("");

    setChats((prev) => [
      ...prev,
      { id: Date.now(), request_id: selectedRequest.id, sender: "admin", message: msg }
    ]);

    await supabase.from("order_chats").insert([
      { request_id: selectedRequest.id, sender: "admin", message: msg }
    ]);
  };

  if (!selectedRequest) {
    return (
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center text-xs text-slate-500">
        चॅट पाहण्यासाठी डाव्या बाजूने कोणताही ग्राहक निवडा.
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col h-[380px] shadow-xl">
      <div className="border-b border-slate-800 pb-2 mb-2 flex justify-between items-center">
        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
          💬 {selectedRequest.full_name} सोबत लाईव्ह संवाद
        </h4>
        <span className="text-[10px] text-emerald-400 font-mono">Live</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 py-2 pr-1">
        {chats.length === 0 ? (
          <p className="text-xs text-slate-500 text-center py-10">ग्राहकाकडून अद्याप कोणताही मेसेज आलेला नाही.</p>
        ) : (
          chats.map((c) => (
            <div key={c.id} className={`flex flex-col ${c.sender === "admin" ? "items-end" : "items-start"}`}>
              <div className={`max-w-[85%] px-3 py-1.5 rounded-2xl text-xs ${
                c.sender === "admin" ? "bg-blue-600 text-white rounded-br-none" : "bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none"
              }`}>
                <span className="block text-[8px] opacity-75 font-bold mb-0.5">
                  {c.sender === "admin" ? "तुम्ही (Malik)" : "ग्राहक"}
                </span>
                {c.message}
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t border-slate-800">
        <input
          type="text"
          value={replyText}
          onChange={(e) => setReplyText(e.target.value)}
          placeholder="ग्राहकाला उत्तर पाठवा..."
          className="flex-1 bg-slate-950 border border-slate-700 px-3.5 py-2 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
        />
        <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-xl text-xs font-bold transition">
          Reply
        </button>
      </form>
    </div>
  );
}
