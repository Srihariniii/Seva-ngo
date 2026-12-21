import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  MessageCircle,
  Phone,
  Calendar,
  AlertCircle,
  ShieldCheck,
  Filter,
  IndianRupee,
  ExternalLink
} from 'lucide-react';
import { donationsApi } from '../../services/api';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import { buildAdminDonorWhatsAppUrl } from '../../utils/donation';

const STATUS_OPTIONS = ['All', 'Pending', 'Payment Confirmed', 'Cancelled'];

export const AdminDonations = () => {
  const [donations, setDonations] = useState([]);
  const [summary, setSummary] = useState({
    totalCount: 0,
    pendingCount: 0,
    pendingAmount: 0,
    confirmedCount: 0,
    confirmedAmount: 0,
    cancelledCount: 0
  });
  const [waConfig, setWaConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Action Modals
  const [selectedDonation, setSelectedDonation] = useState(null);
  const [detailNotes, setDetailNotes] = useState('');
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [confirmNotes, setConfirmNotes] = useState('');
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelNotes, setCancelNotes] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDonations = useCallback(
    async ({ silent = false } = {}) => {
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError('');

      try {
        const params = {};
        if (statusFilter !== 'All') params.status = statusFilter;
        if (searchTerm.trim()) params.search = searchTerm.trim();
        if (dateFrom) params.dateFrom = dateFrom;
        if (dateTo) params.dateTo = dateTo;

        const res = await donationsApi.getAll(params);
        if (res.data?.success) {
          setDonations(res.data.data || []);
          if (res.data.summary) {
            setSummary(res.data.summary);
          }
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            'Failed to fetch donation records from server.'
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter, searchTerm, dateFrom, dateTo]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDonations();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchDonations]);

  useEffect(() => {
    (async () => {
      try {
        const res = await donationsApi.getAdminConfig();
        if (res.data?.success) {
          setWaConfig(res.data.data);
        }
      } catch {
        setWaConfig(null);
      }
    })();
  }, []);

  const showToast = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  const openDetailModal = (d) => {
    setSelectedDonation(d);
    setDetailNotes(d.adminNotes || '');
  };

  const openConfirmModal = (d) => {
    setConfirmTarget(d);
    setConfirmChecked(false);
    setConfirmNotes(d.adminNotes || '');
  };

  const openCancelModal = (d) => {
    setCancelTarget(d);
    setCancelNotes(d.adminNotes || '');
  };

  const handleConfirmPayment = async () => {
    if (!confirmTarget || !confirmChecked) return;
    setActionLoading(true);
    setError('');
    try {
      const res = await donationsApi.updateStatus(confirmTarget._id, {
        paymentStatus: 'Payment Confirmed',
        adminNotes: confirmNotes
      });
      if (res.data?.success) {
        setConfirmTarget(null);
        showToast(
          `Payment confirmed for ${confirmTarget.donorName} (₹${Number(
            confirmTarget.amount
          ).toLocaleString('en-IN')}).`
        );
        await fetchDonations({ silent: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to confirm payment.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelDonation = async () => {
    if (!cancelTarget) return;
    setActionLoading(true);
    setError('');
    try {
      const res = await donationsApi.updateStatus(cancelTarget._id, {
        paymentStatus: 'Cancelled',
        adminNotes: cancelNotes
      });
      if (res.data?.success) {
        setCancelTarget(null);
        showToast(`Donation request from ${cancelTarget.donorName} marked as Cancelled.`);
        await fetchDonations({ silent: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to cancel donation request.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveDetailNotes = async (nextStatus) => {
    if (!selectedDonation) return;
    setActionLoading(true);
    setError('');
    try {
      const payload = { adminNotes: detailNotes };
      if (nextStatus) payload.paymentStatus = nextStatus;

      const res = await donationsApi.updateStatus(selectedDonation._id, payload);
      if (res.data?.success) {
        setSelectedDonation(res.data.data);
        showToast(
          nextStatus
            ? `Updated status to ${nextStatus}.`
            : 'Admin verification notes saved.'
        );
        await fetchDonations({ silent: true });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update donation record.');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDateTime = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const buildReplyMessage = (d) =>
    `Hello ${d.donorName}, thank you for reaching out to Seva NGO regarding your donation request of ₹${Number(
      d.amount
    ).toLocaleString('en-IN')} (Ref: ${d.transactionId}). Please reply to receive our official UPI ID / payment details.`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            WhatsApp Donation Requests
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Track pending intentions, verify received payments manually, and manage donation history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchDonations({ silent: true })}
          disabled={refreshing}
          className="btn-secondary py-2 px-4 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Owner WhatsApp Configuration Status */}
      {waConfig && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
            waConfig.whatsappConfigured
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-start sm:items-center gap-2">
            {waConfig.whatsappConfigured ? (
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5 sm:mt-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
            )}
            <span>
              {waConfig.whatsappConfigured ? (
                <>
                  <strong>WhatsApp Redirect Active:</strong> Configured via{' '}
                  <code className="font-mono bg-emerald-100 px-1.5 py-0.5 rounded">
                    {waConfig.envVarName}
                  </code>{' '}
                  ({waConfig.maskedNumber})
                </>
              ) : (
                <>
                  <strong>WhatsApp Number Not Configured:</strong> Set{' '}
                  <code className="font-mono bg-amber-100 px-1.5 py-0.5 rounded">
                    {waConfig.envVarName}
                  </code>{' '}
                  in <code className="font-mono">server/.env</code> (international format without{' '}
                  <code className="font-mono">+</code>, e.g. <code className="font-mono">91XXXXXXXXXX</code>) to enable live redirects.
                </>
              )}
            </span>
          </div>
        </div>
      )}

      {/* Feedback / Error banners */}
      {feedback && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Real Database Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-soft space-y-1">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
            Total Requests
          </span>
          <p className="text-2xl font-black text-slate-900">{summary.totalCount}</p>
          <p className="text-[11px] text-slate-400">All recorded intentions</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-amber-200 shadow-soft space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider">
              Pending
            </span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-800">{summary.pendingCount}</p>
          <p className="text-[11px] text-amber-700/80">
            ₹{Number(summary.pendingAmount || 0).toLocaleString('en-IN')} requested
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-soft space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
              Payment Confirmed
            </span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-800">
            ₹{Number(summary.confirmedAmount || 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-emerald-700/80">
            {summary.confirmedCount} verified donation{summary.confirmedCount === 1 ? '' : 's'}
          </p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-soft space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
              Cancelled
            </span>
            <XCircle className="w-4 h-4 text-rose-500" />
          </div>
          <p className="text-2xl font-black text-slate-700">{summary.cancelledCount}</p>
          <p className="text-[11px] text-slate-400">Closed without payment</p>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-soft space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 inline-flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-500" />
            <span>Filter Requests</span>
          </span>
          {(searchTerm || statusFilter !== 'All' || dateFrom || dateTo) && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-semibold text-forest-700 hover:underline"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search */}
          <div className="relative md:col-span-4">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search name, phone, ref ID, message..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-9 py-2 text-xs"
            />
          </div>

          {/* Status */}
          <div className="md:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="input-field py-2 text-xs font-medium"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All Statuses' : opt}
                </option>
              ))}
            </select>
          </div>

          {/* From Date */}
          <div className="md:col-span-2 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label="From date"
              title="From date"
              className="input-field py-2 text-xs"
            />
          </div>

          {/* To Date */}
          <div className="md:col-span-3 flex items-center gap-1.5">
            <span className="text-[11px] text-slate-400 shrink-0">to</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              aria-label="To date"
              title="To date"
              className="input-field py-2 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Records Table */}
      {loading ? (
        <LoadingSpinner message="Loading donation requests..." />
      ) : donations.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft p-12 text-center space-y-2">
          <IndianRupee className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">No donation requests found</p>
          <p className="text-xs text-slate-500">
            {searchTerm || statusFilter !== 'All' || dateFrom || dateTo
              ? 'Try clearing your search or date filters.'
              : 'New WhatsApp donation requests submitted on the Donate page will appear here.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-soft overflow-x-auto">
          <table className="w-full text-left text-xs min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase tracking-wider text-[10px]">
                <th className="p-3.5 font-bold">Ref ID / Submitted</th>
                <th className="p-3.5 font-bold">Donor &amp; Contact</th>
                <th className="p-3.5 font-bold">Requested Amount</th>
                <th className="p-3.5 font-bold">Cause / Message</th>
                <th className="p-3.5 font-bold">Status</th>
                <th className="p-3.5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {donations.map((d) => {
                const replyUrl = buildAdminDonorWhatsAppUrl(d.phone, buildReplyMessage(d));
                return (
                  <tr key={d._id} className="hover:bg-slate-50/80 transition-colors align-top">
                    <td className="p-3.5 space-y-0.5">
                      <span className="font-mono text-[11px] font-semibold text-slate-800 block">
                        {d.transactionId}
                      </span>
                      <span className="text-[11px] text-slate-500 block">
                        {formatDateTime(d.createdAt)}
                      </span>
                    </td>

                    <td className="p-3.5 space-y-1">
                      <span className="font-bold text-slate-900 block">{d.donorName}</span>
                      {d.phone ? (
                        <a
                          href={`tel:${d.phone.replace(/\s+/g, '')}`}
                          className="inline-flex items-center gap-1 text-[11px] text-slate-600 hover:text-forest-800 font-medium"
                        >
                          <Phone className="w-3 h-3" />
                          <span>{d.phone}</span>
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-400">No phone</span>
                      )}
                      {d.email && (
                        <span className="block text-[11px] text-slate-400 truncate max-w-[180px]">
                          {d.email}
                        </span>
                      )}
                    </td>

                    <td className="p-3.5">
                      <span className="text-sm font-extrabold text-forest-800">
                        ₹{Number(d.amount || 0).toLocaleString('en-IN')}
                      </span>
                    </td>

                    <td className="p-3.5 max-w-[220px] space-y-0.5">
                      <span className="font-medium text-slate-700 block truncate" title={d.causeTitle}>
                        {d.causeTitle || 'General NGO Fund'}
                      </span>
                      {d.message ? (
                        <p className="text-[11px] text-slate-500 line-clamp-2" title={d.message}>
                          “{d.message}”
                        </p>
                      ) : (
                        <span className="text-[11px] text-slate-300 italic">No message</span>
                      )}
                    </td>

                    <td className="p-3.5 space-y-1">
                      <Badge variant={d.paymentStatus} size="xs">
                        {d.paymentStatus}
                      </Badge>
                      {d.paymentStatus === 'Payment Confirmed' && d.confirmedAt && (
                        <span className="block text-[10px] text-emerald-700">
                          {formatDateTime(d.confirmedAt)}
                        </span>
                      )}
                    </td>

                    <td className="p-3.5">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => openDetailModal(d)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        {replyUrl && d.paymentStatus === 'Pending' && (
                          <a
                            href={replyUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            title="Reply to Donor on WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                        )}

                        {d.paymentStatus !== 'Payment Confirmed' && (
                          <button
                            type="button"
                            onClick={() => openConfirmModal(d)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Confirm</span>
                          </button>
                        )}

                        {d.paymentStatus !== 'Cancelled' && (
                          <button
                            type="button"
                            onClick={() => openCancelModal(d)}
                            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-[11px] font-semibold transition-colors"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CONFIRM PAYMENT MODAL */}
      <Modal
        isOpen={Boolean(confirmTarget)}
        onClose={() => !actionLoading && setConfirmTarget(null)}
        title="Verify & Confirm Payment"
        maxWidth="max-w-md"
      >
        {confirmTarget && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 leading-relaxed">
              Only confirm after independently verifying that{' '}
              <strong>₹{Number(confirmTarget.amount).toLocaleString('en-IN')}</strong> from{' '}
              <strong>{confirmTarget.donorName}</strong> has been received in Seva NGO’s bank/UPI
              account.
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-500">Reference ID:</span>
                <span className="font-mono font-semibold text-slate-800">
                  {confirmTarget.transactionId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone:</span>
                <span className="font-semibold text-slate-800">{confirmTarget.phone || '—'}</span>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Verification Note / UTR Reference (Optional)
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={confirmNotes}
                onChange={(e) => setConfirmNotes(e.target.value)}
                placeholder="e.g. Verified via UPI Ref #1234567890"
                className="input-field text-xs resize-none"
              />
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer select-none p-3 rounded-xl border border-slate-200 bg-slate-50">
              <input
                type="checkbox"
                checked={confirmChecked}
                onChange={(e) => setConfirmChecked(e.target.checked)}
                className="mt-0.5 rounded text-emerald-600 focus:ring-emerald-500"
              />
              <span className="text-slate-700 font-medium leading-snug">
                I confirm that I have independently verified receipt of this payment.
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setConfirmTarget(null)}
                className="btn-secondary py-2 px-4 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!confirmChecked || actionLoading}
                onClick={handleConfirmPayment}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{actionLoading ? 'Confirming...' : 'Mark Payment Confirmed'}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* CANCEL MODAL */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        onClose={() => !actionLoading && setCancelTarget(null)}
        title="Cancel Donation Request"
        maxWidth="max-w-md"
      >
        {cancelTarget && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">
              Mark donation request <strong>{cancelTarget.transactionId}</strong> from{' '}
              <strong>{cancelTarget.donorName}</strong> (₹
              {Number(cancelTarget.amount).toLocaleString('en-IN')}) as{' '}
              <strong className="text-rose-700">Cancelled</strong>?
              {cancelTarget.paymentStatus === 'Payment Confirmed' && (
                <span className="block mt-2 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800">
                  This record is currently Payment Confirmed. Cancelling will adjust confirmed totals accordingly.
                </span>
              )}
            </p>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Reason / Admin Note (Optional)
              </label>
              <textarea
                rows={2}
                maxLength={500}
                value={cancelNotes}
                onChange={(e) => setCancelNotes(e.target.value)}
                placeholder="e.g. Donor did not respond / duplicate request"
                className="input-field text-xs resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => setCancelTarget(null)}
                className="btn-secondary py-2 px-4 text-xs"
              >
                Keep Active
              </button>
              <button
                type="button"
                disabled={actionLoading}
                onClick={handleCancelDonation}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold disabled:opacity-50"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>{actionLoading ? 'Updating...' : 'Mark Cancelled'}</span>
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* VIEW DETAILS MODAL */}
      <Modal
        isOpen={Boolean(selectedDonation)}
        onClose={() => !actionLoading && setSelectedDonation(null)}
        title="Donation Request Details"
        maxWidth="max-w-lg"
      >
        {selectedDonation && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <p className="font-mono font-bold text-slate-900 text-sm">
                  {selectedDonation.transactionId}
                </p>
                <p className="text-[11px] text-slate-500">
                  Submitted {formatDateTime(selectedDonation.createdAt)}
                </p>
              </div>
              <Badge variant={selectedDonation.paymentStatus}>
                {selectedDonation.paymentStatus}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div>
                <span className="text-slate-400 block">Donor Name</span>
                <span className="font-bold text-slate-900">{selectedDonation.donorName}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Requested Amount</span>
                <span className="font-extrabold text-forest-800 text-sm">
                  ₹{Number(selectedDonation.amount).toLocaleString('en-IN')}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Phone Number</span>
                <span className="font-semibold text-slate-800">
                  {selectedDonation.phone || '—'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Cause</span>
                <span className="font-semibold text-slate-800">
                  {selectedDonation.causeTitle || 'General NGO Fund'}
                </span>
              </div>
              {selectedDonation.email && (
                <div className="col-span-2">
                  <span className="text-slate-400 block">Email</span>
                  <span className="font-medium text-slate-800">{selectedDonation.email}</span>
                </div>
              )}
              <div className="col-span-2 pt-2 border-t border-slate-200">
                <span className="text-slate-400 block mb-1">Donor Message</span>
                <p className="text-slate-700 whitespace-pre-wrap">
                  {selectedDonation.message || 'No message provided.'}
                </p>
              </div>
              {selectedDonation.confirmedAt && (
                <div className="col-span-2 pt-2 border-t border-slate-200 text-emerald-800">
                  <span className="font-semibold">Confirmed:</span>{' '}
                  {formatDateTime(selectedDonation.confirmedAt)}
                  {selectedDonation.confirmedBy?.name && ` by ${selectedDonation.confirmedBy.name}`}
                </div>
              )}
              {selectedDonation.cancelledAt && (
                <div className="col-span-2 pt-2 border-t border-slate-200 text-rose-700">
                  <span className="font-semibold">Cancelled:</span>{' '}
                  {formatDateTime(selectedDonation.cancelledAt)}
                </div>
              )}
            </div>

            {selectedDonation.phone && (() => {
              const url = buildAdminDonorWhatsAppUrl(
                selectedDonation.phone,
                buildReplyMessage(selectedDonation)
              );
              if (!url) return null;
              return (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1F8A4C] hover:bg-[#17703C] text-white font-bold text-xs transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Open Donor Chat on WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              );
            })()}

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Admin Verification Notes
              </label>
              <textarea
                rows={3}
                maxLength={500}
                value={detailNotes}
                onChange={(e) => setDetailNotes(e.target.value)}
                placeholder="Add UPI UTR number, follow-up date, or verification details..."
                className="input-field text-xs resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
              <div className="flex gap-2">
                {selectedDonation.paymentStatus !== 'Pending' && (
                  <button
                    type="button"
                    disabled={actionLoading}
                    onClick={() => handleSaveDetailNotes('Pending')}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    Reset to Pending
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleSaveDetailNotes()}
                  className="btn-primary py-2 px-4 text-xs"
                >
                  {actionLoading ? 'Saving...' : 'Save Notes'}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default AdminDonations;
