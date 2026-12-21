# Bubble Shooter Pixel: Ducks

*Bubbelskjutare med räddningsuppdrag* · koncept k-202612211554-2 från Studions konceptfabrik, släppt i produktion av Carl 2026-12-21 19:36:40

> Skjut färgade bubblor för att befria ankungar som fastnat i bubbeltaket, och bygg upp dammen där de flyttar in.

En storm har blåst tusentals såpbubblor över dammen Vassvik, och ankungarna sitter fast i dem. Spelaren är dammvaktaren med en bubbelslunga. Varje räddad unge flyttar in i dammen, som spelaren rustar upp med vass, bryggor, näckrosor och ett båthus.

## Namn och sökord
Undertitel: **Pop Bubbles, Rescue Ducklings**. Hette tidigare Bubble Shooter: Duck Pond. «Bubble Shooter Pixel: Ducks» innehåller sökordet «shooter»: de tio första träffarna i App Store har 7,1 mn betyg tillsammans, och 5 av dem har över 100 000. Det ger 43 poäng, mot 40 för «Bubble Game: Retro Duck Pop».

Sökord: bubble shooter, bubble pop, bubble, shooter, bubble game, pop, puzzle, ducks

## Grafikstilen (jämförelse, 1–5)
- pixel: genre 4, målgrupp 4, sticker ut 5, bygga 5 = **18** – Runda bubblor, ankungar och en damm full av små saker att bygga passar kit.js och Drömgården-stilen. Ingen av de tio största spelen för «shooter» ser ut så, och namnet lovar redan pixelgrafik.
- vektor/platt: genre 5, målgrupp 4, sticker ut 3, bygga 5 = **17** – Blanka, rena bubblor är standard för bubbelskjutare och går snabbt att bygga. Spelet ser då ut som alla andra spel i genren och sviker namnet «Pixel».
- handmålad: genre 4, målgrupp 5, sticker ut 4, bygga 2 = **15** – En mysig målad damm är vad vardagsspelare gillar. Det är svårt att hålla dammens alla delar enhetliga med bild-AI, och bubbelbanan blir trögare att bygga.

## Så spelas det
- Banan visar bubbeltaket med fångade ankungar och hur många drag som finns
- Sikta med fingret, en prickad linje visar studsen mot kanterna
- Släpp för att skjuta: tre av samma färg spricker och lösa bubblor faller
- Ankungar som faller loss flaxar ner till dammen
- Befria alla ankungar innan dragen tar slut
- Få 1–3 stjärnor och fjädrar efter hur många drag som blev över
- Lägg fjädrarna på nästa sak i dammen och öppna nästa bana

## Kärnloop
- Sikta och skjut en bubbla
- Spräck tre i rad och fäll lösa kluster
- Befria ankungarna och få stjärnor och fjädrar
- Rusta upp dammen och öppna nästa bana

## Huvudskärmen (skiss)
```
Bana 42  Drag 18  ** [II]
 o O o @ o O @ o o O
  O @ o O D o @ O o
 o o @ O o O @ D o o
  @ O o o @ o O o @
 o D o @ O

       .   .
         .
        [O]  nasta:@
 [Bomb 2][Regnb 1][Sikte]
Ankor kvar: 3
~~ dammen: brygga 40/60 ~~
```

## Progression
Över 200 banor i fem vikar som tillför nya hinder (is, stenar, maskrosbubblor och åskbubblor). Kartan visar nästa bana. Dammen har en lista med nästa sak att bygga och hur många fjädrar som saknas. Nya ankraser (gräsand, mandarinand, ejder) samlas i Ankboken.

## Skäl att komma tillbaka
- Dagens bana ger dubbla fjädrar, och dagbelöningen växer med dagar i rad
- Liven fylls på medan spelaren är borta (5 hjärtan, ett per 20 minuter)
- Sällsynta ankor dyker upp på veckobanor och fyller Ankboken, och en full sida ger en guldbelöning

## Notiser
- Lokal: «Hjärtana är fulla – ankungarna väntar i vik 3»
- Lokal: «Dagens bana ger dubbla fjädrar i dag»
- Server: «Din kompis Omar klarade bana 58 – kan du slå hans stjärnor?»

## Pengar och drivkrafter
**Kroken** (de första 30 sekunderna: vad får spelaren att börja och fastna): Första banan har en ankunge i en bubbla precis ovanför slungan: ett skott, tre bubblor spricker och ungen flaxar kvackande ner i dammen. Efter tre korta banor har dammen fått en brygga, och nästa sak syns redan.

**Loopen** (kärnloopen och varför man spelar en runda till): Sikta, skjut, spräck kluster och se ankungarna falla loss. Det fattas ofta bara en eller två ungar när dragen tar slut, och nästa sak i dammen är bara några fjädrar bort.

**Återkomsten** (varför man kommer tillbaka i morgon): Hjärtana fylls på över natten, dagens bana ger dubbla fjädrar och dagbelöningen växer med dagar i rad. Sällsynta ankor på veckobanorna fyller Ankboken, och kompisarnas stjärnor syns på kartan.

