import React, { useState, useCallback, useMemo } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import IntroSplash from './components/IntroSplash'
import Navbar from './components/Navbar'
import HeroSection from './components/HeroSection'
import AdminToolbar from './components/AdminToolbar'
import AdminExcelSheet from './components/AdminExcelSheet'
import DepartmentScoreboard from './components/DepartmentScoreboard'
import LiveResultsSection from './components/LiveResultsSection'
import LiveScheduleSection from './components/LiveScheduleSection'
import Footer from './components/Footer'
import AdminLoginModal from './components/AdminLoginModal'
import ResultFormModal from './components/ResultFormModal'
import { useFestivalResults } from './hooks/useFestivalResults'
import { computeDepartmentStandings } from './data/festivalData'
import { exportResultsToExcel } from './lib/excelExport'

const ADMIN_SESSION_KEY = 'varnora_2026_admin_email'

export default function App() {
  // Locked opening sequence: IntroSplash -> Home Page
  const [showIntro, setShowIntro] = useState(true)

  // Admin auth state
  const [adminEmail, setAdminEmail] = useState(() => {
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) || ''
    } catch {
      return ''
    }
  })
  const isAdmin = Boolean(adminEmail)

  // Modals & toast feedback
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const [resultModalOpen, setResultModalOpen] = useState(false)
  const [excelSheetExpanded, setExcelSheetExpanded] = useState(true)
  const [editingResult, setEditingResult] = useState(null)
  const [preselectedEventId, setPreselectedEventId] = useState(null)
  const [syncingOffstage, setSyncingOffstage] = useState(false)
  const [toast, setToast] = useState(null)

  const {
    results,
    loading,
    syncMode,
    syncError,
    lastUpdated,
    addResult,
    updateResult,
    deleteResult,
    missingOffstageCount,
    syncOfficialOffstageWinners,
  } = useFestivalResults()

  const standings = useMemo(() => computeDepartmentStandings(results), [results])
  const leadingDepartment = standings[0] || null

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() })
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev))
    }, 3400)
  }, [])

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false)
  }, [])

  const handleAdminLoginSuccess = useCallback(
    (email) => {
      setAdminEmail(email)
      setExcelSheetExpanded(true)
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, email)
      } catch {
        // ignore storage restrictions
      }
      showToast('Signed in as VARNORA 2026 Admin — Live Excel Sheet ready.')
      setTimeout(() => {
        document.getElementById('admin-excel-sheet')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 180)
    },
    [showToast],
  )

  const handleViewExcelSheet = useCallback(() => {
    setExcelSheetExpanded(true)
    setTimeout(() => {
      document.getElementById('admin-excel-sheet')?.scrollIntoView({ behavior: 'smooth' })
    }, 60)
  }, [])

  const handleAdminLogout = useCallback(() => {
    setAdminEmail('')
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY)
    } catch {
      // ignore
    }
    showToast('Logged out of Admin Jury Desk.')
  }, [showToast])

  const handleOpenAddResult = useCallback((eventId = null) => {
    setEditingResult(null)
    setPreselectedEventId(typeof eventId === 'string' ? eventId : null)
    setResultModalOpen(true)
  }, [])

  const handleOpenEditResult = useCallback((result) => {
    setEditingResult(result)
    setPreselectedEventId(null)
    setResultModalOpen(true)
  }, [])

  const handleSaveResult = useCallback(
    async (payload) => {
      if (editingResult) {
        await updateResult(editingResult.id, payload)
        showToast(`Updated ${payload.eventName} (${payload.position}) result.`)
      } else {
        await addResult(payload)
        showToast(`Published ${payload.eventName} (${payload.position} — ${payload.department}).`)
      }
    },
    [editingResult, addResult, updateResult, showToast],
  )

  const handleDeleteResult = useCallback(
    async (id) => {
      try {
        await deleteResult(id)
        showToast('Result removed and department standings recalculated.')
      } catch (err) {
        showToast(err?.message || 'Failed to delete result.', 'error')
      }
    },
    [deleteResult, showToast],
  )

  const handleDownloadExcel = useCallback(async () => {
    try {
      await exportResultsToExcel(results)
      showToast('Downloaded VARNORA_2026_Santhigiri_Results.xlsx')
    } catch (err) {
      showToast(err?.message || 'Unable to generate Excel file.', 'error')
    }
  }, [results, showToast])

  const handleSyncOffstageWinners = useCallback(async () => {
    setSyncingOffstage(true)
    try {
      const added = await syncOfficialOffstageWinners()
      showToast(
        added > 0
          ? `Published ${added} official Offstage winner${added === 1 ? '' : 's'} to live scoreboard.`
          : 'All official Offstage winners are already synced.',
      )
    } catch (err) {
      showToast(err?.message || 'Unable to sync Offstage winners.', 'error')
    } finally {
      setSyncingOffstage(false)
    }
  }, [syncOfficialOffstageWinners, showToast])

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#f6efe2] text-[#2c1810]">
      {/* Locked Existing Intro Animation -> Home Page */}
      <AnimatePresence mode="sync">
        {showIntro && (
          <IntroSplash
            key="varnora-intro"
            onComplete={handleIntroComplete}
          />
        )}
      </AnimatePresence>

      {/* Main Home Page rendered underneath so Stage 5 reveal is instant & 60fps */}
      <div aria-hidden={showIntro} className="relative z-0 flex min-h-screen flex-col">
        <Navbar
          isAdmin={isAdmin}
          onOpenLogin={() => setLoginModalOpen(true)}
          onLogout={handleAdminLogout}
        />

        <main className="flex-1">
          <HeroSection
            publishedCount={results.length}
            leadingDepartment={leadingDepartment}
          />

          <AdminToolbar
            isAdmin={isAdmin}
            adminEmail={adminEmail}
            syncMode={syncMode}
            missingOffstageCount={missingOffstageCount}
            syncingOffstage={syncingOffstage}
            onSyncOffstageWinners={handleSyncOffstageWinners}
            onAddResult={() => handleOpenAddResult(null)}
            onViewExcelSheet={handleViewExcelSheet}
            onDownloadExcel={handleDownloadExcel}
            onLogout={handleAdminLogout}
          />

          <AdminExcelSheet
            isAdmin={isAdmin}
            results={results}
            expanded={excelSheetExpanded}
            onToggleExpanded={() => setExcelSheetExpanded((prev) => !prev)}
            onDownloadExcel={handleDownloadExcel}
            onAddResult={handleOpenAddResult}
            onEditResult={handleOpenEditResult}
            onDeleteResult={handleDeleteResult}
          />

          {syncError && (
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 mb-4">
              <div className="flex items-center gap-2 rounded-xl border border-[#c8963e]/45 bg-[#fbf7ef] px-4 py-2.5 text-xs font-medium text-[#7c530e]">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#b78628]" />
                <span>{syncError}</span>
              </div>
            </div>
          )}

          <DepartmentScoreboard
            results={results}
            syncMode={syncMode}
            lastUpdated={lastUpdated}
            isAdmin={isAdmin}
            onAddResult={() => handleOpenAddResult(null)}
            onDownloadExcel={handleDownloadExcel}
          />

          <LiveResultsSection
            results={results}
            loading={loading}
            isAdmin={isAdmin}
            onAddResult={handleOpenAddResult}
            onEditResult={handleOpenEditResult}
            onDeleteResult={handleDeleteResult}
            onDownloadExcel={handleDownloadExcel}
          />

          <LiveScheduleSection
            results={results}
            isAdmin={isAdmin}
            onPublishForEvent={handleOpenAddResult}
          />
        </main>

        <Footer
          onDownloadExcel={handleDownloadExcel}
          isAdmin={isAdmin}
          onOpenLogin={() => setLoginModalOpen(true)}
          onLogout={handleAdminLogout}
        />
      </div>

      {/* Admin Login Modal */}
      <AdminLoginModal
        open={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onSuccess={handleAdminLoginSuccess}
      />

      {/* Admin Add / Edit Result Modal */}
      <ResultFormModal
        open={resultModalOpen}
        initialResult={editingResult}
        preselectedEventId={preselectedEventId}
        onClose={() => {
          setResultModalOpen(false)
          setEditingResult(null)
          setPreselectedEventId(null)
        }}
        onSave={handleSaveResult}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            role="status"
            aria-live="polite"
            className={`fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-semibold shadow-xl backdrop-blur-md max-w-[90vw] ${
              toast.tone === 'error'
                ? 'bg-[#7f1d1d]/95 border-[#f87171]/50 text-[#fef2f2]'
                : 'bg-[#2c1810]/95 border-[#c8963e]/70 text-[#fbf5e8]'
            }`}
          >
            {toast.tone === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#fca5a5]" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#e7c673]" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
