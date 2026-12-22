// The story as data. Every text is [English, Polish].
export const T = {
  story: ['Story', 'Fabuła'], cont: ['Continue', 'Kontynuuj'], options: ['Options', 'Opcje'], controls: ['Controls', 'Sterowanie'], credits: ['Credits', 'Twórcy'], back: ['Back', 'Wróć'], resume: ['Resume', 'Wróć do gry'], menu: ['Main menu', 'Menu główne'], paused: ['Paused', 'Pauza'],
  contD: ['Go on from your last objective.', 'Wróć do ostatniego zadania.'],
  skip: ['Skip', 'Pomiń'], loading: ['Building Warsaw', 'Budujemy Warszawę'], lang: ['Language', 'Język'], quality: ['Graphics', 'Grafika'], low: ['Low', 'Niska'], mid: ['Medium', 'Średnia'], high: ['High', 'Wysoka'], sens: ['Mouse speed', 'Szybkość myszy'],
  close: ['Close', 'Zamknij'], walk: ['Walk', 'Idź'], run: ['Run', 'Biegnij'], look: ['Look around', 'Rozejrzyj się'], use: ['Talk, read, use', 'Rozmawiaj, czytaj, użyj'], ride: ['Ride a scooter you stand next to, or leave it', 'Wsiądź na hulajnogę obok ciebie albo ją zostaw'], jump: ['Jump', 'Skok'], pause: ['Pause', 'Pauza'],
  hWalk: ['Walk with W A S D. The mouse looks around.', 'Chodzisz klawiszami W A S D. Myszą się rozglądasz.'], hRun: ['Hold Shift to run.', 'Przytrzymaj Shift, żeby biec.'], hScoot: ['Blue scooters stand all over the city and on your map. Walk up to one and press F. Press F again to leave it where you are.', 'Niebieskie hulajnogi stoją w całym mieście i widać je na mapie. Podejdź do jednej i naciśnij F. Naciśnij F jeszcze raz, żeby ją zostawić.'],
  hOff: ['You cannot catch a page from a scooter. Press F to get off.', 'Z hulajnogi nie złapiesz kartki. Naciśnij F, żeby zsiąść.'], hChase: ['The page flies off when you come close. Hold Shift and run after it.', 'Kartka odlatuje, gdy podejdziesz. Przytrzymaj Shift i biegnij za nią.'],
  phone: ['Phone', 'Telefon'], metro: ['Metro', 'Metro'], goDown: ['Take the metro', 'Zejdź do metra'], whereTo: ['Where to?', 'Dokąd?'], here: ['You are here', 'Tu jesteś'], nextSt: ['Next station', 'Następna stacja'], change: ['Change here for', 'Przesiadka na linię'], faster: ['Hold to go faster', 'Przytrzymaj, aby przyspieszyć'], skipRide: ['Skip the ride', 'Pomiń przejazd'],
  order: ['Order', 'Zamów'], goal: ['Your objective', 'Twój cel'], from: ['Pickup nearby', 'Odbiór w pobliżu'], coming: ['is on the way', 'już jedzie'], comingD: ['Wait by the road. The car is the green dot on your map.', 'Poczekaj przy ulicy. Samochód to zielona kropka na mapie.'], waiting: ['Your car is here', 'Samochód już czeka'], cancel: ['Cancel the ride', 'Anuluj przejazd'], getIn: ['Get in', 'Wsiądź'], noCar: ['No cars nearby. Try another place.', 'Brak samochodów w pobliżu. Spróbuj innego miejsca.'], min: ['min', 'min'], pay: ['Grandpa’s card', 'Karta dziadka'], hPhone: ['Press T for your phone and order a car, or look for a red M and take the metro.', 'Naciśnij T, żeby wyjąć telefon i zamówić samochód, albo znajdź czerwone M i jedź metrem.'],
  takeS: ['Ride the scooter', 'Wsiądź na hulajnogę'], sound: ['Sound', 'Dźwięk'], onn: ['On', 'Włączony'], off: ['Off', 'Wyłączony'],
  whose: ['Whose page is this?', 'Czyja to kartka?'], radom: ['Grandpa, Radom', 'Dziadek, Radom'], opoczno: ['Grandma, Opoczno', 'Babcia, Opoczno'], wrongP: ['Mr Kazimierz coughs politely. Look at it again.', 'Pan Kazimierz grzecznie chrząka. Przyjrzyj się jeszcze raz.'],
  first: ['The book is whole again. Whose soup goes on the first page?', 'Zeszyt jest znów cały. Czyja zupa będzie na pierwszej stronie?'], pagesN: ['pages caught', 'złapanych kartek'],
  ch1: ['Chapter 1: The keys to the bar', 'Rozdział 1: Klucze do baru'], ch2: ['Chapter 2: The recipe book', 'Rozdział 2: Zeszyt z przepisami'],
  ch1D: ['Your grandparents, one from Radom and one from Opoczno, have handed you their closed milk bar in Powiśle. Get there from Warszawa Centralna.', 'Dziadek z Radomia i babcia z Opoczna oddają ci swój zamknięty bar mleczny na Powiślu. Dojedź tam z Warszawy Centralnej.'],
  ch2D: ['The recipe book is somewhere in the Old Town, and it is not in one piece.', 'Zeszyt z przepisami jest gdzieś na Starym Mieście, i to nie w jednym kawałku.'],
  end1: ['Chapter 1 complete', 'Koniec rozdziału 1'], end1D: ['The lights are on, but the recipe book is gone, both the Radom half and the Opoczno half. Mrs Halina says to ask Mr Kazimierz, who plays the barrel organ on Castle Square.', 'Światło już się pali, ale zniknął zeszyt z przepisami, i radomska połowa, i opoczyńska. Pani Halina radzi zapytać pana Kazimierza, który gra na katarynce na placu Zamkowym.'], end1B: ['Start Chapter 2', 'Zacznij rozdział 2'],
  end2: ['Chapter 2 complete', 'Koniec rozdziału 2'], end2D: ['The book has two halves again, but both soups end with the same words: “serve in the striped bowls”. Nobody has seen those bowls since the river flooded the cellar. Chapter 3 will lead to the Vistula. Until then, the city is yours to explore.', 'Zeszyt znów ma dwie połowy, ale oba przepisy na zupę kończą się tak samo: „podawać w miskach w paski”. Nikt nie widział tych misek, odkąd Wisła zalała piwnicę. Rozdział 3 zaprowadzi cię nad rzekę. Do tego czasu możesz zwiedzać miasto.'],
  side1: ['Side quest: Coffee on the 4th floor', 'Zadanie poboczne: Kawa na 4. piętrze'], side1D: ['Take the lift at the Snowflake office on Kasprzaka and have a coffee with Paweł Manowiecki, Solution Engineer. Your place in the story is kept.', 'Wjedź windą w biurze Snowflake na Kasprzaka i wypij kawę z Pawłem Manowieckim, Solution Engineerem. Twoje miejsce w fabule zostaje zapisane.'],
  hSide: ['Side quest: somebody on the 4th floor of the Snowflake office would like a coffee with you. Go in through the main door.', 'Zadanie poboczne: na 4. piętrze biura Snowflake ktoś chętnie napije się z tobą kawy. Wejdź głównym wejściem.'], hSideEnd: ['Side quest complete: Coffee on the 4th floor. Stay as long as you like. The lift takes you back down.', 'Zadanie poboczne ukończone: Kawa na 4. piętrze. Zostań, ile chcesz. Winda zwiezie cię na dół.'],
  goUp: ['Take the lift to the 4th floor', 'Wjedź windą na 4. piętro'], goOut: ['Take the lift down', 'Zjedź windą na dół'], which: ['What will you have?', 'Jaka kawa?'], whichD: ['The machine makes two at a time: one for you, one for Paweł.', 'Ekspres robi dwie naraz: jedną dla ciebie, drugą dla Pawła.'],
  roam: ['Explore the city', 'Zwiedzaj miasto'], tripped: ['The fuse blows. Read the note and start again.', 'Wybiło korki. Przeczytaj kartkę i zacznij od nowa.'], pc: ['This version needs a keyboard and a mouse.', 'Ta wersja wymaga klawiatury i myszy.'], phoneT: ['Waw-Day needs a computer with a keyboard and a mouse. Open this page there to play. The download is about 9 MB.', 'Waw-Day wymaga komputera z klawiaturą i myszą. Otwórz tę stronę na komputerze, żeby zagrać. Gra pobiera około 9 MB.'], anyway: ['Load it anyway', 'Wczytaj mimo to'],
  report: ['Feedback', 'Zgłoszenia'], repBug: ['Report a bug', 'Zgłoś błąd'], repMission: ['Suggest a mission', 'Zaproponuj misję'], repWhat: ['What went wrong, and where?', 'Co poszło nie tak i gdzie?'], repTitle: ['Name of the mission', 'Nazwa misji'], repIdea: ['What happens in it?', 'Co się w niej dzieje?'],
  repNote: ['Sent with it: your browser and window size, graphics setting, objective and place on the map. Please leave out personal data.', 'Razem ze zgłoszeniem wysyłamy: przeglądarkę i rozmiar okna, ustawienie grafiki, zadanie i miejsce na mapie. Nie wpisuj danych osobowych.'],
  repSend: ['Send', 'Wyślij'], repSending: ['Sending', 'Wysyłanie'], repSent: ['Thank you, it is saved.', 'Dziękujemy, zgłoszenie zapisane.'], repMore: ['Send another', 'Wyślij kolejne'], repShort: ['Write at least 10 characters, and at least 3 in the name of a mission.', 'Napisz co najmniej 10 znaków, a w nazwie misji co najmniej 3.'], repLimit: ['Too many reports for now. Try again in an hour.', 'Na razie za dużo zgłoszeń. Spróbuj za godzinę.'], repError: ['It was not sent. Your text is still here, try again in a moment.', 'Nie udało się wysłać. Tekst został, spróbuj za chwilę.'],
  error: ['The city could not be loaded. Reload the page to try again.', 'Nie udało się wczytać miasta. Odśwież stronę, aby spróbować ponownie.'],
};
export const RIDE = 'Böber'; // the name of the ride app, on the phone and on the car
export const LINES = [
  { id: 'M1', col: '#1d5fb8', stops: ['politechnika', 'centrum', 'swietokrzyska', 'ratusz', 'gdanski'] },
  { id: 'M2', col: '#d42027', stops: ['janusza', 'mlynow', 'plocka', 'daszynskiego', 'onz', 'swietokrzyska', 'nowyswiat', 'kopernik', 'stadion', 'wilenski'] },
];
export const STATIONS = [
  ['politechnika', 'Politechnika', 21, 2096], ['centrum', 'Centrum', -328, 722], ['swietokrzyska', 'Świętokrzyska', -484, 268], ['ratusz', 'Ratusz Arsenał', -962, -858], ['gdanski', 'Dworzec Gdański', -1419, -2287],
  ['janusza', 'Księcia Janusza', -4814, -187], ['mlynow', 'Młynów', -3742, -18], ['plocka', 'Płocka', -3314, 561],
  ['daszynskiego', 'Rondo Daszyńskiego', -2189, 825], ['onz', 'Rondo ONZ', -1152, 492], ['nowyswiat', 'Nowy Świat-Uniwersytet', 124, 76], ['kopernik', 'Centrum Nauki Kopernik', 1144, -269], ['stadion', 'Stadion Narodowy', 1898, -1038], ['wilenski', 'Dworzec Wileński', 1418, -1811],
];
export const RIDES = [ // where the app can take you, besides the current objective
  ['Warszawa Centralna', 'Warszawa Centralna', -705, 905], ['Milk bar, Powiśle', 'Bar mleczny, Powiśle', 806, -22], ['Castle Square', 'Plac Zamkowy', -40, -1080], ['Palace of Culture', 'Pałac Kultury i Nauki', -500, 640],
  ['University Library', 'Biblioteka Uniwersytecka', 685, -574], ['Dworzec Wileński', 'Dworzec Wileński', 1418, -1811], ['National Stadium', 'Stadion Narodowy', 1800, -500], ['Kasprzaka, Wola', 'Kasprzaka, Wola', -2900, 1010],
  ['Snowflake office, Kasprzaka 4', 'Biuro Snowflake, Kasprzaka 4', -2616, 884, ['Side quest: coffee on the 4th floor', 'Zadanie poboczne: kawa na 4. piętrze']],
];
export const DRIVERS = [['Marek', 'WA 4471K'], ['Ola', 'WX 8820C'], ['Tomek', 'WE 3096P'], ['Beata', 'WI 5512R']];
export const PLACES = { start: [-705, 905], halina: [392, 520], bar: [654, -45], square: [-88, -1118], market: [-192, -1367], column: [-112, -1085] };

