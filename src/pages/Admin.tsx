import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Badge } from "../components/Badge"
import { bulkUpdateAssetStatus, type AssetUpdateResult } from "../services/assets"

function getErrorMessage(error: unknown): string {
  if (!error) return "알 수 없는 오류"
  if (typeof error === "string") return error
  if (error instanceof Error) return error.message
  if (
    typeof error === "object"
    && error !== null
    && "message" in error
    && typeof (error as { message?: unknown }).message === "string"
  ) {
    return (error as { message: string }).message
  }
  try {
    return JSON.stringify(error)
  } catch (err) {
    return String(error)
  }
}

function extractAssetCodes(raw: string): { codes: string[]; duplicates: string[] } {
  const found: string[] = []
  const seen = new Set<string>()
  const dup = new Set<string>()

  const lines = raw.split(/\r?\n/)
  for (const line of lines) {
    const trimmedLine = line.trim()
    if (!trimmedLine) continue

    const matches = [...trimmedLine.matchAll(/N=([A-Za-z0-9_-]+)/gi)]
    if (matches.length > 0) {
      for (const m of matches) {
        const code = m[1].toUpperCase()
        if (seen.has(code)) dup.add(code)
        seen.add(code)
        found.push(code)
      }
      continue
    }

    const tokens = trimmedLine.split(/[\s,&]+/)
    for (const token of tokens) {
      if (!token) continue
      const match = token.match(/^PC[A-Za-z0-9_-]+$/i)
      if (match) {
        const code = match[0].toUpperCase()
        if (seen.has(code)) dup.add(code)
        seen.add(code)
        found.push(code)
      }
    }
  }

  const uniqueCodes = Array.from(new Set(found))
  return { codes: uniqueCodes, duplicates: Array.from(dup) }
}

type BulkFeedback = {
  success: string[]
  failed: Array<{ assetCode: string; reason: string }>
}

function toFeedback(results: AssetUpdateResult[]): BulkFeedback {
  const success: string[] = []
  const failed: Array<{ assetCode: string; reason: string }> = []
  for (const result of results) {
    if (result.success) {
      success.push(result.assetCode)
    } else {
      failed.push({ assetCode: result.assetCode, reason: getErrorMessage(result.error) })
    }
  }
  return { success, failed }
}

