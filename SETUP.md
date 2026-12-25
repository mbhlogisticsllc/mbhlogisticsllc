# MBH Logistics sayti: ishga tushirish

## Kompyuterda ochish

**Eng tez yo'l:** `public/index.html` faylini ikki marta bosing. Sayt brauzerda ochiladi.
Bu holatda formalar serverga yubormaydi, to'ldirilgan ma'lumot bilan tayyor email ochib beradi.

**To'liq ishlaydigan holat** (formalar ham saqlanadi). Node.js 18 yoki undan yangisi kerak: https://nodejs.org

    npm install
    npm start

Keyin brauzerda http://localhost:3000 ni oching.
Yuborilgan arizalar `data/submissions.jsonl` fayliga yoziladi.

## Arizalar emailga kelishi uchun

`.env.example` faylidan nusxa olib, nomini `.env` qiling va pochta server ma'lumotlarini yozing.
Serverni qayta ishga tushiring. Shundan keyin har bir ariza `admin@mbhlogisticsllc.com` ga ham keladi.

## Fayllar

    public/index.html      Bosh sahifa
    public/drivers.html    Haydovchilar uchun: to'lov, shartlar, ariza
    public/freight.html    Shipper va brokerlar uchun: rate so'rovi
    public/company.html    Kompaniya haqida
    public/contact.html    Aloqa va xarita
    public/privacy.html    Maxfiylik sahifasi
    public/css/site.css    Dizayn (ranglar faylning boshida)
    public/js/site.js      Animatsiyalar, menyu, spidometr, xarita, formalar
    public/js/*.min.js     GSAP, ScrollTrigger va Lenis kutubxonalari (internetsiz ham ishlaydi)
    public/img/            Logotip (SVG), truck va tog' qatlamlari, fotolar
    server.js              Sayt serveri va formalarni qabul qilish

## Animatsiya haqida

Bosh sahifadagi sahna alohida rasm qatlamlaridan yig'ilgan: `tractor`, `trailer`, `wheel-drive`, `wheel-steer`, `range`, `hills`, `pines`, `grass`, `asphalt`.
Nomida `-night` va `-sunset` bor fayllar shu qatlamlarning tungi va oqshomgi nusxalari.
Qurilmasida animatsiya o'chirilgan odamlarga sahna harakatsiz ko'rinadi.

## Fotolarni almashtirish

`public/img` ichidagi faylni xuddi shu nom va o'lcham bilan almashtiring. `-2400` va `-1200` nusxalari bor fotolarda ikkalasini ham almashtiring.
Foto manbalari `CREDITS.md` da.

## Render'ga qo'yish

1. Render'da **New > Web Service** ni bosing va shu repo'ni tanlang.
2. Build Command: `npm install`. Start Command: `npm start`. Portni Render o'zi beradi.
3. **Environment** bo'limiga `.env.example` dagi `MAIL_` va `SMTP_` qiymatlarini yozing (`PORT` kerak emas).

Muhim: Render diski vaqtinchalik. Har deploy yoki qayta ishga tushishda `data/submissions.jsonl` o'chadi.
Shuning uchun ariza yo'qolmasligi uchun email albatta sozlangan bo'lsin. Bepul tarifda 465 va 587 portlari yopiq, SMTP uchun pullik tarif kerak.

## Domen

Domen ulangach, sahifalardagi `og:image` manzilini to'liq URL qilib yozing (masalan `https://domen.com/img/share.jpg`),
shunda havola Telegram yoki Facebook'da rasm bilan chiqadi.
