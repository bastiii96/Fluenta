/* Grammatik A1 – Format siehe INHALTE-FORMAT.md
   m = Lücke mit Auswahl (erste Option richtig, w = Erklärung je Option)
   g = Lücke tippen (a = akzeptierte Antworten, tr = typische Fehler [Regex, Erklärung])
   s = Satz bauen (Wörter ordnen), e = Fehler finden (x = Wortindex ab 0, f = Korrektur, why = Erklärung)
   t = Übersetzen (a = akzeptierte Übersetzungen, tr = typische Fehler) */
Fluenta.pack({
id: "grammar-a1", title: "Grammatik A1",
topics: [
{id:"a1-be", lv:"A1", title:"to be: am, is, are",
tip:"I am, he/she/it is, we/you/they are. Frage: Verb nach vorne, ohne do.",
rule:`Das Verb to be (sein) hat im Präsens drei Formen.
+ I am (I'm) tired.
+ She is (she's) a nurse.
+ We are (we're) ready.
Frage: Die Form von to be rückt vor das Subjekt. Kein do!
+ Are you at home?
- Do you are at home?
Verneinung: not dahinter.
+ They are not (aren't) here.
! Alter wird mit to be ausgedrückt: I am 30 (years old). Nicht: I have 30 years.`,
items:[
{id:"a1-be:0",m:"My brother ___ a nurse.",o:["is","are","am","be"],w:["","are gehört zu we/you/they. My brother = he, also is.","am gibt es nur mit I.","be ist die Grundform. Im Satz brauchst du eine gebeugte Form."],de:"Mein Bruder ist Krankenpfleger."},
{id:"a1-be:1",m:"___ you from Germany?",o:["Are","Do","Is","Have"],w:["","Bei to be gibt es keine Frage mit do. Richtig: Are you ...?","is passt zu he/she/it, nicht zu you.","Herkunft wird mit to be ausgedrückt, nicht mit have."],de:"Kommst du aus Deutschland?"},
{id:"a1-be:2",m:"I ___ 35 years old.",o:["am","have","is","are"],w:["","Alter geht im Englischen mit to be: I am 35. Mit have wäre es wörtlich übersetzt.","is gehört zu he/she/it.","are gehört zu we/you/they."],de:"Ich bin 35 Jahre alt."},
{id:"a1-be:3",m:"They ___ not at home today.",o:["are","is","do","am"],w:["","is passt nur zu he/she/it.","to be wird ohne do verneint: they are not.","am gibt es nur mit I."],de:"Sie sind heute nicht zu Hause."},
{id:"a1-be:4",m:"How old ___ your children?",o:["are","is","have","do"],w:["","your children ist Mehrzahl, also is falsch: are.","Alter mit to be, nicht mit have.","Bei to be keine Frage mit do."],de:"Wie alt sind deine Kinder?"},
{id:"a1-be:5",g:"She ___ (not / be) happy with the result.",a:["is not","isn't"],tr:[["\\bnot is\\b","not steht nach der Form von to be: she is not."],["\\bdon'?t\\b|\\bdoesn'?t\\b|\\bdo not\\b|\\bdoes not\\b","to be wird ohne do verneint: she isn't."],["^are not$|^aren'?t$","she = er/sie/es, also is not, nicht are not."]]},
{id:"a1-be:6",s:"Are your parents at home today",de:"Sind deine Eltern heute zu Hause?"},
{id:"a1-be:7",e:"We is very tired today.",x:1,f:"are",why:"Zu we gehört are. is steht nur bei he/she/it."},
{id:"a1-be:8",t:"Ich bin 40 Jahre alt.",a:["I am 40 years old","I'm 40 years old","I am 40","I'm 40","I am forty years old","I'm forty years old","I am forty","I'm forty"],tr:[["\\bhave\\b","Alter wird mit to be ausgedrückt: I am 40 (years old), nicht I have."],["\\byears\\b(?!.*old)","Entweder I am 40 oder I am 40 years old. years allein ohne old ist unvollständig."]]}
]},

{id:"a1-ps", lv:"A1", title:"Present Simple",
tip:"Bei he/she/it das -s nicht vergessen. Fragen und Verneinung mit do/does.",
rule:`Für Gewohnheiten, Fakten und Fahrpläne nimmst du das Present Simple.
+ I work in Munich.
+ She works in Munich.
- She work in Munich.
he/she/it bekommt ein -s: go → goes, have → has, watch → watches, study → studies.
Frage und Verneinung brauchen do/does. Das Verb bleibt dann in der Grundform.
+ Does he work here?
- Does he works here?
+ He doesn't like coffee.
! Das -s wandert zu does. Nach does/doesn't steht nie ein -s am Verb.`,
items:[
{id:"a1-ps:0",m:"My sister ___ to work by bike.",o:["goes","go","going","is go"],w:["","my sister = she, also braucht das Verb ein -s: goes.","going allein ist keine vollständige Verbform.","is go gibt es nicht. Entweder goes oder is going."],de:"Meine Schwester fährt mit dem Rad zur Arbeit."},
{id:"a1-ps:1",m:"___ your husband speak English?",o:["Does","Do","Is","Has"],w:["","your husband = he, also does, nicht do.","Bei normalen Verben (speak) wird die Frage mit do/does gebildet, nicht mit is.","has ist hier kein Hilfsverb für Fragen."],de:"Spricht dein Mann Englisch?"},
{id:"a1-ps:2",m:"She doesn't ___ meat.",o:["eat","eats","eating","ate"],w:["","Nach doesn't steht die Grundform. Das -s steckt schon in does.","Nach doesn't kommt keine -ing-Form.","Nach doesn't kommt die Grundform, keine Vergangenheit."],de:"Sie isst kein Fleisch."},
{id:"a1-ps:3",m:"The shop ___ at 9 a.m.",o:["opens","open","opening","is opens"],w:["","the shop = it, also open + s: opens.","-ing allein ist keine vollständige Verbform.","is und opens zusammen sind zwei Verbformen. Entweder opens oder is open."],de:"Der Laden öffnet um 9 Uhr."},
{id:"a1-ps:4",g:"He ___ (have) two children.",a:["has"],tr:[["\\bhaves\\b","have ist unregelmäßig: he has."],["^have$","he/she/it: has, nicht have."]]},
{id:"a1-ps:5",g:"___ they live near here? (do/does)",a:["Do"],tr:[["does","they ist Mehrzahl: do."]]},
{id:"a1-ps:6",s:"Where does your sister work",de:"Wo arbeitet deine Schwester?"},
{id:"a1-ps:7",e:"The bus leave at seven o'clock.",x:2,f:"leaves",why:"the bus = it, also braucht leave ein -s: leaves."},
{id:"a1-ps:8",t:"Er trinkt keinen Kaffee.",a:["He doesn't drink coffee","He does not drink coffee","He drinks no coffee"],tr:[["\\bdon'?t\\b|\\bdo not\\b","he braucht does: he doesn't drink."],["doesn'?t drinks|does not drinks","Nach doesn't kein -s: doesn't drink."],["\\bdrinks? not\\b","Englisch verneint mit doesn't vor dem Verb, nicht mit not nach dem Verb."]]}
]},

{id:"a1-wh", lv:"A1", title:"Fragen mit W-Wörtern",
tip:"Fragewort + do/does + Person + Verb. Wie heißt du? = What's your name?",
rule:`Die wichtigsten Fragewörter:
what (was), where (wo/wohin), when (wann), who (wer), why (warum), how (wie), which (welche/r), whose (wessen)
how much (wie viel, unzählbar), how many (wie viele, zählbar), how often, how long, how old
Wortstellung bei normalen Verben: Fragewort + do/does + Person + Verb
+ Where do you live?
+ What does she do?
Bei to be und Modalverben ohne do:
+ Where is the station? + What can I do?
! Wie heißt du? = What's your name? Nicht: How is your name?`,
items:[
{id:"a1-wh:0",m:"___ do you live? – In Hamburg.",o:["Where","What","When","Who"],w:["","Die Antwort ist ein Ort, also where. What fragt nach einer Sache.","Die Antwort ist ein Ort, when fragt nach der Zeit.","who fragt nach einer Person."],de:"Wo wohnst du? – In Hamburg."},
{id:"a1-wh:1",m:"___ is your birthday? – In May.",o:["When","Where","Who","How"],w:["","In May ist eine Zeit, where fragt nach einem Ort.","who fragt nach einer Person.","how fragt nach der Art und Weise."],de:"Wann hast du Geburtstag? – Im Mai."},
{id:"a1-wh:2",m:"Where ___ your brother work?",o:["does","do","is","works"],w:["","your brother = he, also does, nicht do.","is passt nicht zu work. Bei normalen Verben braucht die Frage do/does.","Das -s gehört zu does, das Verb bleibt work. works kann hier nicht vorne stehen."],de:"Wo arbeitet dein Bruder?"},
{id:"a1-wh:3",m:"How ___ does the ticket cost?",o:["much","many","often","far"],w:["","Geld ist unzählbar: how much. how many nur bei zählbaren Dingen (how many tickets).","often fragt, wie oft.","far fragt nach der Entfernung."],de:"Wie viel kostet das Ticket?"},
{id:"a1-wh:4",m:"___ is that man? – He's my neighbour.",o:["Who","What","Where","How"],w:["","Die Antwort ist eine Person, also who. What fragt nach Sachen.","where fragt nach einem Ort.","how fragt nach der Art und Weise."],de:"Wer ist der Mann? – Das ist mein Nachbar."},
{id:"a1-wh:5",g:"What time ___ the film start? (do/does)",a:["does"],tr:[["^do$","the film = it: does."]]},
{id:"a1-wh:6",s:"Why are you learning English",de:"Warum lernst du Englisch?"},
{id:"a1-wh:7",e:"Where does you live?",x:1,f:"do",why:"you braucht do, nicht does: Where do you live? does nur bei he/she/it."},
{id:"a1-wh:8",t:"Wie heißt du?",a:["What's your name","What is your name"],tr:[["^how","Wie heißt du? = What's your name? How is your name ist eine wörtliche Übersetzung."],["call","Nach dem Namen fragt man mit What's your name?"]]}
]},

{id:"a1-art", lv:"A1", title:"a, an, the und Plural",
tip:"a vor Konsonant-Laut, an vor Vokal-Laut. Berufe immer mit a/an.",
rule:`a/an = ein/eine, nur bei einer zählbaren Sache.
a vor Konsonant-LAUT, an vor Vokal-LAUT. Es zählt die Aussprache, nicht der Buchstabe.
+ a car, a university (ju:), an hour (stummes h), an apple
Berufe bekommen im Englischen immer a/an.
+ She is an engineer.
- She is engineer.
the = der/die/das, wenn klar ist, welches Ding gemeint ist.
Allgemeine Aussagen im Plural ohne the.
+ Cats are clever.
- The cats are clever. (wenn allgemein gemeint)
! Unregelmäßige Plurale: man → men, woman → women, child → children, person → people, foot → feet, tooth → teeth.`,
items:[
{id:"a1-art:0",m:"She is ___ engineer.",o:["an","a","the","–"],w:["","engineer beginnt mit Vokal-Laut, also an.","Es geht um den Beruf allgemein, nicht um einen bestimmten Ingenieur.","Berufe brauchen im Englischen immer a/an."],de:"Sie ist Ingenieurin."},
{id:"a1-art:1",m:"I'll be there in ___ hour.",o:["an","a","the","–"],w:["","Das h in hour ist stumm. Es zählt der Laut: an hour.","Hier brauchst du ein/eine, also a/an, nicht the.","Vor einer zählbaren Einzahl brauchst du einen Artikel."],de:"Ich bin in einer Stunde da."},
{id:"a1-art:2",m:"He studies at ___ university in Leeds.",o:["a","an","the","–"],w:["","university spricht man mit j-Laut (ju:), also a, nicht an.","Gemeint ist irgendeine Uni, nicht eine schon bekannte, deshalb a.","Vor zählbarer Einzahl brauchst du einen Artikel."],de:"Er studiert an einer Uni in Leeds."},
{id:"a1-art:3",m:"___ are expensive in London.",o:["Flats","The flats","A flat","Flat"],w:["","Allgemeine Aussage über Wohnungen: Plural ohne the.","A flat passt nicht zu are.","Zählbare Einzahl braucht einen Artikel, und are verlangt Plural."],de:"Wohnungen sind in London teuer."},
{id:"a1-art:4",g:"We have three ___ (child).",a:["children"],tr:[["childs","child ist unregelmäßig: children."],["childrens","children ist schon Plural, kein zusätzliches -s."]]},
{id:"a1-art:5",g:"There are two ___ (woman) in the room.",a:["women"],tr:[["womans","woman ist unregelmäßig: women."]]},
{id:"a1-art:6",s:"My sister is a teacher in Berlin",de:"Meine Schwester ist Lehrerin in Berlin."},
{id:"a1-art:7",e:"My father is mechanic.",x:3,f:"a mechanic.",why:"Bei Berufen steht im Englischen immer a/an: He is a mechanic."},
{id:"a1-art:8",t:"Sie ist Ärztin.",a:["She is a doctor","She's a doctor"],tr:[["is doctor","Beruf immer mit a: She is a doctor."]]}
]},

{id:"a1-pron", lv:"A1", title:"Pronomen und Besitz",
tip:"his = sein (männlicher Besitzer), her = ihr (weibliche Besitzerin), its = sein (Sache). it's = it is.",
rule:`Subjekt: I, you, he, she, it, we, they
Objekt: me, you, him, her, it, us, them
Besitz: my, your, his, her, its, our, their
+ Call me tomorrow.
- Call I tomorrow.
his/her richtet sich nach dem Besitzer, nicht nach dem Ding.
+ Anna and her husband (Anna besitzt)
+ Tom and his wife (Tom besitzt)
Besitz bei Namen: 's
+ Tom's car (Toms Auto), my parents' house (das Haus meiner Eltern)
its (Besitz) und it's (it is) nicht verwechseln.
+ The hotel and its garden.
- The hotel and it's garden.`,
items:[
{id:"a1-pron:0",m:"Anna is visiting ___ brother.",o:["her","his","she","its"],w:["","Besitzerin ist Anna, also her, auch wenn der Bruder männlich ist.","she ist Subjekt. Für Besitz brauchst du her.","its steht für Sachen und Tiere, nicht für Personen."],de:"Anna besucht ihren Bruder."},
{id:"a1-pron:1",m:"Can you help ___, please?",o:["me","I","my","mine"],w:["","Nach help steht das Objekt: me. I steht nur als Subjekt.","my ist Besitz und braucht ein Nomen dahinter.","mine heißt meins und passt hier nicht."],de:"Kannst du mir bitte helfen?"},
{id:"a1-pron:2",m:"The hotel has changed ___ name.",o:["its","it's","his","her"],w:["","it's = it is. Besitz ohne Apostroph: its.","Sachen bekommen its, nicht his.","Sachen bekommen its, nicht her."],de:"Das Hotel hat seinen Namen geändert."},
{id:"a1-pron:3",m:"These are my friends. I see ___ every week.",o:["them","they","their","theirs"],w:["","they ist Subjekt. Nach see steht das Objekt: them.","their ist Besitz und braucht ein Nomen.","theirs heißt ihres/ihre und passt hier nicht."],de:"Das sind meine Freunde. Ich sehe sie jede Woche."},
{id:"a1-pron:4",g:"Tom and ___ (sein) wife live in Leeds.",a:["his"],tr:[["\\bher\\b","Besitzer ist Tom, also his."],["\\bits\\b","its nur für Sachen. Bei Tom: his."]]},
{id:"a1-pron:5",s:"Please send us the photos",de:"Bitte schick uns die Fotos."},
{id:"a1-pron:6",e:"Please call I tomorrow.",x:2,f:"me",why:"Nach call steht das Objekt: me. I steht nur als Subjekt am Satzanfang."},
{id:"a1-pron:7",t:"Das ist Toms Auto.",a:["That is Tom's car","That's Tom's car","This is Tom's car","It is Tom's car","It's Tom's car"],tr:[["car of tom","Besitz bei Personen mit 's: Tom's car."],["toms car","Besitz braucht einen Apostroph: Tom's car."]]}
]},

{id:"a1-there", lv:"A1", title:"there is/are, some/any",
tip:"Es gibt = there is/are, nicht it gives. some im Aussagesatz, any in Fragen und Verneinungen.",
rule:`Es gibt = there is (Einzahl) / there are (Mehrzahl).
+ There is a problem.
+ There are two problems.
- It gives two problems.
Frage: Is there ...? / Are there ...?
some: im Aussagesatz. any: in Fragen und Verneinungen.
+ We have some time.
+ Do you have any questions?
+ We don't have any milk.
! Bei Angeboten und Bitten trotzdem some: Would you like some coffee?`,
items:[
{id:"a1-there:0",m:"___ a supermarket near the hotel.",o:["There is","It gives","There are","It has"],w:["","Es gibt heißt nicht it gives. Das ist wörtlich übersetzt.","a supermarket ist Einzahl: there is.","it has heißt es hat, nicht es gibt."],de:"Es gibt einen Supermarkt in der Nähe des Hotels."},
{id:"a1-there:1",m:"There ___ three cars in the street.",o:["are","is","be","have"],w:["","three cars ist Mehrzahl: there are.","be ist die Grundform.","there have gibt es in dieser Bedeutung nicht."],de:"Es stehen drei Autos auf der Straße."},
{id:"a1-there:2",m:"Do you have ___ questions?",o:["any","some","a","many of"],w:["","In normalen Fragen steht any.","a passt nicht zu questions (Mehrzahl).","many of braucht the/your dahinter (many of the questions)."],de:"Habt ihr Fragen?"},
{id:"a1-there:3",m:"We don't have ___ milk.",o:["any","some","no","a"],w:["","In verneinten Sätzen steht any.","don't + no wäre eine doppelte Verneinung, im Englischen falsch.","milk ist unzählbar, kein a."],de:"Wir haben keine Milch."},
{id:"a1-there:4",g:"Would you like ___ tea? (some/any)",a:["some"],tr:[["any","Bei Angeboten steht some, auch wenn es eine Frage ist."]]},
{id:"a1-there:5",g:"___ there a bank near here? (is/are)",a:["Is"],tr:[["^are$","a bank ist Einzahl: Is there ...?"]]},
{id:"a1-there:6",s:"There are no free rooms tonight",de:"Heute Nacht gibt es keine freien Zimmer."},
{id:"a1-there:7",e:"There are a good restaurant in our street.",x:1,f:"is",why:"a good restaurant ist Einzahl: There is a good restaurant."},
{id:"a1-there:8",t:"Gibt es hier ein Restaurant?",a:["Is there a restaurant here","Is there a restaurant near here","Is there a restaurant around here"],tr:[["gives","Es gibt = there is. Frage: Is there ...?"],["^there is","In der Frage tauschen there und is: Is there ...?"]]}
]},

{id:"a1-can", lv:"A1", title:"can und can't",
tip:"can + Grundform, ohne to und ohne -s. Frage: Can you ...?",
rule:`can = können / dürfen. Die Form ist für alle Personen gleich.
+ I can swim. She can swim.
- She cans swim.
Nach can steht die Grundform ohne to.
+ He can play the guitar.
- He can to play the guitar.
Frage: Can you ...? Verneinung: can't / cannot.
+ Can you help me? + I can't come.
- I don't can come.
! Höflicher bitten: Could you ...?`,
items:[
{id:"a1-can:0",m:"She ___ swim very well.",o:["can","cans","can to","is can"],w:["","can bekommt nie ein -s, auch nicht bei she.","Nach can kein to.","is und can zusammen sind zwei Verbformen."],de:"Sie kann sehr gut schwimmen."},
{id:"a1-can:1",m:"___ you speak French?",o:["Can","Do can","Are","Does"],w:["","Bei can braucht die Frage kein do.","are passt nicht zu speak.","Es geht ums Können: Can you ...? Do you speak French? wäre auch möglich, aber nicht mit does."],de:"Kannst du Französisch?"},
{id:"a1-can:2",m:"I can ___ the piano.",o:["play","to play","playing","plays"],w:["","Nach can kein to, nur die Grundform.","Nach can keine -ing-Form.","Nach can kein -s."],de:"Ich kann Klavier spielen."},
{id:"a1-can:3",m:"Sorry, I ___ come tomorrow.",o:["can't","don't can","not can","am not can"],w:["","can wird ohne do verneint: can't.","not steht nach can: cannot / can't.","am und can zusammen sind falsch."],de:"Tut mir leid, ich kann morgen nicht kommen."},
{id:"a1-can:4",g:"___ I open the window? (Darf ich)",a:["Can","May","Could"],tr:[["^do$","Erlaubnis: Can/May I ...?, nicht Do I."]]},
{id:"a1-can:5",s:"Can you help me with my bags",de:"Kannst du mir mit meinen Taschen helfen?"},
{id:"a1-can:6",e:"He cans drive a bus.",x:1,f:"can",why:"can bekommt nie ein -s: He can drive."},
{id:"a1-can:7",t:"Kannst du mir helfen?",a:["Can you help me","Could you help me"],tr:[["help to me","help + Objekt ohne to: help me."],["can you me help","Englische Wortstellung: Can you help me?"]]}
]},

{id:"a1-prep", lv:"A1", title:"Zeit: in, on, at",
tip:"at + Uhrzeit, on + Tag/Datum, in + Monat/Jahr/Jahreszeit.",
rule:`at: Uhrzeit und feste Zeitpunkte
+ at 9 o'clock, at noon, at night, at the weekend (britisch)
on: Tage und Datum
+ on Monday, on 3 May, on Friday morning
in: Monate, Jahre, Jahreszeiten, Tageszeiten
+ in March, in 2027, in winter, in the morning
Keine Präposition vor next, last, this, every, today, tomorrow.
+ See you next week.
- See you in next week.`,
items:[
{id:"a1-prep:0",m:"The meeting is ___ Monday.",o:["on","in","at","–"],w:["","in steht bei Monaten und Jahren. Tage bekommen on.","at steht bei Uhrzeiten.","Vor Wochentagen brauchst du on."],de:"Das Treffen ist am Montag."},
{id:"a1-prep:1",m:"I start work ___ 7:30.",o:["at","on","in","by"],w:["","on steht bei Tagen. Uhrzeiten bekommen at.","in steht bei Monaten, Jahren, Tageszeiten.","by heißt spätestens bis, nicht um."],de:"Ich fange um 7:30 an zu arbeiten."},
{id:"a1-prep:2",m:"My son was born ___ 2015.",o:["in","on","at","since"],w:["","Jahre bekommen in. on steht bei Tagen.","at steht bei Uhrzeiten.","since heißt seit und passt nicht zu einem Geburtsjahr."],de:"Mein Sohn ist 2015 geboren."},
{id:"a1-prep:3",m:"See you ___ next week!",o:["–","in","on","at"],w:["","Vor next steht keine Präposition.","Vor next steht keine Präposition.","Vor next steht keine Präposition."],de:"Bis nächste Woche!"},
{id:"a1-prep:4",m:"We usually go for a walk ___ the evening.",o:["in","on","at","by"],w:["","on steht bei Tagen. Tageszeiten (morning, afternoon, evening) bekommen in.","at steht bei Uhrzeiten und bei night, nicht bei evening.","by heißt spätestens bis."],de:"Wir gehen abends meist spazieren."},
{id:"a1-prep:5",g:"We go skiing ___ February.",a:["in"],tr:[["\\bon\\b","Monate bekommen in."],["\\bat\\b","Monate bekommen in."]]},
{id:"a1-prep:6",s:"The train leaves at six in the morning",de:"Der Zug fährt um sechs Uhr morgens ab."},
{id:"a1-prep:7",e:"My birthday is in 3 May.",x:3,f:"on",why:"Ein Datum bekommt on: on 3 May."},
{id:"a1-prep:8",t:"Ich habe am Montag um 10 Uhr einen Termin.",a:["I have an appointment on Monday at 10","I have an appointment at 10 on Monday","I have an appointment on Monday at 10 o'clock","I have an appointment at 10 o'clock on Monday","I've got an appointment on Monday at 10","I have an appointment on Monday at 10 am","I've got an appointment on Monday at 10 o'clock"],tr:[["in monday|at monday","Wochentag: on Monday."],["\\bdate\\b","Termin (beim Arzt, beruflich) = appointment. date ist ein Datum oder ein Date."],["\\bon 10\\b|\\bin 10\\b","Uhrzeit: at 10."]]}
]}
]
});
