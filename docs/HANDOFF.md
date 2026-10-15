# Prospect Finder: devir (handoff) notu

Bu dosya, `Prospect-Finder` ile ilgili 12–13 Ekim 2026 tarihli sohbetin özetidir. Yeni bir sohbete
verilip "bunu yeni bir uygulamaya taşı ve GitHub'a koy" gibi aksiyonlar aldırmak için hazırlandı.
Durum: **13 Ekim 2026** itibarıyla. Sonraki günlerde ne olduğunu bilmiyorum.

- Repo: `SevimsOffice/Prospect-Finder`, dal `claude/sharp-tesla-za6qhe`
- Açık PR: https://github.com/SevimsOffice/Prospect-Finder/pull/1 (henüz merge edilmedi)
- Google Sheet: https://docs.google.com/spreadsheets/d/1gvzrBqyZKBhAkr0UWF7_8r2hRU5um26SZaLkHk5sOdY/edit (sekme `london_sales`)

---

## 1. Sistem ne yapıyor?

AI & Tech (aiandtech.cloud, Sevim Durmuş) için Londra'daki satış çalışanlarına her sabah otomatik,
kişiselleştirilmiş soğuk e-posta gönderen bir rutin.

Akış: **aday bul → e-postayı aç → tekrar kontrolü → mail gönder → sheet'e kaydet.**

| Parça | Ne | Nerede |
|---|---|---|
| Zamanlanmış rutin | Her gün çalışır (claude.ai Routines, `trig_015nsF8u6zwXKjGdCVQsjBnY`), kendi prompt'unu taşır | claude.ai/code/routines |
| Runbook | Rutinin adım adım yönergesi | `agent/daily-run.md` |
| Hedef profil | Kimlere yazılacak | `agent/icp.md`, `config.json` |
| Mail şablonu | Metin ve stil kuralları | `agent/email-template.md` |
| Mail gönderme | Hostinger Mail (MCP), gönderen `sevim@aiandtech-info.com` | MCP bağlantısı |
| Aday kaynağı | Eskiden Apollo, **13 Ekim'den beri Vibe Prospecting** | MCP bağlantıları |
| Kayıt defteri | Google Sheet. Ajan sheet'e doğrudan yazamıyor, `apps-script/Code.gs` web uygulamasına GET isteği atıyor | Apps Script |
| Tekrar kontrolü | Hostinger `INBOX.Sent` klasörü esas alınıyor (sheet değil) | Hostinger |

`config.json` içinde güvenli mod ayarları var: günlük 5 mail, mailler arası 5 dk, pencere 09:00–18:00
Europe/London, 2 bounce'ta durdur, rol bazlı adresleri (info@, sales@ vb.) atla. Sebep: **önceki alan
adı (aiandtech.cloud) spam benzeri hacim yüzünden askıya alınmıştı.**

Mail kuralları: düz metin, em/en tire yok (virgül kullan), opt-out satırı ve posta adresi (PECR/GDPR)
zorunlu, doğrulanmış e-posta dışında gönderme yok.

---

## 2. Yaşanan sorunlar (kronolojik)

### ISSUE-001: Mailler gidiyor ama sheet'e kayıt düşmüyor (çözüldü)
- **Belirti:** Gönderilen müşterilerin isimleri sheet'te yoktu. Sheet 29 Ağustos'tan beri güncellenmiyordu.
- **Kök neden:** Bulut ortamının ağ politikası `script.google.com` adresini engelliyordu
  (`CONNECT tunnel failed, response 403`). MCP bağlantıları (Hostinger, Apollo) proxy'den geçtiği için
  çalışıyordu, ama sheet'i yazan Apps Script çağrısı (curl) düşüyordu. Bu yüzden her gönderim sessizce
  loglanmadan kaldı.
- **Geçici çözüm:** 2 ve 3 Eylül'de elle geri doldurma (20 kişi, satır 3–22). Sorun her çalışmada yeniden çıktı.
- **Kalıcı çözüm (12 Ekim):** Kullanıcı ortam ayarlarında Network access altında `script.google.com`
  ve `script.googleusercontent.com` adreslerine izin verdi. Sonra `ping` çalıştı.
