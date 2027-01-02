# Snip · `dsh-snip`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए `clipboard://<id>` हैंडल, सीक्रेट रिडैक्शन और वैकल्पिक OS कैप्चर के साथ लोकल-फर्स्ट खोजने योग्य क्लिपबोर्ड लेजर (वर्तमान रिपो संस्करण: `0.4.2`; पंजीकृत npm संस्करण: `0.4.1`; अप्रकाशित रिपो संस्करण npm नवीनतम नहीं हैं)।

**Snip `ctx.snip` और नौ `snip_*` टूल के माध्यम से खोजने योग्य स्थानीय क्लिपबोर्ड इतिहास बनाए रखता है, डिफ़ॉल्ट रूप से OS कैप्चर बंद रखता है, सीक्रेट को `[redacted:<reason>]` में छिपाता है और प्रत्येक प्रविष्टि पर `tainted: true` व `taintSource: "clipboard"` चिह्नित करता है।**

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-snip
```

Pure ESM, शून्य रनटाइम निर्भरता, Node.js 22.19+ (या 24.9+)।

## होस्ट सेवा `ctx.snip` और कॉन्फ़िगरेशन

```js
apply(ctx, {
  excludeSecrets: true,
  ttlMs: 86_400_000,
  maxEntries: 200,
  maxBytes: 65_536,
  stateFile: '/home/me/.dsh/snip/ledger.json',
  taintTtlMs: 900_000,
  taintMaxTokens: 512,
  capture: { enabled: false, intervalMs: 700, timeoutMs: 5000, maxChars: 65_536 },
})
```

- खोज `clipboard://<id>` हैंडल के साथ मानक `os.result/v1` एनवेलप लौटाती है।
- डिफ़ॉल्ट रूप से प्रविष्टियाँ `ttlMs` (24 घंटे), `maxEntries` (200) और `maxBytes` (64 KiB) तक सीमित रहती हैं; `stateFile` मोड `0600` में एटॉमिक सादा JSON लिखता है।

## वैकल्पिक OS कैप्चर और टेंट टोकन

- **OS क्लिपबोर्ड कैप्चर**: `capture.enabled` डिफ़ॉल्ट रूप से `false` है; सक्षम करने पर Windows WinRT/`Get-Clipboard`, macOS `pbpaste` या Linux `wl-paste`/`xclip` का उपयोग होता है।
- **टेंट अलगाव**: प्रत्येक प्रविष्टि `tainted: true` और `taintSource: "clipboard"` से टैग होती है। `snip_get` प्रोसेस-लोकल 256-बिट `taintToken` जारी करता है (`taintTtlMs` डिफ़ॉल्ट 15 मिनट, अधिकतम `taintMaxTokens`, कभी `stateFile` में सहेजा नहीं जाता) जिसे `verifyTaintToken` से सत्यापित किया जाता है।

## एजेंट टूल

| टूल | उद्देश्य |
| --- | --- |
| `snip_add` | मैन्युअल रूप से क्लिपबोर्ड प्रविष्टि जोड़ें |
| `snip_capture` | OS क्लिपबोर्ड से एक बार कैप्चर करें (कैप्चर सक्षम होना आवश्यक) |
| `snip_watch_start` | OS क्लिपबोर्ड पोलिंग शुरू करें |
| `snip_watch_stop` | क्लिपबोर्ड पोलिंग बंद करें |
| `snip_search` | `os.result/v1` एनवेलप में क्लिपबोर्ड इतिहास खोजें |
| `snip_get` | हैंडल से पूर्ण सामग्री पढ़ें और प्रोसेस-लोकल `taintToken` जारी करें |
| `snip_list` | हाल की क्लिपबोर्ड प्रविष्टियों का सारांश सूचीबद्ध करें |
| `snip_forget` | एक प्रविष्टि हटाएँ |
| `snip_clear` | क्लिपबोर्ड लेजर साफ़ करें |

## सुरक्षा और सीमाएँ

- `excludeSecrets: true` सर्वोत्तम-प्रयास के आधार पर सीक्रेट-जैसे पाठ को `[redacted:<reason>]` में बदलता है और क्रेडेंशियल स्टोर का विकल्प नहीं है।
- `taintToken` केवल मेमोरी में `taintTtlMs` तक रहते हैं और रीस्टार्ट पर समाप्त हो जाते हैं; `stateFile` सेट होने पर डेटा मोड `0600` सादा JSON के रूप में सहेजा जाता है।

## परीक्षण और लाइसेंस

```sh
cd packages/snip
node --test
```

लाइसेंस: MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x लाइफसाइकल और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
