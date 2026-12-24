# MyIUSI dizayn tizimi

MyIUSI Telegram Mini App (HTML/CSS/JS) uchun dizayn qoidalari. Yangi ekran yoki komponent yozishdan oldin shu faylga qarang. Bu qoidalar o‘rnatilgan dizayn skill’larining umumiy tavsiyalaridan ustun turadi.

## 1. Tamoyillar

- **Minimalistik:** har bir ekranda bitta asosiy vazifa va bitta asosiy tugma.
- **Qorong‘i tema asosiy:** barcha ranglar avval to‘q fonda tekshiriladi.
- **Faqat CSS va SVG:** interfeysga real rasm va video aralashtirilmaydi. Istisno: IUSI logotipi va talabaning o‘z avatari.
- **Bitta uslub:** yangi rang, radius yoki soya o‘ylab topilmaydi, quyidagi qiymatlar ishlatiladi.

## 2. Ranglar

| Token | Qiymat | Vazifasi |
|---|---|---|
| `--iusi-blue` | `#1E468C` | Asosiy brend rang |
| `--iusi-navy` | `#0F2044` | Brend gradientining to‘q uchi |
| `--iusi-blue-light` | `#2E64C8` | Faol holat, ikkinchi darajali urg‘u |
| `--bg-deep` | `#070D1A` | Ilova foni |
| `--bg-warm` | `#0E172B` | Ko‘tarilgan fon |
| `--text-main` | `#F8FAFC` | Sarlavha va asosiy matn |
| `--text-secondary` | `#CBD5E1` | Ikkilamchi matn, ruxsat etilgan eng xira rang |
| `--emerald` | `#10B981` | Muvaffaqiyat, "bo‘sh" holati |
| `--glass` | `rgba(255, 255, 255, 0.08)` | Shisha yuza |
| `--glass-border` | `rgba(255, 255, 255, 0.14)` | Shisha chegarasi |

Asosiy gradient:

```css
background: linear-gradient(155deg, #1E468C 0%, #0F2044 100%);
```

Holat faqat rang bilan bildirilmaydi, yonida matn yoki ikonka ham bo‘ladi.

## 3. Kontrast

Matn `#CBD5E1` yoki undan yorqinroq bo‘ladi. Hisoblangan kontrast nisbatlari (WCAG AA oddiy matn uchun 4.5 talab qiladi):

| Matn | `#070D1A` | `#0F2044` | `#1E468C` | `#2E64C8` |
|---|---|---|---|---|
| `#F8FAFC` | 18.6 | 15.3 | 8.7 | 5.3 |
| `#CBD5E1` | 13.1 | 10.8 | 6.1 | 3.7 (ishlatilmaydi) |

`#2E64C8` ustida faqat `#F8FAFC` yoki oq matn yoziladi. `#94A3B8` matn uchun ishlatilmaydi.

## 4. Shrift va tillar

- **O‘zbek tili asosiy**, rus tili ikkinchi. Har bir ekran ikkala tilda ham tekshiriladi.
- Shrift lotin va kirill harflarini to‘liq qo‘llashi shart. Google Fonts’dagi `Plus Jakarta Sans` va `Space Grotesk` to‘plamlarida asosiy ruscha harflar (U+0400–045F) yo‘q, shuning uchun ruscha matn tizim shriftida chiqadi. Rus tili uchun tavsiya: `Manrope`, unda kirill bor.
- O‘zbekcha `o‘` va `g‘` harflari `‘` (U+2018) bilan, tutuq belgisi `’` (U+2019) bilan yoziladi.
- Ruscha matn odatda uzunroq. Tugma va chip’lar matnga qarab kengayadi, matn kesilmaydi.

| Element | O‘lcham | Qalinlik |
|---|---|---|
| Ekran sarlavhasi | 22–24px | 700–800 |
| Karta sarlavhasi | 16–18px | 700 |
| Asosiy matn | 14–16px | 400–500 |
| Tugma | 15px | 700 |
| Chip, dock yozuvi | 12px (eng kichik o‘lcham) | 600 |