- **Geri doldurma (13 Ekim):** Sent klasöründe 4 Eylül – 13 Ekim arası **64 prospect maili** bulundu.
  62'si sheet'e eklendi (2'si rutin tarafından zaten yazılmıştı). Sadece **ad** var, soyad yok,
  çünkü Sent klasöründe soyad bulunmuyor. Apollo'dan çekilmedi (kullanıcı "adlarını çekme" dedi).

### ISSUE-002: Apollo Free plan günlük ~10 e-posta açma sınırı (hafifletildi)
- Erken çalışmalar aynı adaylara kredi harcayıp 1–3 mail gönderebilmişti. 1–2 Eylül'de runbook
  "kademeli aç, ad+şirketle tekrar kontrol et" diye düzeltildi, 5/5 gönderim sağlandı.

### Apollo kredisi 0 kaldı: 19 Eylül – 11 Ekim arası rutin çalışmadı
- Rutin her sabah sahibine "prospect finder stopped, apollo credits at 0" uyarısı gönderdi, hiç
  prospect maili gitmedi (**yaklaşık 3 hafta boşluk**). 11 Ekim'de aylık kredi yenilenince devam etti.
- 6 Eylül ve 10 Eylül'de de bounce artışı yüzünden duruş olmuş (6 Eylül: 2 bounce).
- **Ders:** Sistemin aylık kredi bitince sessizce 3 hafta boşa dönmesi kullanıcıyı geç uyarıyor.

### ISSUE-003: Apollo Free plan artık aday aramayı hiç desteklemiyor (kısmen çözüldü)
- 13 Ekim'de iki yol da kapalıydı:
  - `apollo_agent_find_prospects` → `PROFESSIONAL_PLAN_REQUIRED` (Professional veya Organization plan gerekli)
  - `apollo_mixed_people_api_search` → `API_INACCESSIBLE` (Free planda yok)
- Runbook bu yüzden **Vibe Prospecting**'e geçirildi (PR #1'e commit'lendi).
- **Vibe Prospecting'de öğrenilenler:**
  - `prospect_region_country_code: GB-LND` **0 sonuç** verir. `city_region` sadece ABD şehirleri döner.
    Çözüm: ülke `GB` + sonucu `prospect_city == london` diye elle süz.
  - `job_title` ile arama BDR yerine "business development" kelimesini yakalayıp alakasız kıdemli
    kişileri getirdi (Nokia VP, Gartner koordinatörü vb.). **Departman + seviye filtresi** daha iyi.
  - Önizleme e-postaları maskeli gelir. `enrich-prospects` (satır başı 2 kredi) sonra `show-sample`
    (5 kredi) ile gerçek adresler ve `valid`/`catch_all` durumu görünür. CSV export gerekmedi.
  - Sadece `valid` e-posta gönder. `catch_all` bounce riskli. İlk denemede 8 satırdan 3'ü Londra'da
    ve `valid` çıktı, bu yüzden istenen sayının ~3 katını çekmek gerekiyor.
  - Kredi bakiyesi `show-sample` içinde `remaining_user_credits` olarak geliyor (başlangıç: 200).

### Kullanıcının kararı: hedef değişti
- Önceki hedef BDR/SDR'lardı. **Yeni hedef: karar verici üst düzey satış liderleri** (CRO, CCO,
  Head of Sales, direktör/VP). "Juniorlar işime yaramaz." Mail şablonuna "sales team" dilinde yeni bölüm eklendi.

### Hız / güvenlik çelişkisi
- Kullanıcı bir noktada "10'ar mail, 4 dk arayla" istedi, sonra "güvenli modda kal" dedi. Güvenli mod
  günlüğü 5 ile sınırladığı için ek mail gönderilmedi, çelişki onaylatıldı. Ayrıca bir mail
  "evet gönder" ile yeniden onaylanınca eski seçenekler belirsiz kaldı. **Çıkarım: yeni uygulamada
  günlük limit ve aralık ayarlanabilir olmalı ve sınırı aşan istek için açık onay istenmeli.**

---

## 3. Son durum (13 Ekim 2026)

- **Bugün gönderilenler (güvenli mod sınırı olan 5 doldu):** Tuteck Technologies (Vikrant), SecurityHQ (Reza)
  [rutin, 06:22/07:32 UTC], Metric (John-joe Walker, CCO), JCW Group (John Newton, CRO),
  Moodle (Dan Lehner, CCO) [bu sohbette Vibe Prospecting ile; sheet satır 90–92].