export const LETTER = [
  ['A letter from Grandpa Felek', 'List od dziadka Felka'],
  ['My dear,\n\nI am from Radom and your grandmother is from Opoczno. We met in Warsaw, on the Old Town Market Square. We had each come for one day. I asked her for the time, although I was wearing a watch, and we both missed our trains.\n\nYears later your parents moved to Warsaw. We came after them and opened a milk bar, so that somebody would feed them.\n\nNow it is yours. Mrs Halina has the keys. She sells flowers near Nowy Świat and knows everything, so be polite.\n\nDo not look for us. We are at the sanatorium in Ciechocinek, and Marysia is winning at bridge.\n\nGrandpa Felek',
    'Kochanie,\n\nja jestem z Radomia, a babcia z Opoczna. Poznaliśmy się w Warszawie, na Rynku Starego Miasta. Każde z nas przyjechało tylko na jeden dzień. Zapytałem ją o godzinę, chociaż miałem na ręku zegarek, i oboje spóźniliśmy się na pociąg.\n\nPo latach twoi rodzice przenieśli się do Warszawy. Pojechaliśmy za nimi i otworzyliśmy bar mleczny, żeby ktoś ich karmił.\n\nTeraz jest twój. Klucze ma pani Halina. Sprzedaje kwiaty przy Nowym Świecie i wie wszystko, więc bądź uprzejmie.\n\nNie szukaj nas. Jesteśmy w sanatorium w Ciechocinku i Marysia wygrywa w brydża.\n\nDziadek Felek'],
];
export const NOTE = [
  ['The note on the counter', 'Kartka na ladzie'],
  ['Felek did the wiring himself, the Radom way, so nobody else understands it. Switch it on in this order:\n\n1. The fridge first, because milk does not wait.\n2. Then the stove.\n3. Then the lights inside.\n4. The neon last. It likes to make an entrance.\n\nThe striped tablecloths are from my mother in Opoczno. Do not put hot pots on them.\n\nGrandma Marysia',
    'Felek sam kładł instalację, po radomsku, więc nikt inny jej nie rozumie. Włączaj w tej kolejności:\n\n1. Najpierw lodówka, bo mleko nie czeka.\n2. Potem kuchenka.\n3. Potem światło na sali.\n4. Neon na końcu. Lubi mieć wejście.\n\nObrusy w pasy są od mojej mamy z Opoczna. Nie stawiaj na nich gorących garnków.\n\nBabcia Marysia'],
];
export const SWITCHES = [['Neon', 'Neon'], ['Stove', 'Kuchenka'], ['Fridge', 'Lodówka'], ['Lights', 'Światło']], ORDER = [2, 1, 3, 0];

