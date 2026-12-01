/* Grammatik B1 */
Fluenta.pack({
id: "grammar-b1", title: "Grammatik B1",
topics: [
{id:"b1-pp", lv:"B1", title:"Present Perfect oder Past Simple",
tip:"Zeitpunkt in der Vergangenheit genannt → Past Simple. Bis jetzt / Ergebnis zählt → Present Perfect.",
rule:`Present Perfect = have/has + 3. Form
Für: Erfahrung ohne Zeitpunkt, Ergebnis ist jetzt wichtig, Zeitraum bis jetzt.
+ I have lived here since 2019. (seit 2019 bis heute)
- I live here since 2019.
+ Have you ever been to Japan?
+ She hasn't called yet.
since = seit + Zeitpunkt (since Monday, since 2019)
for = seit + Zeitraum (for three years, for two weeks)
- since three years
Past Simple, sobald ein abgeschlossener Zeitpunkt genannt ist (yesterday, last year, in 2020, when ...).
! Deutsche Falle: seit + Präsens. Für seit bis heute braucht Englisch das Present Perfect.`,
items:[
{id:"b1-pp:0",m:"I ___ here since 2019.",o:["have lived","live","lived","am living"],w:["","Deutsch: Ich wohne seit 2019 hier. Englisch: seit bis heute = Present Perfect.","lived heißt, es ist vorbei. Du wohnst aber noch dort.","seit bis heute verlangt Present Perfect, nicht Present Continuous."],de:"Ich wohne seit 2019 hier."},
{id:"b1-pp:1",m:"We have known each other ___ ten years.",o:["for","since","from","ago"],w:["","since steht mit einem Zeitpunkt (since 2015). Ein Zeitraum bekommt for.","from braucht ein to/until.","ago gehört zum Past Simple (ten years ago)."],de:"Wir kennen uns seit zehn Jahren."},
{id:"b1-pp:2",m:"___ you ever ___ to the USA?",o:["Have / been","Did / go","Were / been","Have / went"],w:["","Mit ever (jemals) ohne Zeitpunkt: Present Perfect.","Were und been passen nicht zusammen.","Nach have die 3. Form: been, nicht went."],de:"Warst du schon mal in den USA?"},
{id:"b1-pp:3",m:"My sister hasn't replied ___.",o:["yet","already","still","since"],w:["","already steht in bejahten Sätzen. Verneint: yet am Satzende.","still steht vor dem Verb: still hasn't replied.","since braucht einen Zeitpunkt dahinter."],de:"Meine Schwester hat noch nicht geantwortet."},
{id:"b1-pp:4",m:"I ___ him last week.",o:["met","have met","have meet","meet"],w:["","last week ist ein abgeschlossener Zeitpunkt: Past Simple.","Die 3. Form von meet ist met, und last week verlangt sowieso Past Simple.","Vergangenheit nötig."],de:"Ich habe ihn letzte Woche getroffen."},
{id:"b1-pp:5",g:"She ___ (be) in hospital for two weeks. She's still there.",a:["has been","'s been"],tr:[["^is$","Zeitraum bis jetzt (for two weeks, still there): has been."],["^was$","Sie ist noch dort, also nicht was, sondern has been."]]},
{id:"b1-pp:6",s:"Have you already booked the hotel",de:"Hast du das Hotel schon gebucht?"},
{id:"b1-pp:7",e:"I know her since we were children.",x:1,f:"have known",why:"seit bis heute braucht Present Perfect: I have known her since we were children."},
{id:"b1-pp:8",t:"Ich wohne seit drei Jahren in München.",a:["I have lived in Munich for three years","I've lived in Munich for three years","I have been living in Munich for three years","I've been living in Munich for three years","I have lived in Munich for 3 years","I've lived in Munich for 3 years"],tr:[["since three|since 3","Ein Zeitraum bekommt for, nicht since: for three years."],["^i live|^i am living|^i'm living","seit bis heute: Present Perfect, I have lived."]]}
]},

{id:"b1-cond1", lv:"B1", title:"if-Sätze Typ 1",
tip:"Im if-Teil kein will: If it rains, we will stay at home.",
rule:`Typ 1: reale Möglichkeit in der Zukunft.
if + Present Simple, will + Grundform
+ If it rains tomorrow, we will stay at home.
- If it will rain tomorrow, ...
Das gilt auch nach when, as soon as, before, after, until, unless.
+ I'll call you as soon as I arrive.
- as soon as I will arrive
unless = wenn nicht / es sei denn
+ We'll be late unless we leave now.
Steht der if-Teil vorne, folgt ein Komma.`,
items:[
{id:"b1-cond1:0",m:"If the weather ___ nice, we will have a barbecue.",o:["is","will be","was","would be"],w:["","Im if-Teil steht kein will. will nur im Hauptsatz.","was wäre Typ 2 (unwahrscheinlich) und passt nicht zu will.","would gehört zu Typ 2 und nie in den if-Teil."],de:"Wenn das Wetter schön ist, grillen wir."},
{id:"b1-cond1:1",m:"If you send me the address, I ___ you there.",o:["will meet","meet","would meet","meeting"],w:["","Der Hauptsatz von Typ 1 braucht will.","would gehört zu Typ 2 (if you sent ...).","Unvollständige Verbform."],de:"Wenn du mir die Adresse schickst, treffe ich dich dort."},
{id:"b1-cond1:2",m:"I'll call you as soon as I ___.",o:["arrive","will arrive","am arrive","arriving"],w:["","Nach as soon as wie nach if: kein will.","am arrive gibt es nicht.","Unvollständige Verbform."],de:"Ich rufe dich an, sobald ich ankomme."},
{id:"b1-cond1:3",m:"We'll miss the train ___ we hurry.",o:["unless","if","when","until not"],w:["","if ergibt keinen Sinn: Wir verpassen den Zug, wenn wir uns beeilen. unless = wenn nicht.","when verändert den Sinn.","until not gibt es so nicht."],de:"Wir verpassen den Zug, wenn wir uns nicht beeilen."},
{id:"b1-cond1:4",g:"If it ___ (rain) tomorrow, we will stay at home.",a:["rains"],tr:[["will rain","Im if-Teil kein will: If it rains."],["^rain$","it = er/sie/es: rains."]]},
{id:"b1-cond1:5",s:"If you need help just let me know",alt:["Just let me know if you need help"],de:"Wenn du Hilfe brauchst, sag einfach Bescheid."},
{id:"b1-cond1:6",e:"If my parents will visit us, we will cook together.",x:3,f:"–",why:"Im if-Teil kein will: If my parents visit us, ..."},
{id:"b1-cond1:7",t:"Wenn ich Zeit habe, rufe ich dich an.",a:["If I have time, I will call you","If I have time, I'll call you","If I have time I will call you","If I have time I'll call you","I will call you if I have time","I'll call you if I have time","If I have the time, I'll call you"],tr:[["will have time","Im if-Teil kein will: If I have time."],["i call you","Im Hauptsatz Zukunft mit will: I'll call you."]]}
]},

{id:"b1-gerinf", lv:"B1", title:"-ing oder to + Verb",
tip:"Nach Präpositionen immer -ing. look forward to / get used to + -ing.",
rule:`Nach diesen Verben -ing: enjoy, avoid, finish, suggest, mind, consider, keep, risk, can't stand
+ I enjoy cooking.
Nach diesen to + Verb: want, decide, plan, hope, agree, offer, refuse, need, manage, learn, would like
+ We decided to stay at home.
Nach Präpositionen immer -ing.
+ interested in learning, good at cooking, before leaving, thanks for coming
Falle: to als Präposition.
+ I look forward to seeing you.
- I look forward to see you.
+ I'm getting used to getting up early.`,
items:[
{id:"b1-gerinf:0",m:"I look forward to ___ you.",o:["seeing","see","saw","be seeing"],w:["","to ist hier eine Präposition (sich freuen auf). Danach -ing.","Vergangenheit passt nicht.","Nach look forward to die -ing-Form."],de:"Ich freue mich darauf, dich zu sehen."},
{id:"b1-gerinf:1",m:"We decided ___ at home.",o:["to stay","staying","stay","for staying"],w:["","decide + to + Verb.","Nach decide steht to, nicht die Grundform allein.","decide for passt hier nicht."],de:"Wir haben beschlossen, zu Hause zu bleiben."},
{id:"b1-gerinf:2",m:"Would you mind ___ the window?",o:["opening","to open","open","opened"],w:["","mind + -ing.","Nach mind kein to.","Nach mind keine Vergangenheit."],de:"Würde es dir etwas ausmachen, das Fenster zu öffnen?"},
{id:"b1-gerinf:3",m:"She is good at ___ things.",o:["explaining","explain","to explain","explained"],w:["","Nach einer Präposition (at) immer -ing.","Nach at kein to.","Vergangenheit passt nicht."],de:"Sie kann gut Dinge erklären."},
{id:"b1-gerinf:4",m:"I want ___ my English.",o:["to improve","improving","improve","for improving"],w:["","want + to + Verb.","Nach want kein -ing.","Nach want braucht es to."],de:"Ich will mein Englisch verbessern."},
{id:"b1-gerinf:5",g:"I suggest ___ (meet) on Monday.",a:["meeting"],tr:[["to meet","suggest + -ing (oder suggest that we meet)."]]},
{id:"b1-gerinf:6",g:"I'm getting used to ___ (get) up early.",a:["getting"],tr:[["^get$","get used to + -ing: getting."]]},
{id:"b1-gerinf:7",s:"Thank you for coming to my party",de:"Danke, dass du zu meiner Party gekommen bist."},
{id:"b1-gerinf:8",e:"I look forward to see you.",x:4,f:"seeing",why:"to ist hier eine Präposition (sich freuen auf). Danach -ing: look forward to seeing."},
{id:"b1-gerinf:9",t:"Ich habe aufgehört zu rauchen.",a:["I have stopped smoking","I've stopped smoking","I stopped smoking","I have given up smoking","I've given up smoking","I gave up smoking","I quit smoking","I have quit smoking","I've quit smoking"],tr:[["stopped to smoke","stop to smoke heißt anhalten, um zu rauchen. Aufhören mit: stop smoking."]]}
]},

{id:"b1-passive", lv:"B1", title:"Passiv",
tip:"be + 3. Form. Wer es tut: by. Im Fokus steht die Sache.",
rule:`Passiv = Form von be + 3. Form (Partizip)
+ English is spoken in many countries. (Präsens)
+ The package was delivered yesterday. (Vergangenheit)
+ The road will be closed on Monday. (Zukunft)
+ The tickets have been sold. (Present Perfect)
Wer es getan hat: by. The book was written by a teacher.
! Deutsches werden ≠ englisches will. Es wird gebaut = It is (being) built.
Manche Verben haben kein Passiv: arrive, happen, die.
- The package was arrived.
+ The package arrived.`,
items:[
{id:"b1-passive:0",m:"The package ___ yesterday.",o:["was delivered","delivered","is delivered","has delivered"],w:["","Das Paket liefert nicht selbst. Es wird geliefert: Passiv.","yesterday ist Vergangenheit, kein Präsens.","Aktiv-Form, das Paket liefert aber nichts."],de:"Das Paket wurde gestern geliefert."},
{id:"b1-passive:1",m:"English ___ in many countries.",o:["is spoken","speaks","is speaking","is speak"],w:["","Die Sprache spricht nicht selbst: Passiv.","Es ist eine allgemeine Tatsache, kein laufender Vorgang.","Nach is braucht das Passiv die 3. Form: spoken."],de:"Englisch wird in vielen Ländern gesprochen."},
{id:"b1-passive:2",m:"The train ___ just arrived.",o:["has","has been","was been","is"],w:["","arrive hat kein Passiv.","was been gibt es nicht.","is arrived ist kein korrektes Englisch."],de:"Der Zug ist gerade angekommen."},
{id:"b1-passive:3",m:"The new bridge ___ next year.",o:["will be built","will build","is build","builds"],w:["","Die Brücke baut nicht selbst: will be built.","3. Form fehlt: built.","Aktiv passt nicht."],de:"Die neue Brücke wird nächstes Jahr gebaut."},
{id:"b1-passive:4",g:"This house ___ (build) in 1920.",a:["was built"],tr:[["was build\\b","3. Form von build: built."],["^built$","Passiv braucht was: was built."],["is built","1920 ist Vergangenheit: was built."]]},
{id:"b1-passive:5",s:"The tickets have already been sold",de:"Die Karten sind schon verkauft."},
{id:"b1-passive:6",e:"The accident was happened at night.",x:2,f:"–",why:"happen hat kein Passiv. Richtig: The accident happened at night."},
{id:"b1-passive:7",t:"Das Frühstück ist im Preis inbegriffen.",a:["Breakfast is included in the price","The breakfast is included in the price","Breakfast is included"],tr:[["contained","inbegriffen = included, nicht contained."],["breakfast includes","Das Frühstück ist inbegriffen = Passiv: is included."]]}
]},

{id:"b1-rel", lv:"B1", title:"Relativsätze: who, which, that",
tip:"who für Personen, which für Sachen, that für beides (nicht nach Komma).",
rule:`who: Personen. which: Sachen und Tiere. that: beides (in notwendigen Relativsätzen).
+ The woman who lives next door ...
+ The phone which/that I bought ...
whose = dessen/deren: The man whose car was stolen ...
Bei Firmen gehen which, that und who.
Zusatzinfo mit Komma: dann kein that.
+ My boss, who lives in Berlin, ...
- My boss, that lives in Berlin, ...
Ist das Relativpronomen Objekt, kann man es weglassen.
+ The film (that) we saw was great.`,
items:[
{id:"b1-rel:0",m:"The woman ___ helped me was very kind.",o:["who","which","whose","what"],w:["","which steht für Sachen, nicht für Personen.","whose heißt dessen/deren.","what ist kein Relativpronomen."],de:"Die Frau, die mir geholfen hat, war sehr nett."},
{id:"b1-rel:1",m:"The phone ___ I bought last week is broken.",o:["that","who","whose","what"],w:["","who steht für Personen.","whose heißt dessen.","what ist kein Relativpronomen."],de:"Das Handy, das ich letzte Woche gekauft habe, ist kaputt."},
{id:"b1-rel:2",m:"My grandmother, ___ is 90, still drives.",o:["who","that","which","whose"],w:["","Nach Komma (Zusatzinfo) kein that.","Großmutter ist eine Person: who.","whose heißt deren."],de:"Meine Oma, die 90 ist, fährt noch Auto."},
{id:"b1-rel:3",m:"That's the man ___ dog bit me.",o:["whose","who's","who","which"],w:["","who's = who is.","Besitz (dessen Hund): whose.","which steht für Sachen."],de:"Das ist der Mann, dessen Hund mich gebissen hat."},
{id:"b1-rel:4",g:"This is the book ___ I told you about. (Sache)",a:["that","which",""],tr:[["\\bwho\\b","Ein Buch ist eine Sache: that oder which."],["\\bwhat\\b","what ist kein Relativpronomen: that oder which."]]},
{id:"b1-rel:5",s:"The man who called you is my uncle",de:"Der Mann, der dich angerufen hat, ist mein Onkel."},
{id:"b1-rel:6",e:"The woman which lives next door is a doctor.",x:2,f:"who",why:"Für Personen steht who (oder that). which nur für Sachen und Tiere."},
{id:"b1-rel:7",t:"Das ist das Restaurant, von dem ich dir erzählt habe.",a:["This is the restaurant I told you about","That is the restaurant I told you about","That's the restaurant I told you about","This is the restaurant that I told you about","That's the restaurant that I told you about","This is the restaurant which I told you about","That's the restaurant which I told you about","This is the restaurant about which I told you"],tr:[["from which","von dem (erzählen) = tell sb about sth: the restaurant I told you about."],["\\bwhat\\b","what ist kein Relativpronomen."]]}
]},

{id:"b1-adv", lv:"B1", title:"Adjektiv oder Adverb",
tip:"Wie jemand etwas tut: Adverb (-ly). good → well.",
rule:`Adjektiv beschreibt ein Nomen, Adverb beschreibt ein Verb.
+ She is a careful driver. (Adjektiv)
+ She drives carefully. (Adverb)
Im Deutschen sind beide oft gleich (gut, schnell). Im Englischen nicht.
- He speaks English very good.
+ He speaks English very well.
Gleiche Form bei: fast, hard, late, early. Achtung: hardly = kaum, lately = in letzter Zeit.
Nach be, look, seem, feel, sound, taste, smell steht das Adjektiv.
+ You look tired. That sounds good. It tastes great.`,
items:[
{id:"b1-adv:0",m:"She speaks English very ___.",o:["well","good","goodly","best"],w:["","Wie sie spricht: Adverb. Zu good gehört well.","goodly ist kein Adverb von good.","best ist Superlativ."],de:"Sie spricht sehr gut Englisch."},
{id:"b1-adv:1",m:"Please drive ___.",o:["carefully","careful","care","carefuly"],w:["","Wie man fährt: Adverb, careful + ly.","care ist ein Nomen.","Schreibweise: carefully mit ll."],de:"Bitte fahr vorsichtig."},
{id:"b1-adv:2",m:"That sounds ___!",o:["great","greatly","well done","greatful"],w:["","Nach sound steht das Adjektiv.","well done passt nicht nach sounds.","greatful gibt es nicht (grateful = dankbar)."],de:"Das klingt toll!"},
{id:"b1-adv:3",m:"He worked very ___ last year.",o:["hard","hardly","hardy","harder than"],w:["","hardly heißt kaum, also das Gegenteil.","hardy heißt robust.","than braucht einen Vergleich."],de:"Er hat letztes Jahr sehr hart gearbeitet."},
{id:"b1-adv:4",g:"The baby is sleeping. Please talk ___ (quiet).",a:["quietly"],tr:[["^quiet$","Wie man spricht: Adverb quietly."],["quitely","Schreibweise: quietly."]]},
{id:"b1-adv:5",s:"The soup tastes really good",de:"Die Suppe schmeckt wirklich gut."},
{id:"b1-adv:6",e:"Everything went perfect yesterday.",x:2,f:"perfectly",why:"went (ging) ist ein Verb. Es braucht das Adverb: perfectly."},
{id:"b1-adv:7",t:"Ich fühle mich heute nicht gut.",a:["I don't feel well today","I do not feel well today","I'm not feeling well today","I am not feeling well today","I don't feel good today","I'm not feeling good today"],tr:[["feel me","sich fühlen = feel, ohne me."],["feel not","Verneinung mit don't: I don't feel well."]]}
]},

{id:"b1-used", lv:"B1", title:"used to und be used to",
tip:"used to + Verb = früher. be/get used to + -ing = gewöhnt sein / sich gewöhnen.",
rule:`used to + Grundform: Was früher regelmäßig so war, heute nicht mehr.
+ I used to smoke. (Früher habe ich geraucht.)
+ Did you use to play football? (Frage: use ohne d)
+ We didn't use to have a car.
be used to + -ing / Nomen: an etwas gewöhnt sein.
+ I'm used to getting up early.
get used to + -ing / Nomen: sich an etwas gewöhnen.
+ I'm getting used to the cold weather.
- I'm used to get up early.
! Für Gewohnheiten heute nimmst du usually, nicht used to: I usually walk to work.`,
items:[
{id:"b1-used:0",m:"When I was a child, I ___ in the countryside.",o:["used to live","am used to living","use to live","used to living"],w:["","am used to living heißt bin gewöhnt. Hier geht es um früher.","Im Aussagesatz heißt es used to, mit d.","Nach used to (früher) die Grundform: used to live."],de:"Als Kind habe ich auf dem Land gewohnt."},
{id:"b1-used:1",m:"I've lived in England for years, so I'm used to ___ on the left.",o:["driving","drive","drove","have driven"],w:["","be used to + -ing.","Nach be used to kein Infinitiv.","Vergangenheit passt nicht."],de:"Ich bin daran gewöhnt, links zu fahren."},
{id:"b1-used:2",m:"___ you use to have long hair?",o:["Did","Do","Were","Have"],w:["","Es geht um früher: did, nicht do.","were passt nicht zu use.","have passt nicht. Frage zu used to: Did you use to ...?"],de:"Hattest du früher lange Haare?"},
{id:"b1-used:3",m:"I ___ to the new job yet.",o:["haven't got used","didn't use","am not used to","haven't used"],w:["","didn't use to heißt früher nicht. Hier geht es um sich (noch nicht) gewöhnen: get used to.","am not used to heißt bin nicht gewöhnt. Mit yet (noch nicht) passt der Vorgang des Gewöhnens: haven't got used to. Außerdem stünde to doppelt.","haven't used heißt nicht benutzt."],de:"Ich habe mich noch nicht an den neuen Job gewöhnt."},
{id:"b1-used:4",g:"We ___ (früher) go camping every summer.",a:["used to"],tr:[["use to","Im Aussagesatz: used to (mit d)."],["were used to","were used to heißt waren gewöhnt an. früher: used to."]]},
{id:"b1-used:5",s:"She used to work in a bank",de:"Sie hat früher in einer Bank gearbeitet."},
{id:"b1-used:6",e:"I am used to get up at six.",x:4,f:"getting",why:"be used to + -ing: I am used to getting up at six."},
{id:"b1-used:7",t:"Früher habe ich viel Sport gemacht.",a:["I used to do a lot of sport","I used to do a lot of sports","I used to play a lot of sport","I used to play a lot of sports","I used to exercise a lot","I used to do lots of sport"],tr:[["make (a lot of )?sport","Sport machen = do sport, nicht make sport."],["use to","Im Aussagesatz: used to."]]}
]},

{id:"b1-phrasal", lv:"B1", title:"Phrasal Verbs im Alltag",
tip:"Verb + Partikel ergibt eine neue Bedeutung. Pronomen stehen in der Mitte: turn it off.",
rule:`Phrasal Verbs bestehen aus Verb + Partikel (up, off, on, out, back ...). Die Bedeutung ist oft nicht wörtlich.
+ give up (aufgeben), look for (suchen), find out (herausfinden), turn on/off (an-/ausschalten)
+ pick up (abholen), get up (aufstehen), look after (sich kümmern um), run out of (ausgehen)
Bei trennbaren Phrasal Verbs steht ein Pronomen immer in der Mitte.
+ Turn off the light. / Turn the light off. / Turn it off.
- Turn off it.
! Lerne Phrasal Verbs immer mit Beispielsatz, nicht einzeln.`,
items:[
{id:"b1-phrasal:0",m:"Can you ___ the kids from school today?",o:["pick up","pick on","pick out","pick off"],w:["","pick on heißt jemanden schikanieren.","pick out heißt aussuchen.","pick off gibt es so nicht in dieser Bedeutung."],de:"Kannst du heute die Kinder von der Schule abholen?"},
{id:"b1-phrasal:1",m:"It's dark. Can you turn ___ on?",o:["the light","on the light it","it the light","light"],w:["","it und the light gleichzeitig geht nicht, und on steht doppelt.","it und the light gleichzeitig geht nicht.","light braucht hier einen Artikel: the light."],de:"Es ist dunkel. Kannst du das Licht anmachen?"},
{id:"b1-phrasal:2",m:"We've ___ milk. Can you buy some?",o:["run out of","run away from","run into","run over"],w:["","run away from heißt weglaufen vor.","run into heißt zufällig treffen oder dagegenfahren.","run over heißt überfahren."],de:"Wir haben keine Milch mehr. Kannst du welche kaufen?"},
{id:"b1-phrasal:3",m:"Don't ___! You can do it.",o:["give up","give in","give out","give back"],w:["","give in heißt nachgeben.","give out heißt verteilen.","give back heißt zurückgeben."],de:"Gib nicht auf! Du schaffst das."},
{id:"b1-phrasal:4",g:"I need to find ___ when the shop opens.",a:["out"],tr:[["^about$","herausfinden = find out."]]},
{id:"b1-phrasal:5",s:"Could you look after my cat next week",de:"Könntest du nächste Woche auf meine Katze aufpassen?"},
{id:"b1-phrasal:6",e:"I'm looking at my keys, I can't find them.",x:2,f:"for",why:"suchen = look for. look at heißt anschauen."},
{id:"b1-phrasal:7",t:"Ich suche meine Schlüssel.",a:["I'm looking for my keys","I am looking for my keys"],tr:[["^i look for","Gerade jetzt: I'm looking for."],["search my keys","suchen nach = look for. search ohne for heißt durchsuchen."]]}
]}
]
});
