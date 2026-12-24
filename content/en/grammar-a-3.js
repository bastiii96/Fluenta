/* Grammatik A1/A2 – zweite Ergänzung (2.8.0) */
Fluenta.pack({
id: "grammar-a-3", title: "Grammatik A1 und A2, weitere Themen",
topics: [
{id:"a1-place", lv:"A1", title:"Ort: in, on, at, under, next to",
tip:"in = drinnen, on = darauf (mit Kontakt), at = an einem Punkt: in the box, on the table, at the door.",
rule:`in = in einem Raum oder Gebiet.
+ The keys are in my bag.
+ We live in Berlin.
on = auf einer Fläche, auch an der Wand.
+ The cup is on the table.
+ The picture is on the wall.
- The picture is at the wall.
at = an einem Punkt oder Treffpunkt.
+ I'm at the bus stop.
Feste Ausdrücke ohne the: at home, at work, at school, in bed.
+ She is at home.
- She is at the home.
Weitere: under (unter), next to (neben), behind (hinter), in front of (vor), between (zwischen), opposite (gegenüber).
! Kein of nach next to, under und behind, aber: in front of.`,
items:[
{id:"a1-place:0",m:"The milk is ___ the fridge.",o:["in","on","at","to"],w:["","on = oben darauf. Drinnen ist in.","at nennt einen Treffpunkt, kein Innen.","to zeigt eine Richtung."],de:"Die Milch ist im Kühlschrank."},
{id:"a1-place:1",m:"There is a clock ___ the wall.",o:["on","at","in","over"],w:["","An der Wand = on the wall, weil die Uhr sie berührt.","in the wall wäre in der Mauer drin.","over heißt über, nicht an."],de:"An der Wand hängt eine Uhr."},
{id:"a1-place:2",m:"I'm waiting for you ___ the bus stop.",o:["at","on","in","to"],w:["","on wäre oben auf der Haltestelle.","Eine Haltestelle ist ein Punkt, kein Raum: at.","to zeigt eine Richtung."],de:"Ich warte an der Bushaltestelle auf dich."},
{id:"a1-place:3",m:"My husband is ___.",o:["at home","at the home","in home","to home"],w:["","Zu Hause steht ohne the.","Zu Hause = at home, nicht in.","to home gibt es nicht. Richtung: go home."],de:"Mein Mann ist zu Hause."},
{id:"a1-place:4",m:"The bank is ___ the post office.",o:["next to","next","next of","near of"],w:["","Es fehlt to: next to.","Neben = next to, nicht next of.","near steht ohne of."],de:"Die Bank ist neben der Post."},
{id:"a1-place:5",g:"The cat is sleeping ___ the table. (unter)",a:["under","underneath","below","beneath"],tr:[["^unter$","Auf Englisch: under, ohne t."]]},
{id:"a1-place:6",g:"There is a car in front ___ our house.",a:["of"],tr:[["^from$","vor = in front of."],["^to$","vor = in front of. Mit to: next to."]]},
{id:"a1-place:7",s:"The shop is between the bank and the station",de:"Der Laden ist zwischen der Bank und dem Bahnhof."},
{id:"a1-place:8",e:"The children are at bed.",x:3,f:"in",why:"Im Bett = in bed, ohne the."},
{id:"a1-place:9",t:"Das Buch ist auf dem Tisch.",a:["The book is on the table","The book's on the table","The book is lying on the table","The book's lying on the table","The book lies on the table"],tr:[["at the table","at the table = am Tisch. Auf dem Tisch: on the table."],["in the table","Auf einer Fläche: on."]]}
]},
{id:"a1-like", lv:"A1", title:"I like und I'd like",
tip:"I like coffee = ich mag Kaffee (immer). I'd like a coffee = ich hätte gern einen Kaffee (jetzt).",
rule:`like + Nomen oder like + -ing: Was du grundsätzlich magst.
+ I like music.
+ I like cooking.
- I like cook.
He, she, it: likes. Frage und Verneinung mit do/does.
+ She likes dancing.
+ Do you like fish?
- Like you fish?
would like = möchte, hätte gern. Kurz: 'd like. Danach Nomen oder to + Grundform.
+ I'd like a tea, please.
+ I'd like to pay.
- I'd like pay.
Anbieten: Would you like ...?
+ Would you like some cake?
! I want klingt im Café schnell unhöflich. Nimm I'd like.`,
items:[
{id:"a1-like:0",m:"I ___ a glass of water, please.",o:["'d like","like","would","am like"],w:["","I like heißt: Ich mag das grundsätzlich. Beim Bestellen: I'd like.","would braucht noch like.","Kein am vor like."],de:"Ich hätte gern ein Glas Wasser."},
{id:"a1-like:1",m:"My sister ___ tennis.",o:["likes","like","is like","liking"],w:["","my sister = she, also likes.","is like heißt: ist wie.","Ohne is geht keine -ing-Form, und like steht fast nie mit -ing."],de:"Meine Schwester mag Tennis."},
{id:"a1-like:2",m:"___ you like something to drink?",o:["Would","Do","Are","Want"],w:["","Do you like fragt nach dem Geschmack. Angebot: Would you like.","Kein are vor like.","want steht nicht am Anfang einer Frage."],de:"Möchtest du etwas trinken?"},
{id:"a1-like:3",m:"___ you like horror films? — No, I hate them.",o:["Do","Would","Are","Does"],w:["","Es geht um den Geschmack allgemein: Do you like.","Kein are vor like.","does passt zu he, she, it."],de:"Magst du Horrorfilme? – Nein, ich hasse sie."},
{id:"a1-like:4",m:"I'd like ___ a table for two.",o:["to book","book","booking","booked"],w:["","Nach would like steht to: to book.","Nach would like keine -ing-Form.","Nach would like steht to + Grundform."],de:"Ich möchte einen Tisch für zwei reservieren."},
{id:"a1-like:5",g:"He likes ___ (swim) in the sea.",a:["swimming","to swim"],tr:[["^swim$","Nach like: swimming oder to swim."],["^swiming$","Doppeltes m: swimming."]]},
{id:"a1-like:6",g:"She ___ (not/like) cheese.",a:["doesn't like","does not like"],tr:[["^don't like$","she braucht doesn't."],["^doesn't likes$","Nach doesn't steht die Grundform: like."],["^not likes?$","Verneinung mit doesn't."]]},
{id:"a1-like:7",s:"Would you like to come with us",de:"Möchtest du mitkommen?"},
{id:"a1-like:8",e:"I would like pay by card.",x:3,f:"to pay",why:"Nach would like steht to + Grundform: I would like to pay."},
{id:"a1-like:9",t:"Ich koche gern.",a:["I like cooking","I like to cook","I love cooking","I enjoy cooking"],tr:[["cook gern","gern + Verb = like + -ing."],["i like cook$","Nach like: cooking oder to cook."],["i d like","I'd like to cook = Ich möchte kochen (jetzt)."]]}
]},
{id:"a2-irr", lv:"A2", title:"Unregelmäßige Verben: die wichtigsten",
tip:"Rund 20 Verben decken den Alltag ab. Lerne sie in Klangpaaren: bring – brought, buy – bought, think – thought.",
rule:`Diese Formen brauchst du ständig, wenn du erzählst.
Gleicher Klang: bring – brought, buy – bought, think – thought, catch – caught, teach – taught.
Vokalwechsel: drink – drank, swim – swam, sing – sang, begin – began, run – ran.
i wird o: write – wrote, drive – drove, ride – rode.
Gleich geblieben: put – put, cut – cut, let – let, hit – hit.
Sonstige: say – said, tell – told, find – found, leave – left, meet – met, know – knew, come – came, give – gave.
+ We left at six and met Tom at the station.
- We leaved at six.
Frage und Verneinung: did + Grundform.
+ Did you find it? – No, I didn't find it.
- Did you found it?
! Nach did und didn't steht nie die Vergangenheitsform.`,
items:[
{id:"a2-irr:0",m:"She ___ me a present yesterday.",o:["brought","bringed","bought me","brang"],w:["","bring ist unregelmäßig: brought.","bought kommt von buy, und me steht schon im Satz.","Die Form heißt brought, nicht brang."],de:"Sie hat mir gestern ein Geschenk mitgebracht."},
{id:"a2-irr:1",m:"We ___ the house at eight.",o:["left","leaved","leave","lived"],w:["","leave ist unregelmäßig: left.","Erzählt wird Vergangenes: left.","lived kommt von live (wohnen)."],de:"Wir haben das Haus um acht verlassen."},
{id:"a2-irr:2",m:"Did you ___ your keys?",o:["find","found","finded","to find"],w:["","did zeigt schon die Vergangenheit. Danach Grundform.","finded gibt es nicht, und nach did steht find.","Nach did kein to."],de:"Hast du deine Schlüssel gefunden?"},
{id:"a2-irr:3",m:"I ___ too much coffee this morning.",o:["drank","drunk","drinked","drink"],w:["","drunk ist die 3. Form (oder: betrunken).","drink ist unregelmäßig: drank.","this morning ist vorbei: drank."],de:"Ich habe heute Morgen zu viel Kaffee getrunken."},
{id:"a2-irr:4",m:"He ___ the bag on the chair and went out.",o:["put","putted","puts","has put"],w:["","put bleibt gleich: put – put.","went zeigt Vergangenheit, also put ohne s.","In einer Erzählung mit went steht Past Simple."],de:"Er stellte die Tasche auf den Stuhl und ging hinaus."},
{id:"a2-irr:5",g:"I ___ (think) about you last night.",a:["thought","was thinking"],tr:[["^thinked$","think ist unregelmäßig: thought."],["^though$","Es fehlt das t: thought."]]},
{id:"a2-irr:6",g:"They ___ (not/know) the answer.",a:["didn't know","did not know"],tr:[["^didn't knew$","Nach didn't steht die Grundform: know."],["^don't know$","Erzählt wird Vergangenes: didn't know."],["^knew not$","Verneinung mit didn't."]]},
{id:"a2-irr:7",s:"We met them at the station last Friday",de:"Wir haben sie letzten Freitag am Bahnhof getroffen.",alt:["Last Friday we met them at the station"]},
{id:"a2-irr:8",e:"She didn't told me the truth.",x:2,f:"tell",why:"Nach didn't steht die Grundform: tell."},
{id:"a2-irr:9",t:"Er hat einen Brief geschrieben.",a:["He wrote a letter","He has written a letter","He's written a letter"],tr:[["writed","write ist unregelmäßig: wrote."],["has wrote","Nach has steht die 3. Form: written."]]}
]},
{id:"a2-adv", lv:"A2", title:"Adverbien: slow oder slowly",
tip:"Wie ist etwas? Adjektiv: a slow bus. Wie passiert etwas? Adverb mit -ly: The bus drives slowly.",
rule:`Das Adjektiv beschreibt ein Ding oder eine Person.
+ He is a careful driver.
Das Adverb beschreibt, wie jemand etwas tut. Meist: Adjektiv + -ly.
+ He drives carefully.
- He drives careful.
Schreibung: easy – easily, happy – happily, terrible – terribly.
Unregelmäßig: good – well, fast – fast, hard – hard, early – early, late – late.
+ She speaks English well.
- She speaks English good.
Nach be, look, feel, smell, taste und sound steht das Adjektiv.
+ The soup smells good.
- The soup smells well.
! hardly heißt kaum: I hardly work = Ich arbeite kaum.`,
items:[
{id:"a2-adv:0",m:"Please speak more ___.",o:["slowly","slow","slowness","slowlier"],w:["","Wie sprichst du? Adverb mit -ly: slowly.","slowness ist ein Nomen.","Steigerung mit more, nicht mit -er: more slowly."],de:"Bitte sprich langsamer."},
{id:"a2-adv:1",m:"She plays the guitar very ___.",o:["well","good","goodly","nice"],w:["","Zu good gehört das Adverb well.","goodly benutzt niemand so.","nice ist ein Adjektiv."],de:"Sie spielt sehr gut Gitarre."},
{id:"a2-adv:2",m:"This cake tastes ___.",o:["wonderful","wonderfully","well","goodly"],w:["","Nach taste steht das Adjektiv.","Nach taste steht das Adjektiv: good, nicht well.","goodly gibt es hier nicht."],de:"Dieser Kuchen schmeckt wunderbar."},
{id:"a2-adv:3",m:"He works very ___.",o:["hard","hardly","harded","hardness"],w:["","hardly = kaum. Hart arbeiten = work hard.","harded gibt es nicht.","hardness ist ein Nomen."],de:"Er arbeitet sehr hart."},
{id:"a2-adv:4",m:"It was an ___ question.",o:["easy","easily","easiness","easely"],w:["","Vor einem Nomen steht das Adjektiv: easy.","easiness ist ein Nomen.","Falsch geschrieben, und vor dem Nomen steht easy."],de:"Es war eine leichte Frage."},
{id:"a2-adv:5",g:"The children played ___ (happy) in the garden.",a:["happily"],tr:[["^happy$","Wie spielten sie? Adverb: happily."],["^happyly$","y wird zu i: happily."]]},
{id:"a2-adv:6",g:"Please drive ___ (careful). The road is wet.",a:["carefully"],tr:[["^careful$","Wie sollst du fahren? Adverb: carefully."],["^carefuly$","Mit zwei l: carefully."]]},
{id:"a2-adv:7",s:"She answered all the questions quickly",de:"Sie hat alle Fragen schnell beantwortet.",alt:["She quickly answered all the questions"]},
{id:"a2-adv:8",e:"My brother speaks English very good.",x:5,f:"well",why:"Wie spricht er? Adverb zu good: well."},
{id:"a2-adv:9",t:"Er fährt zu schnell.",a:["He drives too fast","He is driving too fast","He's driving too fast","He drives too quickly","He is driving too quickly","He's driving too quickly"],tr:[["fastly","fast bleibt gleich: He drives fast."],["to fast","zu (viel) = too, mit zwei o."]]}
]},
{id:"a2-toing", lv:"A2", title:"to do oder doing nach Verben",
tip:"Pläne und Wünsche mit to: want to, decide to, hope to. Gefallen und Aufhören mit -ing: enjoy doing, finish doing, stop doing.",
rule:`Manche Verben verlangen to + Grundform: want, need, hope, decide, plan, learn, try, forget, promise.
+ I want to learn English.
- I want learn English.
Andere verlangen -ing: enjoy, finish, stop (aufhören), mind, keep.
+ We enjoy walking by the sea.
- We enjoy to walk by the sea.
Beides geht bei: like, love, hate, start, begin.
+ It started raining. / It started to rain.
Nach Präpositionen steht immer -ing.
+ I'm good at cooking.
+ Thank you for helping me.
! Ich will, dass du kommst = I want you to come. Kein that.`,
items:[
{id:"a2-toing:0",m:"I want ___ a new phone.",o:["to buy","buy","buying","that I buy"],w:["","Nach want steht to.","Nach want keine -ing-Form.","want steht nicht mit that."],de:"Ich will ein neues Handy kaufen."},
{id:"a2-toing:1",m:"My parents enjoy ___ in the garden.",o:["working","to work","work","worked"],w:["","Nach enjoy steht -ing, nicht to.","Nach enjoy steht -ing.","Nach enjoy steht -ing, keine Vergangenheit."],de:"Meine Eltern arbeiten gern im Garten."},
{id:"a2-toing:2",m:"Thank you for ___ me.",o:["helping","help","to help","helped"],w:["","Nach for steht -ing.","Nach einer Präposition nie to: for helping.","Nach for steht -ing."],de:"Danke, dass du mir geholfen hast."},
{id:"a2-toing:3",m:"We decided ___ at home.",o:["to stay","staying","stay","stayed"],w:["","Nach decide steht to.","Es fehlt to.","Nach decide steht to + Grundform."],de:"Wir haben beschlossen, zu Hause zu bleiben."},
{id:"a2-toing:4",m:"I want ___ me.",o:["you to call","that you call","you call","you calling"],w:["","Kein that nach want: want you to call.","Es fehlt to: you to call.","Nach want + Person steht to."],de:"Ich will, dass du mich anrufst."},
{id:"a2-toing:5",g:"Have you finished ___ (read) the book?",a:["reading"],tr:[["^to read$","Nach finish steht -ing: reading."],["^read$","Nach finish steht -ing: reading."]]},
{id:"a2-toing:6",g:"Don't forget ___ (lock) the door!",a:["to lock"],tr:[["^locking$","Noch zu erledigen: forget to do."],["^lock$","Es fehlt to: to lock."]]},
{id:"a2-toing:7",s:"She is learning to play the piano",de:"Sie lernt gerade Klavier spielen."},
{id:"a2-toing:8",e:"He is good at cook.",x:4,f:"cooking",why:"Nach at steht -ing: good at cooking."},
{id:"a2-toing:9",t:"Ich hoffe, dich bald zu sehen.",a:["I hope to see you soon","I'm hoping to see you soon","I hope I see you soon","I hope I'll see you soon","I hope I will see you soon"],tr:[["hope see","Nach hope steht to: hope to see."],["hope seeing","Nach hope steht to: hope to see."]]}
]},
{id:"a2-move", lv:"A2", title:"Richtung: to, into, through, past",
tip:"Wohin? to the station. Hinein: into. Hindurch: through. Vorbei: past. Entlang: along. Und immer go home ohne to.",
rule:`Mit diesen Wörtern beschreibst du Wege und Bewegungen.
to = zu, nach: go to the station, fly to Rome.
into / out of = hinein / heraus: She went into the shop.
onto / off = darauf / herunter: The cat jumped onto the bed.
across = über eine Fläche hinüber, through = durch etwas hindurch.
+ Walk across the street and through the park.
past = vorbei an, along = entlang, over = über, around = um herum.
+ Go past the church and along the river.
Ohne to: go home, come here, go there.
- I'm going to home.
! arrive steht nie mit to: arrive in Berlin (Stadt, Land), arrive at the station (Ort).`,
items:[
{id:"a2-move:0",m:"We walked ___ the forest.",o:["through","across from","thought","past to"],w:["","across from = gegenüber von.","thought ist die Vergangenheit von think.","past steht ohne to und heißt vorbei an."],de:"Wir sind durch den Wald gelaufen."},
{id:"a2-move:1",m:"I'm tired. I'm going ___.",o:["home","to home","at home","in home"],w:["","Nach Hause gehen = go home, ohne to.","at home = zu Hause (Ort, keine Bewegung).","in home gibt es nicht."],de:"Ich bin müde. Ich gehe nach Hause."},
{id:"a2-move:2",m:"We arrived ___ London at noon.",o:["in","to","on","into"],w:["","arrive steht nie mit to.","Bei Städten: arrive in.","Bei arrive nimmt man in, nicht into."],de:"Wir sind mittags in London angekommen."},
{id:"a2-move:3",m:"Go ___ the bank, then turn left.",o:["past","passed","last","out"],w:["","passed ist die Vergangenheit von pass. Vorbei an = past.","last heißt letzter.","out braucht of und passt hier nicht."],de:"Gehen Sie an der Bank vorbei und dann links."},
{id:"a2-move:4",m:"The dog jumped ___ the water.",o:["into","in to the","at","onto of"],w:["","Mit the wäre es doppelt, und into schreibt man zusammen.","at zeigt kein Hinein.","onto steht ohne of und heißt oben darauf."],de:"Der Hund sprang ins Wasser."},
{id:"a2-move:5",g:"She took the keys out ___ her bag.",a:["of"],tr:[["^from$","heraus aus = out of."]]},
{id:"a2-move:6",g:"We walked ___ the river for an hour. (entlang)",a:["along","alongside","by"],tr:[["^long$","entlang = along."]]},
{id:"a2-move:7",s:"The bus goes from the airport to the city centre",de:"Der Bus fährt vom Flughafen ins Stadtzentrum."},
{id:"a2-move:8",e:"What time did you arrive to the hotel?",x:5,f:"at",why:"arrive steht nie mit to. Bei Gebäuden und Orten: arrive at."},
{id:"a2-move:9",t:"Gehen Sie über die Brücke.",a:["Go over the bridge","Go across the bridge","Walk over the bridge","Walk across the bridge","Cross the bridge"],tr:[["about the bridge","about = über ein Thema. Über die Brücke: over oder across."]]}
]},
{id:"a2-noart", lv:"A2", title:"Mit oder ohne the",
tip:"Allgemein gemeint? Ohne the: I love music. Etwas Bestimmtes? Mit the: The music is too loud.",
rule:`Ohne Artikel, wenn du etwas allgemein meinst.
+ Life is short.
- The life is short.
+ I like dogs. (Hunde allgemein)
Mit the, wenn beide wissen, was gemeint ist.
+ The dogs next door are loud.
Ohne the: Mahlzeiten, Verkehrsmittel mit by, Schule und Arbeit als Alltag.
+ We have breakfast at eight.
+ I go to work by bus.
- I go to work by the bus.
Ohne the: die meisten Länder, Städte, Straßen und Namen.
+ She lives in Switzerland.
Mit the: the UK, the USA, the Netherlands, Flüsse, Meere, Instrumente.
+ He plays the piano.
! Berufe mit a: She is a doctor, nicht She is doctor.`,
items:[
{id:"a2-noart:0",m:"___ is beautiful in autumn.",o:["Nature","The nature","A nature","Natures"],w:["","Allgemein gemeint: ohne the.","nature ist nicht zählbar.","nature hat keine Mehrzahl."],de:"Die Natur ist im Herbst schön."},
{id:"a2-noart:1",m:"I usually go to work by ___.",o:["train","the train","a train","trains"],w:["","Nach by kein Artikel.","Nach by steht kein a.","Nach by steht die Einzahl ohne Artikel."],de:"Ich fahre meistens mit dem Zug zur Arbeit."},
{id:"a2-noart:2",m:"My cousin lives in ___.",o:["the Netherlands","Netherlands","a Netherlands","The Holland"],w:["","Dieses Land hat immer the.","Ländernamen haben nie a.","Holland steht ohne the."],de:"Meine Cousine wohnt in den Niederlanden."},
{id:"a2-noart:3",m:"She is ___.",o:["a teacher","teacher","the teacher by job","teachers"],w:["","Berufe brauchen a oder an.","by job sagt man nicht. Einfach: a teacher.","Eine Person, also Einzahl mit a."],de:"Sie ist Lehrerin."},
{id:"a2-noart:4",m:"Can you turn down ___, please? It's too loud.",o:["the music","music","a music","musics"],w:["","Ihr hört beide genau diese Musik: the music.","music ist nicht zählbar.","music hat keine Mehrzahl."],de:"Kannst du bitte die Musik leiser machen?"},
{id:"a2-noart:5",g:"She plays ___ piano very well. (Artikel)",a:["the"],tr:[["^a$","Instrument spielen: play the guitar."]]},
{id:"a2-noart:6",g:"I'm ___ engineer. (Artikel)",a:["an"],tr:[["^a$","Vor einem Vokal: an engineer."],["^the$","Berufe mit a oder an."]]},
{id:"a2-noart:7",s:"We have lunch at half past twelve",de:"Wir essen um halb eins zu Mittag.",alt:["At half past twelve we have lunch"]},
{id:"a2-noart:8",e:"The life in a big city is expensive.",x:0,f:"–",why:"Allgemein gemeint, also ohne the: Life in a big city is expensive."},
{id:"a2-noart:9",t:"Ich mag Katzen.",a:["I like cats","I love cats"],tr:[["the cats","Katzen allgemein: ohne the."],["i like cat$","Katzen allgemein: Mehrzahl, cats."]]}
]},
{id:"a2-if", lv:"A2", title:"if und when: Was immer gilt",
tip:"Wenn A, dann immer B: in beiden Teilen Present Simple. If you heat ice, it melts.",
rule:`Regeln, Tatsachen und Gewohnheiten: if + Present Simple, Present Simple.
+ If I drink coffee at night, I can't sleep.
+ If it rains, we take the bus.
- If it will rain, we take the bus.
Mit when geht es auch, wenn es regelmäßig passiert.
+ When I get home, I feed the cat.
Tipps und Bitten: if + Present Simple, Befehlsform.
+ If you need help, call me.
Komma nur, wenn der if-Teil vorne steht.
+ I can't sleep if I drink coffee.
! wenn (falls) = if, wenn (sobald, jedes Mal) = when, als (früher) = when.`,
items:[
{id:"a2-if:0",m:"If it ___, we stay at home.",o:["rains","will rain","rain","is rain"],w:["","Im if-Teil kein will.","it braucht -s: rains.","rain ist hier das Verb: it rains."],de:"Wenn es regnet, bleiben wir zu Hause."},
{id:"a2-if:1",m:"___ you have a question, ask me.",o:["If","Then","While","So"],w:["","then heißt dann.","while heißt während.","so heißt also."],de:"Wenn du eine Frage hast, frag mich."},
{id:"a2-if:2",m:"___ I was a child, I had a dog.",o:["When","If","As soon","Then"],w:["","if = falls. Du warst sicher ein Kind: when.","as soon braucht noch ein as.","then heißt dann."],de:"Als ich ein Kind war, hatte ich einen Hund."},
{id:"a2-if:3",m:"If you mix blue and yellow, you ___ green.",o:["get","will getting","got","getting"],w:["","will steht nie mit -ing.","Eine Tatsache steht im Present Simple.","Es fehlt ein Hilfsverb, und es ist eine Tatsache: get."],de:"Wenn man Blau und Gelb mischt, bekommt man Grün."},
{id:"a2-if:4",m:"If he ___ tired, he gets angry.",o:["is","will be","be","are"],w:["","Im if-Teil kein will.","he braucht is.","are passt zu you, we, they."],de:"Wenn er müde ist, wird er wütend."},
{id:"a2-if:5",g:"If she ___ (not/sleep) well, she gets a headache.",a:["doesn't sleep","does not sleep"],tr:[["^don't sleep$","she braucht doesn't."],["^won't sleep$","Im if-Teil kein will."],["^doesn't sleeps$","Nach doesn't steht die Grundform."]]},
{id:"a2-if:6",g:"___ I get up, I always open the window. (jedes Mal, wenn)",a:["when","whenever","if"],tr:[["^then$","then = dann. Jedes Mal, wenn = when."]]},
{id:"a2-if:7",s:"Call me if you need help",de:"Ruf mich an, wenn du Hilfe brauchst.",alt:["If you need help call me"]},
{id:"a2-if:8",e:"When he drinks coffee, he can't to sleep.",x:6,f:"–",why:"Nach can't steht die Grundform ohne to: he can't sleep."},
{id:"a2-if:9",t:"Wenn ich müde bin, trinke ich Kaffee.",a:["If I am tired, I drink coffee","When I am tired, I drink coffee","I drink coffee when I am tired","I drink coffee if I am tired"],tr:[["drink i coffee","Im Englischen bleibt das Subjekt vor dem Verb: I drink."],["will be","Im if-Teil kein will."]]}
]}
]});