export const TALK = {
 halina: [
  ['Mrs Halina', ['Felek’s nose and Marysia’s stubborn look. You must be here for the keys.', 'Nos po Felku, upór po Marysi. Pewnie po klucze?']],
  ['Mrs Halina', ['Those two argued about soup for forty years. Radom or Opoczno. The whole street took sides.', 'Czterdzieści lat kłócili się o zupę. Radomska czy opoczyńska. Cała ulica była podzielona.']],
  ['Mrs Halina', ['Here. The big one is for the door, the small one is for show.', 'Proszę. Duży jest do drzwi, mały dla ozdoby.']],
  ['Mrs Halina', ['Go down the slope towards the river. And eat something, you look like a tourist.', 'Idź w dół skarpy, w stronę Wisły. I zjedz coś, wyglądasz jak turysta.']],
],
 kazimierz: [
  ['Mr Kazimierz', ['Marysia’s recipe book? I had it right here, on the organ. Then I played something with a bit of wind in it.', 'Zeszyt Marysi? Leżał tutaj, na katarynce. A potem zagrałem coś z wiatrem.']],
  ['Mr Kazimierz', ['Eight pages, all over the Old Town. Felek wrote four and Marysia wrote four. They met on the market square there, so of course the wind took it all back.', 'Osiem kartek, po całym Starym Mieście. Cztery pisał Felek, cztery Marysia. Tam na rynku się poznali, więc wiatr wszystko zaniósł z powrotem.']],
  ['Mr Kazimierz', ['Go on foot when you see one. Paper is shy, and it does not trust wheels.', 'Jak zobaczysz kartkę, idź pieszo. Papier jest płochliwy i nie ufa kółkom.']],
 ],
 kazimierz2: [
  ['Mr Kazimierz', ['All eight! Now, which half is which? You will know them by the way they talk. He asked her for the time with a watch on his wrist, and she told him to look at it.', 'Wszystkie osiem! A teraz: która do której połowy? Poznasz ich po tym, jak mówią. On zapytał ją o godzinę z zegarkiem na ręku, a ona kazała mu na niego spojrzeć.']],
 ],
};

