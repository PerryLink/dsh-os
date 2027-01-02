# Kit · `dsh-os-kit`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> छह मुख्य `dsh-os` मॉड्यूल (Act, Allow, Snip, Check, Kernel, Shell) के लिए एकल इंस्टॉल (वर्तमान रिपॉजिटरी संस्करण: `0.10.2`; पंजीकृत npm संस्करण: `0.10.1`; अप्रकाशित संस्करण npm नवीनतम नहीं है)।

`dsh-os-kit` एक निर्भरता-मात्र Cordis मेटा बंडल है जिसमें कोई बिज़नेस कोड, सेवा या एजेंट टूल नहीं है। इसका `index.js` केवल खाली एंट्री रखता है; सभी क्षमताएँ नीचे दिए गए छह स्वतंत्र मॉड्यूल प्रदान करते हैं:

| मॉड्यूल | पैकेज | होस्ट सेवा |
| --- | --- | --- |
| Act | `dsh-act` | `ctx.act` |
| Allow | `dsh-allow` | `ctx.allow` |
| Snip | `dsh-snip` | `ctx.snip` |
| Check | `dsh-canary` | `ctx.check` |
| Kernel | `dsh-os-kernel` | `ctx.kernel` |
| Shell | `dsh-os-shell` | `ctx.osShell` |

**DeepSeek से कोई संबद्धता नहीं है।** DeepSeek और DeepSeek Harness अपने संबंधित स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र समुदाय ओपन-सोर्स पैकेज है।

## सभी छह एक साथ इंस्टॉल करें

```sh
dsh plugin --profile web add dsh-os-kit
```

यह किट सभी छह मॉड्यूल को लाता है और `cordis.patch.yml` के एक `insert` से माउंट करता है। इसमें कोई `config` नहीं है, इसलिए प्रत्येक मॉड्यूल अपने डिफ़ॉल्ट बनाए रखता है।

## अलग-अलग इंस्टॉल करें

आवश्यकता अनुसार कोई भी मॉड्यूल स्वतंत्र रूप से इंस्टॉल किया जा सकता है:

```sh
dsh plugin --profile web add dsh-act
dsh plugin --profile web add dsh-allow
dsh plugin --profile web add dsh-snip
dsh plugin --profile web add dsh-canary
dsh plugin --profile web add dsh-os-kernel
dsh plugin --profile web add dsh-os-shell
```

## किट हटाना

```sh
dsh plugin --profile web remove dsh-os-kit
```

किट हटाने से सीधे इंस्टॉल किए गए मॉड्यूल प्रभावित नहीं होते; केवल किट के माध्यम से आए मॉड्यूल हटाए जा सकते हैं।

## निर्भरता अपवाद

`dsh-os` मॉड्यूल अनुबंध सामान्य मॉड्यूल के लिए रनटाइम निर्भरताएँ वर्जित करता है; **Kit प्रलेखित अपवाद है** (मैनिफ़ेस्ट में `"kit": true`)। इसमें कोई रनटाइम लॉजिक नहीं है और इसकी छह संगत semver निर्भरताएँ `dsh-act ^0.7.0`, `dsh-allow ^0.4.0`, `dsh-snip ^0.4.0`, `dsh-canary ^0.4.0`, `dsh-os-kernel ^0.6.0` और `dsh-os-shell ^0.4.0` हैं।

## आवश्यकताएँ

Node.js 22.19+ (या 24.9+) और DSH `>=0.2.1-rc.2 <0.5.0-0`।

## लाइसेंस

MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के लिए अनुकूलित (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
