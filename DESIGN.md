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
- Yorug‘ yuza `#DCE8FF` faqat tanlangan element va yongan derazalar uchun. Yashil faqat "ruxsat berildi" va tavsiya etilgan bo‘sh xona uchun.
- Namuna ma’lumot ekranda "Namuna" deb yoziladi. O‘qituvchi ismlari `public/` ichiga qo‘yilmaydi.

## 9. Tekshiruv ro‘yxati

- [ ] 360px va 430px kenglikda gorizontal siljish yo‘q
- [ ] Oxirgi element dock ostida qolmaydi
- [ ] Barcha matn `#CBD5E1` yoki undan yorqinroq
- [ ] O‘zbekcha va ruscha matn kesilmaydi
- [ ] Ismlar `Title Case` formatida
- [ ] Asosiy tugma kartaga teng enli
- [ ] Bosiladigan elementlar kamida 44px
- [ ] Real rasm yoki video qo‘shilmagan