Kiritish maydonlarida shrift kamida 16px, aks holda iOS ekranni kattalashtirib yuboradi.

## 5. Bento Grid

- Ikki ustunli to‘r, oraliq 12px, ekran chetidan 18px.
- Asosiy blok ikki ustunni egallaydi, qolganlari bittadan.
- Har bir blokda bitta ma’lumot: sarlavha, qiymat va ko‘pi bilan bitta harakat.
- Radius 24–26px, ichki bo‘shliq 16–20px.

```css
.bento { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
.bento > .wide { grid-column: 1 / -1; }
```

## 6. Komponentlar

### Talaba kartasi

- Kengligi `100%`, eng ko‘pi `336px`, radius `24px`, foni asosiy gradient.
- Tarkibi: logotip, avatar, ism, chip’lar (kurs, guruh, smena), ID.
- Ism `Title Case` formatida: `AKBAROV JASUR` emas, `Akbarov Jasur`. Uzun ism ikki qatorga tushadi.
- `o‘`, `g‘` va tutuq belgisidan keyingi harf kattalashtirilmaydi: `G‘ulomov`, `Ma’mura`. Shu sababli CSS `capitalize` o‘rniga JS ishlatiladi:

```js
const toTitleCase = (s) =>
  s.trim().toLocaleLowerCase('uz').replace(/(^|[\s-])(\p{L})/gu, (_, sep, ch) => sep + ch.toLocaleUpperCase('uz'));
```

### Tugmalar

- Asosiy tugma **kartaga teng enli**: karta va tugma bitta konteynerda, bir xil `max-width` bilan turadi.
- Balandligi kamida 48px, radius 18px, bosilganda `scale(0.97)`.
- Bitta ekranda bitta asosiy (gradientli) tugma. Qolganlari shaffof fon va `--glass-border` chegarasi bilan.

```css
.card-column { width: 100%; max-width: 336px; margin-inline: auto; }
.card-column > .student-id-card,
.card-column > .btn-confirm { width: 100%; }
```

### Chip’lar

- Shrift 12px/600, radius `999px`, foni `--glass`, chegarasi `--glass-border`, matni `#CBD5E1` yoki yorqinroq.
- Qisqa ma’lumot uchun (kurs, guruh, smena). Sig‘masa yangi qatorga o‘tadi.
- Chip bosiladigan bo‘lsa, bosish maydoni kamida 44px.

### Glassmorphism dock (pastki navigatsiya)

- Shisha effekti asosan dock va modal foni uchun. Uni har bir kartaga qo‘llash matnni xiralashtiradi va kuchsiz telefonlarni sekinlashtiradi.
- Elementlar balandligi kamida 48px, faol element oq matn va och fon bilan ajraladi.

```css
.glass-dock {
  background: rgba(15, 25, 48, 0.88);
  -webkit-backdrop-filter: blur(22px) saturate(160%);
  backdrop-filter: blur(22px) saturate(160%);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: 26px;
}
```

Dock bor har bir ekranda kontent uning ostida qolib ketmasligi uchun:

```css
padding-bottom: calc(105px + env(safe-area-inset-bottom));
```

## 7. Harakat

- Davomiyligi 150–300ms, faqat `transform` va `opacity` animatsiya qilinadi.
- `prefers-reduced-motion: reduce` yoqilganda animatsiyalar o‘chadi.

- Istisno: birinchi kirish sahnasi (taxminan 4.5 soniya, o‘tkazib yuborish mumkin) va kundalik kirish (taxminan 1.1 soniya).

## 8. Umumiy mavzu: tungi IUSI binosi

