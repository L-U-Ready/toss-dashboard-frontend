import { Badge } from "../components/Badge"
import { useSummary } from "../hooks/useSummary"
import type { DashboardLogEntry } from "../services/summary"

function pickField(obj: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = obj[key]
    if (value == null) continue
    if (typeof value === "string") return value.trim()
    if (typeof value === "number") return String(value)
  }
  return ""
}

function extractLogParts(entry: DashboardLogEntry) {
  if (typeof entry === "string") {
    return { primary: entry, secondary: undefined }
  }

  const obj = entry as Record<string, unknown>

  const asset = pickField(obj, [
    "assetCode",
    "asset",
    "assetSerial",
    "serial",
    "serialNumber",
    "device",
    "id",
  ])

  const user = pickField(obj, [
    "user",
    "employeeName",
    "employee",
    "owner",
    "assignee",
    "name",
    "assetAssignedUser",
  ])

  const description = pickField(obj, [
    "description",
    "text",
    "message",
    "note",
    "assetModel",
  ])

  return {
    primary: [asset, user].filter(Boolean).join(" / ") || description || "항목",
    secondary: description && asset && user ? description : undefined,
  }
}

function formatLogEntry(entry: DashboardLogEntry) {
  const { primary, secondary } = extractLogParts(entry)
  return secondary ? `${primary} (${secondary})` : primary
}

function logKey(entry: DashboardLogEntry, fallback: number) {
  if (typeof entry === "string") return entry
  const obj = entry as Record<string, unknown>
  const { primary, secondary } = extractLogParts(entry)
  const timestamp = pickField(obj, ["timestamp", "time", "date", "updatedAt"])
  const deltaRaw = obj.delta ?? obj.change
  const delta = typeof deltaRaw === "number" ? deltaRaw : typeof deltaRaw === "string" ? deltaRaw : ""
  return [primary, secondary, timestamp, delta].filter(Boolean).join("|") || `idx-${fallback}`
}

type BigStatCardProps = {
  title: string
  count: number
  unit?: string
  isLoading: boolean
}

function BigStatCard({ title, count, unit = "대", isLoading }: BigStatCardProps) {
  const display = isLoading ? "-" : count.toLocaleString()
  return (
    <section className="rounded-[32px] bg-white/95 text-[#0a163d] p-8 md:p-10 flex flex-col h-full shadow-[0_20px_40px_rgba(8,12,48,0.18)]">
      <h2 className="text-3xl font-semibold text-[#1e64ff] tracking-tight">{title}</h2>
      <div className="mt-10 flex-1 flex items-center justify-center">
        <div className="w-[16rem] h-[16rem] sm:w-[18rem] sm:h-[18rem] rounded-full bg-[#e4f0ff] flex items-center justify-center gap-3 shadow-inner">
          <span className="text-[6rem] sm:text-[7rem] font-bold leading-none text-[#050b2e]">{display}</span>
          <span className="text-4xl font-semibold text-[#050b2e]">{unit}</span>
        </div>
      </div>
    </section>
  )
}

type SimpleListCardProps = {
  title: string
  entries: DashboardLogEntry[]
  accentClass: string
  entryClass: string
  emptyClass: string
  emptyLabel?: string
  count?: number
  badgeClass?: string
  isLoading?: boolean
}

function SimpleListCard({
  title,
  entries,
  accentClass,
  entryClass,
  emptyClass,
  emptyLabel = "최근 기록 없음",
  count,
  badgeClass,
  isLoading = false,
}: SimpleListCardProps) {
  const display = entries.slice(0, 8)
  return (
    <section className="rounded-[28px] bg-white/12 backdrop-blur p-6 flex flex-col gap-4 border border-white/12 shadow-[0_14px_36px_rgba(5,10,40,0.28)] min-h-[210px]">
      <div className="flex items-center justify-between gap-3">
        <h3 className={`text-xl font-semibold tracking-tight ${accentClass}`}>{title}</h3>
        {count !== undefined && (
          <Badge
            text={isLoading ? "-" : `${count}대`}
            className={badgeClass ?? "bg-white/95 text-[#050b2e]"}
          />
        )}
      </div>
      <div className={`flex-1 text-lg font-medium leading-relaxed space-y-2 ${entryClass}`}>
        {display.length === 0 ? (
          <div className={`text-sm ${emptyClass}`}>{emptyLabel}</div>
        ) : (
          display.map((entry, idx) => (
            <div key={`${title}-${logKey(entry, idx)}`}>{formatLogEntry(entry)}</div>
          ))
        )}
      </div>
    </section>
  )
}

