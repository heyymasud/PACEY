#!/usr/bin/env bash
# Usage: trace.sh <prd.md> <plan.md>  -> prints PRD IDs missing from plan
export LC_ALL=C.UTF-8
ids() {
  grep -oE '((FR|BR|NFR|AC|EC)-[A-Z]+|UF|OQ)-[0-9]+((/|…)[0-9]+)*' "$1" |
  awk '{
    m = match($0, /-[0-9]+((\/|…)[0-9]+)*$/); base = substr($0, 1, RSTART); rest = substr($0, RSTART+1)
    if (index(rest, "…")) { split(rest, r, "…"); for (i = r[1]+0; i <= r[2]+0; i++) printf "%s%02d\n", base, i }
    else { n = split(rest, p, "/"); for (i = 1; i <= n; i++) printf "%s%02d\n", base, p[i]+0 }
  }' | sort -u
}
echo "PRD IDs: $(ids "$1" | wc -l)"
comm -23 <(ids "$1") <(ids "$2")
