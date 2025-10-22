import { NavLink, Outlet } from "react-router-dom"

const navItems = [
  { to: "/", label: "대시보드" },
  { to: "/admin", label: "관리자" },
  { to: "/backup", label: "백업 디스크" },
]

export default function App() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050b2e] text-white">
      <div className="absolute inset-0 -z-20 bg-[url('/assets/dashboard-bg.jpg')] bg-cover bg-center opacity-40" aria-hidden="true" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-[#050b2e] via-[#050b2e]/90 to-[#031138] opacity-95" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1380px] flex-col gap-8 px-6 py-8 md:gap-10 md:px-10 md:py-10">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 rounded-full bg-white/95 px-6 py-3 shadow-lg text-[#0a163d]">
            <img src="/assets/toss-symbol.png" alt="Toss" className="h-8 w-8" />
            <span className="text-lg font-semibold">Toss Innovation Team</span>
          </div>
          <nav className="flex items-center gap-1 rounded-full bg-white/10 px-1 py-1 text-sm shadow-inner">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-full px-4 py-1.5 font-semibold transition ${
                    isActive
                      ? "bg-white/95 text-[#050b2e] shadow"
                      : "text-white/70 hover:bg-white/10"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </header>

        <main className="flex-1 pb-10">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