- Bitta bino barcha bo‘limlarda takrorlanadi va har safar ma’lumot beradi: kirishda eshik ochiladi, Asosiy’da dars qavati yonadi, Xonalar’da qavat ochiladi, Fokus’da har daqiqada bitta deraza yonadi. Bezak uchun qo‘yilmaydi.
- **3D (WebGL, `js/gate3d.js`)** faqat kirish sahnasida. Bo‘limlardagi bino izometrik SVG (`js/iso.js`), karta esa CSS 3D.
- Xonalar’da tanlangan qavat ekranda bir joyda turadi, qavat almashganda bino lift kabi siljiydi.
- **2D** ishlatiladi: karta tekshiruvida, WebGL yo‘q yoki telefon kuchsiz bo‘lsa, `prefers-reduced-motion` yoqilganda, yoki talaba Profil’da 2D’ni tanlasa.
- Shrift `Manrope`. Ikonkalar bitta chiziqli SVG to‘plamdan (`IC`, `js/app.js`), emoji ishlatilmaydi.
- Ichki almashtirgichlar (til, Kun/Hafta, 3D/2D) tanlanganda `#2E64C8` fon va oq matn. Yorug‘ yuza `#DCE8FF` faqat tanlangan kun, para, qavat va yongan derazalar uchun. Yashil faqat "ruxsat berildi", tavsiya etilgan bo‘sh xona va bo‘sh vaqt (o‘ziniki yoki ikki guruhniki) uchun.
- Namuna ma’lumot ekranda "Namuna" deb yoziladi. O‘qituvchi ismlari `public/` ichiga qo‘yilmaydi.

### Kunlik jadval: vaqt lineykasi va karta-stek

- Vaqt hisobi `js/time.js` da, DOM’siz sof funksiyalar. 30 daqiqadan qisqa oraliq tanaffus, undan uzuni yashil karta. Oxirgi darsdan keyin ham yashil karta chiqadi.
- Oldingi karta 200px, radius 26px. Orqadagi kartalarning faqat bir qatori (vaqt, fan, xona) ko‘rinadi va shu qator bosiladi, balandligi 48–50px.
- Kartalarda `backdrop-filter` yo‘q, foni to‘liq. Orqadagisi qoplama (`.shade`) bilan xiralashadi, matn shaffof qilinmaydi.
- Surishda faqat `transform` va `opacity` o‘zgaradi, sahifa qayta chizilmaydi. Karta dock ostida qolgan bo‘lsa yoki stek tugasa, sahifaning o‘zi suriladi.
- Kuchsiz telefon, 2D yoki `prefers-reduced-motion`: kartalar kichraymaydi va barmoqqa ergashmaydi (`.stk.lite`).
- Lineyka: och ko‘k tanlangan dars, yashil bo‘sh vaqt, igna `#8DB6FF` hozirgi vaqt. Boshqa kunda igna yo‘q. Klaviaturada strelkalar bilan ishlaydi.

### Guruhlar kesishmasi

- `Jadval` ichidagi ekran, dock’da alohida bo‘lim emas. Orqaga tugmasi Kunlik jadvalga qaytaradi.
- Kunduzgi talabaga faqat kunduzgi, kechki talabaga faqat kechki guruhlar chiqadi.
- Bir xil raqam bir necha yo‘nalishda bor, shuning uchun raqam yonida doim yo‘nalish yoziladi.
- 1 daqiqa = 1.15px. O‘z ustuni yorqin ko‘k, ikkinchisi to‘qroq ko‘k, bo‘sh para uzuq chiziqli, umumiy bo‘sh vaqt ikkala ustunni kesib o‘tadigan yashil ko‘prik.
- Bugun o‘tib ketgan vaqt uchrashish uchun taklif qilinmaydi.
- Oshxona: 010-xona, -1-qavat, 09:00 da ochiladi. Yopilish vaqti noma’lum, ekranda yozilmaydi.

### Haqiqiy binodan olingan belgilar

