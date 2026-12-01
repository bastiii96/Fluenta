/* Grammatik A2 – Ergänzung (Lernpfad 2.0) */
Fluenta.pack({
id: "grammar-a2-plus", title: "Grammatik A2 Ergänzung",
topics: [
{id:"a2-pp1", lv:"A2", title:"Present Perfect: ever, never, just",
tip:"Erfahrung ohne Zeitpunkt: Have you ever ...? Gerade eben: I've just ... Die 3. Form ist oft unregelmäßig (been, seen, eaten).",
rule:`Present Perfect = have/has + 3. Form. Es verbindet Vergangenheit und Jetzt.
+ I have visited Paris. (irgendwann, Zeitpunkt egal)
+ She has lost her keys. (Ergebnis: Sie hat sie jetzt nicht)
Mit ever fragt man nach Erfahrungen, never heißt noch nie.
+ Have you ever eaten sushi?
+ I have never been to Spain.
- I have never went to Spain.
just = gerade eben. Es steht zwischen have und 3. Form.
+ I've just finished my work.
! Sobald ein Zeitpunkt genannt wird (yesterday, last year), nimmst du Past Simple. Das vertiefst du auf B1.`,
items:[
{id:"a2-pp1:0",m:"Have you ever ___ a horse?",o:["ridden","rode","ride","riding"],w:["","rode ist Past Simple. Nach have die 3. Form: ridden.","Nach have die 3. Form, nicht die Grundform.","Nach have keine -ing-Form."],de:"Bist du schon mal geritten?"},
{id:"a2-pp1:1",m:"I've ___ finished my homework.",o:["just","yet","ever","since"],w:["","yet steht in Fragen und Verneinungen am Satzende.","ever fragt nach Erfahrung.","since braucht einen Zeitpunkt."],de:"Ich habe gerade meine Hausaufgaben fertig gemacht."},
{id:"a2-pp1:2",m:"She ___ never been to Italy.",o:["has","have","is","did"],w:["","have passt zu I/you/we/they.","been nach is ergibt keinen Sinn.","did bildet kein Present Perfect."],de:"Sie war noch nie in Italien."},
{id:"a2-pp1:3",m:"Oh no! I ___ my wallet.",o:["have lost","have lose","lost yesterday","am losing"],w:["","Nach have die 3. Form: lost.","Ohne have klingt es neutral, mit yesterday wäre es Past Simple, passt aber nicht zum Ausruf.","Verlieren passiert in einem Moment, kein -ing."],de:"Oh nein! Ich habe meinen Geldbeutel verloren."},
{id:"a2-pp1:4",m:"We ___ that film. Let's watch something else.",o:["have seen","have saw","seen","has seen"],w:["","saw ist Past Simple. 3. Form: seen.","Ohne have fehlt das Hilfsverb.","we braucht have."],de:"Den Film haben wir schon gesehen."},
{id:"a2-pp1:5",g:"I have never ___ (eat) Indian food.",a:["eaten"],tr:[["^ate$","ate ist Past Simple. 3. Form: eaten."],["^eated$","eat ist unregelmäßig: eat – ate – eaten."]]},
{id:"a2-pp1:6",g:"___ you ever been to London? (Hilfsverb)",a:["have"],tr:[["^did$","ever + Erfahrung: Present Perfect mit have."],["^were$","been gehört zu have: Have you ever been ...?"]]},
{id:"a2-pp1:7",s:"Have you ever met a famous person",de:"Hast du schon mal einen berühmten Menschen getroffen?"},
{id:"a2-pp1:8",e:"He has went to the supermarket.",x:2,f:"gone",why:"Nach has die 3. Form: gone (go – went – gone)."},
{id:"a2-pp1:9",t:"Ich habe den Bericht gerade geschickt.",a:["I have just sent the report","I've just sent the report"],tr:[["just send","3. Form von send: sent."],["i sent just","just steht zwischen have und der 3. Form."]]}
]},
{id:"a2-should", lv:"A2", title:"Ratschläge: should und could",
tip:"Rat: You should ... Vorschlag: You could ... Danach immer die Grundform ohne to.",
rule:`should = sollte. Damit gibt man Ratschläge.
+ You should see a doctor.
- You should to see a doctor.
Verneinung: shouldn't.
+ You shouldn't work so much.
could = könnte. Damit macht man vorsichtige Vorschläge.
+ We could go to the cinema tonight.
Frage nach Rat: Should I ...?
+ Should I call her?
! Nach should, could, can, must folgt die Grundform. Kein to, kein -s.`,
items:[
{id:"a2-should:0",m:"You look tired. You ___ go to bed early.",o:["should","should to","shoulds","are should"],w:["","Nach should kein to.","should ändert sich nie, kein -s.","should braucht kein be."],de:"Du siehst müde aus. Du solltest früh ins Bett gehen."},
{id:"a2-should:1",m:"You ___ eat so much sugar. It's bad for you.",o:["shouldn't","don't should","should not to","mustn't to"],w:["","Kein don't vor should.","Kein to nach should not.","Kein to nach mustn't, und mustn't ist ein Verbot, kein Rat."],de:"Du solltest nicht so viel Zucker essen."},
{id:"a2-should:2",m:"___ I take an umbrella?",o:["Should","Do I should","Must to","Am I should"],w:["","Kein do vor should.","Kein to.","Kein be vor should."],de:"Soll ich einen Regenschirm mitnehmen?"},
{id:"a2-should:3",m:"I'm bored. — We ___ play a game.",o:["could","can to","should to","would"],w:["","Kein to nach can.","Kein to nach should.","would ist hier unvollständig: We would play wäre eine Bedingung."],de:"Mir ist langweilig. — Wir könnten ein Spiel spielen."},
{id:"a2-should:4",m:"He ___ apologise to his sister.",o:["should","shoulds","should to","is should"],w:["","Kein -s bei Modalverben.","Kein to.","Kein is."],de:"Er sollte sich bei seiner Schwester entschuldigen."},
{id:"a2-should:5",g:"You ___ (sollte) try the fish here. It's great.",a:["should","ought to"],tr:[["^must$","must ist stärker (müssen). Für einen Rat: should."]]},
{id:"a2-should:6",g:"You shouldn't ___ (drive) so fast.",a:["drive"],tr:[["^to drive$","Nach shouldn't kein to."],["^driving$","Nach Modalverb die Grundform."]]},
{id:"a2-should:7",s:"What do you think I should do",de:"Was meinst du, was ich tun sollte?"},
{id:"a2-should:8",e:"You should to ask your boss.",x:2,f:"–",why:"Nach should kein to: You should ask your boss."},
{id:"a2-should:9",t:"Du solltest mehr Wasser trinken.",a:["You should drink more water","You ought to drink more water"],tr:[["should to","Nach should kein to."]]}
]},
{id:"a2-conj", lv:"A2", title:"Sätze verbinden: because, so, but, when",
tip:"because = weil (Grund), so = deshalb (Folge), but = aber, when = wenn/als. Wortstellung bleibt normal: Subjekt + Verb.",
rule:`because nennt den Grund, so die Folge.
+ I stayed at home because I was ill.
+ I was ill, so I stayed at home.
Im Englischen bleibt die Wortstellung nach because normal. Das Verb wandert nicht ans Ende.
+ ... because I was ill.
- ... because I ill was.
but zeigt einen Gegensatz, and verbindet Gleiches.
+ The hotel was nice, but the food was terrible.
when = wenn (jedes Mal, sobald) oder als (einmal in der Vergangenheit).
+ When I was a child, I lived in Hamburg.
! Deutsch weil + Verb am Ende. Englisch nie: because I have no time.`,
items:[
{id:"a2-conj:0",m:"I'm learning English ___ I need it for my job.",o:["because","so","but","when"],w:["","so nennt die Folge, nicht den Grund.","but ist ein Gegensatz.","when ist eine Zeitangabe."],de:"Ich lerne Englisch, weil ich es für meinen Job brauche."},
{id:"a2-conj:1",m:"It was raining, ___ we took the car.",o:["so","because","but","or"],w:["","because würde den Grund einleiten. Hier folgt die Folge: so.","but wäre ein Gegensatz.","or = oder."],de:"Es regnete, deshalb nahmen wir das Auto."},
{id:"a2-conj:2",m:"I called you, ___ you didn't answer.",o:["but","so","because","and so"],w:["","so passt nicht: Nicht-Abnehmen ist keine Folge des Anrufs.","because ergibt keinen Sinn.","and so = und deshalb, passt nicht."],de:"Ich habe dich angerufen, aber du bist nicht rangegangen."},
{id:"a2-conj:3",m:"___ I was young, I played football every day.",o:["When","If","Because","So"],w:["","Deutsch als (einmal in der Vergangenheit) = when, nicht if.","because passt nicht zur Zeitangabe.","so steht nicht am Satzanfang mit dieser Bedeutung."],de:"Als ich jung war, habe ich jeden Tag Fußball gespielt."},
{id:"a2-conj:4",m:"She can't come ___ she has to work.",o:["because","because of","so","although"],w:["","because of steht vor einem Nomen (because of the weather), nicht vor einem Satz.","so wäre die Folge.","although = obwohl."],de:"Sie kann nicht kommen, weil sie arbeiten muss."},
{id:"a2-conj:5",g:"I didn't buy it ___ it was too expensive. (weil)",a:["because","as","since"],tr:[["^weil$","Englisch: because."],["^because of$","Vor einem ganzen Satz nur because."]]},
{id:"a2-conj:6",g:"The shop was closed, ___ we went home. (deshalb)",a:["so"],tr:[["^because$","because nennt den Grund. Folge: so."]]},
{id:"a2-conj:7",s:"I can't come because I have no time",de:"Ich kann nicht kommen, weil ich keine Zeit habe.",alt:["I can't come because I don't have time"]},
{id:"a2-conj:8",e:"I stayed in bed because of I was sick.",x:5,f:"–",why:"Vor einem ganzen Satz steht nur because. because of nur vor einem Nomen: because of the flu."},
{id:"a2-conj:9",t:"Wir sind zu Hause geblieben, weil es geregnet hat.",a:["We stayed at home because it was raining","We stayed at home because it rained","We stayed home because it was raining","We stayed home because it rained"],tr:[["because it raining was","Wortstellung: because it was raining."]]}
]},
{id:"a2-poss", lv:"A2", title:"mine, yours und whose",
tip:"Vor einem Nomen: my, your, her. Allein stehend: mine, yours, hers. Wessen? = Whose?",
rule:`Besitzbegleiter stehen vor einem Nomen.
+ This is my bag.
Besitzpronomen stehen allein, ohne Nomen dahinter.
+ This bag is mine.
- This bag is my.
Die Formen: mine, yours, his, hers, ours, theirs.
+ Is this coat yours or hers?
- Is this yours's?
Whose fragt nach dem Besitzer.
+ Whose phone is this?
! Kein Apostroph bei yours, hers, ours, theirs, its.`,
items:[
{id:"a2-poss:0",m:"That umbrella isn't mine. ___ is blue.",o:["Mine","My","Me","My's"],w:["","my braucht ein Nomen dahinter (my umbrella).","me ist Objektpronomen.","Gibt es nicht."],de:"Der Schirm gehört nicht mir. Meiner ist blau."},
{id:"a2-poss:1",m:"Is this pen ___?",o:["yours","your","your's","you"],w:["","your braucht ein Nomen dahinter (your pen).","Kein Apostroph: yours.","you ist kein Besitzwort."],de:"Ist das dein Stift?"},
{id:"a2-poss:2",m:"___ car is parked in front of my garage?",o:["Whose","Who's","Who","Which's"],w:["","Who's = Who is. Besitz: Whose.","Who fragt nach einer Person, nicht nach dem Besitzer.","Gibt es nicht."],de:"Wessen Auto parkt vor meiner Garage?"},
{id:"a2-poss:3",m:"These seats are ___. We booked them.",o:["ours","our","our's","us"],w:["","our braucht ein Nomen dahinter.","Kein Apostroph.","us ist Objektpronomen."],de:"Diese Plätze gehören uns. Wir haben sie gebucht."},
{id:"a2-poss:4",m:"The dog is wagging ___ tail.",o:["its","it's","his's","it"],w:["","it's = it is.","Gibt es nicht.","it ist kein Besitzwort."],de:"Der Hund wedelt mit seinem Schwanz."},
{id:"a2-poss:5",g:"The decision is ___. (ihre, Sie = she)",a:["hers"],tr:[["^her$","Allein stehend: hers."],["^her's$","Kein Apostroph: hers."]]},
{id:"a2-poss:6",g:"___ keys are these? (Wessen)",a:["whose"],tr:[["^who's$","Who's = Who is. Besitz: Whose."]]},
{id:"a2-poss:7",s:"Whose turn is it",de:"Wer ist dran?"},
{id:"a2-poss:8",e:"Is this jacket your?",x:3,f:"yours?",why:"Ohne Nomen dahinter: yours."},
{id:"a2-poss:9",t:"Das Haus gehört ihnen.",a:["The house is theirs","That house is theirs","The house belongs to them","That house belongs to them"],tr:[["their's","Kein Apostroph: theirs."]]}
]},
{id:"a2-some", lv:"A2", title:"something, anything, nobody, everywhere",
tip:"some- im bejahten Satz und bei Angeboten, any- in Fragen und Verneinung, no- bei Verneinung ohne not.",
rule:`some + thing/body/where in bejahten Sätzen.
+ I've got something for you.
+ Somebody is at the door.
any in Fragen und nach not.
+ Is there anything to eat?
+ I didn't see anybody.
no- ersetzt not ... any-. Nie doppelt verneinen.
+ I saw nobody. = I didn't see anybody.
- I didn't see nobody.
every- = alle, jeder, überall. Danach Verb im Singular.
+ Everybody is here.
- Everybody are here.
! Bei Angeboten und Bitten trotzdem some: Would you like something to drink?`,
items:[
{id:"a2-some:0",m:"There's ___ in the fridge. It's empty.",o:["nothing","anything","something","everything"],w:["","anything nur nach not oder in Fragen: There isn't anything.","something widerspricht It's empty.","everything widerspricht It's empty."],de:"Im Kühlschrank ist nichts. Er ist leer."},
{id:"a2-some:1",m:"I didn't tell ___.",o:["anybody","nobody","somebody","everybody"],w:["","Doppelte Verneinung: didn't + nobody ist falsch.","somebody passt nicht nach not.","Unpassend: Ich habe es nicht allen erzählt ist eine andere Aussage."],de:"Ich habe es niemandem erzählt."},
{id:"a2-some:2",m:"Would you like ___ to drink?",o:["something","anything","nothing","everything"],w:["","Bei Angeboten nimmt man some, auch in Fragen.","nothing passt nicht zu einem Angebot.","everything = alles, unpassend."],de:"Möchtest du etwas zu trinken?"},
{id:"a2-some:3",m:"Everybody ___ ready.",o:["is","are","be","were being"],w:["","everybody steht mit Singular: is.","be ist die Grundform.","Falsche Zeitform."],de:"Alle sind bereit."},
{id:"a2-some:4",m:"I've looked ___ for my glasses.",o:["everywhere","anywhere","somewhere","nowhere"],w:["","anywhere passt nicht in einen bejahten Satz.","somewhere = irgendwo, passt nicht zu gesucht.","nowhere = nirgends, ergibt keinen Sinn."],de:"Ich habe überall nach meiner Brille gesucht."},
{id:"a2-some:5",g:"Is there ___ I can do for you? (irgendetwas)",a:["anything","something"],tr:[["^nothing$","In der Frage: anything (oder something als Angebot)."]]},
{id:"a2-some:6",g:"I know ___ here. Everyone is new to me. (niemand)",a:["nobody","no one","no-one"],tr:[["^anybody$","Ohne not: nobody."]]},
{id:"a2-some:7",s:"Somebody left a message for you",de:"Jemand hat eine Nachricht für dich hinterlassen."},
{id:"a2-some:8",e:"I didn't see nothing.",x:3,f:"anything.",why:"Keine doppelte Verneinung: I didn't see anything oder I saw nothing."},
{id:"a2-some:9",t:"Ich habe meinen Schlüssel nirgends gefunden.",a:["I didn't find my key anywhere","I couldn't find my key anywhere","I found my key nowhere","I didn't find my keys anywhere","I couldn't find my keys anywhere"],tr:[["didn't find my keys? nowhere","Doppelte Verneinung. Nach didn't: anywhere."]]}
]}
]
});
