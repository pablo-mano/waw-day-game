// The words of the challenges. Every text is [English, Polish].
export const T = {
  chal: ['Challenges', 'Wyzwania'], chalD: ['Do them in any order. Your place in the story is kept.', 'W dowolnej kolejności. Twoje miejsce w fabule zostaje zapisane.'], chal1: ['Challenge', 'Wyzwanie'], quit: ['Give up the challenge', 'Przerwij wyzwanie'], again: ['Try again', 'Jeszcze raz'], on: ['Carry on', 'Dalej'],
  starsN: ['Stars: {n} of 3', 'Gwiazdki: {n} z 3'], busy: ['Not during this challenge. You can give it up in the menu.', 'Nie w trakcie tego wyzwania. Możesz je przerwać w menu.'],
};

const Z = ['Mrs Zosia', 'Pani Zosia'];
export const PIEROGI = {
  name: ['Hot pierogi', 'Gorące pierogi'], about: ['Powiśle. Take four orders round by scooter before the bag goes cold.', 'Powiśle. Rozwieź hulajnogą cztery zamówienia, zanim torba wystygnie.'],
  go: ['Challenge: talk to Mrs Zosia', 'Wyzwanie: porozmawiaj z panią Zosią'], where: ['Her pierogi stand is near the University Library', 'Jej stoisko z pierogami jest przy Bibliotece Uniwersyteckiej'], key: ['Talk to Mrs Zosia', 'Porozmawiaj z panią Zosią'],
  near: ['Challenge nearby: Mrs Zosia needs somebody fast on a scooter.', 'Wyzwanie w pobliżu: pani Zosia szuka kogoś szybkiego na hulajnodze.'],
  intro: [
    [Z, ['You ride that thing? Good. Four orders, one bag, and my nephew has gone to the seaside.', 'Jeździsz tym czymś? Świetnie. Cztery zamówienia, jedna torba, a siostrzeniec pojechał nad morze.']],
    [Z, ['The angler on the boulevard, the student at the University gate, the cellist on Okólnik, and Mr Leon on Foksal. You choose the order.', 'Wędkarz na bulwarze, studentka przy bramie Uniwersytetu, wiolonczelistka na Okólniku i pan Leon na Foksal. Kolejność wybierasz ty.']],
    [Z, ['They leave my pot at ninety-two degrees. And do not ride into walls, it lets the steam out.', 'Z garnka wychodzą dziewięćdziesiąt dwa stopnie. I nie wjeżdżaj w ściany, bo para ucieka.']],
  ],
  how: ['Take a scooter with F. All four customers are orange dots on the map. Stop next to one and press E.', 'Wsiądź na hulajnogę klawiszem F. Czworo klientów to pomarańczowe kropki na mapie. Zatrzymaj się obok i naciśnij E.'],
  say: ['Deliver the pierogi while they are hot', 'Dowieź pierogi, póki są gorące'], give: ['Hand over the pierogi', 'Oddaj pierogi'], bag: ['In the bag', 'W torbie'], bump: ['Ouch! The bag has lost 4 degrees.', 'Au! Torba straciła 4 stopnie.'],
  to: [{ who: ['The angler', 'Wędkarz'] }, { who: ['The student', 'Studentka'] }, { who: ['The cellist', 'Wiolonczelistka'] }, { who: ['Mr Leon', 'Pan Leon'] }],
  said: [['“Still steaming! You are an angel on two wheels.”', '„Jeszcze parują! Anioł na dwóch kółkach”.'], ['“Warm. My grandmother would sigh, but I will eat them.”', '„Ciepłe. Babcia by westchnęła, ale zjem”.'], ['“Cold pierogi. Well, I do have a frying pan.”', '„Zimne pierogi. No cóż, patelnię mam”.']],
  end: ['All four delivered', 'Wszystko dowiezione'], mean: ['On average the pierogi arrived at', 'Średnia temperatura przy odbiorze:'],
  over: [['Mrs Zosia says that cold pierogi are also pierogi. She says it very quietly.', 'Pani Zosia mówi, że zimne pierogi to też pierogi. Mówi to bardzo cicho.'], ['Mrs Zosia nods. From her that is a standing ovation.', 'Pani Zosia kiwa głową. U niej to owacja na stojąco.'], ['Mrs Zosia wants to adopt you. The nephew can stay at the seaside.', 'Pani Zosia chce cię adoptować. Siostrzeniec może zostać nad morzem.']],
  tip: ['For more stars, look for a shorter round and keep off the walls.', 'Po więcej gwiazdek: znajdź krótszą trasę i omijaj ściany.'],
};