**Så tjänar vi pengar** (köpen, priserna och modellen): Köp i appen utan annonser: Rädda banan 12 kr, Ankpaketet 25 kr, mynt för 29, 59 och 119 kr, Hjärtverkstaden 49 kr och Allt-i-ett: Dammkungen för 249 kr.

**Varför man köper** (vad som får spelaren att vilja köpa, och i vilket ögonblick köpet erbjuds): Det starkaste ögonblicket är nära förlust: en ankunge kvar och inga drag, då erbjuds Rädda banan för 12 kr eller mynt. Hjärtverkstaden visas när hjärtana tar slut mitt i en bra stund, och Ankpaketet efter första banan med tre stjärnor.

**Längre fram med köp** (hur köpen tar spelaren längre fram utan att det blir orättvist): Köpen ger fler försök och hjälpmedel men ändrar aldrig banorna, så alla stjärnor och ankor går att nå gratis. Dammens dekorationer och guldankor är kosmetika som syns men inte påverkar svårigheten.

## Så får vi folk att betala
Spelet är gratis och tjänar på hjälpmedel, mynt och liv. Spelaren betalar i det spännande ögonblicket när en bana nästan är klar, eller för att slippa vänta på hjärtan. Alla banor går att klara utan att betala.

- Rädda banan (12 kr): +5 drag och en regnbågsbubbla (kan också köpas för mynt) – erbjuds: Från bana 8, när dragen tar slut med 1–2 ankungar kvar
- Ankpaketet (25 kr): 3 regnbågsbubblor, 3 bomber, 1 000 mynt och en gyllene ankunge till dammen – erbjuds: En gång efter första banan med tre stjärnor, tidigast i session 3, och gäller i 72 timmar
- Hjärtverkstaden (49 kr): Max 8 hjärtan och dubbelt så snabb påfyllning, för alltid – erbjuds: När hjärtana tar slut för tredje gången
- Myntpung (29 kr): 1 200 mynt – erbjuds: I butiken
- Myntkista (Populärast) (59 kr): 3 000 mynt och 2 bomber – erbjuds: I butiken och vid svåra banor
- Myntskatt (Bäst värde) (119 kr): 7 000 mynt och 5 av varje hjälpmedel – erbjuds: I butiken
- Allt-i-ett: Dammkungen (249 kr): Hjärtverkstaden, 10 000 mynt, 10 av varje hjälpmedel och ett guldbåthus i dammen – erbjuds: Står alltid överst i butiken som jämförelse

Första erbjudandet: «Rädda banan» kan visas från bana 8 vid nära förlust. Ankpaketet visas en gång efter första banan med tre stjärnor, tidigast i session 3, och gäller i 72 timmar.. Inga annonser och ingen spårning. Alla banor är gjorda för att klaras utan köp, och hjälpmedel ges också gratis via dagbelöningar och Ankboken.

## Stil
Grafikstil: **pixel** – Pixel får högst summa (18) eftersom den sticker ut mest bland realistiska FPS-spel och blockiga 3D-skjutare, och namnet «Bubble Shooter Pixel» lovar den stilen. Dessutom finns ankungar, vass och bryggor nästan färdiga i kit.js, så det går snabbast att bygga både bubbelbanan och dammen. (pixelstilen: C:\Users\palss\.claude\rules\pixelstil.md)

Drömgården-stilen: 2×2-pixlar, ljus uppifrån vänster, sel-out-kontur. Runda bubblor i sex varma färger, var och en med eget mönster (prick, ring, stjärna) för färgblinda. Gula ankungar i genomskinliga bubblor, slunga av en ihålig gren, och vass, näckrosor, bryggor och båthus nertill. Grön dammvaktare med gummistövlar.

Palett: #3b2a2e, #5d9a8a, #fbeed2, #f2b33d, #e86a7a

## Ljud
Lekfull ukulele och xylofon från ACE-Step. Poppande bubblor, plask, kvack och fjädervirvel från Stable Audio, och ett glatt kvackkör vid tre stjärnor.

## Motor
Ny bubbelmotor (hexrutnät, studsande skott och fallande kluster), med banstruktur, stjärnor och karta från Stone Block Puzzle (Owlstone Blocks) och siktet med dra och släpp från Pine Putt

## Konkurrensen i App Store (–)


## Risker
- Sökordet bubble shooter är hett men topplaceringarna sitter fast hos stora och gamla spel
- 200 banor kräver en bangenerator med svårighetskurva och provspel, annars blir banorna för få eller ojämna
- Pixlade bubblor måste gå att läsa på liten skärm, och därför behövs mönster för färgblinda

## Varför
Bubbelskjutare är ett av de mest sökta pusselorden och saknas helt bland våra appar. Räddningen av ankungar plus dammen som byggs upp ger en känslomässig krok och en meta-progression som de flesta konkurrenter saknar.

Konceptsidan med bilder: tornet → Studio → Öppna sidan
