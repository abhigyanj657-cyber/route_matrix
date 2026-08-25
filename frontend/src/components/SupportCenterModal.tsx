import React, { useState } from 'react';
import { useSaathiStore } from '../store/useSaathiStore';
import { useLanguageStore } from '../store/languageStore';
import { X, MessageSquare, AlertCircle, Plus, Send, Clock, CheckCircle2, ShieldAlert, Paperclip, ChevronRight } from 'lucide-react';

export const SupportCenterModal: React.FC = () => {
  const {
    isSupportModalOpen,
    closeSupportModal,
    supportTickets,
    activeTicket,
    selectTicket,
    createNewTicket,
    replyToTicket,
    currentUser,
    pendingDemands
  } = useSaathiStore();
  const { t } = useLanguageStore();

  const [activeTab, setActiveTab] = useState<'CHAT' | 'CREATE'>('CHAT');
  const [replyMessage, setReplyMessage] = useState('');

  // New Ticket Form state
  const [ticketForm, setTicketForm] = useState({
    demand_id: '',
    category: 'DELAYED_SHIPMENT',
    priority: 'MEDIUM',
    subject: '',
    description: '',
    evidence_photos: ''
  });

  if (!isSupportModalOpen) return null;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const photos = ticketForm.evidence_photos
      ? ticketForm.evidence_photos.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    createNewTicket({
      user_id: currentUser?.id || 1,
      demand_id: ticketForm.demand_id ? Number(ticketForm.demand_id) : undefined,
      category: ticketForm.category,
      priority: ticketForm.priority,
      subject: ticketForm.subject,
      description: ticketForm.description,
      evidence_photos: photos
    });

    setTicketForm({
      demand_id: '',
      category: 'DELAYED_SHIPMENT',
      priority: 'MEDIUM',
      subject: '',
      description: '',
      evidence_photos: ''
    });
    setActiveTab('CHAT');
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyMessage.trim()) return;
    replyToTicket(activeTicket.id, replyMessage.trim());
    setReplyMessage('');
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-6 h-[80vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
              <MessageSquare className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-100">{t('support.modalTitle')}</h2>
              <p className="text-xs text-slate-400">Live Logistics Dispute Resolution & Consignment Support</p>
            </div>
          </div>
          <button
            onClick={closeSupportModal}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center justify-between px-6 py-2.5 bg-slate-950/40 border-b border-slate-800 shrink-0">
          <div className="flex space-x-2">
            <button
              onClick={() => setActiveTab('CHAT')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${activeTab === 'CHAT' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              {t('support.activeTickets')} ({supportTickets.length})
            </button>
            <button
              onClick={() => setActiveTab('CREATE')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition flex items-center gap-1 ${activeTab === 'CREATE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-slate-400 hover:bg-slate-800'}`}
            >
              <Plus className="w-3.5 h-3.5" /> {t('support.newTicket')}
            </button>
          </div>
        </div>

        {/* Split Content */}
        {activeTab === 'CHAT' ? (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
            {/* Left Ticket List */}
            <div className="w-full md:w-80 border-r border-slate-800 overflow-y-auto bg-slate-950/30 divide-y divide-slate-800/60">
              {supportTickets.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  No dispute tickets found.
                </div>
              ) : (
                supportTickets.map((tkt) => {
                  const isSelected = activeTicket?.id === tkt.id;
                  return (
                    <div
                      key={tkt.id}
                      onClick={() => selectTicket(tkt.id)}
                      className={`p-3.5 cursor-pointer transition flex items-start justify-between ${isSelected ? 'bg-slate-800/80 border-l-4 border-cyan-400' : 'hover:bg-slate-800/40'}`}
                    >
                      <div className="space-y-1 pr-2">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-mono font-bold text-cyan-400">{tkt.ticket_number}</span>
                          <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${tkt.priority === 'CRITICAL' ? 'bg-rose-500/20 text-rose-300' : tkt.priority === 'HIGH' ? 'bg-amber-500/20 text-amber-300' : 'bg-slate-700 text-slate-300'}`}>
                            {tkt.priority}
                          </span>
                        </div>
                        <h4 className="text-xs font-medium text-slate-200 line-clamp-1">{tkt.subject}</h4>
                        <div className="flex items-center space-x-2 text-[10px] text-slate-400">
                          <span>{tkt.category.replace('_', ' ')}</span>
                          <span>•</span>
                          <span className="text-emerald-400 font-semibold">{tkt.status}</span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 mt-1" />
                    </div>
                  );
                })
              )}
            </div>

            {/* Right Chat Thread */}
            <div className="flex-1 flex flex-col bg-slate-900">
              {activeTicket ? (
                <>
                  {/* Thread Header */}
                  <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm font-bold text-cyan-400">{activeTicket.ticket_number}</span>
                        <span className="text-xs text-slate-400">• {activeTicket.category.replace('_', ' ')}</span>
                      </div>
                      <h3 className="text-xs font-semibold text-slate-200 mt-0.5">{activeTicket.subject}</h3>
                    </div>
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                      {activeTicket.status}
                    </span>
                  </div>

                  {/* Message Bubbles */}
                  <div className="flex-1 p-4 overflow-y-auto space-y-3">
                    {activeTicket.messages?.map((msg) => {
                      const isMe = msg.sender_id === (currentUser?.id || 1);
                      return (
                        <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                          <div className="flex items-center space-x-1 text-[10px] text-slate-400 mb-1 px-1">
                            <span className="font-semibold text-slate-300">{msg.sender_name || (isMe ? 'You' : 'Support Desk')}</span>
                            <span>•</span>
                            <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          <div className={`p-3 rounded-2xl text-xs max-w-md ${isMe ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-none' : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-none'}`}>
                            {msg.message}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Reply Input Box */}
                  <form onSubmit={handleSendReply} className="p-3 border-t border-slate-800 bg-slate-950/60 flex items-center space-x-2">
                    <input
                      type="text"
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      placeholder={t('support.typeMessage')}
                      className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                    <button
                      type="submit"
                      disabled={!replyMessage.trim()}
                      className="p-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl font-bold transition disabled:opacity-40"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-xs text-slate-500">
                  Select a ticket from the left panel to inspect the resolution thread.
                </div>
              )}
            </div>
          </div>
        ) : (
          /* CREATE TICKET FORM */
          <form onSubmit={handleCreateSubmit} className="p-6 space-y-4 overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t('support.category')}</label>
                <select
                  value={ticketForm.category}
                  onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="DELAYED_SHIPMENT">{t('support.categories.DELAYED_SHIPMENT')}</option>
                  <option value="DAMAGED_GOODS">{t('support.categories.DAMAGED_GOODS')}</option>
                  <option value="PRICING_ISSUE">{t('support.categories.PRICING_ISSUE')}</option>
                  <option value="DRIVER_MISBEHAVIOR">{t('support.categories.DRIVER_MISBEHAVIOR')}</option>
                  <option value="OTHER">{t('support.categories.OTHER')}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{t('support.priority')}</label>
                <select
                  value={ticketForm.priority}
                  onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
                >
                  <option value="LOW">{t('support.priorities.LOW')}</option>
                  <option value="MEDIUM">{t('support.priorities.MEDIUM')}</option>
                  <option value="HIGH">{t('support.priorities.HIGH')}</option>
                  <option value="CRITICAL">{t('support.priorities.CRITICAL')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">{t('support.selectOrder')}</label>
              <select
                value={ticketForm.demand_id}
                onChange={(e) => setTicketForm({ ...ticketForm, demand_id: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              >
                <option value="">None / General Logistics Inquiry</option>
                {pendingDemands.map((d) => (
                  <option key={d.id} value={d.id}>
                    Consignment #{d.id}: {d.pickup_city} ➔ {d.drop_city} ({d.cargo_type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">{t('support.subject')}</label>
              <input
                type="text"
                required
                value={ticketForm.subject}
                onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                placeholder="Brief summary of dispute..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">{t('support.description')}</label>
              <textarea
                rows={4}
                required
                value={ticketForm.description}
                onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                placeholder="Provide detailed information regarding the consignment issue..."
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">{t('support.evidence')}</label>
              <input
                type="text"
                value={ticketForm.evidence_photos}
                onChange={(e) => setTicketForm({ ...ticketForm, evidence_photos: e.target.value })}
                placeholder="Image URLs separated by comma (e.g. https://...)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold rounded-xl shadow-lg shadow-cyan-500/20 text-sm transition"
            >
              {t('support.createBtn')}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
