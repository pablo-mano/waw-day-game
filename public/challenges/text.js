// The words of the challenges. Every text is [English, Polish].
export const T = {
  chal: ['Challenges', 'Wyzwania'], chalD: ['Do them in any order. Your place in the story is kept.', 'W dowolnej kolejności. Twoje miejsce w fabule zostaje zapisane.'], quit: ['Give up the challenge', 'Przerwij wyzwanie'], again: ['Try again', 'Jeszcze raz'], on: ['Carry on', 'Dalej'],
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