- Manba: `frames/` ichidagi 1, 2, 13 va 14-kadrlar. Rasm ilovaga qo‘yilmaydi, bino kod bilan chiziladi.
- Ko‘cha tomoni chapdan o‘ngga: beton ramkali qanot, teshikli och panel, g‘isht ustunlar orasidagi uzun oynalar, gerb va universitet nomi yozilgan devor, romb panjara, qanotsimon ustun. Yon tomonda och panellar va tor derazalar, tomda yorug‘lik fonari.
- Haqiqiy g‘isht va terrakota ranglari brend ko‘kining to‘q va och tuslariga o‘tkazilgan.
- Kirish: teshikli panel tagida, ikki yonida panjarali dumaloq ustunlar, ustida qora soyabon, oynavand surma eshik. Ichkarida po‘lat ustunchali turniketlar, uchburchak panjarali yorug‘ ship, chapda yog‘och reyka, o‘ngda gerbli devor, to‘rida qabulxona. Manba: Akira yuborgan 16 kadr (5, 8 va 1, 2-kadrlar).
- Tinch holatda eshik chapda, gerbli devor o‘ngda. Past ekranda kamera uzoqlashadi, gerb va nom sarlavha ostida to‘liq ko‘rinadi.
- Soddalashtirilgan joylari: ustunli oynalar 3 qator (haqiqatda 4 ta), turniketlar 4 ta (haqiqatda 5 ta), zina past. Orqa fasad va `Xonalar`dagi xonalar joylashuvi sxema.
- Kirishda kamera avval butun binoni ko‘rsatadi, keyin eshikka yaqinlashadi, ruxsatdan so‘ng zalga kiradi.

- Izometrik mini binoda ham shu belgilar bor (`facade()`, `js/iso.js`): teshikli panel, derazalar orasidagi ustunlar, gerb va uning ostidagi uch qator yozuv, romb panjara, kirish ustunlari. Yonadigan derazalar soni o‘zgarmaydi: 15, 25 yoki 50.

### Izometrik bino: yorug‘lik va holatlar

- Qavat ochilganda hamma xona birinchi kadrdan ko‘rinadi, animatsiya faqat ko‘tarilish.
- Xona raqami hamma joyda `508-xona` (ruscha `ауд. 508`) ko‘rinishida.
- Kirish kartasida faqat bitta tahrirlash yo‘li bor: `Ma’lumotni tuzatish`. Avatar Profil’da almashtiriladi. Haqiqiy ID ulanmaguncha raqam o‘rniga `Namuna` yoziladi.
- 3D sahna ustidagi yozuv to‘q pill ichida turadi, `blur` ishlatilmaydi.

- Uch tomonlama yorug‘lik: tepa yuza eng och, chap yuza o‘rta, o‘ng yuza eng to‘q. Masalan bo‘sh xona: `#DCE8FF`, `#9DBDF5`, `#7399DC`.
- Xona holati rangdan tashqari shakl bilan ham bildiriladi: bo‘sh xona ko‘tarilgan plita, band xona past va shtrixli, tanlangan xona yana ko‘tariladi va oq hoshiya oladi. Yonida "Bo‘sh / Band" izohi turadi.
- Qavat raqami binoning chap devorida. Yuqori qavatlar xira siluet bo‘lib qoladi.

### Barqarorlik

- Tashqi shrift va skriptlar birinchi kadrni ushlab turmaydi (`preload`, `defer`), birinchi fon `#070D1A`.
- WebGL uzilsa 2D sahna chiqadi. Tinch holatda sahna 30 kadrda chiziladi.
- Kundalik kirish kuniga bir marta ko‘rsatiladi.
- Fan va yo‘nalish nomlari `js/names.js` lug‘atidan olinadi, `data.js` dagi asl yozuv o‘zgartirilmaydi.
- Guruh aniqlanmasa taxmin qilinmaydi, "Guruhni tanlang" chiqadi.
- CSS yoki JS o‘zgarsa, `index.html` dagi `?v=` qiymati ham yangilanadi.

## 9. Tekshiruv ro‘yxati

- [ ] 360px va 430px kenglikda gorizontal siljish yo‘q
- [ ] Oxirgi element dock ostida qolmaydi
- [ ] Barcha matn `#CBD5E1` yoki undan yorqinroq
- [ ] O‘zbekcha va ruscha matn kesilmaydi
- [ ] Ismlar `Title Case` formatida
- [ ] Asosiy tugma kartaga teng enli
- [ ] Bosiladigan elementlar kamida 44px
- [ ] Real rasm yoki video qo‘shilmagan