const S = ['Mr Stefan', 'Pan Stefan'];
export const PHOTOS = {
  name: ['Postcards from Warsaw', 'Pocztówki z Warszawy'], about: ['City centre and Old Town. Solve five riddles and photograph what they are about. Keep the postcards.', 'Śródmieście i Stare Miasto. Rozwiąż pięć zagadek i zrób zdjęcie temu, o czym mówią. Pocztówki możesz zachować.'],
  go: ['Challenge: talk to Mr Stefan', 'Wyzwanie: porozmawiaj z panem Stefanem'], where: ['He sells postcards near the Palace of Culture', 'Sprzedaje pocztówki koło Pałacu Kultury'], key: ['Talk to Mr Stefan', 'Porozmawiaj z panem Stefanem'],
  near: ['Challenge nearby: Mr Stefan is looking for a photographer.', 'Wyzwanie w pobliżu: pan Stefan szuka fotografa.'],
  intro: [
    [S, ['Forty years I have sold postcards here. The newest one still has trolleybuses on it.', 'Czterdzieści lat sprzedaję tu pocztówki. Na najnowszej są jeszcze trolejbusy.']],
    [S, ['I need five new ones. I will not tell you what of, that would be too easy. I will tell you riddles.', 'Potrzebuję pięciu nowych. Nie powiem, co na nich ma być, bo to za łatwe. Powiem zagadkami.']],
    [S, ['The whole thing in the picture, in the middle, nice and big. And no thumbs over the lens.', 'Całość w kadrze, na środku, porządnie duża. I bez palca na obiektywie.']],
  ],
  how: ['Press C for the camera, zoom with the mouse wheel and press E to take the picture. H gives you the place, but costs a star.', 'C wyjmuje aparat, kółko myszy przybliża, E robi zdjęcie. H pokaże miejsce, ale kosztuje gwiazdkę.'],
  keys: ['C: camera. H: show the place, for one star', 'C: aparat. H: pokaż miejsce, za jedną gwiazdkę'], shoot: ['Take the picture', 'Zrób zdjęcie'], off: ['Get off the scooter first, with F.', 'Najpierw zsiądź z hulajnogi, klawiszem F.'],
  riddles: [
    ['A present nobody asked for, with a clock on every side', 'Prezent, o który nikt nie prosił, z zegarem z każdej strony'],
    ['The tallest of them all, with a needle to thread the clouds', 'Najwyższy ze wszystkich, z igłą do cerowania chmur'],
    ['A king who has stood on one spot since 1644 and never sat down', 'Król, który od 1644 roku stoi w jednym miejscu i ani razu nie usiadł'],
    ['A house for kings, blown up in 1944 and rebuilt from memory and donations', 'Dom królów, wysadzony w 1944 roku i odbudowany z pamięci i ze składek'],
    ['Half a girl, half a fish, and armed. She guards the square where Felek met Marysia', 'Pół panna, pół ryba, i to uzbrojona. Pilnuje rynku, na którym Felek poznał Marysię'],
  ],
  sights: [['Palace of Culture and Science', 'Pałac Kultury i Nauki'], ['Varso Tower', 'Varso Tower'], ['Sigismund’s Column', 'Kolumna Zygmunta'], ['Royal Castle', 'Zamek Królewski'], ['The Mermaid of the Old Town', 'Syrenka na Rynku Starego Miasta']],
  facts: [
    ['Opened in 1955 as a gift from the Soviet Union, 237 metres to the tip of the spire. Mr Stefan will sell this one to both kinds of customers: those who love it and those who do not.', 'Otwarty w 1955 roku jako dar Związku Radzieckiego, 237 metrów do czubka iglicy. Tę pocztówkę pan Stefan sprzeda i tym, którzy go kochają, i tym drugim.'],
    ['310 metres with the mast. Mr Stefan had to turn the postcard on its side to believe it.', '310 metrów razem z masztem. Pan Stefan musiał obrócić pocztówkę, żeby uwierzyć.'],
    ['King Sigismund III moved the court from Kraków to Warsaw. His son put him on the column. Kraków has not forgotten.', 'Zygmunt III przeniósł dwór z Krakowa do Warszawy. Na kolumnie postawił go syn. Kraków pamięta.'],
    ['It was rebuilt from 1971, largely with money from ordinary people. The clock on the tower started again in 1974, at 11:15, the time at which it had stopped in 1939.', 'Odbudowywano go od 1971 roku, w dużej mierze ze składek zwykłych ludzi. Zegar na wieży ruszył znów w 1974 roku o 11:15, bo o tej godzinie stanął w 1939 roku.'],
    ['The mermaid came to the market square in 1855. She has a sword and a shield, so nobody asks her to smile for the photo.', 'Syrenka stanęła na rynku w 1855 roku. Ma miecz i tarczę, więc nikt nie prosi jej o uśmiech do zdjęcia.'],
  ],
  why: { none: ['This is not in the picture yet', 'Nie ma tego jeszcze w kadrze'], far: ['Too small. Come closer or zoom in', 'Za małe. Podejdź albo przybliż'], hidden: ['Something is in the way', 'Coś zasłania'], cut: ['The top is cut off', 'Czubek ucięty'], small: ['Could be bigger', 'Mogłoby być większe'], side: ['Move it to the middle', 'Przesuń na środek'], partly: ['Partly hidden', 'Częściowo zasłonięte'], foot: ['The bottom is cut off', 'Dół ucięty'], good: ['Perfect, press E', 'Idealnie, naciśnij E'] },
  helped: ['A perfect picture. One star went for the hint.', 'Zdjęcie idealne. Jedna gwiazdka poszła za podpowiedź.'], save: ['Save the postcard', 'Zapisz pocztówkę'], greet: ['Greetings from Warsaw', 'Pozdrowienia z Warszawy'],
  end: ['Five new postcards', 'Pięć nowych pocztówek'], sum: ['{n} of 15 stars.', '{n} z 15 gwiazdek.'],
  over: [['Mr Stefan puts them at the back of the rack. “For the connoisseurs.”', 'Pan Stefan wkłada je z tyłu stojaka. „Dla koneserów”.'], ['Mr Stefan puts them in the middle of the rack, next to the trolleybuses.', 'Pan Stefan wkłada je na środek stojaka, obok trolejbusów.'], ['Mr Stefan takes the trolleybuses down. After forty years.', 'Pan Stefan zdejmuje trolejbusy. Po czterdziestu latach.']],
  tip: ['For more stars, get the whole sight in the middle and guess without hints.', 'Po więcej gwiazdek: całość na środku kadru i zgadywanie bez podpowiedzi.'],
};