type CountLogCardProps = {
  title: string
  count: number
  entries: DashboardLogEntry[]
  accentClass: string
  badgeClass: string
  entryClass: string
  emptyClass: string
  emptyLabel?: string
  isLoading: boolean
}

function CountLogCard({
  title,
  count,
  entries,
  accentClass,
  badgeClass,
  entryClass,
  emptyClass,
  emptyLabel = "최근 기록 없음",
  isLoading,
}: CountLogCardProps) {
  const display = entries.slice(0, 5)
  return (
    <section className="rounded-[28px] bg-white/12 backdrop-blur p-6 flex flex-col gap-5 border border-white/12 shadow-[0_14px_36px_rgba(5,10,40,0.25)] min-h-[210px]">
      <div className="flex items-center justify-between gap-3">
        <h3 className={`text-xl font-semibold tracking-tight ${accentClass}`}>{title}</h3>
        <Badge
          text={isLoading ? "-" : `${count}대`}
          className={badgeClass}
        />
      </div>
      <div className={`text-lg leading-relaxed space-y-2 font-medium ${entryClass}`}>
        {display.length === 0 ? (
          <div className={emptyClass}>{emptyLabel}</div>
        ) : (
          display.map((entry, idx) => (
            <div key={`${title}-${logKey(entry, idx)}`}>{formatLogEntry(entry)}</div>
          ))
        )}
      </div>
    </section>
  )
}

export default function DashboardPage() {
  const { data: summary, isLoading } = useSummary()
  const result = summary?.result
  const pendingSetupCount = result?.setup.waitingCount ?? 0
  const pendingPlus = result?.logs.setupWaiting ?? []
  const pendingMinus = result?.logs.setupDone ?? []
  const setupDoneCount = result?.setup.doneNotIssuedCount ?? 0
  const shippedCount = result?.ga.shippedCount ?? 0
  const receivedCount = result?.it.total ?? 0
  const shippedLogs = result?.logs.gaShipped ?? []
  const receivedLogs = result?.logs.itReceived ?? []
  const updatedAtText = result?.period?.to
    ? new Date(result.period.to).toLocaleString()
    : undefined

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-white/70">
        <span>대여 현황을 포함한 IT 세팅 모니터링</span>
        <span>
          {isLoading
            ? "데이터 로딩 중"
            : updatedAtText
              ? `갱신 시각 ${updatedAtText}`
              : "갱신 시각 정보 없음"}
        </span>
      </div>

      <div className="grid gap-6 xl:grid-cols-[2.2fr,1fr]">
        <BigStatCard title="세팅 대기 자산" count={pendingSetupCount} isLoading={isLoading} />

        <section className="grid gap-6">
          <div className="grid gap-6 sm:grid-cols-2">
            <SimpleListCard
              title="세팅 대기"
              entries={pendingPlus}
              accentClass="text-[#ff4747]"
              entryClass="text-[#ff7070]"
              emptyClass="text-[#ff8a8a]"
              emptyLabel="최근 세팅 대기 없음"
              count={pendingSetupCount}
              badgeClass="bg-white/95 text-[#ff4747]"
              isLoading={isLoading}
            />
            <SimpleListCard
              title="세팅 완료"
              entries={pendingMinus}
              accentClass="text-[#1e59ff]"
              entryClass="text-[#4a74ff]"
              emptyClass="text-[#7d98ff]"
              emptyLabel="최근 세팅 완료 없음"
              count={setupDoneCount}
              badgeClass="bg-white/95 text-[#1e59ff]"
              isLoading={isLoading}
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <CountLogCard
              title="최근 출고"
              count={shippedCount}
              entries={shippedLogs}
              accentClass="text-[#ff7b2f]"
              badgeClass="bg-white/95 text-[#ff7b2f]"
              entryClass="text-[#ffb27d]"
              emptyClass="text-[#ffcea8]"
              emptyLabel="최근 출고 없음"
              isLoading={isLoading}
            />
            <CountLogCard
              title="수령 완료"
              count={receivedCount}
              entries={receivedLogs}
              accentClass="text-[#3d8bff]"
              badgeClass="bg-white/95 text-[#3d8bff]"
              entryClass="text-[#7eb3ff]"
              emptyClass="text-[#a9ccff]"
              emptyLabel="최근 수령 없음"
              isLoading={isLoading}
            />
          </div>
        </section>
      </div>
    </div>
  )
}
