"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  AccessShell,
  AccessMessage,
  accessFetch,
  panel,
  input,
  primary,
  secondary,
} from "@/components/AccessUI";
import {
  canAssignRoles,
  canAssignTarget,
  canReviewRoles,
  roleLabel,
  staffRoles,
} from "@/lib/roles";

type Row = {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  current_role: string;
  requested_role: string;
  identity_type: string;
  organization: string;
  department: string | null;
  created_at: string;
  expires_at: string;
};

type Member = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  verified_at: string | null;
  verified_role: string | null;
};

export default function AccessManagement() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Row[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [selected, setSelected] = useState<Record<string, string>>({});

  async function load(q = search) {
    try {
      const d = await accessFetch("/api/access/review");
      setRequests(d.requests);
      if (canAssignRoles(user?.role)) {
        const a = await accessFetch("/api/access/assign?q=" + encodeURIComponent(q));
        setMembers(a.members);
      }
      setLoaded(true);
    } catch (e) {
      setMessage((e as Error).message);
    }
  }

  useEffect(() => {
    if (canReviewRoles(user?.role)) void load();
    else {
      setRequests([]);
      setMembers([]);
    }
  }, [user?.id, user?.role]);

  async function decide(r: Row, decision: string) {
    if (
      !window.confirm(
        decision === "approved"
          ? "Approve this verified role and remove the identity image?"
          : "Reject this request and remove the identity image?"
      )
    )
      return;
    setBusy(true);
    setMessage("");
    try {
      await accessFetch("/api/access/review", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: r.id,
          decision,
          note: notes[r.id] ?? "",
          confirmed: checked[r.id] === true,
        }),
      });
      setMessage("Decision saved. The member has been notified.");
      await load();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function assign(m: Member, role: string) {
    if (!role || !window.confirm("Change access for " + m.full_name + "?")) return;
    setBusy(true);
    setMessage("");
    try {
      await accessFetch("/api/access/assign", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: m.id, role }),
      });
      setMessage("Access updated. The member has been notified.");
      await load();
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AccessShell
      title="Access management"
      allowed={canReviewRoles(user?.role)}
    >
      <h2 className="text-2xl font-bold">Pending identity applications</h2>
      <button onClick={() => void load()} disabled={busy} className={secondary}>
        Refresh
      </button>

      {message && <AccessMessage message={message} />}

      <p className="text-sm text-slate-500">
        Compare the identity card with the registered name, institution and requested role.
        Reject when the evidence is insufficient. Never download or redistribute the card;
        don&apos;t enter ID numbers in notes.
      </p>

      {!loaded ? (
        <div>Loading requests…</div>
      ) : requests.length === 0 ? (
        <div>No pending requests.</div>
      ) : (
        requests.map((r) => (
          <div key={r.id} className={panel}>
            <h3 className="text-lg font-bold">{r.full_name}</h3>
            <div>{r.email}</div>
            <div>
              {roleLabel(r.current_role)} → {roleLabel(r.requested_role)}
            </div>
            <div>
              {r.organization}
              {r.department ? " · " + r.department : ""} ·{" "}
              {r.identity_type === "university_id" ? "University ID" : "Job ID"}
            </div>
            <a href="#" className="text-indigo-600 underline">
              Open private identity card
            </a>
            <label className="block mt-2">
              Review note (required for rejection)
              <textarea
                className={input}
                value={notes[r.id] ?? ""}
                onChange={(e) =>
                  setNotes((n) => ({ ...n, [r.id]: e.target.value }))
                }
              />
            </label>
            <label className="flex items-center gap-2 mt-2">
              <input
                type="checkbox"
                checked={checked[r.id] === true}
                onChange={(e) =>
                  setChecked((c) => ({ ...c, [r.id]: e.target.checked }))
                }
              />
              I inspected the identity card and confirmed that it supports the
              requested role.
            </label>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => void decide(r, "approved")}
                disabled={busy || checked[r.id] !== true}
                className={primary}
              >
                Approve role
              </button>
              <button
                onClick={() => void decide(r, "rejected")}
                disabled={busy}
                className={secondary}
              >
                Reject request
              </button>
            </div>
          </div>
        ))
      )}

      {canAssignRoles(user?.role) && (
        <>
          <h2 className="text-2xl font-bold mt-10">Manual staff appointments</h2>
          <p className="text-sm text-slate-500">
            Only identity-approved members can be appointed. Super moderators can manage
            moderators and staff associates; only administrators can appoint super moderators.
            Administrator access is managed outside this panel.
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void load(search);
            }}
            className="flex gap-2 mt-4"
          >
            <input
              className={input}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Find verified member by name or email"
            />
            <button type="submit" className={secondary} disabled={busy}>
              Search
            </button>
          </form>

          {!members.length && (
            <div className="mt-4 text-slate-500">
              No eligible accounts found. Approve an identity request first.
            </div>
          )}

          {members.map((m) => (
            <div key={m.id} className={panel}>
              <div className="font-semibold">{m.full_name}</div>
              <div>{m.email}</div>
              <div>
                {roleLabel(m.role)} ·{" "}
                {m.verified_at ? "Identity approved" : "Legacy staff"}
              </div>
              <div className="mt-2 flex gap-2">
                <select
                  className={input}
                  value={selected[m.id] ?? ""}
                  onChange={(e) =>
                    setSelected((s) => ({ ...s, [m.id]: e.target.value }))
                  }
                >
                  <option value="">Select action</option>
                  {staffRoles
                    .filter(
                      (r) =>
                        r !== m.role &&
                        canAssignTarget(user?.role, m.role, r) &&
                        m.verified_at
                    )
                    .map((r) => (
                      <option key={r} value={r}>
                        {roleLabel(r)}
                      </option>
                    ))}
                  {canAssignTarget(user?.role, m.role, "restore") && (
                    <option value="restore">Return to community role</option>
                  )}
                </select>
                <button
                  onClick={() => void assign(m, selected[m.id] ?? "")}
                  disabled={busy || !selected[m.id]}
                  className={primary}
                >
                  Save rank
                </button>
              </div>
            </div>
          ))}
        </>
      )}
    </AccessShell>
  );
}