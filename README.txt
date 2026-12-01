GeoClick 3.27 – rozšíření seznamu pojmů
---------------------------------------
Seznam terms.json byl aktualizován podle souboru druhy_seznam_zemepisnych_pojmu.xlsx.
Původní pojmy zůstaly zachovány; doplněno bylo 104 nových pojmů:
- Státy a regiony: 160
- Města: 180
- Orografie: 42
- Řeky: 45
- Ostatní hydrosféra: 60
- Ostatní pojmy: 82
Celkem: 569 pojmů.

Nově doplněné lokace jsou v některých případech reprezentovány orientačním bodem
namísto polygonu nebo říční linie. Jde o záměrné zjednodušení pro spolehlivé
klikání v kvízu; bod označuje přibližnou polohu objektu, nikoli jeho hranice
nebo celý průběh. Tyto prvky mají v GeoJSON properties approximate=true.

U nových bodových cílů:
- státy a regiony používají klikací toleranci 28 px,
- řeky používají bodový cíl s tolerancí 28 px,
- města a orografie zachovávají stávající bodovou toleranci,
- hydrosféra a ostatní pojmy používají samostatné bodové geometrie.

Historie a původní poznámky k projektu
--------------------------------------
GeoClick 3.5
===========

Spuštění
--------
Rozbal ZIP a ve složce geoclick spusť:
  python -m http.server 8000
Potom otevři http://localhost:8000

Novinky ve verzi 3.5
-------------------
- Přidána hratelná kategorie Orografie.
- Pohoří a vysočiny se vybírají kliknutím do mapového polygonu.
- Vrcholy a další bodově určené útvary se vybírají kliknutím do 26 px od bodu.
- Sierra Nevada má tři uznávané alternativní oblasti (Španělsko, USA, Argentina); každá je správnou odpovědí na stejný pojem.
- Zachovány funkce GeoClick 3.4: Robinsonovo zobrazení, zoom, města, státy a tři pokusy.

Data orografie
--------------
Polygony vycházejí z GMBA Mountain Inventory v2.0 Standard Basic; vrcholové body jsou samostatná bodová data. Obě vrstvy jsou v EPSG:4326. Podrobnosti a upozornění k aproximacím jsou v původním README v balíčku GeoClick_orography_data_v2.

Poznámka k datům
----------------
Dárfúr je v datech zastoupen pohořím Marrah jako aproximací; Súdánská vysočina je částečná aproximace. Jižní Alpy jsou interpretovány jako Southern Alps na Novém Zélandu. Některé názvy v herním seznamu jsou zachovány přesně podle původního seznamu.


GeoClick 3.12
=============

Opravy a doplnění geografických dat
-----------------------------------
- Vrstva států byla aktualizována z Natural Earth 10m Admin 0 Countries.
- Do vrstvy byly doplněny vybrané regiony z Natural Earth 10m Admin 1 States and Provinces.
- Doplněny regiony: Ceuta, Čečensko, Kašmír, Kurdistán, Tibet, Ujgursko,
  Nový Jižní Wales, Tasmánie, Victoria, Francouzská Guyana, Aljaška,
  Britská Kolumbie, Florida, Manitoba a Massachusetts.
- Doplněny chybějící státy a území: Komory, Mauricius, Seychely, Bahrajn,
  Maledivy a Singapur.
- Doplněno samostatné polygonové pokrytí Hongkongu, Macaa a Palestiny.
- Las Vegas má opravené souřadnice pro Las Vegas v Nevadě.
- Opraven alias pro Pobřeží slonoviny.
- Opravena jedna neplatná geometrie Egypta pomocí make_valid.

Poznámky k interpretaci regionů
-------------------------------
- Kašmír je složená aproximace z polygonů Jammu and Kashmir, Ladakh,
  Azad Kashmir a Gilgit-Baltistan.
- Kurdistán je složená aproximace z Duhoku, Erbilu, Sulaymaniyahu
  a íránské provincie Kurdistan. Nejde o jednotnou mezinárodně uznanou
  administrativní jednotku.
