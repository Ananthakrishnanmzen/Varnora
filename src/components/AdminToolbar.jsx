import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShieldCheck,
  PlusCircle,
  Download,
  LogOut,
  Wifi,
  HardDrive,
  FileSpreadsheet,
  UploadCloud,
  Globe,
  Lock,
  Loader2,
  AlertCircle,
} from 'lucide-react'

export default function AdminToolbar({
  isAdmin,
  adminEmail,
  syncMode,
  missingOffstageCount = 0,
  syncingOffstage = false,
  publicCertificatesEnabled = false,
  togglingPublicCerts = false,
  publicSettingError = '',
  onTogglePublicCertificates,
  onSyncOffstageWinners,
  onAddResult,
  onViewExcelSheet,
  onDownloadExcel,
  onLogout,
}) {
  return (
    <AnimatePresence>
      {isAdmin && (
        <motion.div
          id="admin-toolbar"
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-20 scroll-mt-24 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 -mt-4 mb-6"
        >
          <div className="relative overflow-hidden rounded-2xl border border-[#c8963e]/65 bg-gradient-to-r from-[#2c1810] via-[#3a160e] to-[#2c1810] px-4 py-3.5 sm:px-6 sm:py-4 text-[#f6efe2] shadow-[0_14px_34px_-14px_rgba(44,24,16,0.65)]">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5">
              {/* Admin identity + Sync indicator */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#c8963e]/20 border border-[#e7c673]/40 text-[#f5d278]">
                  <ShieldCheck className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-xs font-bold uppercase tracking-[0.18em] text-[#f5d278]">
                      Admin Jury Desk Active
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider border ${
                        syncMode === 'realtime'
                          ? 'bg-[#059669]/20 border-[#34d399]/40 text-[#a7f3d0]'
                          : 'bg-[#f59e0b]/20 border-[#fcd34d]/40 text-[#fde68a]'
                      }`}
                    >
                      {syncMode === 'realtime' ? (
                        <>
                          <Wifi className="h-3 w-3" />
                          Supabase Realtime
                        </>
                      ) : (
                        <>
                          <HardDrive className="h-3 w-3" />
                          Local Sync Mode
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-[#e5d5ba]/80 truncate">
                    Signed in as <strong className="text-[#fbf5e8]">{adminEmail}</strong> • Control
                    live scores, Excel, &amp; public certificate release
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onAddResult}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#c8963e] px-4 py-2 text-xs font-bold tracking-wide text-[#241109] shadow-xs hover:bg-[#e0b25c] transition-colors cursor-pointer"
                >
                  <PlusCircle className="h-4 w-4" />
                  <span>Add Result</span>
                </button>

                {/* Admin Master Public / Private Certificates Switch */}
                <button
                  type="button"
                  disabled={togglingPublicCerts}
                  onClick={onTogglePublicCertificates}
                  title={
                    publicCertificatesEnabled
                      ? 'Verified certificates are currently PUBLIC to all students — click to make Private'
                      : 'Certificates are currently PRIVATE (hidden from students) — click to publish verified certificates to students'
                  }
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold border transition-colors cursor-pointer disabled:opacity-60 ${
                    publicCertificatesEnabled
                      ? 'bg-[#059669] border-[#34d399]/60 text-white hover:bg-[#047857]'
                      : 'bg-[#f6efe2]/12 border-[#e7c673]/50 text-[#f5d278] hover:bg-[#f6efe2]/22'
                  }`}
                >
                  {togglingPublicCerts ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : publicCertificatesEnabled ? (
                    <Globe className="h-3.5 w-3.5" />
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {publicCertificatesEnabled
                      ? 'Certificates: Public (Live)'
                      : 'Certificates: Private'}
                  </span>
                </button>

                {missingOffstageCount > 0 && (
                  <button
                    type="button"
                    disabled={syncingOffstage}
                    onClick={onSyncOffstageWinners}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#fcd34d]/55 bg-[#f59e0b]/22 px-3.5 py-2 text-xs font-bold text-[#fef3c7] hover:bg-[#f59e0b]/35 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <UploadCloud className="h-3.5 w-3.5" />
                    <span>
                      {syncingOffstage
                        ? 'Syncing...'
                        : `Sync Offstage Winners (${missingOffstageCount})`}
                    </span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onViewExcelSheet}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#6ee7b7]/45 bg-[#10b981]/20 px-3.5 py-2 text-xs font-semibold text-[#a7f3d0] hover:bg-[#10b981]/32 transition-colors cursor-pointer"
                >
                  <FileSpreadsheet className="h-3.5 w-3.5" />
                  <span>View Excel Sheet</span>
                </button>

                <button
                  type="button"
                  onClick={onDownloadExcel}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e7c673]/45 bg-[#f6efe2]/10 px-3.5 py-2 text-xs font-semibold text-[#f6efe2] hover:bg-[#f6efe2]/20 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-[#f5d278]" />
                  <span>Excel (.xlsx)</span>
                </button>

                <button
                  type="button"
                  onClick={onLogout}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#fca5a5]/35 bg-[#dc2626]/20 px-3.5 py-2 text-xs font-semibold text-[#fecaca] hover:bg-[#dc2626]/35 transition-colors cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            </div>

            {publicSettingError && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#fcd34d]/40 bg-[#f59e0b]/15 px-3 py-2 text-[11px] font-medium text-[#fef3c7]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#fcd34d]" />
                <span>{publicSettingError}</span>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
