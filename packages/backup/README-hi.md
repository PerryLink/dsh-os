# Backup · `dsh-timecapsule`

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> DeepSeek Harness के लिए रीड-ओनली, अनुमत-रूट फ़ाइलसिस्टम स्नैपशॉट मैनिफ़ेस्ट और रिस्टोर प्लानर (रिपॉजिटरी वर्तमान संस्करण: `0.2.1`, npm पंजीकृत संस्करण: `0.2.0` — अप्रकाशित संस्करण को npm नवीनतम नहीं माना जाता)।

`dsh-timecapsule` (उत्पाद नाम **Backup**) एक **रीड-ओनली इन्वेंट्री और प्लानिंग टूल है, बैकअप निष्पादन इंजन नहीं**: यह फ़ाइल मेटाडेटा मैनिफ़ेस्ट रिकॉर्ड करता है, दो मैनिफ़ेस्ट की तुलना करता है और रिस्टोर प्लान बनाता है, लेकिन **कभी भी कॉपी, मूव, डिलीट या राइट नहीं करता**।

> npm पर `dsh-backup` किसी अन्य प्रोजेक्ट का नाम है; यह मॉड्यूल `dsh-timecapsule` के रूप में प्रकाशित है।

**DeepSeek से संबद्ध नहीं है।** DeepSeek और DeepSeek Harness अपने-अपने स्वामियों के ट्रेडमार्क हैं। यह एक स्वतंत्र सामुदायिक ओपन-सोर्स पैकेज है।

## इंस्टॉलेशन

```sh
dsh plugin --profile web add dsh-timecapsule
```

`cordis.patch.yml` के माध्यम से माउंट होकर `ctx.backup` प्रदान करता है। शून्य रनटाइम निर्भरताएँ, Node.js 22.19+ (या 24.9+), कोई बिल्ड चरण नहीं।

## होस्ट सेवा और कॉन्फ़िगरेशन

```js
import { BackupService } from 'dsh-timecapsule'

const backup = new BackupService({
  allowedRoots: ['/work/acme'],   // डिफ़ॉल्ट [process.cwd()]
  maxFiles: 10_000,               // कठिन सीमा 10,000
  maxBytes: 100 * 1024 * 1024,    // कठिन सीमा 100 MiB
  maxFileBytes: 10 * 1024 * 1024, // कठिन सीमा 10 MiB
  excludeSensitive: true,         // डिफ़ॉल्ट संवेदनशील बहिष्करण
  exclude: ['**/*.tmp'],          // अतिरिक्त बहिष्करण
  hash: 'sha256',                 // वैकल्पिक
})
```

`ctx.get('backup')` में `snapshot`, `list`, `get`, `audit`, `diff`, `planRestore` और `forget` उपलब्ध हैं। स्नैपशॉट और ऑडिट केवल प्रोसेस मेमोरी में रहते हैं।

## स्नैपशॉट, डिफ़ और रिस्टोर प्लान

- `snapshot({ root, include?, exclude? })` — मेटाडेटा एकत्र कर `dsh.backup.snapshot/v1` बनाता है (सिमलिंक का अनुसरण नहीं करता)।
- `diff(idA, idB)` — सापेक्ष पथ `rel` के आधार पर `added`, `removed`, `changed` लौटाता है।
- `planRestore(id, { target })` — रीड-ओनली `dsh.backup.plan/v1` (`execute: false`) बनाता है; अनुपस्थित `target` नहीं बनाया जाता।
- `audit(count?)` — नवीनतम 200 ऑडिट रिकॉर्ड लौटाता है (फ़ाइल नाम शामिल नहीं)।

## पथ सुरक्षा, संवेदनशील बहिष्करण और सीमाएँ

- `root` और `target` पूर्ण पथ होने चाहिए जो `allowedRoots` के भीतर हों; `/` और होम डायरेक्टरी हमेशा वर्जित हैं (`E_FORBIDDEN_ROOT`)।
- डिफ़ॉल्ट बहिष्करण: `**/.ssh`, `**/.env*`, `**/credentials*`, `**/*.pem`, `**/*.key`, `**/id_rsa*`, `**/.git`, `**/node_modules`।
- कठिन सीमाएँ: `maxFiles` 10,000, `maxBytes` 100 MiB, `maxFileBytes` 10 MiB (`E_LIMIT`)।

## एजेंट टूल्स और त्रुटि कोड

| टूल | तर्क | परिणाम |
| --- | --- | --- |
| `backup_snapshot` | `root` (आवश्यक), `include?`, `exclude?` | स्नैपशॉट मैनिफ़ेस्ट |
| `backup_diff` | `idA`, `idB` (आवश्यक) | `diff()` रिपोर्ट |
| `backup_plan_restore` | `id`, `target` (आवश्यक) | `planRestore()` रिपोर्ट |

त्रुटि कोड: `E_INVALID_ARGUMENT`, `E_NOT_FOUND`, `E_LIMIT`, `E_OUTSIDE_ROOT`, `E_FORBIDDEN_ROOT`, `E_UNAVAILABLE`।

## परीक्षण

```sh
cd packages/backup
node --test
```

## लाइसेंस

MIT।

## DSH संगतता

- **DeepSeek Harness `0.4.0-rc.1`** के अनुकूल (Cordis 4.x जीवनचक्र और प्लगइन अनुबंध, `engines.dsh`: `>=0.2.1-rc.2 <0.5.0-0`)।