- Ostatní doplněné regiony odpovídají vybraným administrativním jednotkám
  Natural Earth Admin 1.
- Tři alternativní oblasti Sierra Nevada (Španělsko, USA, Argentina)
  zůstávají beze změny podle zadání.

Kontrola
--------
- 132/132 pojmů v kategorii Státy a regiony má odpovídající polygon.
- 150/150 měst má odpovídající bod.
- 36/36 orografických pojmů má odpovídající geometrii.
- Kontrola geometrie vrstvy států a regionů: bez neplatných geometrií.
- Data jsou ve WGS 84 (EPSG:4326).


GeoClick 3.13
=============

Malé státy a ostrovy
--------------------
- Při aktivní otázce v kategorii Státy a regiony je doplněna neviditelná
  klikací tolerance kolem jednotlivých polygonových částí právě hledaného státu.
- Skutečné hranice ani vykreslená velikost ostrovů se nemění.
- Klikací tolerance je přibližně 20 CSS pixelů a přizpůsobuje se velikosti
  zobrazení mapy.

Tracker
-------
- Přehled návštěv, spuštěných kvízů, dokončených kvízů a míry dokončení.
- Návštěva se započítá jednou za otevřenou relaci karty.
- Dokončení se započítá pouze při projití všech pojmů v daném kole.
- Statistiky jsou uloženy v localStorage daného prohlížeče.
- Nejde o centrální analytiku: data se nesdílejí mezi zařízeními ani uživateli.


VERZE 3.15 – GOATCOUNTER PŘIPOJEN
- Lokální počítadlo odstraněno z veřejného rozhraní.
- Přidán soubor analytics.js pro GoatCounter.
- Automaticky se zaznamená návštěva stránky (pageview).
- Zaznamenávají se události: spuštění kvízu podle kategorie a dokončení celého kvízu.

GOATCOUNTER JE JIŽ NASTAVEN
- Site code: vllada255
- Měřicí endpoint: https://vllada255.goatcounter.com/count
- Dashboard: https://vllada255.goatcounter.com/
- Návštěvy stránky se zaznamenávají automaticky.
- Události: spuštění kvízu podle kategorie a dokončení celého kvízu.

Nahrajte celý obsah složky geoclick do kořene GitHub Pages repozitáře. Po nasazení ověřte návštěvu v GoatCounter dashboardu; statistiky se mohou objevit s krátkým zpožděním. Data z předchozího lokálního trackeru se do centrálních statistik nepřenášejí. Blokování analytických skriptů nebo JavaScriptu může část návštěv vynechat.


VERZE 3.16 – KATEGORIE ŘEKY
=============================
- Přidána vrstva rivers.geojson z Natural Earth 1:10m Rivers + Lake Centerlines.
- Řeky jsou uloženy ve WGS 84 (EPSG:4326) a vykreslují se pomocí stejné D3 Robinsonovy projekce jako podkladová mapa.
- Přidána kategorie Řeky s liniovým vyhodnocováním kliknutí.
- Klikací tolerance říčních linií je přibližně 16 CSS pixelů a přizpůsobuje se velikosti mapy a zoomu.
- Správná řeka se zvýrazní zeleně; po třech chybných pokusech žlutě a mapa se přiblíží na její rozsah.
- GoatCounter zaznamenává spuštění kategorie Řeky jako kvíz-spuštěn-reky.

POKRYTÍ ŘEK
------------
- Původní seznam v terms.json obsahuje 39 položek kategorie Řeky.
- 37 položek má odpovídající liniovou geometrii a je hratelných.
- Bahr al-Arab není v dodaném Natural Earth zdroji; Eyrovo jezero je jezero, nikoliv řeka. Obě položky se automaticky vynechají z hratelného balíčku.
- V GeoJSONu je 37 prvků typu MultiLineString. Některé řeky jsou složeny z více úseků.
- `rivers_mapping.csv` obsahuje kontrolní párování na původní seznam.

NASAZENÍ
--------
Nahraj celý obsah složky geoclick do kořene GitHub Pages repozitáře. Vedle app.js musí být také rivers.geojson a rivers_mapping.csv.


