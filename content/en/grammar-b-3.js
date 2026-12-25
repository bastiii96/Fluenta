/* Grammatik B1 bis C1 – zweite Ergänzung (2.10.0) */
Fluenta.pack({
id: "grammar-b-3", title: "Grammatik B1 bis C1, weitere Themen",
topics: [
{id:"b1-time", lv:"B1", title:"when, until, as soon as: Sätze über die Zukunft",
tip:"Nach when, until, before, after und as soon as steht Present Simple, auch wenn du die Zukunft meinst.",
rule:`Im Zeitsatz steht kein will, obwohl es um die Zukunft geht. Das will steht nur im Hauptsatz.
+ I'll call you when I get home.
- I'll call you when I will get home.
Dasselbe gilt für until (bis), before, after, as soon as (sobald) und while. Muss etwas erst fertig sein, passt auch Present Perfect: after I have finished.
+ We'll wait until the rain stops.
+ As soon as she arrives, we'll start.
until oder by? until = die ganze Zeit bis dahin, by = spätestens bis.
+ I'll stay until Friday.
+ I'll finish it by Friday.
! Deutsch „wenn“ hat zwei Übersetzungen: when = es passiert sicher, if = vielleicht.`,
items:[
{id:"b1-time:0",m:"I'll text you when I ___ at the airport.",o:["arrive","will arrive","arrived","am arriving"],w:["","Nach when kein will.","Es geht um die Zukunft, nicht um gestern.","Einmaliges Ereignis im Zeitsatz: Present Simple."],de:"Ich schreibe dir, wenn ich am Flughafen ankomme."},
{id:"b1-time:1",m:"We can't leave ___ the storm is over.",o:["until","by","while","since"],w:["","by steht mit einem Zeitpunkt, nicht mit einem ganzen Satz.","while = während.","since = seit oder da."],de:"Wir können nicht losfahren, bis der Sturm vorbei ist."},
{id:"b1-time:2",m:"As soon as he ___ back, we'll have dinner.",o:["comes","will come","would come","come"],w:["","Nach as soon as kein will.","would macht daraus eine Vorstellung.","he braucht das -s: comes."],de:"Sobald er zurückkommt, essen wir."},
{id:"b1-time:3",m:"Please send me the report ___ Monday at the latest.",o:["by","until","when","as soon as"],w:["","until heißt die ganze Zeit bis. Frist: by.","when braucht einen ganzen Satz.","as soon as braucht einen ganzen Satz."],de:"Bitte schick mir den Bericht bis spätestens Montag."},
{id:"b1-time:4",m:"I'll do the washing-up before we ___ out.",o:["go","will go","went","going"],w:["","Nach before kein will.","Es liegt noch vor uns.","Mit we brauchst du ein richtiges Verb: we go."],de:"Ich spüle ab, bevor wir ausgehen."},
{id:"b1-time:5",g:"She'll be happy when she ___ (hear) the news.",a:["hears"],tr:[["^will hear$","Nach when kein will: hears."],["^hear$","she braucht das -s: hears."]]},
{id:"b1-time:6",g:"Wait here until I ___ (be) ready.",a:["am","'m"],tr:[["^will be$","Nach until kein will: until I am ready."],["^be$","Hier braucht be eine Form: I am."]]},
{id:"b1-time:7",s:"I will help you after I have finished this",de:"Ich helfe dir, wenn ich das hier fertig habe.",alt:["After I have finished this I will help you"]},
{id:"b1-time:8",e:"I'll finish the work until Friday, not later.",x:4,f:"by",why:"Eine Frist (spätestens) steht mit by: by Friday."},
{id:"b1-time:9",t:"Ich rufe dich an, wenn ich zu Hause bin.",a:["I'll call you when I'm at home","I'll call you when I'm home","I'll phone you when I'm at home","I'll phone you when I'm home","I'll ring you when I'm at home","I'll call you when I get home","I will call you when I am at home","I will call you when I am home","I'll phone you when I get home","I'll ring you when I get home","I'll ring you when I'm home","When I'm home, I'll call you","When I'm at home, I'll call you","When I get home, I'll call you"],tr:[["when I will","Nach when kein will: when I'm at home."],["\\bif\\b","if = falls. Du kommst sicher nach Hause: when."]]}
]},
{id:"b1-indq", lv:"B1", title:"Höflich fragen: Could you tell me where ...?",
tip:"Nach Could you tell me ... und Do you know ... steht die normale Satzstellung: ... where the station is.",
rule:`Direkte Fragen klingen bei Fremden schnell hart. Eine Einleitung macht sie höflich. Danach folgt die Wortstellung eines Aussagesatzes.
Where is the station?
+ Could you tell me where the station is?
- Could you tell me where is the station?
do, does und did fallen weg.
When does the shop open?
+ Do you know when the shop opens?
- Do you know when does the shop open?
Bei Ja/Nein-Fragen steht if oder whether.
+ Do you know if this bus goes to the centre?
! Das Fragezeichen richtet sich nach der Einleitung: I'd like to know where he is. (Punkt)`,
items:[
{id:"b1-indq:0",m:"Could you tell me where ___?",o:["the toilets are","are the toilets","the toilets is","do the toilets be"],w:["","Nach der Einleitung normale Satzstellung.","toilets ist Mehrzahl: are.","do fällt weg, und be steht in der richtigen Form."],de:"Könnten Sie mir sagen, wo die Toiletten sind?"},
{id:"b1-indq:1",m:"Do you know what time ___?",o:["the film starts","does the film start","starts the film","the film start"],w:["","does fällt in der indirekten Frage weg.","Erst das Subjekt, dann das Verb.","the film braucht das -s: starts."],de:"Weißt du, wann der Film anfängt?"},
{id:"b1-indq:2",m:"Do you know ___ this train stops in Bath?",o:["if","that","what","does"],w:["","that wäre eine Aussage, du fragst aber ob.","what fragt nach einer Sache.","does fällt weg. Ja/Nein-Frage: if."],de:"Wissen Sie, ob dieser Zug in Bath hält?"},
{id:"b1-indq:3",m:"I wonder why she ___ so angry.",o:["was","did be","was she","were"],w:["","be bildet keine Form mit did.","Keine Fragestellung, das Subjekt steht schon da.","she was, nicht were."],de:"Ich frage mich, warum sie so wütend war."},
{id:"b1-indq:4",m:"Can you tell me how much ___?",o:["this costs","does this cost","costs this","this cost"],w:["","does fällt weg.","Erst das Subjekt, dann das Verb.","this braucht das -s: costs."],de:"Können Sie mir sagen, wie viel das kostet?"},
{id:"b1-indq:5",g:"Do you know where Anna ___ (live)?",a:["lives"],tr:[["^does live$","does fällt weg: where Anna lives."],["^live$","Anna = she: lives."]]},
{id:"b1-indq:6",g:"Could you tell me ___ the museum is open today? (ob)",a:["if","whether"],tr:[["^when$","when = wann. Ob = if oder whether."],["^that$","that = dass. Ob = if oder whether."]]},
{id:"b1-indq:7",s:"Could you tell me how I get to the harbour",de:"Könnten Sie mir sagen, wie ich zum Hafen komme?"},
{id:"b1-indq:8",e:"Could you tell me when does the last train leaves?",x:5,f:"–",why:"does fällt in der indirekten Frage weg: when the last train leaves."},
{id:"b1-indq:9",t:"Weißt du, wo er arbeitet?",a:["Do you know where he works"],tr:[["where does he","does fällt in der indirekten Frage weg: where he works."],["where he work$","he braucht das -s: works."],["where works he","Erst das Subjekt: where he works."]]}
]},
{id:"b2-ever", lv:"B2", title:"whatever, whoever, however: egal was, wer, wie",
tip:"-ever = egal: whatever you say (egal was), whoever calls (egal wer), however hard it is (egal wie schwer).",
rule:`Mit -ever sagst du, dass es keine Rolle spielt.
+ Whatever you decide, I'll support you.
+ Whoever told you that was wrong.
+ You can sit wherever you like.
however + Adjektiv oder Adverb = wie ... auch immer.
+ However hard I try, I can't remember her name.
- However I try hard, I can't remember her name.
no matter + Fragewort bedeutet dasselbe und klingt umgangssprachlicher.
+ No matter what you decide, I'll support you.
Kein will nach -ever, wenn du die Zukunft meinst.
- Whatever will happen, stay calm.
+ Whatever happens, stay calm.
! however mit Komma am Satzanfang heißt jedoch: However, I disagree.`,
items:[
{id:"b2-ever:0",m:"___ you do, don't open that door.",o:["Whatever","However","Whoever","Whichever"],w:["","However = wie auch immer.","Whoever steht für Personen.","Whichever braucht eine Auswahl aus wenigen."],de:"Was auch immer du tust, öffne diese Tür nicht."},
{id:"b2-ever:1",m:"___ broke the window has to pay for it.",o:["Whoever","Whatever","Wherever","Who"],w:["","Eine Person hat es zerbrochen: whoever.","Wherever = wo auch immer.","Who allein kann hier nicht Subjekt des ganzen Satzes sein."],de:"Wer auch immer das Fenster zerbrochen hat, muss es bezahlen."},
{id:"b2-ever:2",m:"However ___, he never complains.",o:["tired he is","he is tired","is he tired","tired is he"],w:["","Das Adjektiv steht direkt nach however.","Keine Fragestellung, und tired gehört nach vorn.","Erst das Subjekt, dann das Verb: he is."],de:"Wie müde er auch ist, er beschwert sich nie."},
{id:"b2-ever:3",m:"No matter ___ I say, she won't listen.",o:["what","that","whatever","how"],w:["","Nach no matter steht ein Fragewort.","Entweder whatever oder no matter what, nicht beides.","how fragt nach der Art, hier geht es um den Inhalt."],de:"Egal was ich sage, sie hört nicht zu."},
{id:"b2-ever:4",m:"Whatever ___, call me tonight.",o:["happens","will happen","is happen","happen"],w:["","Kein will nach whatever.","happen bildet keine Form mit is ohne -ing.","whatever ist Einzahl: happens."],de:"Was auch passiert, ruf mich heute Abend an."},
{id:"b2-ever:5",g:"You can come ___ you like. (egal wann)",a:["whenever"],tr:[["^when$","when geht, sagt aber nicht „egal wann“: whenever."],["^wherever$","wherever = egal wo."]]},
{id:"b2-ever:6",g:"She takes her dog with her ___ she goes. (egal wohin)",a:["wherever","everywhere"],tr:[["^where$","Egal wohin = wherever."],["^whenever$","whenever = egal wann."]]},
{id:"b2-ever:7",s:"However long it takes we will find her",de:"Egal wie lange es dauert, wir werden sie finden.",alt:["We will find her however long it takes"]},
{id:"b2-ever:8",e:"No matter whatever you say, he won't change his mind.",x:2,f:"what",why:"Entweder whatever you say oder no matter what you say."},
{id:"b2-ever:9",t:"Wer auch immer anruft, ich bin nicht da.",a:["Whoever calls, I'm not here","Whoever calls, I'm not in","Whoever calls, I'm not at home","Whoever calls, I'm not there","No matter who calls, I'm not here","Whoever phones, I'm not here","Whoever rings, I'm not here"],tr:[["whoever call,","whoever ist Einzahl: calls."],["will call","Kein will nach whoever: Whoever calls."]]}
]},
{id:"c1-part", lv:"C1", title:"Partizipsätze: Having finished, ...",
tip:"Gleiches Subjekt? Dann kannst du verkürzen: Having read the letter, she left. = Nachdem sie ... gelesen hatte.",
rule:`In geschriebenem Englisch ersetzt ein Partizip oft einen ganzen Nebensatz.
Gleichzeitig oder als Grund: -ing.
+ Not knowing what to say, he kept quiet.
Vorher abgeschlossen: having + Partizip.
+ Having missed the last boat, we stayed the night.
Passiv: die dritte Form (Partizip) allein.
+ Built in 1887, the lighthouse is still in use.
Das Subjekt muss in beiden Teilen dasselbe sein.
- Walking along the beach, the sun went down.
+ Walking along the beach, we watched the sun go down.
! Nach while, when, before, after und since geht es genauso: While waiting, I read the paper.`,
items:[
{id:"c1-part:0",m:"___ the report, she put it back in the drawer.",o:["Having read","Having been read","Have read","To have read"],w:["","Passiv: So wäre sie selbst gelesen worden.","Ohne Subjekt braucht es die -ing-Form: Having.","to have read drückt keine Reihenfolge aus."],de:"Nachdem sie den Bericht gelesen hatte, legte sie ihn in die Schublade zurück."},
{id:"c1-part:1",m:"Not ___ to wake the baby, he took off his shoes.",o:["wanting","wanted","having want","to want"],w:["","Grund, aktiv: -ing-Form.","having braucht die dritte Form, und es passiert gleichzeitig.","Der Grund steht mit -ing."],de:"Da er das Baby nicht wecken wollte, zog er die Schuhe aus."},
{id:"c1-part:2",m:"___ in a hurry, the letter was full of mistakes.",o:["Written","Writing","Having written","Wrote"],w:["","Der Brief schreibt nicht selbst: Passiv.","Der Brief hat nichts geschrieben.","Nur das dritte Partizip verkürzt den Satz."],de:"In Eile geschrieben, war der Brief voller Fehler."},
{id:"c1-part:3",m:"Which sentence is correct? ___",o:["Opening the door, I saw her.","Opening the door, it was cold.","Opening the door, the phone rang."],w:["","it kann keine Tür öffnen.","Das Telefon öffnet keine Tür."]},
{id:"c1-part:4",m:"While ___ for the bus, I met an old friend.",o:["waiting","waited","having waited","I waiting"],w:["","Nach while in der Kurzform: -ing.","having waited wäre schon vorbei.","Entweder while waiting oder while I was waiting."],de:"Während ich auf den Bus wartete, traf ich eine alte Freundin."},
{id:"c1-part:5",g:"___ (live) abroad for years, he found it hard to settle down again.",a:["Having lived"],tr:[["^living$","Es war vorher und dauerte an: Having lived."],["^lived$","Aktiv und vorher: Having lived."]]},
{id:"c1-part:6",g:"___ (see) from above, the island looks like a whale.",a:["Seen"],tr:[["^seeing$","Die Insel sieht nicht, sie wird gesehen: Seen."],["^saw$","Partizip von see: seen."]]},
{id:"c1-part:7",s:"Having lost our map we had to ask for directions",de:"Da wir unsere Karte verloren hatten, mussten wir nach dem Weg fragen."},
{id:"c1-part:8",e:"Having spoke to both sides, she suggested a compromise.",x:1,f:"spoken",why:"having + dritte Form (Partizip): Having spoken."},
{id:"c1-part:9",t:"Da ich den Weg nicht kannte, nahm ich ein Taxi.",a:["Not knowing the way, I took a taxi","As I didn't know the way, I took a taxi","Since I didn't know the way, I took a taxi","Because I didn't know the way, I took a taxi","As I did not know the way, I took a taxi","Not knowing the way, I took a cab","Not knowing the way, I got a taxi"],tr:[["not known","Aktiv und gleichzeitig: Not knowing."],["knowing not","not steht vor dem Partizip: Not knowing."]]}
]},
{id:"c1-ellip", lv:"C1", title:"Weglassen wie ein Muttersprachler: so do I, I hope so",
tip:"Wiederhole nichts: So do I. / Neither have I. / I hope so. / I'd love to. / She said she would, and she did.",
rule:`Englisch lässt weg, was schon klar ist, und behält nur das Hilfsverb.
+ I've never been there, but my sister has.
- I've never been there, but my sister has been there never.
Zustimmen: so + Hilfsverb + Subjekt, verneint neither oder nor.
+ "I love this song." – "So do I."
+ "I can't swim." – "Neither can I."
Nach think, hope, suppose, expect: so. Verneint: I hope not, aber I don't think so.
+ "Is it going to rain?" – "I hope not."
Beim Infinitiv bleibt nur to stehen.
+ "Are you coming?" – "I'd love to, but I can't."
! Me too ist umgangssprachlich in Ordnung, me neither auch. In formellen Texten: so do I, nor do I.`,
items:[
{id:"c1-ellip:0",m:"\"I've never tried sushi.\" – \"___\"",o:["Neither have I.","So have I.","Neither I have.","I haven't too."],w:["","so steht bei bejahten Sätzen.","Hilfsverb vor Subjekt: Neither have I.","Verneint steht either: I haven't either."],de:"„Ich habe noch nie Sushi probiert.“ – „Ich auch nicht.“"},
{id:"c1-ellip:1",m:"\"Will it rain tomorrow?\" – \"___\"",o:["I hope not.","I don't hope so.","I hope it not.","I'm not hoping."],w:["","Bei hope steht not danach: I hope not.","it ist zu viel.","Unnatürlich als kurze Antwort."],de:"„Regnet es morgen?“ – „Ich hoffe nicht.“"},
{id:"c1-ellip:2",m:"She said she would call, and she ___.",o:["did","called it","does","would do"],w:["","it hat hier keinen Bezug.","Einfache Vergangenheit: did.","Es ist wirklich passiert: did."],de:"Sie sagte, sie würde anrufen, und das tat sie auch."},
{id:"c1-ellip:3",m:"I didn't want to go, but my parents ___.",o:["made me","made me to","did me","let me to"],w:["","Nach make steht kein to.","did me ergibt keinen Sinn.","let heißt erlauben, und ohne to."],de:"Ich wollte nicht hingehen, aber meine Eltern haben mich gezwungen."},
{id:"c1-ellip:4",m:"\"Would you like to join us?\" – \"I'd love ___, thanks.\"",o:["to","joining","to do","so"],w:["","Nach would love steht to, nicht -ing.","Ohne do: Das to allein reicht.","so steht nach think, hope, suppose."],de:"„Möchtest du mitkommen?“ – „Sehr gern, danke.“"},
{id:"c1-ellip:5",g:"\"I'm exhausted.\" – \"So ___ I.\"",a:["am"],tr:[["^do$","Im ersten Satz steht I am, also: So am I."],["^was$","Gegenwart: So am I."]]},
{id:"c1-ellip:6",g:"He doesn't eat meat, but his wife ___.",a:["does"],tr:[["^eats$","Das Verb wird nicht wiederholt, das Hilfsverb ersetzt es: does."],["^do$","his wife = she: does."]]},
{id:"c1-ellip:7",s:"I was not convinced and neither was the judge",de:"Ich war nicht überzeugt und der Richter auch nicht."},
{id:"c1-ellip:8",e:"I haven't seen him, and so has my sister.",x:5,f:"neither",why:"Verneint steht neither: ... and neither has my sister."},
{id:"c1-ellip:9",t:"„Ist der Laden offen?“ – „Ich glaube nicht.“ (Antwort übersetzen)",a:["I don't think so","No, I don't think so","I don't believe so"],tr:[["i think not","Klingt veraltet: I don't think so."],["i don't believe$","Es fehlt so: I don't believe so."],["i think no","Verneint wird think: I don't think so."]]}
]},
{id:"c1-report", lv:"C1", title:"Verben genau anschließen: deny doing, urge sb to do",
tip:"Jedes Verb hat sein Muster: deny doing, insist on doing, urge somebody to do, accuse somebody of doing.",
rule:`Statt say und tell gibt es genauere Verben. Jedes verlangt ein eigenes Muster.
Verb + -ing: admit, deny, suggest, recommend, regret.
+ He denied taking the money.
Verb + to: refuse, agree, threaten, offer, promise.
+ She refused to answer.
Verb + Person + to: urge, warn, remind, encourage, persuade.
+ They urged us to leave.
Verb + Präposition + -ing: insist on, apologise for, accuse sb of, blame sb for, congratulate sb on.
+ He apologised for being late.
- He apologised to be late.
! suggest steht nie mit Person + to: She suggested that we leave. Nicht: She suggested us to leave.`,
items:[
{id:"c1-report:0",m:"He denied ___ the documents.",o:["shredding","to shred","shred","of shredding"],w:["","deny + -ing.","Die Grundform reicht nicht: deny + -ing.","Kein of nach deny."],de:"Er bestritt, die Unterlagen vernichtet zu haben."},
{id:"c1-report:1",m:"The guide urged us ___ on the path.",o:["to stay","staying","stay","that we stay"],w:["","urge + Person + to.","Es fehlt to.","Nach urge us folgt direkt to stay."],de:"Der Guide riet uns dringend, auf dem Weg zu bleiben."},
{id:"c1-report:2",m:"She insisted ___ for the meal.",o:["on paying","to pay","paying","for paying"],w:["","insist braucht on + -ing.","on fehlt.","insist on, nicht for."],de:"Sie bestand darauf, das Essen zu bezahlen."},
{id:"c1-report:3",m:"I suggested ___ a second opinion.",o:["getting","to get","him to get","of getting"],w:["","suggest + -ing.","suggest steht nie mit Person + to.","Kein of nach suggest."],de:"Ich schlug vor, eine zweite Meinung einzuholen."},
{id:"c1-report:4",m:"They accused him ___ the truth.",o:["of hiding","to hide","for hiding","that he hid"],w:["","accuse + Person + of + -ing.","blame steht mit for, accuse mit of.","accuse steht nicht mit that."],de:"Sie warfen ihm vor, die Wahrheit zu verbergen."},
{id:"c1-report:5",g:"He apologised for ___ (interrupt) me.",a:["interrupting","having interrupted"],tr:[["^to interrupt$","Nach for steht -ing."],["^interrupt$","Nach einer Präposition steht -ing."]]},
{id:"c1-report:6",g:"She refused ___ (sign) the contract.",a:["to sign"],tr:[["^signing$","refuse + to: to sign."],["^sign$","Es fehlt to."]]},
{id:"c1-report:7",s:"The lawyer advised them not to sign anything",de:"Die Anwältin riet ihnen, nichts zu unterschreiben."},
{id:"c1-report:8",e:"We congratulated her for passing the exam.",x:3,f:"on",why:"congratulate somebody on: We congratulated her on passing the exam."},
{id:"c1-report:9",t:"Er gab zu, einen Fehler gemacht zu haben.",a:["He admitted making a mistake","He admitted having made a mistake","He admitted to making a mistake","He admitted that he had made a mistake","He admitted he had made a mistake","He admitted that he made a mistake","He admitted he'd made a mistake","He admitted to having made a mistake"],tr:[["admitted to make","admit (to) + -ing: admitted making."],["did a mistake|doing a mistake|done a mistake","Einen Fehler machen = make a mistake."]]}
]}
]
});
