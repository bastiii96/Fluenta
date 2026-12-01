/* Grammatik B2 */
Fluenta.pack({
id: "grammar-b2", title: "Grammatik B2",
topics: [
{id:"b2-cond2", lv:"B2", title:"if-Sätze Typ 2 und 3",
tip:"Typ 2: if + Past, would. Typ 3: if + had + 3. Form, would have + 3. Form. Nie would im if-Teil.",
rule:`Typ 2: unwahrscheinlich oder nicht real, jetzt oder in Zukunft.
if + Past Simple, would + Grundform
+ If I had more time, I would learn Spanish.
+ If I were you, I would take the job. (were auch bei I/he/she)
Typ 3: nicht real in der Vergangenheit, es ist anders gekommen.
if + had + 3. Form, would have + 3. Form
+ If we had left earlier, we would have caught the train.
Nie would im if-Teil.
- If I would have time, ...
- If we would have known, ...`,
items:[
{id:"b2-cond2:0",m:"If I ___ more money, I would travel more.",o:["had","would have","have","will have"],w:["","Kein would im if-Teil. Typ 2: if + Past.","have wäre Typ 1 und passt nicht zu would.","will gehört nicht in den if-Teil."],de:"Wenn ich mehr Geld hätte, würde ich mehr reisen."},
{id:"b2-cond2:1",m:"If I ___ you, I would accept the offer.",o:["were","am","would be","be"],w:["","Nicht real (ich bin nicht du): Past, also were.","Kein would im if-Teil.","Die Grundform passt nicht."],de:"An deiner Stelle würde ich das Angebot annehmen."},
{id:"b2-cond2:2",m:"If we had known about the traffic, we ___ earlier.",o:["would have left","would leave","will leave","had left"],w:["","would leave (Typ 2) passt nicht zu had known.","Typ 1 passt nicht.","had left gehört in den if-Teil, nicht in den Hauptsatz."],de:"Hätten wir vom Stau gewusst, wären wir früher losgefahren."},
{id:"b2-cond2:3",m:"What would you do if you ___ the lottery?",o:["won","would win","win","had won"],w:["","Kein would im if-Teil.","win wäre Typ 1. Mit would passt Typ 2: won.","had won wäre Typ 3 und würde would have verlangen."],de:"Was würdest du tun, wenn du im Lotto gewinnen würdest?"},
{id:"b2-cond2:4",g:"If she ___ (study) harder, she would have passed the exam.",a:["had studied","'d studied"],tr:[["would have studied","Kein would im if-Teil: If she had studied."],["^studied$","Typ 3 im if-Teil: had studied."]]},
{id:"b2-cond2:5",s:"What would you do if you lost your job",de:"Was würdest du tun, wenn du deinen Job verlieren würdest?"},
{id:"b2-cond2:6",e:"If I were you, I will accept the offer.",x:5,f:"would",why:"Typ 2 (If I were you) verlangt im Hauptsatz would, nicht will."},
{id:"b2-cond2:7",t:"Wenn ich Zeit hätte, würde ich dir helfen.",a:["If I had time, I would help you","If I had time, I'd help you","If I had time I would help you","If I had time I'd help you","I would help you if I had time","I'd help you if I had time","If I had the time, I would help you","If I had the time, I'd help you"],tr:[["would have time","Kein would im if-Teil: If I had time."],["will help","Nicht real: would help, nicht will."]]}
]},

{id:"b2-ppc", lv:"B2", title:"Present Perfect Continuous",
tip:"Dauer bis jetzt betonen: have/has been + -ing. Typisch mit how long, for, since.",
rule:`have/has been + Verb-ing
Betont die Dauer einer Tätigkeit bis jetzt (oft mit for/since, how long).
+ I have been waiting for an hour.
+ How long have you been learning English?
Ergebnis oder Menge → Simple, Dauer oder Tätigkeit → Continuous.
+ I've written five emails. (Menge)
+ I've been writing emails all morning. (Dauer)
Zustandsverben (know, like, have als besitzen) bleiben im Simple.
- I've been knowing him for years.
+ I've known him for years.`,
items:[
{id:"b2-ppc:0",m:"I ___ for the bus for 30 minutes.",o:["have been waiting","am waiting","wait","waited since"],w:["","Deutsch: Ich warte seit 30 Minuten. Englisch: Dauer bis jetzt = have been waiting.","Präsens passt nicht zu for 30 minutes bis jetzt.","since braucht einen Zeitpunkt, und es fehlt der Bezug zu jetzt."],de:"Ich warte seit 30 Minuten auf den Bus."},
{id:"b2-ppc:1",m:"How long ___ English?",o:["have you been learning","are you learning","do you learn","you learn"],w:["","how long + Präsens ist ein typischer Germanismus (Wie lange lernst du schon?).","how long + Präsens fragt nicht nach der Dauer bis jetzt.","Die Frage braucht ein Hilfsverb."],de:"Wie lange lernst du schon Englisch?"},
{id:"b2-ppc:2",m:"I ___ him for ten years.",o:["have known","have been knowing","know","am knowing"],w:["","know ist ein Zustandsverb, kein Continuous.","seit bis heute verlangt Present Perfect.","Zustandsverb, keine -ing-Form."],de:"Ich kenne ihn seit zehn Jahren."},
{id:"b2-ppc:3",m:"She's tired because she ___ all day.",o:["has been working","has worked five hours ago","works","is work"],w:["","ago gehört zum Past Simple, nicht zum Present Perfect.","Present Simple erklärt nicht, warum sie jetzt müde ist.","is work gibt es nicht."],de:"Sie ist müde, weil sie den ganzen Tag gearbeitet hat."},
{id:"b2-ppc:4",g:"We ___ (try) to call you since this morning.",a:["have been trying","'ve been trying"],tr:[["^are trying|^try","seit bis jetzt: have been trying."],["have tried","Möglich, aber die Dauer bis jetzt betont have been trying."]]},
{id:"b2-ppc:5",s:"How long have you been living here",de:"Wie lange wohnst du schon hier?"},
{id:"b2-ppc:6",e:"It is raining since this morning.",x:1,f:"has been",why:"seit bis jetzt: It has been raining since this morning."},
{id:"b2-ppc:7",t:"Wir warten seit einer Stunde auf dich.",a:["We have been waiting for you for an hour","We've been waiting for you for an hour","We have been waiting for you for one hour","We've been waiting for you for one hour","We have been waiting an hour for you","We've been waiting an hour for you"],tr:[["^we wait|^we are waiting|^we're waiting","seit bis jetzt: We have been waiting."],["since an hour|since one hour","Zeitraum: for an hour."],["waiting on","warten auf = wait for."]]}
]},

{id:"b2-reported", lv:"B2", title:"Indirekte Fragen und Rede",
tip:"Indirekte Frage: kein do, normale Wortstellung. ob = whether/if, ohne Komma davor.",
rule:`Indirekte Fragen: Wortstellung wie im Aussagesatz, kein do/does/did.
+ Could you tell me where the station is?
- Could you tell me where is the station?
+ Do you know when the shop opens?
- Do you know when does the shop open?
ob = whether oder if, im Englischen ohne Komma davor.
+ I don't know whether he's coming.
Indirekte Rede nach Vergangenheit: Die Zeit rückt oft eine Stufe zurück.
+ He said (that) he was tired. (direkt: I am tired)
+ She asked if we had finished.`,
items:[
{id:"b2-reported:0",m:"Could you tell me where ___?",o:["the station is","is the station","does the station be","the station does"],w:["","Indirekte Frage: Wortstellung wie im Aussagesatz, Verb nach hinten.","Hilfsverb do hat in indirekten Fragen nichts zu suchen.","Falsche Verbform."],de:"Können Sie mir sagen, wo der Bahnhof ist?"},
{id:"b2-reported:1",m:"I don't know ___ he will come.",o:["whether","that","what","does"],w:["","that bedeutet dass, nicht ob.","what bedeutet was.","Kein Hilfsverb in indirekten Fragen."],de:"Ich weiß nicht, ob er kommt."},
{id:"b2-reported:2",m:"Do you know when the film ___?",o:["starts","does start","does it start","start"],w:["","Kein do in der indirekten Frage.","Kein do und keine Fragewortstellung.","the film = it: starts."],de:"Weißt du, wann der Film anfängt?"},
{id:"b2-reported:3",m:"He said he ___ tired.",o:["was","is being","were","be"],w:["","is being ist falsch. Nach said rückt die Zeit zurück: was.","were passt nicht zu he.","Die Grundform passt nicht."],de:"Er sagte, er sei müde."},
{id:"b2-reported:4",g:"She asked me what time it ___.",a:["was","is"],tr:[["^is it$|was it","Indirekte Frage: what time it was, nicht was it."]]},
{id:"b2-reported:5",s:"Could you tell me how much it costs",de:"Können Sie mir sagen, wie viel es kostet?"},
{id:"b2-reported:6",e:"Tell me what do you want.",x:3,f:"–",why:"Indirekte Frage: kein do, normale Wortstellung. Tell me what you want."},
{id:"b2-reported:7",t:"Weißt du, ob der Laden heute offen ist?",a:["Do you know if the shop is open today","Do you know whether the shop is open today","Do you know if the store is open today","Do you know whether the store is open today"],tr:[["is the shop|is the store","Indirekte Frage: if the shop is open, nicht is the shop open."],["know, if|know, whether","Vor if/whether kein Komma."]]}
]},

{id:"b2-pastperf", lv:"B2", title:"Past Perfect",
tip:"Vorvergangenheit: had + 3. Form. Was vor einem anderen Ereignis in der Vergangenheit schon passiert war.",
rule:`had + 3. Form = Vorvergangenheit
Zeigt, was vor einem anderen Zeitpunkt in der Vergangenheit schon passiert war.
+ When we arrived, the train had already left.
(Erst fuhr der Zug ab, dann kamen wir.)
+ When we arrived, the train left. (gleichzeitig oder danach)
Typisch mit already, before, after, by the time, never ... before.
+ By the time I called, he had gone to bed.`,
items:[
{id:"b2-pastperf:0",m:"When we got to the station, the train ___.",o:["had already left","has already left","already leaves","leaves"],w:["","Present Perfect bezieht sich auf jetzt, nicht auf einen Punkt in der Vergangenheit.","Präsens passt nicht.","Präsens passt nicht."],de:"Als wir am Bahnhof ankamen, war der Zug schon weg."},
{id:"b2-pastperf:1",m:"She was nervous because she ___ a plane before.",o:["had never taken","never took","has never taken","never takes"],w:["","never took geht umgangssprachlich, aber before verlangt die Vorvergangenheit: had never taken.","Present Perfect passt nicht zu was.","Präsens passt nicht."],de:"Sie war nervös, weil sie noch nie geflogen war."},
{id:"b2-pastperf:2",m:"By the time we finished dinner, everyone ___ home.",o:["had gone","goes","has gone","go"],w:["","Präsens passt nicht.","Present Perfect passt nicht zur Vergangenheit.","Präsens passt nicht."],de:"Als wir mit dem Essen fertig waren, waren alle schon nach Hause gegangen."},
{id:"b2-pastperf:3",g:"I realised that I ___ (forget) my keys.",a:["had forgotten","'d forgotten"],tr:[["had forgot\\b","3. Form: forgotten."],["^forgot$","Vorvergangenheit: had forgotten."]]},
{id:"b2-pastperf:4",s:"I realised that I had left my phone at home",de:"Mir wurde klar, dass ich mein Handy zu Hause gelassen hatte."},
{id:"b2-pastperf:5",e:"After he has finished work, he went home.",x:2,f:"had",why:"Vorvergangenheit vor went: After he had finished work, ..."},
{id:"b2-pastperf:6",t:"Ich hatte den Film schon gesehen.",a:["I had already seen the film","I'd already seen the film","I had seen the film already","I had already seen the movie","I'd already seen the movie"],tr:[["have already seen","Vorvergangenheit: had, nicht have."],["had already saw","3. Form: seen."]]}
]},

{id:"b2-prepcol", lv:"B2", title:"Feste Präpositionen",
tip:"Präpositionen nicht aus dem Deutschen übersetzen, sondern als Paket lernen.",
rule:`Viele Verben, Adjektive und Nomen haben feste Präpositionen, die oft nicht dem Deutschen entsprechen.
+ depend on (abhängen von) - depend from
+ interested in (interessiert an) - interested for
+ married to (verheiratet mit) - married with
+ afraid of (Angst vor), good at (gut in), proud of (stolz auf)
+ wait for, look for, apply for, pay for
+ by Friday (spätestens Freitag), until Friday (die ganze Zeit bis Freitag)
! Lerne Wörter immer mit Partnerwort: nicht nur depend, sondern depend on.`,
items:[
{id:"b2-prepcol:0",m:"It depends ___ the weather.",o:["on","from","of","by"],w:["","abhängen von verleitet zu from. Englisch: depend on.","depend of gibt es nicht.","by passt hier nicht."],de:"Das hängt vom Wetter ab."},
{id:"b2-prepcol:1",m:"She is married ___ an Englishman.",o:["to","with","by","at"],w:["","verheiratet mit verleitet zu with. Englisch: married to.","by passt nicht.","at passt nicht."],de:"Sie ist mit einem Engländer verheiratet."},
{id:"b2-prepcol:2",m:"Please send it ___ Wednesday at the latest.",o:["by","until","till","since"],w:["","until heißt die ganze Zeit bis. Frist (spätestens): by.","till = until, auch falsch für eine Frist.","since heißt seit."],de:"Bitte schick es spätestens bis Mittwoch."},
{id:"b2-prepcol:3",m:"My son is afraid ___ dogs.",o:["of","from","before","for"],w:["","Angst vor verleitet zu before oder from. Englisch: afraid of.","before heißt vorher.","for passt nicht."],de:"Mein Sohn hat Angst vor Hunden."},
{id:"b2-prepcol:4",m:"We're very proud ___ you.",o:["of","on","about","for"],w:["","stolz auf verleitet zu on. Englisch: proud of.","about passt nicht.","for passt nicht."],de:"Wir sind sehr stolz auf dich."},
{id:"b2-prepcol:5",g:"I'm interested ___ photography.",a:["in"],tr:[["\\bfor\\b","interessiert an = interested in."]]},
{id:"b2-prepcol:6",s:"She is very good at solving problems",de:"Sie kann sehr gut Probleme lösen."},
{id:"b2-prepcol:7",e:"The price depends from the season.",x:3,f:"on",why:"depend on, nicht from."},
{id:"b2-prepcol:8",t:"Ich warte seit zehn Minuten auf dich.",a:["I have been waiting for you for ten minutes","I've been waiting for you for ten minutes","I have been waiting for you for 10 minutes","I've been waiting for you for 10 minutes"],tr:[["wait(ing)? on you","warten auf = wait for."],["since ten|since 10","Zeitraum: for ten minutes."],["^i wait|^i am waiting|^i'm waiting","seit bis jetzt: I have been waiting."]]}
]},

{id:"b2-ff", lv:"B2", title:"Falsche Freunde",
tip:"Ähnlich klingende Wörter bedeuten oft etwas anderes. become ≠ bekommen.",
rule:`Wörter, die deutsch aussehen, aber etwas anderes bedeuten:
become = werden (bekommen = get/receive)
actually = tatsächlich, eigentlich (aktuell = current)
eventually = schließlich (eventuell = possibly, maybe)
sensible = vernünftig (sensibel = sensitive)
chef = Koch (Chef = boss)
gift = Geschenk (Gift = poison)
handy = praktisch (Handy = mobile phone)
also = auch (also = so, therefore)
+ When will I get the results?
- When will I become the results?`,
items:[
{id:"b2-ff:0",m:"When will we ___ the results?",o:["get","become","bekome","take"],w:["","become heißt werden, nicht bekommen.","Das gibt es nicht.","take heißt nehmen."],de:"Wann bekommen wir die Ergebnisse?"},
{id:"b2-ff:1",m:"What is the ___ situation?",o:["current","actual","eventual","handy"],w:["","actual heißt tatsächlich. aktuell = current.","eventual heißt schließlich, letztendlich.","handy heißt praktisch."],de:"Wie ist die aktuelle Lage?"},
{id:"b2-ff:2",m:"We could ___ go by train.",o:["possibly","eventually","actually","sensibly"],w:["","eventually heißt schließlich. eventuell = possibly oder maybe.","actually heißt tatsächlich.","sensibly heißt vernünftigerweise."],de:"Wir könnten eventuell mit dem Zug fahren."},
{id:"b2-ff:3",m:"That's a very ___ decision.",o:["sensible","sensitive","sensibel","sense"],w:["","sensitive heißt sensibel, empfindlich.","Das ist Deutsch.","sense ist ein Nomen."],de:"Das ist eine sehr vernünftige Entscheidung."},
{id:"b2-ff:4",g:"I left my ___ (Handy) at home.",a:["phone","mobile","mobile phone","cell phone","cellphone","smartphone"],tr:[["handy","handy heißt praktisch. Handy = phone / mobile (phone)."]]},
{id:"b2-ff:5",s:"My boss gave me a nice gift",de:"Mein Chef hat mir ein schönes Geschenk gemacht."},
{id:"b2-ff:6",e:"She wants to become a puppy for her birthday.",x:3,f:"get",why:"become heißt werden. bekommen = get oder receive."},
{id:"b2-ff:7",t:"Ich habe eine Mail von meinem Chef bekommen.",a:["I got an email from my boss","I have got an email from my boss","I've got an email from my boss","I received an email from my boss","I have received an email from my boss","I've received an email from my boss","I got an e-mail from my boss","I've had an email from my boss"],tr:[["became|become","bekommen = get oder receive. become heißt werden."],["\\bchef\\b","Chef (Vorgesetzter) = boss. chef ist ein Koch."]]}
]},

{id:"b2-polite", lv:"B2", title:"Höflich formulieren",
tip:"Englisch klingt direkt schnell unhöflich. Weicher: Could you ...? I was wondering if ... I'm afraid ...",
rule:`Bitten werden höflicher mit Fragen und Abschwächern.
+ Could you send me the details, please?
+ Would you mind waiting a moment?
+ I was wondering if you could help me.
Schlechte Nachrichten weicher verpacken: I'm afraid ..., Unfortunately ...
+ I'm afraid I can't make it on Friday.
Widersprechen ohne anzugreifen:
+ I see your point, but ... / I'm not sure I agree.
- You are wrong.
! I want ... klingt fordernd. Besser: I'd like ... oder Could I have ...?`,
items:[
{id:"b2-polite:0",m:"In a restaurant: ___ the bill, please?",o:["Could we have","We want","Give us","We become"],w:["","We want klingt fordernd und unhöflich.","Befehlsform klingt unhöflich.","become heißt werden."],de:"Könnten wir bitte die Rechnung haben?"},
{id:"b2-polite:1",m:"___ waiting a moment?",o:["Would you mind","Do you mind to","Can you mind","Would you mind to"],w:["","mind + -ing, kein to.","can mind gibt es nicht.","Nach mind kein to."],de:"Würde es Ihnen etwas ausmachen, kurz zu warten?"},
{id:"b2-polite:2",m:"___ I can't come to the party.",o:["I'm afraid","I'm scared","I fear that","Sadly to say"],w:["","I'm scared heißt ich habe Angst.","I fear that klingt dramatisch und steif.","Sadly to say ist kein natürliches Englisch."],de:"Leider kann ich nicht zur Party kommen."},
{id:"b2-polite:3",m:"I ___ if you could help me.",o:["was wondering","am wonder","wonder me","was asking me"],w:["","am wonder ist falsch. Höflich: I was wondering if ...","wonder ist nicht reflexiv.","Kein natürliches Englisch."],de:"Ich wollte fragen, ob Sie mir helfen könnten."},
{id:"b2-polite:4",g:"___ I have a glass of water, please?",a:["Could","Can","May"],tr:[["^do$","Bitte um etwas: Could/Can I have ...?"]]},
{id:"b2-polite:5",s:"I see your point but I am not sure",de:"Ich verstehe deinen Punkt, aber ich bin mir nicht sicher."},
{id:"b2-polite:6",e:"Could you please to send me the photos?",x:3,f:"–",why:"Nach could kein to: Could you please send me ...?"},
{id:"b2-polite:7",t:"Ich hätte gern einen Kaffee.",a:["I'd like a coffee","I would like a coffee","I'd like a coffee please","Could I have a coffee","Could I have a coffee please","Can I have a coffee please","Can I have a coffee"],tr:[["i want","I want klingt fordernd. Höflich: I'd like ..."],["i would have","hätte gern = would like."]]}
]},

{id:"b2-phrasal2", lv:"B2", title:"Phrasal Verbs für Fortgeschrittene",
tip:"In Gesprächen klingen Phrasal Verbs natürlicher als die lateinischen Wörter: put off statt postpone.",
rule:`Viele Alltags- und Arbeitsgespräche leben von Phrasal Verbs.
+ put off = verschieben (postpone)
+ come up with = sich ausdenken, vorschlagen
+ sort out = klären, regeln
+ figure out = herausfinden, verstehen
+ get along with = sich verstehen mit
+ turn down = ablehnen (auch: leiser stellen)
+ look into = prüfen, sich ansehen
+ get back to sb = sich wieder melden
- Don't put it of. (Schreibweise: off)`,
items:[
{id:"b2-phrasal2:0",m:"We had to ___ the trip until next month.",o:["put off","put on","put up","put out"],w:["","put on heißt anziehen oder anmachen.","put up heißt aufhängen oder unterbringen.","put out heißt löschen."],de:"Wir mussten den Ausflug auf nächsten Monat verschieben."},
{id:"b2-phrasal2:1",m:"Do you ___ your neighbours?",o:["get along with","get on to","get away with","get over"],w:["","get on to heißt jemanden kontaktieren.","get away with heißt ungestraft davonkommen.","get over heißt über etwas hinwegkommen."],de:"Verstehst du dich mit deinen Nachbarn?"},
{id:"b2-phrasal2:2",m:"She ___ a great idea for the party.",o:["came up with","came across","came over","came into"],w:["","come across heißt zufällig finden.","come over heißt vorbeikommen.","come into heißt erben oder hereinkommen."],de:"Sie hatte eine tolle Idee für die Party."},
{id:"b2-phrasal2:3",m:"They offered him the job, but he ___ it ___.",o:["turned / down","turned / off","turned / up","turned / over"],w:["","turn off heißt ausschalten.","turn up heißt auftauchen oder lauter machen.","turn over heißt umdrehen."],de:"Sie haben ihm den Job angeboten, aber er hat abgelehnt."},
{id:"b2-phrasal2:4",g:"I'll get ___ to you tomorrow with an answer.",a:["back"],tr:[["^again$","sich wieder melden = get back to sb."]]},
{id:"b2-phrasal2:5",s:"We need to sort out this problem quickly",alt:["We need to sort this problem out quickly"],de:"Wir müssen dieses Problem schnell klären."},
{id:"b2-phrasal2:6",e:"I can't figure it of.",x:4,f:"out.",why:"herausfinden, verstehen = figure out."},
{id:"b2-phrasal2:7",t:"Ich kümmere mich darum.",a:["I'll take care of it","I will take care of it","I'll deal with it","I will deal with it","I'll sort it out","I will sort it out","I'll handle it","I will handle it","I'll look after it"],tr:[["i care","sich kümmern um = take care of / deal with."]]}
]}
]
});
