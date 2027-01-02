# Check · `dsh-canary`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए अपग्रेड रिग्रेशन कैनरी डिटेक्टर (रिपॉजिटरी वर्तमान संस्करण: `0.4.1`, npm पंजीकृत संस्करण: `0.4.0` — अप्रकाशित संस्करण को npm नवीनतम नहीं माना जाता)।

`dsh-canary` (उत्पाद नाम **Check**) एक **अपग्रेड कैनरी है, अपडेट चेकर नहीं**: यह `result`, `trajectory`, `cost` और `approvals` चार आयामों में बेसलाइन और कैंडिडेट रन की तुलना करता है और केवल वास्तविक रिग्रेशन पर CI को विफल करता है। `check_compare` `dsh.check.diff/v1` के साथ `os.result/v1` एनवेलप जोड़ता है, और `dsh-check run` प्रत्येक टास्क के लिए `dsh --profile headless --json` चलाता है।

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने-अपने स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
npm install --save-dev dsh-canary
npx dsh-check --help
```

Cordis प्लगइन के रूप में:

```sh
dsh plugin --profile web add dsh-canary
```

Node.js 22.19+ (या 24.9+) आवश्यक। शून्य रनटाइम निर्भरताएँ।

## CLI और रनर (Runner)

```sh
dsh-check init
dsh-check list --file check.tasks.json
dsh-check run --tasks check.tasks.json --out runs/baseline --dsh-bin node_modules/.bin/dsh --profile headless --timeout 600000 --json
dsh-check diff --old baseline.json --new candidate.json --allow-flaky flaky-id --json
```

एग्जिट कोड: `0` (`pass`/`warning`), `1` (`regression` या टास्क विफलता), `2` (उपयोग/इनपुट त्रुटि)।

प्रोग्रामेटिक उपयोग:

```js
import { CheckRunner } from 'dsh-canary/runner'

const runner = new CheckRunner({
  dshBin: '/home/me/deepseek-harness/apps/cli/lib/bin.js',
  profile: 'headless',
  timeoutMs: 600_000,
})
const record = await runner.run({ id: 'repo-status', prompt: 'Report git status.' })
```

टाइमआउट पर `SIGINT` के बाद 5 सेकंड में `SIGKILL` भेजा जाता है; stdout 2 MiB और stderr 64 KiB तक सीमित है।

## सुरक्षा डिफ़ॉल्ट

- **Grant अनिवार्य**: `check_run` के लिए `check:run` (या `act:invoke:check.run`) Allow Grant आवश्यक है; न होने पर `E_DENIED` लौटता है।
- **बजट सीमा**: `maxRunsPerHour` (डिफ़ॉल्ट 10) और `costMeter` होने पर `maxCostUsd` (डिफ़ॉल्ट 5); सीमा पार होने पर `E_LIMIT`।
- **स्वच्छ एनवायरनमेंट**: केवल `PATH`, `HOME`, `DSH_*`, `NODE_*` ही इनहेरिट होते हैं; `allowedDshBins` से `dshBin` पिन होता है।
- **ऑडिट**: `ctx.check.audit()` अंतिम 200 रन का मेटाडेटा रखता है, प्रॉम्प्ट कभी नहीं।

## तुलना नियम और JSON रिपोर्ट

| आयाम | परिवर्तन | निर्णय |
| --- | --- | --- |
| result | कोई भी गहरा अंतर या लापता टास्क | **regression** |
| trajectory | `errors` बढ़ना | **regression** |
| trajectory | `steps` या `toolCalls` **> 20%** बढ़ना | warning |
| cost | `usd` **> 25%** बढ़ना | warning |
| approvals | `asked` या `rejected` बढ़ना | warning |

चेतावनी पर एग्जिट कोड `0` रहता है; गैर-flaky रिग्रेशन पर `1`। `--json` से `dsh.check.diff/v1` मिलता है।

## Cordis प्लगइन और एजेंट टूल्स

`cordis.patch.yml` के माध्यम से `ctx.check` (`compare`, `run`, `audit`) प्रदान करता है:

- `check_compare` — `old`, `new` और वैकल्पिक `allowFlaky` स्वीकार कर `dsh.check.diff/v1` + `os.result/v1` लौटाता है।
- `check_run` — केवल `dshBin` या `runner` होने पर पंजीकृत होता है।

## परीक्षण

```sh
cd packages/check
node --test
```

## लाइसेंस

MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के अनुकूल (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.2-alpha.2 <0.5.0-0`)।
