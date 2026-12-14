cd /tmp/claude-0/s/282901471489/scratchpad/rr
python3 house.py HL 1920 1080 64 >/dev/null 2>&1; echo HL $(date +%T)
python3 house.py HP 1440 1920 64 >/dev/null 2>&1; echo HP $(date +%T)
python3 house.py HL 1920 1080 16 mask >/dev/null 2>&1; echo HLm $(date +%T)
python3 house.py HP 1440 1920 16 mask >/dev/null 2>&1; echo HPm $(date +%T)
python3 hall.py HA 2400 1350 64 >/dev/null 2>&1; echo HA $(date +%T)
python3 hall.py HA 2400 1350 16 mask >/dev/null 2>&1; echo HAm $(date +%T)
echo ALLDONE
