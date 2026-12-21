# Splunk Sizing Calculator

Independent planning calculator for Splunk Enterprise infrastructure: search heads, indexer clusters, SmartStore volumes, and a rough cloud cost. Not an official Splunk product.

**Live site:** https://anurag-priyam.github.io/splunk-sizing-calculator/

Tabs: **Enterprise** (Splunk indexing/search) and **SOAR** (SSVA topology + hardware lookup).

## Run

```bash
npm install
npm run dev
```

```bash
npm test
npm run build
```

Defaults match a 750 GB/day, 60,000 searches/day AWS scenario (1 search head, 2 indexers, ~$141/day).

Use **Share** to copy a URL with the current inputs, and **Export PDF** / **CALCULATE** to print the results.