const A = ['Antek the glazier', 'Szklarz Antek'];
export const BASILISK = {
  name: ['The basilisk of Krzywe Koło', 'Bazyliszek z Krzywego Koła'], about: ['Old Town. Something with a rooster’s head walks the lanes, and nobody may meet its eyes. You get a mirror.', 'Stare Miasto. Po uliczkach chodzi coś z głową koguta i nikt nie może spojrzeć mu w oczy. Dostajesz lustro.'],
  go: ['Challenge: talk to Antek the glazier', 'Wyzwanie: porozmawiaj ze szklarzem Antkiem'], where: ['He is on Krzywe Koło, behind the Old Town Market Square', 'Stoi na Krzywym Kole, za Rynkiem Starego Miasta'], key: ['Talk to Antek', 'Porozmawiaj z Antkiem'],
  near: ['Challenge nearby: Antek the glazier has locked his shop and will not say why.', 'Wyzwanie w pobliżu: szklarz Antek zamknął zakład i nie chce powiedzieć dlaczego.'],
  intro: [
    [A, ['Quiet. It is out again. It used to live in a cellar on this street, guarding treasure, and it looked at people until they were stone.', 'Cicho. Znowu wylazł. Kiedyś siedział w piwnicy przy tej ulicy, pilnował skarbu i patrzył na ludzi, aż kamienieli.']],
    [A, ['The old story says a mirror finished it. Somebody must have dropped the mirror.', 'Legenda mówi, że załatwiło go lustro. Widocznie ktoś to lustro upuścił.']],
    [A, ['Take mine. Three good looks at itself should do. It hears running feet, so walk, unless you want it to turn round. And bring the frame back, it is oak.', 'Weź moje. Trzy porządne spojrzenia na siebie powinny wystarczyć. Słyszy, jak ktoś biegnie, więc idź spokojnie, chyba że chcesz, żeby się odwrócił. I oddaj ramę, bo dębowa.']],
  ],
  how: ['The green light on the ground is its look. Keep out of it, or hold Q to raise the mirror and face the beast. The mirror goes dull after a few seconds: let go of Q to polish it. Run close by to make it turn round.', 'Zielone światło na ziemi to jego wzrok. Omijaj je albo przytrzymaj Q, żeby unieść lustro, i stań przodem do bestii. Po kilku sekundach lustro matowieje: puść Q, żeby je przetrzeć. Bieg w pobliżu zwróci jego uwagę.'],
  say: ['Show the basilisk its own face', 'Pokaż bazyliszkowi jego własną twarz'], count: ['Reflections:', 'Odbicia:'], keys: ['Q: mirror', 'Q: lustro'], mirror: ['Mirror', 'Lustro'], empty: ['let go of Q', 'puść Q'], fear: ['You are turning to stone', 'Kamieniejesz'], reflect: ['It sees itself', 'Widzi siebie'], closer: ['Too far for the mirror. Go closer.', 'Za daleko na lustro. Podejdź bliżej.'],
  hits: [['One! It did not like that. It has run off, and now it is in a bad mood.', 'Raz! Nie spodobało mu się. Uciekł i teraz jest w złym humorze.'], ['Two! Its feathers are going grey. Once more.', 'Dwa! Pióra mu szarzeją. Jeszcze raz.'], ['Three! It has looked too long.', 'Trzy! Zapatrzył się.']],
  fell: ['Antek has chipped the stone off you. “Once more, and do not look it in the eye.”', 'Antek odkuł cię z kamienia. „Jeszcze raz, i nie patrz mu w oczy”.'], end: ['The basilisk is stone', 'Bazyliszek jest z kamienia'],
  over: [['Antek has a sore wrist from all the chiselling, but the lanes are safe.', 'Antka boli ręka od odkuwania, ale uliczki są bezpieczne.'], ['Antek only had to chisel you out once. For the Old Town that is a good result.', 'Antek odkuwał cię tylko raz. Jak na Stare Miasto to dobry wynik.'], ['Not a chip on you. Antek is putting the statue in his window, with its back to the street, just in case.', 'Ani odprysku. Antek stawia posąg w witrynie, tyłem do ulicy, na wszelki wypadek.']],
  tip: ['For more stars, wait round a corner with the mirror polished, and raise it as soon as the green light comes.', 'Po więcej gwiazdek: poczekaj za rogiem z czystym lustrem i unieś je, gdy tylko pojawi się zielone światło.'],
};