- **Sheet:** ~92 satır. Eski kayıtlar (4 Eylül – 13 Ekim) sadece ad ve şirketle. Yeni 3 kişi tam adlı.
- **Vibe Prospecting kredisi:** 200'den yaklaşık 24–35 kullanıldı (kesin kalan kontrol edilmedi). Ücretli bir şey alınmadı.
- **Repo:** runbook, ICP, şablon, `config.json` Vibe Prospecting'e geçirildi ve push'landı.

### AÇIK İŞ (en önemli)
**Günlük rutin hâlâ eski Apollo prompt'uyla çalışıyor** ve Vibe Prospecting bağlantısı yok. Ajan bunu
değiştiremedi: rutin API ile oluşturulmuş, ajanlar sadece kendi oluşturdukları rutinleri düzenleyebilir.
Yeni bir rutin açma denemesi bağlantı ekleyemediği için silindi. **Kullanıcının yapması gereken:**
1. https://claude.ai/code/routines/trig_015nsF8u6zwXKjGdCVQsjBnY açılacak.
2. Prompt, `docs/routine-prompt.md` içindeki kodla değiştirilecek.
3. **Vibe Prospecting** bağlantısı eklenecek (Hostinger Mail, Google Drive kalacak, Apollo çıkarılabilir).
4. İsteğe bağlı: saat 09:07 Europe/London yapılacak. Şu an 06:14 UTC (07:14 Londra), yani gönderim
   penceresi (09:00) açılmadan çalışıyor.

Bu yapılmadıysa rutin Apollo'da aday bulamaz, mail göndermez, kredi harcamaz.

---

## 4. Yeni uygulamaya taşırken dikkat edilmesi gerekenler

Bunlar bu sohbette yaşanan sorunlardan çıkan teknik dersler:

1. **Sheet'e yazmak için Apps Script'e bağımlılık kırılgan.** Ağ engeli, gizli anahtarın repoda düz metin
   durması ve sessiz hatalar yüzünden sorun yaşandı. Alternatif: Google Sheets API (servis hesabı),
   ya da bir veritabanı. Yoksa yeni uygulamada kayıt başarısız olursa **uyarı** verilmeli.
2. **Gizli bilgi repoda.** `config.json` içinde Apps Script URL'i ve `apps_script_secret` düz metin
   duruyor, repo/PR'da görünüyor. Taşırken ortam değişkeni/secret manager kullanın ve mevcut anahtarı yenileyin.
3. **Tekrar kontrolü Sent klasörüne bağlı** (sheet'e değil). İyi bir tasarım, çünkü sheet yazılamazken de
   mükerrer gönderim olmadı. Bunu koruyun.
4. **Kredi/plan değişimleri rutini sessizce bozdu** (Apollo kredisi bitti, sonra plan engeli). Yeni
   uygulamada kredi/plan kontrolü ve **sahibine anlık uyarı** (tek e-posta yerine panel) olmalı.
5. **Rutin kendi prompt'unu taşıyor, repoyu okumuyor.** Runbook değişince rutin prompt'u elle güncellenmek
   zorunda kaldı. Yeni uygulamada prompt'u tek yerde (repo) tutup rutinin onu okumasını sağlayın.
6. **Soyad ve ünvanlar eksik kayıtlandı** (Sent klasöründe yok). Kayıt tutulurken tam ad, ünvan,
   LinkedIn, mail saati gönderim anında yazılmalı.
7. **Hostinger alan adı güvenliği.** Önceki alan adı askıya alınmıştı. Gönderim hızı, günlük limit, bounce
   kontrolü ve opt-out tutarlı kalmalı. Sınırı aşma isteği açık onayla yapılmalı.
8. **Aday kalitesi:** Londra filtresi bölge koduyla çalışmadı (`GB-LND` = 0), şehir elle süzüldü.
   Yeni uygulamada kaynak sağlayıcıya özgü filtreler soyutlanmalı ve çıktı elle doğrulanmalı.

---

## 5. Yeni sohbete verilebilecek istek örneği

> Bu dosyadaki `Prospect-Finder` projesini oku. Hedef: aynı işi yapan, daha sağlam bir uygulama
> (Google Sheet'e Apps Script yerine güvenilir kayıt, kredi/plan uyarıları, ayarlanabilir limit ve
> aralık, gizli bilgiler repoda değil) tasarla ve GitHub'a taşı. 4. bölümdeki maddeleri sırayla ele al.
> Önce bir plan öner, onayımdan sonra kodu yaz.
