"""Structured shift coverage and missed-call handoff summary builder."""

from __future__ import annotations

from typing import Any, Mapping, Sequence


def build_coverage_summary(
    shift_label: str,
    covering_worker: str,
    items: Sequence[Mapping[str, Any]],
) -> dict[str, Any]:
    """Validate and format open calls/tasks for a covering worker.

    Each item may include:
      - caller: string (required, non-empty)
      - phone: optional callback number string
      - topic: string describing the request
      - priority: "urgent" | "normal" | "low" (default "normal")
      - action_needed: optional string
    """
    label = str(shift_label).strip()
    worker = str(covering_worker).strip()
    if not label:
        raise ValueError("shift_label must be a non-empty string")
    if not worker:
        raise ValueError("covering_worker must be a non-empty string")

    priority_rank = {"urgent": 0, "normal": 1, "low": 2}
    normalized: list[dict[str, Any]] = []
    missing_callback: list[str] = []

    for raw in items:
        caller = str(raw.get("caller", "")).strip()
        if not caller:
            raise ValueError("each item must include a non-empty caller")
        priority = str(raw.get("priority", "normal")).strip().lower()
        if priority not in priority_rank:
            raise ValueError(f"invalid priority: {priority}")
        phone = str(raw.get("phone", "")).strip()
        if not phone:
            missing_callback.append(caller)
        normalized.append(
            {
                "caller": caller,
                "phone": phone,
                "topic": str(raw.get("topic", "Follow-up requested")).strip() or "Follow-up requested",
                "priority": priority,
                "action_needed": str(raw.get("action_needed", "")).strip(),
            }
        )

    normalized.sort(key=lambda e: (priority_rank[e["priority"]], e["caller"].lower()))
    urgent_count = sum(1 for e in normalized if e["priority"] == "urgent")

    lines = [
        f"Shift Coverage Summary: {label}",
        f"Covering Worker: {worker}",
        f"Open Items: {len(normalized)} (Urgent: {urgent_count})",
    ]
    if missing_callback:
        lines.append(f"Warning: missing callback info for {', '.join(missing_callback)}")
    for entry in normalized:
        cb = entry["phone"] if entry["phone"] else "NO CALLBACK NUMBER"
        line = f"- [{entry['priority'].upper()}] {entry['caller']} ({cb}): {entry['topic']}"
        if entry["action_needed"]:
            line += f" | Next: {entry['action_needed']}"
        lines.append(line)

    return {
        "shift_label": label,
        "covering_worker": worker,
        "total_items": len(normalized),
        "urgent_count": urgent_count,
        "missing_callback": missing_callback,
        "items": normalized,
        "text": "\n".join(lines),
    }
