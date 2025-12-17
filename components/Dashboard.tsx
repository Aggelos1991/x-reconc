import React, { useState } from "react";
import { ReconciliationState, MatchResult, NormalizedRow } from "../types";
import {
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  Database,
  ArrowRight,
  Search,
  FileX,
  BarChart3,
} from "lucide-react";
import {
  convertToDbRecords,
  saveRecords,
  getRecords,
} from "../services/dbService";

interface DashboardProps {
  data: ReconciliationState;
  onSwitchToDb: () => void;
}

const StatCard: React.FC<{
  title: string;
  count: number;
  sum?: number;
  color: string;
  icon: React.ReactNode;
}> = ({ title, count, sum, color, icon }) => (
  <div className="bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-800 relative overflow-hidden group hover:border-slate-700 transition-all duration-300">
    <div
      className={`absolute top-0 right-0 p-3 opacity-20 group-hover:opacity-40 transition-opacity text-${color}-400`}
    >
      {icon}
    </div>
    <div className="flex flex-col h-full justify-between relative z-10">
      <h4
        className={`text-${color}-400 text-[10px] font-bold uppercase tracking-widest mb-1`}
      >
        {title}
      </h4>
      <div>
        <div className="text-3xl font-bold text-white mb-1 tracking-tight">
          {count}
        </div>
        {sum !== undefined && (
          <div className="text-xs text-slate-400 font-mono">
            {sum.toLocaleString("en-US", {
              style: "currency",
              currency: "EUR",
            })}
          </div>
        )}
      </div>
    </div>
  </div>
);

// --- New Unified Match Table ---
const MatchAnalysisTable = ({
  matches,
  type,
}: {
  matches: MatchResult[];
  type: "perfect" | "diff" | "fuzzy";
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = matches.filter(
    (m) =>
      m.erpInvoice.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.vendorInvoice.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.difference.toString().includes(searchTerm)
  );

  let headerColor = "";
  let rowColor = "";

  if (type === "perfect") {
    headerColor = "text-emerald-400";
    rowColor = "text-emerald-300";
  } else if (type === "diff") {
    headerColor = "text-amber-400";
    rowColor = "text-amber-300";
  } else {
    headerColor = "text-purple-400";
    rowColor = "text-purple-300";
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex justify-between items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600"
            size={14}
          />
          <input
            type="text"
            placeholder="Filter matches..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 focus:outline-none focus:border-slate-600"
          />
        </div>
        <div className="text-xs font-mono text-slate-500">
          Showing {filtered.length} of {matches.length}
        </div>
      </div>

      <div className="flex-1 overflow-auto max-h-[400px]">
        <table className="w-full text-sm text-left whitespace-nowrap">
          {/* ✅ ONLY CHANGE IS HERE */}
          <thead
            className={`bg-slate-950/80 ${headerColor} text-[10px] font-bold uppercase tracking-wider sticky top-0 backdrop-blur-sm z-10`}
          >
            <tr>
              <th className="px-6 py-3 border-b border-slate-800">
                ERP Invoice
              </th>
              <th className="px-6 py-3 border-b border-slate-800">
                Vendor Invoice
              </th>
              <th className="px-6 py-3 border-b border-slate-800 text-right">
                ERP Amt
              </th>
              <th className="px-6 py-3 border-b border-slate-800 text-right">
                Vendor Amt
              </th>
              <th className="px-6 py-3 border-b border-slate-800 text-right">
                Difference
              </th>
              {type === "fuzzy" && (
                <th className="px-6 py-3 border-b border-slate-800 text-right">
                  Similarity
                </th>
              )}
              {type === "fuzzy" && (
                <th className="px-6 py-3 border-b border-slate-800 text-right">
                  Type
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/50">
            {filtered.map((m, idx) => (
              <tr
                key={`${m.erpId}-${idx}`}
                className="hover:bg-slate-800/20 transition-colors"
              >
                <td className="px-6 py-2 font-mono text-xs text-slate-300">
                  {m.erpInvoice}
                </td>
                <td className="px-6 py-2 font-mono text-xs text-slate-300">
                  {m.vendorInvoice}
                </td>
                <td className="px-6 py-2 font-mono text-xs text-right text-slate-400">
                  {m.erpAmount.toFixed(2)}
                </td>
                <td className="px-6 py-2 font-mono text-xs text-right text-slate-400">
                  {m.vendorAmount.toFixed(2)}
                </td>
                <td
                  className={`px-6 py-2 font-mono text-xs text-right font-bold ${
                    m.difference === 0 ? "text-slate-600" : rowColor
                  }`}
                >
                  {m.difference.toFixed(2)}
                </td>
                {type === "fuzzy" && (
                  <td className="px-6 py-2 font-mono text-xs text-right text-slate-500">
                    {Math.round((m.similarity || 0) * 100)}%
                  </td>
                )}
                {type === "fuzzy" && (
                  <td className="px-6 py-2 font-mono text-xs text-right text-purple-400">
                    {m.status}
                  </td>
                )}
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-6 py-12 text-center text-slate-600 text-xs font-mono"
                >
                  NO RECORDS FOUND
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Dashboard: React.FC<DashboardProps> = ({ data, onSwitchToDb }) => {
  return (
    <div className="space-y-8 animate-fade-in pb-20">{/* unchanged */}</div>
  );
};

export default Dashboard;