// The side quest at Kasprzaka 4. The lines of `coffee` begin with one of `first`, by the coffee the player has made.
const PM = 'Paweł Manowiecki';
export const COFFEE = [['Espresso', 'Espresso'], ['Flat white', 'Flat white'], ['Filter coffee', 'Kawa przelewowa']];
Object.assign(TALK, {
 pawel: [
  [PM, ['Hello, welcome to the 4th floor! I’m Paweł, Solution Engineer at Snowflake.', 'Cześć, witaj na 4. piętrze! Jestem Paweł, Solution Engineer w Snowflake.']],
  [PM, ['So you are the one with the milk bar in Powiśle. That calls for a proper coffee.', 'Czyli to ty przejmujesz bar mleczny na Powiślu. To wymaga porządnej kawy.']],
  [PM, ['The machine is in the kitchen, near the lift. You choose, and I’ll have the same.', 'Ekspres stoi w kuchni, niedaleko windy. Ty wybierasz, a ja wezmę to samo.']],
 ],
 again: [
  [PM, ['The coffee is always on and the view is free. Greetings to your grandparents, both versions of the soup included.', 'Kawa jest zawsze, a widok za darmo. Pozdrów dziadków i obie wersje zupy.']],
 ],
 coffee: [
  [PM, ['People ask what a Solution Engineer does. Somebody brings me a problem and ten spreadsheets, and we work out how it could be one thing that works.', 'Ludzie pytają, co robi Solution Engineer. Ktoś przynosi problem i dziesięć arkuszy, a my szukamy sposobu, żeby była z tego jedna działająca rzecz.']],
  [PM, ['Take your grandparents. One from Radom, one from Opoczno, one soup, and each is sure theirs is the right version. In my work that is a normal Tuesday.', 'Weź swoich dziadków. Radom, Opoczno, jedna zupa i każde ma jedyną słuszną wersję. W mojej pracy to zwykły wtorek.']],
  [PM, ['My advice: don’t delete either one. Keep both, write down who said what, and let the guests taste.', 'Moja rada: niczego nie kasuj. Zachowaj obie, zapisz, kto co powiedział, i daj gościom spróbować.']],
  [PM, ['And look out of the window sometimes. The sun over Wola at this hour is better than any dashboard.', 'I czasem wyjrzyj przez okno. Słońce nad Wolą o tej porze jest lepsze niż każdy dashboard.']],
  [PM, ['Thanks for the coffee. Come back whenever you like, the lift knows the way.', 'Dzięki za kawę. Wpadaj, kiedy chcesz, winda zna drogę.']],
 ],
});
export const FIRST = [
  [PM, ['Espresso. Short and to the point. If only every meeting were like that.', 'Espresso. Krótko i na temat. Gdyby każde spotkanie takie było.']],
  [PM, ['Flat white. Coffee and milk in one cup and nobody argues. Your grandparents should see this.', 'Flat white. Kawa i mleko w jednej filiżance i nikt się nie kłóci. Dziadkowie powinni to zobaczyć.']],
  [PM, ['Filter. The patient choice. Good things need a moment to run through.', 'Przelew. Wybór dla cierpliwych. Dobre rzeczy muszą chwilę pociec.']],
];
export const SIDE = { // what the panel says, by how far the side quest is
  go: { say: ['Side quest: go up to the 4th floor', 'Zadanie poboczne: wjedź na 4. piętro'], more: ['Snowflake office, Kasprzaka 4, main door', 'Biuro Snowflake, Kasprzaka 4, główne wejście'], to: 'office' },
  meet: { say: ['Meet Paweł Manowiecki', 'Poznaj Pawła Manowieckiego'], more: ['Solution Engineer at Snowflake, by the windows', 'Solution Engineer w Snowflake, przy oknach'], key: ['Talk to Paweł', 'Porozmawiaj z Pawłem'] },
  brew: { say: ['Make two coffees', 'Zrób dwie kawy'], more: ['The machine is in the kitchen', 'Ekspres stoi w kuchni'], key: ['Use the coffee machine', 'Użyj ekspresu'] },
  pour: { say: ['Make two coffees', 'Zrób dwie kawy'], more: ['Nearly ready', 'Już prawie'] },
  carry: { say: ['Take the coffees to the table by the window', 'Zanieś kawy do stolika przy oknie'], more: ['Paweł is waiting', 'Paweł już czeka'], key: ['Sit down for coffee', 'Usiądź na kawę'] },
  sit: { say: ['Have a coffee with Paweł', 'Wypij kawę z Pawłem'], more: ['Press E for the next line', 'Naciśnij E, żeby słuchać dalej'] },
  done: { say: ['Enjoy the view', 'Naciesz się widokiem'], more: ['The lift takes you back down', 'Winda zwiezie cię na dół'], key: ['Talk to Paweł', 'Porozmawiaj z Pawłem'] },
};