const K = ['The Golden Duck', 'Złota Kaczka'], O = ['Old soldier', 'Stary żołnierz'];
export const DUCK = {
  name: ['The Golden Duck', 'Złota Kaczka'], about: ['Nowy Świat and Powiśle. A hundred ducats to spend by sunset, to the last one, and only on yourself.', 'Nowy Świat i Powiśle. Sto dukatów do wydania przed zachodem słońca, co do jednego i tylko na siebie.'],
  go: ['Challenge: find the Golden Duck', 'Wyzwanie: znajdź Złotą Kaczkę'], where: ['Her pond is by Ostrogski Castle, near Tamka', 'Jej staw jest przy Zamku Ostrogskich, niedaleko Tamki'], key: ['Talk to the Golden Duck', 'Porozmawiaj ze Złotą Kaczką'],
  near: ['Challenge nearby: something golden is quacking by Ostrogski Castle.', 'Wyzwanie w pobliżu: przy Zamku Ostrogskich kwacze coś złotego.'],
  intro: [
    [K, ['Quack. I mean: welcome, mortal. I am an enchanted princess. I used to live under the castle, but it is damp there.', 'Kwa. To znaczy: witaj, śmiertelniku. Jestem zaklętą księżniczką. Mieszkałam pod zamkiem, ale tam jest wilgoć.']],
    [K, ['Here are a hundred ducats. Spend them all by sunset, to the last one, and you will be rich for life.', 'Masz tu sto dukatów. Wydaj wszystkie przed zachodem słońca, co do jednego, a będziesz opływać w bogactwa.']],
    [K, ['One condition: everything for yourself. You share with nobody. Not one ducat.', 'Jeden warunek: wszystko na siebie. Z nikim się nie dzielisz. Ani jednym dukatem.']],
  ],
  list: ['The duck’s price list', 'Cennik od Kaczki'], rules: ['Seven stands, each sells one thing. Your purchases must come to exactly 100 ducats. A stand takes its goods back if you change your mind.', 'Siedem stoisk, każde sprzedaje jedną rzecz. Zakupy muszą kosztować dokładnie 100 dukatów. Jeśli zmienisz zdanie, stoisko przyjmie zwrot.'], keys: ['Press L to read this again. The sun waits while you read.', 'Klawisz L pokaże cennik jeszcze raz. Gdy czytasz, słońce czeka.'],
  items: [['Boots', 'Buty'], ['Hat', 'Kapelusz'], ['Perfume', 'Perfumy'], ['Umbrella', 'Parasol'], ['Book', 'Książka'], ['Balloon', 'Balon'], ['Doughnut', 'Pączek']],
  streets: [['Nowy Świat', 'Nowy Świat'], ['Foksal', 'Foksal'], ['Smolna', 'Smolna'], ['Kopernika', 'Kopernika'], ['Tamka', 'Tamka'], ['by the University', 'przy Uniwersytecie'], ['Ordynacka', 'Ordynacka']],
  how: ['The stands are orange dots on your map. Take a scooter, the sun is quick.', 'Stoiska to pomarańczowe kropki na mapie. Weź hulajnogę, słońce się spieszy.'],
  say: ['Spend exactly 100 ducats on yourself', 'Wydaj na siebie dokładnie 100 dukatów'], back: ['Show the duck what you have bought', 'Pokaż Kaczce, co masz'], rest: ['Ducats left:', 'Zostało dukatów:'], press: ['L: price list', 'L: cennik'], buy: ['Buy', 'Kup'], undo: ['Return', 'Zwróć'], show: ['Show your purchases', 'Pokaż zakupy'], give: ['Give the soldier a ducat', 'Daj żołnierzowi dukata'],
  poor: ['Not enough ducats. You can return something at its stand.', 'Za mało dukatów. Możesz coś zwrócić na stoisku.'], undone: ['Returned. The ducats are back in your pocket.', 'Zwrócone. Dukaty wracają do kieszeni.'], zero: ['Exactly a hundred! Back to the duck before the sun sets.', 'Równo sto! Wracaj do Kaczki, zanim zajdzie słońce.'],
  said: [['They pinch, but they shine.', 'Cisną, ale jak błyszczą.'], ['Very elegant. You will hit every door frame.', 'Bardzo elegancki. Zahaczy o każdą futrynę.'], ['It smells of lilac and a little of trouble.', 'Pachnie bzem i trochę kłopotami.'], ['Sunny all day. But it is Warsaw, so wait.', 'Cały dzień słońce. Ale to Warszawa, poczekaj.'], ['A guide to Warsaw. The metro has two stations in it.', 'Przewodnik po Warszawie. Metro ma w nim dwie stacje.'], ['It pulls towards the Vistula.', 'Ciągnie w stronę Wisły.'], ['With rose jam. It is gone before you have paid.', 'Z różą. Znika, zanim zapłacisz.']],
  sunset: ['Until sunset', 'Do zachodu słońca'], late: ['The sun has set', 'Słońce zaszło'], overLate: ['The ducats turn into dry leaves. The duck shrugs, which looks odd on a duck.', 'Dukaty zamieniają się w suche liście. Kaczka wzrusza ramionami, co u kaczki wygląda dziwnie.'],
  tip: ['Plan the whole list first: two different ones come to exactly 100.', 'Najpierw zaplanuj całą listę: są dwie różne, które dają równo 100.'],
  end: ['A hundred ducats, and all for you', 'Sto dukatów i wszystko dla ciebie'], over: ['The duck counts it twice and keeps her word. You are rich, well dressed, and there is nobody to share the doughnut with.', 'Kaczka liczy dwa razy i dotrzymuje słowa. Masz bogactwo, piękne rzeczy i nikogo, z kim można by podzielić się pączkiem.'], other: ['The legend ends differently. Somebody near the pond could tell you how.', 'Legenda kończy się inaczej. Ktoś niedaleko stawu wie jak.'],
  soldier: [[O, ['A ducat for a bowl of soup? Thank you, kind heart. I have not eaten since yesterday.', 'Dukat na miskę zupy? Dziękuję, dobre serce. Od wczoraj nic nie jadłem.']], [O, ['The duck will be cross. But listen to an old man: it is not gold that makes people happy, only good health, honest work and somebody to eat soup with.', 'Kaczka się obrazi. Ale posłuchaj starego: szczęścia nie daje złoto, tylko zdrowie, uczciwa praca i ktoś, z kim można zjeść zupę.']]],
  kindNote: ['The stars are for shopping. The heart is for the soup.', 'Gwiazdki są za zakupy. Serce jest za zupę.'],
  endKind: ['A good heart', 'Dobre serce'], overKind: ['The gold is gone, and so is the duck’s good mood. The soldier asks where one can get a decent soup around here. You happen to know a milk bar in Powiśle.', 'Złoto zniknęło, a z nim dobry humor Kaczki. Żołnierz pyta, gdzie tu dają porządną zupę. Tak się składa, że znasz pewien bar mleczny na Powiślu.'],
};
