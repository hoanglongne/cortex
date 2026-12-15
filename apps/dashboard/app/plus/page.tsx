"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "../lib/supabase";
import {
  Badge,
  Card,
  Empty,
  ErrorLine,
  Kpi,
  Loading,
  PageHeader,
  type Tone,
} from "../components/ui";

interface Order {
  code: number;
  email: string | null;
  plan: string;
  amount: number;
  status?: string;
  at: string;
}

interface PlusNumbers {
  paid_active: number;
  founders: number;
  founders_sold: number;
  class_active: number;
  expiring_7d: number;
  revenue_30d: number;
  revenue_all: number;
  refunded_all: number;
  recent: Order[];
  stuck: Order[];
  orphans: { code: number; plan: string; amount: number; at: string }[];
  expiring: { email: string | null; until: string; founder: boolean }[];
}

const vnd = (n: number) => `${n.toLocaleString("vi-VN")}đ`;
const when = (iso: string) =>
  new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
const TONE: Record<string, Tone> = {
  paid: "ok",
  refunded: "warn",
  pending: "neutral",
  cancelled: "neutral",
};
const STATUS: Record<string, string> = {
  paid: "Đã trả",
  refunded: "Đã hoàn",
  pending: "Chờ",
  cancelled: "Huỷ",
};

export default function PlusPage() {
  const [data, setData] = useState<PlusNumbers | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getSupabase()
      ?.rpc("lexica_plus_admin")
      .then(({ data: d, error: e }) => {
        if (e)
          setError(
            e.message.includes("lexica_plus_admin")
              ? "Chưa chạy migration 0022 trên Supabase."
              : e.message,
          );
        else setData(d as PlusNumbers);
      });
  }, []);

  if (!data) return error ? <ErrorLine text={error} /> : <Loading />;

  return (
    <div>
      <PageHeader
        title="Plus"
        desc="Lexica Plus: ai đang có, tiền vào, đơn cần xem. Hoàn tiền: docs/LEXICA_PLUS_RUNBOOK.md."
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Kpi
          label="Plus đang trả tiền"
          value={data.paid_active}
          fill="lime"
          sub={`${data.founders} sáng lập · còn ${Math.max(0, 100 - data.founders_sold)} chỗ`}
        />
        <Kpi
          label="Plus qua lớp"
          value={data.class_active}
          fill="sky"
          sub="Học viên thật trong lớp có Lexica"
        />
        <Kpi
          label="Tiền 30 ngày"
          value={vnd(data.revenue_30d)}
          fill="peach"
          sub={`Tổng ${vnd(data.revenue_all)} · hoàn ${vnd(data.refunded_all)}`}
        />
        <Kpi
          label="Sắp hết hạn 7 ngày"
          value={data.expiring_7d}
          fill="pink"
          sub="Gửi nhắc trước 3 ngày"
        />
      </div>

      {(data.stuck.length > 0 || data.orphans.length > 0) && (
        <Card
          title="Cần xem"
          desc="Đơn treo quá 1 giờ (đối chiếu PayOS) và đơn đã trả nhưng không còn tài khoản."
          className="mb-6"
          fill="peach"
        >
          <ul className="space-y-2 text-[15px]">
            {data.stuck.map((o) => (
              <li key={o.code} className="flex flex-wrap gap-x-3">
                <b>#{o.code}</b> <span>{o.email ?? "ẩn danh"}</span>{" "}
                <span>{o.plan}</span> <span>{vnd(o.amount)}</span>{" "}
                <span className="text-muted">tạo {when(o.at)}</span>{" "}
                <Badge>Treo</Badge>
              </li>
            ))}
            {data.orphans.map((o) => (
              <li key={o.code} className="flex flex-wrap gap-x-3">
                <b>#{o.code}</b> <span>{o.plan}</span>{" "}
                <span>{vnd(o.amount)}</span>{" "}
                <span className="text-muted">trả {o.at ? when(o.at) : ""}</span>{" "}
                <Badge tone="bad">Không có tài khoản</Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        <Card title="Đơn gần đây">
          {data.recent.length === 0 ? (
            <Empty>Chưa có đơn nào.</Empty>
          ) : (
            <ul className="space-y-2 text-[15px]">
              {data.recent.map((o) => (
                <li
                  key={o.code}
                  className="flex flex-wrap items-center gap-x-3"
                >
                  <b>#{o.code}</b>{" "}
                  <span className="min-w-0 truncate">
                    {o.email ?? "đã xoá tài khoản"}
                  </span>{" "}
                  <span>{o.plan}</span> <span>{vnd(o.amount)}</span>
                  <span className="text-muted">{when(o.at)}</span>
                  <Badge tone={TONE[o.status ?? ""] ?? "neutral"}>
                    {STATUS[o.status ?? ""] ?? o.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Sắp hết hạn" desc="Trong 7 ngày tới.">
          {data.expiring.length === 0 ? (
            <Empty>Không có ai.</Empty>
          ) : (
            <ul className="space-y-2 text-[15px]">
              {data.expiring.map((p, i) => (
                <li key={i} className="flex flex-wrap items-center gap-x-3">
                  <span className="min-w-0 truncate">{p.email ?? "?"}</span>{" "}
                  <span className="text-muted">hết {day(p.until)}</span>
                  {p.founder && <Badge tone="info">Sáng lập</Badge>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