export default function AdminPage() {
  const queryClient = useQueryClient()
  const [receiveInput, setReceiveInput] = useState("")
  const [setupInput, setSetupInput] = useState("")
  const [receiveFeedback, setReceiveFeedback] = useState<BulkFeedback | null>(null)
  const [setupFeedback, setSetupFeedback] = useState<BulkFeedback | null>(null)
  const [receiveError, setReceiveError] = useState<string | null>(null)
  const [setupError, setSetupError] = useState<string | null>(null)
  const [receiveDuplicates, setReceiveDuplicates] = useState<string[]>([])
  const [setupDuplicates, setSetupDuplicates] = useState<string[]>([])

  const receiveMutation = useMutation<AssetUpdateResult[], unknown, string[]>({
    mutationFn: assetCodes => bulkUpdateAssetStatus("receive", assetCodes),
    onSuccess: results => {
      const feedback = toFeedback(results)
      setReceiveFeedback(feedback)
      setReceiveError(null)
      if (feedback.success.length > 0) {
        queryClient.invalidateQueries({ queryKey: ["summary"] })
      }
    },
    onError: error => {
      setReceiveError(getErrorMessage(error))
    },
  })

  const setupMutation = useMutation<AssetUpdateResult[], unknown, string[]>({
    mutationFn: assetCodes => bulkUpdateAssetStatus("setup-complete", assetCodes),
    onSuccess: results => {
      const feedback = toFeedback(results)
      setSetupFeedback(feedback)
      setSetupError(null)
      if (feedback.success.length > 0) {
        queryClient.invalidateQueries({ queryKey: ["summary"] })
      }
    },
    onError: error => {
      setSetupError(getErrorMessage(error))
    },
  })

  const handleSubmit = (type: "receive" | "setup") => {
    const input = type === "receive" ? receiveInput : setupInput
    const { codes, duplicates } = extractAssetCodes(input)

    if (codes.length === 0) {
      const message = "QR 스캔 값 또는 자산 코드를 한 줄에 하나씩 입력해 주세요."
      if (type === "receive") setReceiveError(message)
      else setSetupError(message)
      return
    }

    if (type === "receive") {
      setReceiveDuplicates(duplicates)
      setReceiveError(null)
      receiveMutation.mutate(codes)
    } else {
      setSetupDuplicates(duplicates)
      setSetupError(null)
      setupMutation.mutate(codes)
    }
  }

  const cards = [
    {
      key: "receive" as const,
      title: "수령 완료 등록",
      description: "QR 스캔 문자열 혹은 자산코드를 붙여넣고 등록을 누르면 수령 완료 처리됩니다.",
      accentClass: "text-[#3d8bff]",
      badgeClass: "bg-white/95 text-[#3d8bff]",
      placeholder: "예) C=toss&I=1234567&N=PC25091234",
      inputValue: receiveInput,
      setInput: setReceiveInput,
      feedback: receiveFeedback,
      error: receiveError,
      duplicates: receiveDuplicates,
      isLoading: receiveMutation.isPending,
      onSubmit: () => handleSubmit("receive"),
      onClear: () => {
        setReceiveInput("")
        setReceiveFeedback(null)
        setReceiveError(null)
        setReceiveDuplicates([])
      },
    },
    {
      key: "setup" as const,
      title: "세팅 완료 등록",
      description: "세팅을 마친 자산의 QR을 스캔해 붙여넣고 등록을 누르면 세팅 완료 처리됩니다.",
      accentClass: "text-[#4f7dff]",
      badgeClass: "bg-white/95 text-[#4f7dff]",
      placeholder: "예) PC25091234",
      inputValue: setupInput,
      setInput: setSetupInput,
      feedback: setupFeedback,
      error: setupError,
      duplicates: setupDuplicates,
      isLoading: setupMutation.isPending,
      onSubmit: () => handleSubmit("setup"),
      onClear: () => {
        setSetupInput("")
        setSetupFeedback(null)
        setSetupError(null)
        setSetupDuplicates([])
      },
    },
  ]

  return (
    <section className="grid gap-6 lg:grid-cols-2">
      {cards.map(card => (
        <div
          key={card.key}
          className="rounded-[32px] bg-white/10 backdrop-blur p-6 md:p-7 border border-white/12 shadow-[0_18px_40px_rgba(5,10,40,0.3)] flex flex-col gap-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className={`text-2xl font-semibold tracking-tight ${card.accentClass}`}>{card.title}</h3>
              <p className="mt-2 text-sm text-white/70 leading-relaxed">{card.description}</p>
            </div>
            <Badge text="ADMIN" className="bg-white/10 text-white/80" />
          </div>

          <textarea
            className="min-h-[140px] w-full rounded-2xl bg-[#050b2e]/40 border border-white/12 p-4 text-base font-mono text-white/90 placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-[#4f7dff]/60"
            placeholder={card.placeholder}
            value={card.inputValue}
            onChange={e => card.setInput(e.target.value)}
            spellCheck={false}
          />

          {card.duplicates.length > 0 && (
            <div className="rounded-xl bg-[#ffc53d]/10 border border-[#ffc53d]/40 px-4 py-3 text-sm text-[#ffc53d]">
              중복 감지: {card.duplicates.join(", ")}
            </div>
          )}

          {card.error && (
            <div className="rounded-xl bg-[#ff5f5f]/10 border border-[#ff5f5f]/40 px-4 py-3 text-sm text-[#ff8a8a]">
              {card.error}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={card.onClear}
              className="rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80 hover:bg-white/10 transition"
            >
              초기화
            </button>
            <button
              type="button"
              onClick={card.onSubmit}
              disabled={card.isLoading}
              className="rounded-full bg-gradient-to-r from-[#1e59ff] to-[#4190ff] px-6 py-2 text-sm font-semibold shadow-[0_6px_16px_rgba(30,89,255,0.35)] transition disabled:cursor-not-allowed disabled:opacity-60"
            >
              {card.isLoading ? "등록 중..." : "등록"}
            </button>
          </div>

          {card.feedback && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl bg-[#0c1b4a]/60 border border-[#1c3aa3]/40 px-4 py-3">
                <div className="text-sm font-semibold text-[#4f7dff]">등록 성공</div>
                {card.feedback.success.length === 0 ? (
                  <div className="mt-1 text-sm text-white/50">성공한 항목이 없습니다.</div>
                ) : (
                  <ul className="mt-2 space-y-1 text-sm text-white/80">
                    {card.feedback.success.map(code => (
                      <li key={`success-${card.key}-${code}`}>{code}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="rounded-2xl bg-[#2b1534]/60 border border-[#a044ff]/30 px-4 py-3">
                <div className="text-sm font-semibold text-[#ff8ad9]">등록 실패</div>
                {card.feedback.failed.length === 0 ? (
                  <div className="mt-1 text-sm text-white/50">실패한 항목이 없습니다.</div>
                ) : (
                  <ul className="mt-2 space-y-1 text-sm text-white/75">
                    {card.feedback.failed.map(item => (
                      <li key={`failed-${card.key}-${item.assetCode}`}>
                        <span className="font-semibold">{item.assetCode}</span>
                        <span className="text-white/50"> · {item.reason}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </section>
  )
}
