import { useState } from "react"
import { Badge } from "../components/Badge"

const mockItems = [
  { id: "BK20241001", owner: "홍길동", purpose: "QA 테스트", dueDate: "2025-10-14" },
  { id: "BK20241002", owner: "김철수", purpose: "긴급 복구", dueDate: "2025-10-07" },
]

export default function BackupDisksPage() {
  const [items] = useState(mockItems)

  return (
    <div className="grid gap-6 xl:grid-cols-[2fr,1fr]">
      <section className="rounded-[32px] bg-white/95 text-[#0a163d] p-8 md:p-10 shadow-[0_20px_40px_rgba(8,12,48,0.18)]">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-[#1e64ff]">백업 디스크 대여 현황</h2>
            <p className="mt-2 text-sm text-[#0a163d]/70">반납 예정일을 확인하고 필요 시 회수 요청을 전송하세요.</p>
          </div>
          <Badge text={`${items.length}개`} className="bg-[#1e64ff]/10 text-[#1e64ff]" />
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-[#1e64ff]/20">
          <table className="min-w-full divide-y divide-[#0a163d]/10">
            <thead className="bg-[#f5f8ff] text-left text-sm font-semibold text-[#1e64ff]">
              <tr>
                <th className="px-6 py-4">디스크 ID</th>
                <th className="px-6 py-4">사용자</th>
                <th className="px-6 py-4">용도</th>
                <th className="px-6 py-4">반납 예정일</th>
              </tr>
            </thead>
            <tbody className="bg-white">
              {items.map(item => (
                <tr key={item.id} className="text-sm text-[#0a163d]/80">
                  <td className="px-6 py-4 font-semibold text-[#0a163d]">{item.id}</td>
                  <td className="px-6 py-4">{item.owner}</td>
                  <td className="px-6 py-4">{item.purpose}</td>
                  <td className="px-6 py-4">{item.dueDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[32px] bg-white/10 backdrop-blur p-6 md:p-8 border border-white/12 shadow-[0_18px_40px_rgba(5,10,40,0.3)] flex flex-col gap-4 text-white/80">
        <h3 className="text-2xl font-semibold text-white">대여/반납 프로세스</h3>
        <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed">
          <li>QR을 스캔하거나 자산 코드를 입력해 대여 등록</li>
          <li>반납 시 관리자 페이지에서 반납 완료 처리</li>
          <li>분실/파손 등 이슈는 IT 슬랙 채널에 즉시 공유</li>
        </ol>
        <div className="mt-4 rounded-2xl bg-white/5 px-4 py-3 text-sm text-white/60">
          추후 백엔드 API가 준비되면 이 화면에서 직접 대여/반납을 처리할 수 있습니다.
        </div>
      </section>
    </div>
  )
}
