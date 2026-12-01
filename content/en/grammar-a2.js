/* Grammatik A2 */
Fluenta.pack({
id: "grammar-a2", title: "Grammatik A2",
topics: [
{id:"a2-pc", lv:"A2", title:"Present Continuous oder Simple",
tip:"Gerade jetzt oder vorübergehend: am/is/are + -ing. Gewohnheit: Simple.",
rule:`Present Continuous = am/is/are + Verb-ing
Für: gerade jetzt, vorübergehend, feste Pläne.
+ I'm working from home this week.
+ We're meeting friends tomorrow.
Present Simple: Gewohnheit, immer, Fakten.
+ I usually work in the office.
Signalwörter: now, at the moment, this week → Continuous; usually, every day, often → Simple.
Zustandsverben stehen fast nie in der -ing-Form: know, like, love, want, need, understand, believe, belong.
- I am knowing the answer.
+ I know the answer.`,
items:[
{id:"a2-pc:0",m:"Sorry, she can't talk. She ___ a shower.",o:["is having","has","have","having"],w:["","Es passiert genau jetzt, also Continuous: is having.","have passt nicht zu she, und es geht um jetzt.","having braucht is davor."],de:"Sie kann gerade nicht sprechen, sie duscht."},
{id:"a2-pc:1",m:"I ___ to the gym three times a week.",o:["go","am going","going","goes"],w:["","three times a week ist eine Gewohnheit, also Present Simple.","Gewohnheit, kein vorübergehender Vorgang: Simple.","goes passt nur zu he/she/it."],de:"Ich gehe dreimal die Woche ins Fitnessstudio."},
{id:"a2-pc:2",m:"I ___ what you mean.",o:["understand","am understanding","understanding","understands"],w:["","understand ist ein Zustandsverb und steht normalerweise nicht in der -ing-Form.","-ing allein ist keine vollständige Verbform.","understands passt nur zu he/she/it."],de:"Ich verstehe, was du meinst."},
{id:"a2-pc:3",m:"Look! It ___.",o:["'s snowing","snows","snow","is snow"],w:["","Look! zeigt: genau jetzt. Also Continuous.","snow passt nicht zu it.","is snow gibt es nicht."],de:"Schau! Es schneit."},
{id:"a2-pc:4",m:"My parents ___ in a small village.",o:["live","are living","lives","living"],w:["","Ein dauerhafter Wohnort ist ein Fakt: Present Simple. are living klingt nach vorübergehend.","lives passt zu he/she/it, my parents ist Mehrzahl.","living allein ist keine vollständige Verbform."],de:"Meine Eltern wohnen in einem kleinen Dorf."},
{id:"a2-pc:5",g:"We ___ (meet) our friends tomorrow at 7.",a:["are meeting","'re meeting","are going to meet","will meet"],tr:[["^meet$","Fester Plan für die Zukunft: are meeting."]]},
{id:"a2-pc:6",s:"What are you doing at the moment",de:"Was machst du gerade?"},
{id:"a2-pc:7",e:"Look! It snows outside.",x:2,f:"is snowing",why:"Look! zeigt: Es passiert genau jetzt. Dafür braucht es Present Continuous: It is snowing."},
{id:"a2-pc:8",t:"Ich arbeite diese Woche von zu Hause.",a:["I'm working from home this week","I am working from home this week"],tr:[["^i work from home","Vorübergehend (diese Woche): Continuous, I'm working."],["from house","von zu Hause = from home."]]}
]},

{id:"a2-past", lv:"A2", title:"Past Simple",
tip:"Abgeschlossen mit Zeitangabe (yesterday, last week, in 2020). Frage/Verneinung mit did + Grundform.",
rule:`Past Simple: abgeschlossen, mit Zeitpunkt in der Vergangenheit.
Regelmäßig: -ed (worked, played, stopped).
Unregelmäßig lernen: go-went, buy-bought, see-saw, take-took, make-made, eat-ate, have-had, get-got.
Frage und Verneinung mit did. Danach die Grundform.
+ Did you see the film?
- Did you saw the film?
+ We didn't go out.
! Im Deutschen sagt man oft Perfekt: Ich habe gestern angerufen. Mit gestern, letzte Woche usw. braucht Englisch das Past Simple: I called yesterday.`,
items:[
{id:"a2-past:0",m:"We ___ the tickets last Friday.",o:["bought","buy","have bought","buyed"],w:["","last Friday ist abgeschlossen: Past Simple.","Mit last Friday kein Present Perfect, auch wenn man im Deutschen haben gekauft sagt.","buy ist unregelmäßig: bought."],de:"Wir haben die Karten letzten Freitag gekauft."},
{id:"a2-past:1",m:"___ you call your mum yesterday?",o:["Did","Do","Have","Were"],w:["","yesterday ist Vergangenheit: did, nicht do.","Mit yesterday kein Present Perfect.","Bei normalen Verben (call) Frage mit did, nicht mit were."],de:"Hast du gestern deine Mutter angerufen?"},
{id:"a2-past:2",m:"She didn't ___ the party.",o:["enjoy","enjoyed","enjoys","enjoying"],w:["","Nach didn't steht die Grundform. Die Vergangenheit steckt schon in did.","Nach didn't kein -s.","Nach didn't keine -ing-Form."],de:"Ihr hat die Party nicht gefallen."},
{id:"a2-past:3",m:"I ___ to Spain in 2019.",o:["went","have gone","go","goed"],w:["","in 2019 ist ein abgeschlossener Zeitpunkt, kein Present Perfect.","Vergangenheit nötig.","go ist unregelmäßig: went."],de:"Ich bin 2019 nach Spanien gefahren."},
{id:"a2-past:4",g:"They ___ (buy) a new car last month.",a:["bought"],tr:[["buyed","buy ist unregelmäßig: bought."],["have bought","last month verlangt Past Simple: bought."]]},
{id:"a2-past:5",g:"I ___ (not / see) him yesterday.",a:["didn't see","did not see"],tr:[["didn'?t saw|did not saw","Nach didn't die Grundform: didn't see."],["haven'?t seen","yesterday verlangt Past Simple: didn't see."]]},
{id:"a2-past:6",s:"When did you arrive",de:"Wann bist du angekommen?"},
{id:"a2-past:7",e:"Did you saw the film yesterday?",x:2,f:"see",why:"Nach did steht die Grundform: Did you see ...? Die Vergangenheit steckt schon in did."},
{id:"a2-past:8",t:"Ich habe gestern mit meinem Bruder gesprochen.",a:["I spoke to my brother yesterday","I spoke with my brother yesterday","I talked to my brother yesterday","I talked with my brother yesterday","Yesterday I spoke to my brother","Yesterday I talked to my brother","Yesterday I spoke with my brother","Yesterday I talked with my brother"],tr:[["have spoken|have talked|have spoke","Mit yesterday kein Present Perfect: I spoke ... yesterday."],["speaked","speak ist unregelmäßig: spoke."]]}
]},

{id:"a2-pastc", lv:"A2", title:"Past Continuous",
tip:"was/were + -ing: Was gerade lief, als etwas anderes passierte.",
rule:`Past Continuous = was/were + Verb-ing
Für eine Handlung, die in der Vergangenheit gerade im Gange war.
+ At 8 pm I was cooking.
Oft zusammen mit Past Simple: Die lange Handlung läuft (Continuous), die kurze unterbricht (Simple).
+ I was cooking when the phone rang.
+ While we were watching TV, the lights went out.
when + kurze Handlung, while + lange Handlung.
- When I cooked, the phone was ringing. (Sinn vertauscht)
! I/he/she/it was, you/we/they were.`,
items:[
{id:"a2-pastc:0",m:"I ___ dinner when the phone rang.",o:["was cooking","cooked","am cooking","were cooking"],w:["","Das Kochen lief schon, als das Telefon klingelte: Past Continuous.","Präsens passt nicht zur Vergangenheit.","Zu I gehört was, nicht were."],de:"Ich habe gerade gekocht, als das Telefon klingelte."},
{id:"a2-pastc:1",m:"While we ___ TV, the lights went out.",o:["were watching","watched","was watching","are watching"],w:["","while + lange, laufende Handlung: Past Continuous. watched klingt abgeschlossen.","Zu we gehört were.","Präsens passt nicht."],de:"Während wir fernsahen, ging das Licht aus."},
{id:"a2-pastc:2",m:"She was reading when I ___ in.",o:["came","was coming","come","comes"],w:["","Das Hereinkommen ist die kurze, unterbrechende Handlung: Past Simple.","Präsens passt nicht.","Präsens passt nicht."],de:"Sie las gerade, als ich hereinkam."},
{id:"a2-pastc:3",m:"What ___ you doing at 10 last night?",o:["were","was","did","are"],w:["","Zu you gehört was nicht, sondern were.","did + doing gibt es nicht.","last night ist Vergangenheit."],de:"Was hast du gestern um 10 Uhr abends gemacht?"},
{id:"a2-pastc:4",g:"It ___ (rain) when we left the house.",a:["was raining"],tr:[["^rained$","Das Regnen lief schon: was raining."],["were raining","Zu it gehört was."]]},
{id:"a2-pastc:5",s:"I was sleeping when you called",de:"Ich habe geschlafen, als du angerufen hast."},
{id:"a2-pastc:6",e:"They was playing football in the park.",x:1,f:"were",why:"Zu they gehört were: They were playing."},
{id:"a2-pastc:7",t:"Ich habe gerade geduscht, als es an der Tür klingelte.",a:["I was having a shower when the doorbell rang","I was taking a shower when the doorbell rang","I was showering when the doorbell rang","I was having a shower when someone rang the doorbell","I was taking a shower when someone rang the bell"],tr:[["^i showered|^i had a shower|^i took a shower","Die Dusche lief schon: I was having a shower."],["rang the door\\b","an der Tür klingeln = the doorbell rang / someone rang the bell."]]}
]},

{id:"a2-comp", lv:"A2", title:"Steigerung: bigger, more expensive",
tip:"Kurze Adjektive: -er/-est. Lange: more/most. Vergleich mit than.",
rule:`Kurze Adjektive (1 Silbe, oft 2 mit -y): -er / the -est
+ cheap → cheaper → the cheapest; easy → easier → the easiest; big → bigger
Lange Adjektive: more / the most
+ expensive → more expensive → the most expensive
Nie beides gleichzeitig.
- more cheaper
Vergleich: than (als). Gleich: as ... as (so ... wie)
+ The new flat is bigger than the old one.
- bigger as the old one
Unregelmäßig: good-better-best, bad-worse-worst, far-further-furthest.`,
items:[
{id:"a2-comp:0",m:"This bag is ___ than the other one.",o:["lighter","more light","more lighter","lightest"],w:["","light ist kurz: lighter, nicht more light.","Nie more und -er zusammen.","lightest ist Superlativ. Mit than brauchst du den Komparativ."],de:"Diese Tasche ist leichter als die andere."},
{id:"a2-comp:1",m:"The new phone is ___ than the old one.",o:["more expensive","expensiver","more expensiver","most expensive"],w:["","expensive ist lang: more expensive.","Nie more und -er zusammen.","Superlativ passt nicht zu than."],de:"Das neue Handy ist teurer als das alte."},
{id:"a2-comp:2",m:"My brother is taller ___ me.",o:["than","as","then","like"],w:["","Deutsch als heißt beim Vergleich than, nicht as.","then heißt dann. than heißt als.","like passt nach einem Komparativ nicht."],de:"Mein Bruder ist größer als ich."},
{id:"a2-comp:3",m:"This is the ___ pizza in town.",o:["best","goodest","most good","better"],w:["","good ist unregelmäßig: good - better - best.","good ist unregelmäßig, nicht most good.","Mit the und ohne Vergleich than brauchst du den Superlativ."],de:"Das ist die beste Pizza der Stadt."},
{id:"a2-comp:4",g:"Today is ___ (hot) than yesterday.",a:["hotter"],tr:[["more hot","Kurzes Adjektiv: hotter (Konsonant verdoppelt)."],["hoter","Nach kurzem Vokal wird der Konsonant verdoppelt: hotter."]]},
{id:"a2-comp:5",g:"The weather was ___ (bad) than last year.",a:["worse"],tr:[["badder|more bad","bad ist unregelmäßig: bad - worse - worst."]]},
{id:"a2-comp:6",s:"The train is faster than the bus",de:"Der Zug ist schneller als der Bus."},
{id:"a2-comp:7",e:"My car is more older than yours.",x:3,f:"–",why:"Nie more und -er zusammen. more streichen: My car is older than yours."},
{id:"a2-comp:8",t:"Das Hotel ist nicht so teuer wie das andere.",a:["The hotel is not as expensive as the other one","The hotel isn't as expensive as the other one","The hotel is not as expensive as the other","The hotel isn't as expensive as the other","The hotel is not so expensive as the other one","This hotel isn't as expensive as the other one","This hotel is not as expensive as the other one"],tr:[["as expensive like|so expensive like","so ... wie = as ... as."],["expensive than","Gleichheit (so ... wie) mit as ... as, nicht than."]]}
]},

{id:"a2-future", lv:"A2", title:"Zukunft: will oder going to",
tip:"Spontan, Versprechen, Vermutung: will. Schon geplant oder sichtbar: going to.",
rule:`will: spontane Entscheidung, Versprechen, Angebot, Vermutung.
+ I'll call you back. (spontan, Versprechen)
+ I think it will rain.
going to: schon geplant, oder man sieht es kommen.
+ We're going to buy a new car next year. (Plan)
+ Look at the clouds. It's going to rain.
! Deutsch: Ich rufe dich morgen an (Präsens). Englisch braucht eine Zukunftsform: I'll call you tomorrow.
- I call you tomorrow.`,
items:[
{id:"a2-future:0",m:"The phone is ringing. – OK, I ___ it.",o:["'ll get","'m going to get","get","getting"],w:["","Spontane Entscheidung im Moment: will.","going to wäre ein vorher gefasster Plan. Hier entscheidest du spontan.","Für die Zukunft braucht es will oder going to."],de:"Das Telefon klingelt. – Ok, ich geh ran."},
{id:"a2-future:1",m:"We ___ move to a bigger flat next year. It's all planned.",o:["are going to","will to","going to","are go to"],w:["","Nach will kommt kein to.","Es fehlt are: are going to.","are go to gibt es nicht."],de:"Wir ziehen nächstes Jahr in eine größere Wohnung. Es ist alles geplant."},
{id:"a2-future:2",m:"I ___ you tomorrow.",o:["'ll call","call","calling","am call"],w:["","Deutsch: Ich rufe dich morgen an. Englisch braucht eine Zukunftsform, nicht das Präsens.","calling allein ist unvollständig.","am call gibt es nicht."],de:"Ich rufe dich morgen an."},
{id:"a2-future:3",m:"Watch out! You ___ fall!",o:["'re going to","will to","are","fall"],w:["","Man sieht es kommen: going to.","Nach will kein to.","Es fehlt die Zukunftsform."],de:"Pass auf! Du fällst gleich!"},
{id:"a2-future:4",g:"Don't worry, I ___ (help) you with the boxes.",a:["will help","'ll help"],tr:[["^help$","Angebot und Versprechen: I'll help."],["can help","Klares Angebot mit will. can help geht auch, ist hier aber nicht die Zukunftsform."]]},
{id:"a2-future:5",s:"I will let you know tomorrow",de:"Ich gebe dir morgen Bescheid."},
{id:"a2-future:6",e:"Tomorrow I visit my grandmother, it's all planned.",x:2,f:"am visiting",why:"Für einen festen Plan reicht das einfache Präsens nicht. Richtig: I am visiting oder I am going to visit."},
{id:"a2-future:7",t:"Ich schicke dir morgen die Fotos.",a:["I will send you the photos tomorrow","I'll send you the photos tomorrow","I'll send the photos to you tomorrow","I will send the photos to you tomorrow","I am going to send you the photos tomorrow","I'm going to send you the photos tomorrow","I'll send you the pictures tomorrow","I will send you the pictures tomorrow"],tr:[["^i send","Zukunft braucht will: I'll send."]]}
]},

{id:"a2-count", lv:"A2", title:"much, many, a lot of, few, little",
tip:"many + zählbar (Plural), much + unzählbar. a lot of passt zu beidem.",
rule:`Zählbar (Plural): many, (a) few, how many
Unzählbar: much, (a) little, how much
Beides: a lot of, some, any, no
+ How many people? How much money?
Typische Unzählbare: money, information, advice, luggage, furniture, news, homework, bread, water.
- informations, advices, luggages, furnitures
a few / a little = ein paar, etwas (positiv). few / little = wenig (eher negativ).
! much steht vor allem in Fragen und Verneinungen. Im Aussagesatz klingt a lot of natürlicher.`,
items:[
{id:"a2-count:0",m:"How ___ people came to the party?",o:["many","much","a lot","little"],w:["","people ist zählbar (Plural): many.","a lot of steht nicht nach how. Richtig: how many.","little passt zu Unzählbarem."],de:"Wie viele Leute kamen zur Party?"},
{id:"a2-count:1",m:"We don't have ___ time.",o:["much","many","few","a few"],w:["","time (Zeit) ist unzählbar: much.","few passt zu zählbaren Dingen.","a few passt zu zählbaren Dingen."],de:"Wir haben nicht viel Zeit."},
{id:"a2-count:2",m:"Can you give me some ___?",o:["information","informations","an information","information's"],w:["","information ist unzählbar, also kein Plural-s.","Unzählbare Nomen haben keinen Artikel a/an.","Hier ist kein Apostroph nötig."],de:"Kannst du mir ein paar Informationen geben?"},
{id:"a2-count:3",m:"There are ___ apples left. Do you want one?",o:["a few","a little","much","few of"],w:["","a little passt zu Unzählbarem, apples sind zählbar.","much passt zu Unzählbarem.","few of braucht the davor (a few of the apples)."],de:"Es sind noch ein paar Äpfel übrig. Willst du einen?"},
{id:"a2-count:4",g:"How ___ luggage do you have?",a:["much"],tr:[["many","luggage ist unzählbar: how much."]]},
{id:"a2-count:5",s:"We don't have much information yet",de:"Wir haben noch nicht viele Informationen."},
{id:"a2-count:6",e:"She gave me a good advice.",x:3,f:"some",why:"advice ist unzählbar, kein a. Richtig: some good advice oder a good piece of advice."},
{id:"a2-count:7",t:"Ich habe viel Arbeit.",a:["I have a lot of work","I've got a lot of work","I have lots of work","I've got lots of work","I have much work"],tr:[["many work","work (Arbeit) ist unzählbar: a lot of work, nicht many."],["a lot works|lots of works","work als Arbeit hat keinen Plural."]]}
]},

{id:"a2-modal", lv:"A2", title:"must, have to, don't have to",
tip:"mustn't = darf nicht! don't have to = muss nicht.",
rule:`must / have to = müssen
mustn't = nicht dürfen (Verbot)
don't have to = nicht müssen (keine Pflicht)
+ You mustn't smoke here. (verboten)
+ You don't have to come. (nicht nötig)
! Größte Falle: Ich muss nicht = I don't have to, NICHT I mustn't.
Nach Modalverben die Grundform ohne to.
- You must to wear a seatbelt.
+ You must wear a seatbelt.
Vergangenheit von must: had to.
+ I had to work late yesterday.`,
items:[
{id:"a2-modal:0",m:"It's optional. You ___ come.",o:["don't have to","mustn't","can't","must not to"],w:["","mustn't heißt darfst nicht. Für keine Pflicht: don't have to.","can't heißt kannst/darfst nicht, das passt nicht zu optional.","Nach must kommt nie to."],de:"Es ist freiwillig. Du musst nicht kommen."},
{id:"a2-modal:1",m:"You ___ touch that. It's very hot.",o:["mustn't","don't have to","needn't","don't must"],w:["","don't have to heißt musst nicht. Für ein Verbot: mustn't.","needn't heißt brauchst nicht.","must wird ohne do verneint: mustn't."],de:"Das darfst du nicht anfassen. Es ist sehr heiß."},
{id:"a2-modal:2",m:"All passengers must ___ a seatbelt.",o:["wear","to wear","wearing","wears"],w:["","Nach must die Grundform ohne to.","Nach must keine -ing-Form.","Nach must kein -s."],de:"Alle Fahrgäste müssen sich anschnallen."},
{id:"a2-modal:3",m:"___ you help me with this, please?",o:["Could","Must","Have","Do"],w:["","must drückt eine Pflicht aus, keine höfliche Bitte.","have braucht to und passt hier nicht.","Do you help me? fragt nach einer Gewohnheit, das ist keine Bitte."],de:"Könntest du mir bitte dabei helfen?"},
{id:"a2-modal:4",g:"I ___ (müssen) work late yesterday.",a:["had to"],tr:[["^must$","must hat keine Vergangenheitsform. Richtig: had to."],["musted","must hat keine Vergangenheitsform. Richtig: had to."]]},
{id:"a2-modal:5",s:"Do we have to buy tickets in advance",de:"Müssen wir die Karten im Voraus kaufen?"},
{id:"a2-modal:6",e:"You mustn't to park here.",x:2,f:"–",why:"Nach must/mustn't steht die Grundform ohne to: You mustn't park here."},
{id:"a2-modal:7",t:"Du musst nicht warten.",a:["You don't have to wait","You do not have to wait","You needn't wait","You don't need to wait","You do not need to wait"],tr:[["mustn'?t|must not","mustn't heißt darfst nicht. Musst nicht = don't have to."]]}
]},

{id:"a2-order", lv:"A2", title:"Wortstellung und Häufigkeit",
tip:"Subjekt – Verb – Objekt. always/often/never vor dem Hauptverb, aber nach be.",
rule:`Grundregel: Subjekt – Verb – Objekt. Nichts zwischen Verb und Objekt schieben.
+ I like English very much.
- I like very much English.
Häufigkeitswörter (always, usually, often, sometimes, rarely, never) stehen vor dem Hauptverb ...
+ She often goes to the cinema.
... aber nach to be.
+ He is always late.
- He always is late.
Ort vor Zeit, beides meist am Ende.
+ I go to work at seven.
! Deutsch: Gestern habe ich ... Im Englischen bleibt Subjekt vor Verb: Yesterday I went ...`,
items:[
{id:"a2-order:0",m:"She ___ to the cinema on Fridays.",o:["often goes","goes often","often go","is often go"],w:["","often steht vor dem Hauptverb: often goes.","she braucht ein -s: goes.","is und go zusammen sind zwei Verbformen."],de:"Sie geht freitags oft ins Kino."},
{id:"a2-order:1",m:"He is ___ late for work.",o:["always","always is","alway","never not"],w:["","Bei to be steht always nach is: He is always late. Hier steht is schon, also nur always.","alway gibt es nicht, es heißt always.","Doppelte Verneinung gibt es im Englischen nicht."],de:"Er kommt immer zu spät zur Arbeit."},
{id:"a2-order:2",m:"Yesterday ___ to the doctor.",o:["I went","went I","I go","did I go"],w:["","Im Englischen bleibt das Subjekt vor dem Verb, auch wenn eine Zeitangabe vorne steht.","Präsens passt nicht zu yesterday.","Das ist eine Frage, kein Aussagesatz."],de:"Gestern bin ich zum Arzt gegangen."},
{id:"a2-order:3",m:"I like ___ very much.",o:["this song","very this song","this very song much","much this song"],w:["","Zwischen Verb und Objekt darf nichts stehen: I like this song very much.","Wortstellung falsch.","Wortstellung falsch."],de:"Ich mag dieses Lied sehr."},
{id:"a2-order:4",g:"We ___ (never / eat) meat at home.",a:["never eat"],tr:[["eat never","never steht vor dem Hauptverb: never eat."],["don'?t never","never ist schon eine Verneinung, kein don't."]]},
{id:"a2-order:5",s:"I usually drink coffee in the morning",de:"Ich trinke morgens normalerweise Kaffee."},
{id:"a2-order:6",e:"I don't never eat meat.",x:1,f:"–",why:"never ist schon eine Verneinung. Doppelte Verneinung gibt es im Englischen nicht: I never eat meat."},
{id:"a2-order:7",t:"Ich gehe selten ins Fitnessstudio.",a:["I rarely go to the gym","I seldom go to the gym","I don't often go to the gym","I hardly ever go to the gym"],tr:[["go rarely|go seldom","Häufigkeitswörter stehen vor dem Hauptverb: I rarely go."],["fitness studio","Fitnessstudio = gym."]]}
]}
]
});