// The eight pages. half 0 is Radom, half 1 is Opoczno.
export const PAGES = [
  { half: 0, x: ['Peel 1.2 kg of potatoes. Weigh them. Weigh them again. In Radom we measured everything at work, and nobody died of soup.', 'Obrać 1,2 kg ziemniaków. Zważyć. Zważyć jeszcze raz. W Radomiu w pracy mierzyliśmy wszystko i nikt od zupy nie umarł.'] },
  { half: 1, x: ['Flour: as much as it takes. My mother never owned a scale, and people walked from three villages for her dumplings.', 'Mąki tyle, ile zabierze. Moja mama nie miała wagi, a na jej pierogi szli z trzech wsi.'] },
  { half: 1, x: ['The sour rye goes in last. If he says it goes in first, take away his spoon.', 'Żur na samym końcu. Jeśli on mówi, że na początku, zabierz mu łyżkę.'] },
  { half: 0, x: ['The sour rye goes in FIRST. I tested both ways and I kept notes.', 'Żur NA POCZĄTKU. Sprawdziłem oba sposoby i mam notatki.'] },
  { half: 0, x: ['Close the jar, then a quarter turn more. If it squeaks, oil the hinge on the cupboard while you are there.', 'Zakręcić słoik, potem jeszcze ćwierć obrotu. Jak skrzypi, to przy okazji naoliwić zawias w szafce.'] },
  { half: 1, x: ['Lay the striped cloth before the guests come. A soup on a bare table is only hot water.', 'Obrus w paski połóż, zanim przyjdą goście. Zupa na gołym stole to tylko gorąca woda.'] },
  { half: 1, x: ['Stir until your arm hurts, then sing one more verse. That is the right time.', 'Mieszaj, aż zaboli ręka, a potem jeszcze jedna zwrotka. Wtedy jest w sam raz.'] },
  { half: 0, x: ['Stir for 11 minutes. The kitchen clock is 2 minutes slow, so stir for 9 by that clock.', 'Mieszać 11 minut. Zegar w kuchni spóźnia się 2 minuty, więc według niego 9.'] },
];

