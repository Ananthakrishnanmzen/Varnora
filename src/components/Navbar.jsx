import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, LogIn, LogOut, ShieldCheck, Award } from 'lucide-react'

const NAV_LINKS = [
  { label: 'Overview', href: '#hero' },
  { label: 'Scoreboard', href: '#scoreboard' },
  { label: 'Live Results', href: '#results' },
  { label: 'Schedule', href: '#schedule' },
]

export default function Navbar({
  isAdmin,
  isCertificateUser,
  publicCertificatesEnabled = false,
  onOpenLogin,
  onLogout,
}) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLinkClick = () => {
    setMobileMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Authentic Kerala Kasavu woven top border */}
      <div className="kasavu-border-strip w-full" aria-hidden="true" />

      <div
        className={`w-full transition-all duration-300 backdrop-blur-md border-b ${
          scrolled
            ? 'bg-[#f6efe2]/92 border-[#c8963e]/40 shadow-[0_8px_28px_-12px_rgba(44,24,16,0.2)]'
            : 'bg-[#f6efe2]/82 border-[#c8963e]/22'
        }`}
      >
        <div className="mx-auto flex h-16 sm:h-[74px] max-w-7xl items-center justify-between gap-2 px-3 sm:px-6 lg:px-8">
          {/* Blended VARNORA Logo */}
          <a
            href="#hero"
            aria-label="VARNORA Arts Day 2026 Home"
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c8963e] rounded-md"
          >
            <img
              src="/logo.png"
              onError={(e) => {
                if (!e.currentTarget.dataset.fallback) {
                  e.currentTarget.dataset.fallback = '1'
                  e.currentTarget.src = '/logo.jpeg'
                }
              }}
              alt="VARNORA — Arts Day 2026"
              width={1226}
              height={451}
              className="h-9 sm:h-11 md:h-[50px] w-auto varnora-logo-blend"
            />
          </a>

          {/* Desktop Navigation Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7 xl:gap-9">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative py-1 text-sm font-semibold tracking-wide text-[#3f1c12] hover:text-[#7c1d13] transition-colors"
              >
                {link.label}
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#c8963e] to-transparent transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            ))}
            {isAdmin && (
              <a
                href="#admin-excel-sheet"
                className="group relative py-1 text-sm font-bold tracking-wide text-[#0f5c55] hover:text-[#14532d] transition-colors"
              >
                Excel Sheet
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#10b981] to-transparent transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            )}
            {isCertificateUser && (
              <a
                href="#certificate-center"
                className="group relative py-1 text-sm font-bold tracking-wide text-[#8e671c] hover:text-[#4e140c] transition-colors"
              >
                Certificates
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#c8963e] to-transparent transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            )}
            {!isCertificateUser && publicCertificatesEnabled && (
              <a
                href="#public-certificates"
                className="group relative py-1 text-sm font-bold tracking-wide text-[#065f46] hover:text-[#047857] transition-colors"
              >
                Certificates
                <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] origin-center scale-x-0 bg-gradient-to-r from-transparent via-[#059669] to-transparent transition-transform duration-300 group-hover:scale-x-100" />
              </a>
            )}
          </nav>

          {/* Right Controls: Top-Right Login/Logout + Mobile Drawer */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {isAdmin || isCertificateUser ? (
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c8963e]/70 bg-[#2c1810] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold tracking-wide text-[#f5d278] shadow-xs transition-all duration-200 hover:bg-[#4e140c] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c8963e]"
              >
                {isAdmin ? (
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#e7c673]" aria-hidden="true" />
                ) : (
                  <Award className="h-3.5 w-3.5 shrink-0 text-[#e7c673]" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {isAdmin ? 'Admin • Logout' : 'Certificates • Logout'}
                </span>
                <span className="sm:hidden">Logout</span>
                <LogOut className="h-3 w-3 shrink-0 opacity-85" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#c8963e]/70 bg-[#4e140c] px-3 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-semibold tracking-wide text-[#fbf5e8] shadow-xs transition-all duration-200 hover:bg-[#61190f] active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c8963e]"
              >
                <LogIn className="h-3.5 w-3.5 shrink-0 text-[#e7c673]" aria-hidden="true" />
                <span>Login</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex lg:hidden h-8.5 w-8.5 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[#c8963e]/45 bg-[#fbf7ef]/85 text-[#4e140c] transition-colors hover:bg-[#4e140c] hover:text-[#f6efe2] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Glass Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              aria-label="Mobile navigation"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden overflow-hidden border-t border-[#c8963e]/25 bg-[#f6efe2]/96 backdrop-blur-lg"
            >
              <div className="flex flex-col px-4 py-3 space-y-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={handleLinkClick}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-semibold text-[#3f1c12] hover:bg-[#c8963e]/15 hover:text-[#4e140c] transition-colors"
                  >
                    <span>{link.label}</span>
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#c8963e]/75" aria-hidden="true" />
                  </a>
                ))}
                {isAdmin && (
                  <a
                    href="#admin-excel-sheet"
                    onClick={handleLinkClick}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-bold text-[#0f5c55] hover:bg-[#10b981]/12 transition-colors"
                  >
                    <span>Admin Excel Sheet (.xlsx)</span>
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#10b981]" aria-hidden="true" />
                  </a>
                )}
                {isCertificateUser && (
                  <a
                    href="#certificate-center"
                    onClick={handleLinkClick}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-bold text-[#8e671c] hover:bg-[#c8963e]/15 transition-colors"
                  >
                    <span>Winner Certificates (.pdf)</span>
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#c8963e]" aria-hidden="true" />
                  </a>
                )}
                {!isCertificateUser && publicCertificatesEnabled && (
                  <a
                    href="#public-certificates"
                    onClick={handleLinkClick}
                    className="flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-bold text-[#065f46] hover:bg-[#059669]/12 transition-colors"
                  >
                    <span>Download Your Certificate</span>
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#059669]" aria-hidden="true" />
                  </a>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
