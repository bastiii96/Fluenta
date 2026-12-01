/* Grammatik A1 – Ergänzung (Lernpfad 2.0) */
Fluenta.pack({
id: "grammar-a1-plus", title: "Grammatik A1 Ergänzung",
topics: [
{id:"a1-num", lv:"A1", title:"Zahlen, Uhrzeit und Datum",
tip:"Uhrzeit: half past six = halb sieben (nicht halb sechs!). Datum: on 3rd May, in May, at 7 o'clock.",
rule:`Zahlen ab 13 enden auf -teen, Zehner auf -ty. Die Betonung hört man: thirTEEN, aber THIRty.
+ 13 thirteen, 30 thirty
+ 15 fifteen, 50 fifty
- fourty (richtig: forty, ohne u)
Uhrzeit: past = nach, to = vor. half past = halb nach.
+ 6:30 half past six
- 6:30 half seven (das ist britisch umgangssprachlich und verwirrt Deutsche, besser half past six)
+ 7:15 quarter past seven, 7:45 quarter to eight
Datum: Ordnungszahl mit th, aber 1st, 2nd, 3rd. Man sagt the third of May.
+ My birthday is on 3rd May.
+ in May, in 2025, on Monday, at 8 o'clock
! Jahreszahlen in Paaren: 1998 = nineteen ninety-eight, 2025 = twenty twenty-five.`,
items:[
{id:"a1-num:0",m:"It's 6:30. It's ___.",o:["half past six","half six past","half to seven","half seven"],w:["","Falsche Reihenfolge. Richtig: half past six.","half to gibt es nicht.","Deutsch halb sieben = 6:30, aber half seven heißt britisch 7:30 umgangssprachlich. Sicher ist half past six."],de:"Es ist halb sieben."},
{id:"a1-num:1",m:"It's 7:45. It's quarter ___ eight.",o:["to","past","before","for"],w:["","past = nach. 7:45 ist vor acht: quarter to eight.","before ist bei Uhrzeiten unüblich.","for passt hier nicht."],de:"Es ist Viertel vor acht."},
{id:"a1-num:2",m:"My birthday is ___ 12th June.",o:["on","in","at","at the"],w:["","in steht bei Monaten ohne Tag (in June). Mit Tag: on.","at steht bei Uhrzeiten.","at passt nicht vor Datum."],de:"Mein Geburtstag ist am 12. Juni."},
{id:"a1-num:3",m:"There are ___ days in a week.",o:["seven","seventh","sevens","the seven"],w:["","seventh ist die Ordnungszahl (der siebte).","Zahlen bekommen kein -s.","Kein Artikel vor der Zahl."],de:"Eine Woche hat sieben Tage."},
{id:"a1-num:4",m:"She is ___ years old.",o:["forty","fourty","fourteeny","for ty"],w:["","fourty ist der häufigste Rechtschreibfehler: forty ohne u.","Das Wort gibt es nicht.","Ein Wort: forty."],de:"Sie ist vierzig Jahre alt."},
{id:"a1-num:5",g:"The meeting is ___ 9 o'clock. (Präposition)",a:["at"],tr:[["^um$","Deutsch um = Englisch at bei Uhrzeiten."],["^on$","on steht bei Tagen und Datum. Uhrzeit: at."],["^in$","in steht bei Monaten und Jahren. Uhrzeit: at."]]},
{id:"a1-num:6",g:"Today is the ___ of March. (3.)",a:["third","3rd"],tr:[["^three$","Datum mit Ordnungszahl: third (3rd)."],["^thrid$","Buchstabendreher: third."]]},
{id:"a1-num:7",s:"The train leaves at quarter past ten",de:"Der Zug fährt um Viertel nach zehn."},
{id:"a1-num:8",e:"I was born on 1990.",x:3,f:"in",why:"Bei Jahreszahlen steht in: I was born in 1990."},
{id:"a1-num:9",t:"Wie spät ist es?",a:["What time is it","What's the time","What is the time"],tr:[["how late","Wörtlich übersetzt. Englisch fragt: What time is it?"]]}
]},
{id:"a1-have", lv:"A1", title:"have und have got",
tip:"Besitz: I have a car oder I've got a car. Bei he/she/it: has / has got.",
rule:`have bedeutet haben. Bei he, she, it heißt es has.
+ I have two children.
+ She has a dog.
- She have a dog.
Britisch sagt man oft have got. Gleiche Bedeutung.
+ I've got a new phone.
+ He's got blue eyes.
Fragen und Verneinung mit have: do/does. Mit have got: have/has selbst.
+ Do you have a pen? / Have you got a pen?
+ She doesn't have a car. / She hasn't got a car.
- Does she has a car?
! Nach does/doesn't immer have, nie has.`,
items:[
{id:"a1-have:0",m:"My brother ___ two cats.",o:["has","have","haves","is having"],w:["","he/she/it braucht has.","haves gibt es nicht.","Besitz steht nicht in der -ing-Form."],de:"Mein Bruder hat zwei Katzen."},
{id:"a1-have:1",m:"___ you got a minute?",o:["Have","Do","Has","Are"],w:["","Bei have got bildet have selbst die Frage. Do passt nur zu have ohne got: Do you have a minute?","you braucht have, nicht has.","are ist eine Form von be."],de:"Hast du eine Minute?"},
{id:"a1-have:2",m:"Does she ___ a car?",o:["have","has","got","haves"],w:["","Nach does steht die Grundform: have.","Nach does nie has. Das -s steckt schon in does.","got allein bildet keine Frage mit does."],de:"Hat sie ein Auto?"},
{id:"a1-have:3",m:"We ___ got any milk.",o:["haven't","don't","hasn't","aren't"],w:["","don't passt zu have ohne got: We don't have any milk.","we braucht haven't, nicht hasn't.","aren't ist be."],de:"Wir haben keine Milch."},
{id:"a1-have:4",m:"I ___ a headache.",o:["have","am","has","have a"],w:["","Deutsch: Ich habe Kopfschmerzen. Englisch auch have, nicht be.","I braucht have.","Doppelter Artikel."],de:"Ich habe Kopfschmerzen."},
{id:"a1-have:5",g:"He ___ (have) a big family.",a:["has","has got","'s got"],tr:[["^have$","he/she/it: has."],["^haves$","Unregelmäßig: has."]]},
{id:"a1-have:6",g:"They ___ (not have) a garden.",a:["don't have","do not have","haven't got","have not got"],tr:[["^hasn't","they braucht haven't."],["^doesn't","they braucht don't."],["^have not$","Ohne got braucht die Verneinung do: don't have."]]},
{id:"a1-have:7",s:"Have you got any brothers or sisters",de:"Hast du Geschwister?"},
{id:"a1-have:8",e:"She don't have time today.",x:1,f:"doesn't",why:"she/he/it: doesn't have."},
{id:"a1-have:9",t:"Ich habe eine Frage.",a:["I have a question","I've got a question","I have got a question"]}
]},
{id:"a1-was", lv:"A1", title:"was und were",
tip:"Vergangenheit von be: I/he/she/it was, you/we/they were.",
rule:`was steht bei I, he, she, it. were steht bei you, we, they.
+ I was at home yesterday.
+ They were in London last week.
- We was tired.
Fragen: was/were nach vorne. Verneinung: wasn't / weren't.
+ Were you at work on Monday?
+ It wasn't expensive.
- Did you be at home?
! Bei be nie did benutzen: Were you ...? statt Did you be ...?`,
items:[
{id:"a1-was:0",m:"We ___ very tired after the trip.",o:["were","was","are been","did"],w:["","we braucht were.","are been gibt es nicht.","did ist ein Hilfsverb und passt nicht zu tired."],de:"Wir waren nach der Reise sehr müde."},
{id:"a1-was:1",m:"___ you at the party last night?",o:["Were","Did","Was","Do"],w:["","Bei be keine did-Frage. Richtig: Were you ...?","you braucht were.","Gegenwart passt nicht zu last night."],de:"Warst du gestern Abend auf der Party?"},
{id:"a1-was:2",m:"The film ___ very good.",o:["wasn't","weren't","didn't","isn't been"],w:["","film = it, also wasn't.","Bei be keine did-Verneinung.","Die Form gibt es nicht."],de:"Der Film war nicht sehr gut."},
{id:"a1-was:3",m:"Where ___ your parents born?",o:["were","was","did","are"],w:["","parents = they, also were.","Bei born steht be, nicht did.","Geboren ist man in der Vergangenheit: were."],de:"Wo sind deine Eltern geboren?"},
{id:"a1-was:4",g:"I ___ (be) ill last week.",a:["was"],tr:[["^were$","I braucht was."],["^am$","last week = Vergangenheit."]]},
{id:"a1-was:5",g:"___ it cold in Scotland? (be, Frage)",a:["was","is"],tr:[["^did$","Bei be keine did-Frage."],["^were$","it braucht was."]]},
{id:"a1-was:6",s:"Where were you yesterday afternoon",de:"Wo warst du gestern Nachmittag?"},
{id:"a1-was:7",e:"They was at the cinema on Friday.",x:1,f:"were",why:"they braucht were."},
{id:"a1-was:8",t:"Ich war gestern nicht zu Hause.",a:["I wasn't at home yesterday","I was not at home yesterday","I wasn't home yesterday","Yesterday I wasn't at home","Yesterday I was not at home"]}
]},
{id:"a1-this", lv:"A1", title:"this, that, these, those",
tip:"Nah: this (eins) / these (mehrere). Weit: that (eins) / those (mehrere).",
rule:`this und these zeigen auf etwas in der Nähe. that und those auf etwas weiter weg.
+ This is my phone. (hier in meiner Hand)
+ That house is old. (dort drüben)
Für mehrere Dinge: these und those.
+ These shoes are new.
+ Those people are my neighbours.
- This shoes are new.
! Am Telefon: This is Anna. (Hier ist Anna.) Nicht: Here is Anna.`,
items:[
{id:"a1-this:0",m:"___ apples are delicious. (hier in meiner Hand)",o:["These","This","Those","That"],w:["","this steht nur bei einem Ding.","those = weiter weg.","that = ein Ding, weiter weg."],de:"Diese Äpfel sind köstlich."},
{id:"a1-this:1",m:"Look at ___ mountains over there!",o:["those","these","this","that"],w:["","these = in der Nähe. over there = weit weg: those.","this = eins, nah.","that ist Singular."],de:"Schau dir die Berge dort drüben an!"},
{id:"a1-this:2",m:"Hello, ___ is Tom. Can I speak to Sarah?",o:["this","here","it's me","these"],w:["","Am Telefon stellt man sich mit This is ... vor. Here is ist Deutsch gedacht.","it's me sagt man, wenn der andere einen schon kennt, nicht mit Namen.","these ist Plural."],de:"Hallo, hier ist Tom. Kann ich Sarah sprechen?"},
{id:"a1-this:3",m:"Is ___ your bag on the chair over there?",o:["that","this","these","those"],w:["","this = nah.","these = mehrere, nah.","those ist Plural."],de:"Ist das deine Tasche dort auf dem Stuhl?"},
{id:"a1-this:4",g:"I like ___ jeans. (diese hier)",a:["these"],tr:[["^this$","jeans ist im Englischen immer Plural: these jeans."]]},
{id:"a1-this:5",g:"___ was a great day! (Rückblick: das)",a:["that","it"],tr:[["^this$","Rückblickend auf etwas Abgeschlossenes sagt man meist That was ..."]]},
{id:"a1-this:6",s:"Are these your keys",de:"Sind das deine Schlüssel?"},
{id:"a1-this:7",e:"This trousers are too long.",x:0,f:"These",why:"trousers ist immer Plural: These trousers."},
{id:"a1-this:8",t:"Diese Schuhe sind zu klein.",a:["These shoes are too small","Those shoes are too small"]}
]},
{id:"a1-imp", lv:"A1", title:"Aufforderungen und Let's",
tip:"Aufforderung = Grundform ohne you: Sit down. Verbot: Don't + Verb. Vorschlag: Let's + Verb.",
rule:`Für Bitten und Anweisungen nimmt man die Grundform, ohne Subjekt.
+ Open the window, please.
+ Turn left at the station.
Verneint mit Don't.
+ Don't worry.
- Not worry.
Vorschläge für uns: Let's + Grundform.
+ Let's go to the beach.
- Let's to go to the beach.
! please macht es höflich. Noch höflicher: Could you open the window, please?`,
items:[
{id:"a1-imp:0",m:"___ late tomorrow, please.",o:["Don't be","Not be","Be not","Don't being"],w:["","not allein bildet keine Aufforderung.","Altertümlich, heute nicht mehr üblich.","Nach Don't die Grundform, nicht -ing."],de:"Komm morgen bitte nicht zu spät."},
{id:"a1-imp:1",m:"Let's ___ a taxi.",o:["take","to take","taking","takes"],w:["","Kein to nach Let's.","Keine -ing-Form nach Let's.","Kein -s nach Let's."],de:"Lass uns ein Taxi nehmen."},
{id:"a1-imp:2",m:"___ the second street on the right.",o:["Take","You take please","Taking","To take"],w:["","Klingt unnatürlich. Einfach: Take ...","-ing am Anfang ist keine Anweisung.","to take ist keine Aufforderung."],de:"Nehmen Sie die zweite Straße rechts."},
{id:"a1-imp:3",m:"It's cold. ___ close the window?",o:["Could you","Do you","Let's you","Please you"],w:["","Do you close the window? fragt nach einer Gewohnheit.","Let's you gibt es nicht.","Please steht nicht vor you."],de:"Es ist kalt. Könntest du das Fenster schließen?"},
{id:"a1-imp:4",g:"___ worry, everything is fine. (nicht)",a:["don't","do not"],tr:[["^not$","Verbot immer mit Don't."],["^no$","Verbot immer mit Don't."]]},
{id:"a1-imp:5",g:"___ have a break. (Vorschlag: Lass uns)",a:["let's","let us"],tr:[["^lets$","Mit Apostroph: Let's."]]},
{id:"a1-imp:6",s:"Please don't park in front of the garage",de:"Bitte nicht vor der Garage parken."},
{id:"a1-imp:7",e:"Let's to meet at the station.",x:1,f:"–",why:"Nach Let's steht kein to: Let's meet at the station."},
{id:"a1-imp:8",t:"Lass uns morgen anfangen.",a:["Let's start tomorrow","Let us start tomorrow","Let's begin tomorrow","Let us begin tomorrow"],tr:[["let's to","Nach Let's kein to."]]}
]}
]
});