// say: the objective; more: the line under it; to: a place on the map; do: what the key does there
export const STEPS = [ // a saved game keeps the number of its step, so add new ones at the end of the story
  { id: 'letter', say: ['Read Grandpa’s letter', 'Przeczytaj list od dziadka'], more: ['Press E', 'Naciśnij E'], any: 'letter' },
  { id: 'keys', say: ['Get the keys from Mrs Halina', 'Odbierz klucze od pani Haliny'], more: ['Her flower stall is near Nowy Świat', 'Jej stragan z kwiatami jest przy Nowym Świecie'], to: 'halina', r: 3.4, key: ['Talk to Mrs Halina', 'Porozmawiaj z panią Haliną'], does: 'halina' },
  { id: 'bar', say: ['Go to the milk bar', 'Idź do baru mlecznego'], more: ['Down the slope in Powiśle', 'W dół skarpy, na Powiśle'], to: 'bar', r: 3.2, key: ['Unlock the door', 'Otwórz drzwi'], does: 'enter' },
  { id: 'note', say: ['Read the note on the counter', 'Przeczytaj kartkę na ladzie'], room: 'note', r: 1.9, key: ['Read the note', 'Przeczytaj kartkę'], does: 'note' },
  { id: 'power', say: ['Switch the power on', 'Włącz prąd'], more: ['The switchboard is on the wall to the right', 'Tablica jest na ścianie po prawej'], room: 'board', r: 1.9, key: ['Open the switchboard', 'Otwórz tablicę'], does: 'board' },
  { id: 'square', ch: 2, say: ['Find Mr Kazimierz on Castle Square', 'Znajdź pana Kazimierza na placu Zamkowym'], more: ['He plays the barrel organ. It is a long way, so take a scooter.', 'Gra na katarynce. To daleko, więc weź hulajnogę.'], to: 'kazimierz', r: 3.2, key: ['Talk to Mr Kazimierz', 'Porozmawiaj z panem Kazimierzem'], does: 'kazimierz' },
  { id: 'pages', say: ['Catch the pages of the recipe book', 'Złap kartki z zeszytu'], more: ['Search on foot around the Old Town Market Square', 'Szukaj pieszo wokół Rynku Starego Miasta'], pages: true },
  { id: 'sort', say: ['Take the pages back to Mr Kazimierz', 'Zanieś kartki panu Kazimierzowi'], more: ['He is on Castle Square', 'Jest na placu Zamkowym'], to: 'kazimierz', r: 3.2, key: ['Show him the pages', 'Pokaż mu kartki'], does: 'sort' },
  { id: 'free', say: ['Explore Warsaw', 'Zwiedzaj Warszawę'], more: ['Chapter 3 is not built yet', 'Rozdział 3 jeszcze nie powstał'], free: true },
];