VERZE 3.18 – NEVIDITELNÉ ŘEKY
- Říční linie ani jejich stavové zvýraznění se nevykreslují.
- Zachovány jsou pouze průhledné klikací geometrie, aktivní pouze při kvízu Řeky.
- Klikací tolerance zůstává zachována; hráč nevidí obrysy ani průběh řek.


Verze 3.19: Rozsirena pouze neviditelna klikaci zona rek z 16 na 28 CSS px. Viditelnost a styl odhalovani rek zustavaji beze zmeny.

VERZE 3.20 – DOPLNĚNÉ KATEGORIE
- Přidány kategorie Ostatní hydrosféra (48 položek) a Ostatní pojmy (60 položek) podle souboru Pojmy - upravené.xlsx.
- Nová vrstva other_geography.geojson obsahuje cílové geometrie z Natural Earth 1:10m a ručně umístěné přibližné klikací plochy tam, kde Natural Earth neposkytl odpovídající geometrii.
- Geometrie jsou v EPSG:4326; vykresluje je D3 stejnou Robinsonovou projekcí jako podklad.
- Cílové geometrie jsou před odpovědí neviditelné; po správné odpovědi se odhalí zeleně a po třetím chybném pokusu žlutě.
- Přibližné polohy jsou označeny ve `other_geography_mapping.csv` sloupcem `approximate` a zdrojem `manual approximate locator`.
- Klikací šířka říčních linií zvýšena na 48 CSS px (bez změny viditelné šířky).
- Upozornění: některé objekty (zejména průplavy, vodopády a menší zálivy) mají záměrně orientační klikací oblast, nikoli přesnou kartografickou hranici.


VERZE 3.21 – OPRAVA KLIKANI OSTATNICH POJMU
Klikani v kategoriich Ostatni hydrosfera a Ostatni pojmy je vyhodnocovano geograficky pres invertovanou projekci a d3.geoContains, s doplnkovou toleranci 34 px kolem centroidu pro male/uzke objekty.

VERZE 3.23 – ODDĚLENÉ DATOVÉ VRSTVY
- Ostatní hydrosféra načítá výhradně other_hydrosphere.geojson (48 prvků).
- Ostatní pojmy načítají výhradně other_terms.geojson (60 prvků).
- Každá kategorie má vlastní SVG skupinu a vlastní seznam geometrií.
- Původní společný other_geography.geojson se již v aplikaci nenačítá.


GeoClick 3.23: Opraveno barevné vyhodnocení samostatných vrstev Ostatní hydrosféra a Ostatní pojmy. Chybně označené objekty se zobrazí červeně; správná odpověď na první pokus zeleně, po předchozím chybném pokusu žlutě; po třech chybných pokusech se správná poloha odhalí žlutě.


VERZE 3.25 – OPRAVA ORIENTACE POLYGONŮ
Opraven směr vykreslování vnějších a vnitřních prstenců polygonů ve vrstvách other_hydrosphere.geojson a other_terms.geojson. D3 geografické vykreslování interpretuje orientaci prstenců sféricky; nesprávný směr mohl způsobit vykreslení doplňkové plochy téměř přes celý svět.

VERZE 3.25 – OPRAVA ORIENTACE VNITŘNÍCH PRSTENCŮ
- Geometrie obou samostatných vrstev byly normalizovány pro D3: vnější prstence po směru hodinových ručiček, vnitřní prstence proti směru hodinových ručiček.
- Ověřena topologická validita všech 108 prvků a orientace všech vnějších i vnitřních prstenců.


VERZE 3.26 – BODOVÉ CÍLE PRO OSTATNÍ KATEGORIE

Ostatní hydrosféra a Ostatní pojmy používají samostatné GeoJSON vrstvy s bodovou geometrií. Každý původní polygon byl převeden na reprezentativní bod uvnitř objektu. Klikání používá toleranci 26 CSS px v mapovém měřítku a barevné vyhodnocení obarví pouze konkrétní bod. Tím se zcela odstraňuje riziko, že chybný polygon vyplní celý svět.
