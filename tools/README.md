# Test tools

Needs `google-chrome`, Node 22+, and Python 3. From the repo root:

    python3 -m http.server 8765 &
    # five lives, one at a time (about a minute each on a normal box)
    prev=none; for i in 1 2 3 4 5; do node tools/lifetimes.mjs $prev /tmp/lt/L$i.json /tmp/lt/L$i-stats.json; prev=/tmp/lt/L$i.json; done
    # the decision-card comparison, three players, same seeds
    REAL=1 ANSWER=0 SEEDS=1,2,3,4,5,6,7,8 node tools/compare.mjs
    REAL=1 ANSWER=1 SMART=0 SEEDS=1,2,3,4,5,6,7,8 node tools/compare.mjs
    REAL=1 ANSWER=1 SMART=1 SEEDS=1,2,3,4,5,6,7,8 node tools/compare.mjs

Set `BASE=http://127.0.0.1:8765/preview-<hash8>.html` to test a specific build. Never run two at once.