export const CREDITS = [
  [['Map and buildings', 'Mapa i budynki'], '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> (<a href="https://opendatacommons.org/licenses/odbl/" target="_blank" rel="noopener">ODbL</a>), with building data licensed by Microsoft under the ODbL and by Esri Community Maps contributors (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>), adapted for the game, through <a href="https://overturemaps.org/" target="_blank" rel="noopener">Overture Maps Foundation</a>'],
  [['Terrain', 'Teren'], '<a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Terrain Tiles</a> (Mapzen, Tilezen). Produced using Copernicus data and information funded by the European Union, EU-DEM layers'],
  [['People', 'Postacie'], '<a href="https://github.com/microsoft/Microsoft-Rocketbox" target="_blank" rel="noopener">Microsoft Rocketbox</a> (<a href="./models/LICENSE-rocketbox.txt" target="_blank">MIT</a>)'],
  [['Software', 'Oprogramowanie'], '<a href="https://threejs.org/" target="_blank" rel="noopener">three.js</a> (<a href="./lib/LICENSE.txt" target="_blank">MIT</a>), <a href="https://github.com/101arrowz/fflate" target="_blank" rel="noopener">fflate</a> (MIT)'],
  [['Font', 'Krój pisma'], '<a href="https://fonts.google.com/specimen/Barlow" target="_blank" rel="noopener">Barlow</a> (<a href="./fonts/OFL.txt" target="_blank">SIL OFL 1.1</a>)'],
  [['Privacy', 'Prywatność'], ['Your progress is saved only in this browser. On the public site, Vercel Web Analytics counts visits without cookies. Feedback is kept in a database in Frankfurt, without your IP address; a code made from the address stops spam and is deleted with the first report sent after a day.', 'Postęp gry zapisuje się tylko w tej przeglądarce. Na publicznej stronie Vercel Web Analytics liczy wizyty bez plików cookie. Zgłoszenia trafiają do bazy danych we Frankfurcie, bez adresu IP; kod utworzony z adresu zatrzymuje spam i znika przy pierwszym zgłoszeniu po upływie doby.']],
  [['Inspired by', 'Inspiracja'], '<a href="https://ruhrside.com/" target="_blank" rel="noopener">Ruhrside</a> by Felix Rieseberg. This game is not connected to it and uses none of its code.'],
];
