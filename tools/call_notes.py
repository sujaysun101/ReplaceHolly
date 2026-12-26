
"""Call note stats: talk share and action items."""
def talk_share(turns, speaker):
    total=sum(len(t["text"].split()) for t in turns)
    mine=sum(len(t["text"].split()) for t in turns if t["speaker"]==speaker)
    return round(mine/total*100,1) if total else 0.0
def action_items(turns):
    return [t["text"] for t in turns if t["text"].strip().lower().startswith(("action:","todo:"))]
