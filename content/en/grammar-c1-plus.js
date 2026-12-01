/* Grammatik C1 – Ergänzung (Lernpfad 2.0) */
Fluenta.pack({
id: "grammar-c1-plus", title: "Grammatik C1 Ergänzung",
topics: [
{id:"c1-hedge", lv:"C1", title:"Vorsichtig formulieren (Hedging)",
tip:"Im Beruf und in Texten klingt Englisch vorsichtiger als Deutsch: It seems that ..., tend to, arguably, to some extent.",
rule:`Direkte Aussagen wirken auf Englisch schnell hart oder überheblich. Mit Hedging machst du sie vorsichtiger.
+ It seems that the figures are wrong.
+ The figures appear to be wrong.
tend to = neigt dazu, meistens.
+ Customers tend to prefer shorter contracts.
Abschwächende Wörter: arguably, to some extent, in most cases, it could be argued that.
+ This is arguably the best option.
- This is the absolute best option, period.
! Deutsch: Das ist falsch. Business-Englisch: I'm not sure that's quite right.`,
items:[
{id:"c1-hedge:0",m:"The evidence ___ to suggest a small increase.",o:["seems","seem","is seeming","seems that"],w:["","evidence ist unzählbar, also Singular: seems.","Zustandsverb, keine -ing-Form.","seems that + to geht nicht zusammen."],de:"Die Belege scheinen auf einen leichten Anstieg hinzudeuten."},
{id:"c1-hedge:1",m:"People ___ to buy more online in winter.",o:["tend","are tending","tend that","tending"],w:["","Gewohnheit, keine -ing-Form.","tend + to + Grundform, kein that.","Verb fehlt."],de:"Menschen kaufen im Winter tendenziell mehr online."},
{id:"c1-hedge:2",m:"Which sentence sounds most diplomatic in a meeting? ___",o:["I'm not sure that's quite right.","That's wrong.","You are mistaken.","No, false."],w:["","Sachlich, aber im Englischen sehr hart.","Klingt wie ein Vorwurf.","Wirkt unhöflich und unnatürlich."]},
{id:"c1-hedge:3",m:"It ___ be argued that the plan is too expensive.",o:["could","must to","should to","is"],w:["","Kein to nach must.","Kein to nach should.","It is be argued gibt es nicht."],de:"Man könnte argumentieren, dass der Plan zu teuer ist."},
{id:"c1-hedge:4",m:"This is, ___, the most important decision of the year.",o:["arguably","argue","arguing","argumentative"],w:["","Verb passt nicht in den Einschub.","-ing passt nicht.","argumentative = streitlustig."],de:"Das ist wohl die wichtigste Entscheidung des Jahres."},
{id:"c1-hedge:5",g:"The new system ___ (appear) to work well so far.",a:["appears"],tr:[["^appear$","system = it: appears."],["^is appearing$","Zustandsverb: appears."]]},
{id:"c1-hedge:6",g:"I agree with you to some ___. (Ausmaß)",a:["extent","degree"],tr:[["^extend$","extend ist das Verb. Nomen: extent."]]},
{id:"c1-hedge:7",s:"It seems that we have underestimated the costs",de:"Es scheint, dass wir die Kosten unterschätzt haben."},
{id:"c1-hedge:8",e:"Prices tend rising in summer.",x:2,f:"to rise",why:"tend + to + Grundform: Prices tend to rise in summer."},
{id:"c1-hedge:9",t:"Es scheint ein Missverständnis zu geben.",a:["There seems to be a misunderstanding","It seems there is a misunderstanding","It seems that there is a misunderstanding","There appears to be a misunderstanding","It seems there's a misunderstanding"],tr:[["it gives","es gibt = there is, nicht it gives."]]}
]},
{id:"c1-subj", lv:"C1", title:"Formelle Bedingungen: should you, were to",
tip:"Formell ohne if: Should you have any questions, ... / Were I in your position, ... / Had I known, ...",
rule:`In formellen Texten kann if wegfallen. Dann tauschen Subjekt und Hilfsverb.
+ Should you have any questions, please contact me. (= If you have ...)
+ Had I known, I would have called. (= If I had known ...)
+ Were we to accept, costs would rise. (= If we accepted ...)
Nach Wörtern wie essential, important, insist, recommend steht formell die Grundform (Subjunctive).
+ It is essential that he be informed.
+ We recommend that she apply early.
- We recommend that she applies early. (britisch umgangssprachlich üblich, formell aber: apply)
! Typische E-Mail-Schlussformel: Should you require further information, do not hesitate to contact me.`,
items:[
{id:"c1-subj:0",m:"___ you need any further information, please let me know.",o:["Should","Would","If should","Had"],w:["","Would am Satzanfang ist eine Frage.","Doppelt: entweder If you need oder Should you need.","Had you need gibt es nicht."],de:"Sollten Sie weitere Informationen benötigen, melden Sie sich gern."},
{id:"c1-subj:1",m:"___ I known about the problem, I would have helped.",o:["Had","If","Would","Have"],w:["","If I known fehlt had: If I had known.","Would I known ergibt keinen Sinn.","Have I known ist kein Konditional."],de:"Hätte ich von dem Problem gewusst, hätte ich geholfen."},
{id:"c1-subj:2",m:"It is vital that every employee ___ the training.",o:["complete","completed","to complete","is completing"],w:["","Vergangenheit passt nicht.","Nach that steht ein ganzer Satz, kein to.","Formell nach vital that steht die Grundform (Subjunctive)."],de:"Es ist unerlässlich, dass jeder Mitarbeiter die Schulung abschließt."},
{id:"c1-subj:3",m:"___ we to lower the price, sales would increase.",o:["Were","Was","Would","Should"],w:["","Formell immer were, auch bei I/he.","Would we to gibt es nicht.","Should we to gibt es nicht."],de:"Würden wir den Preis senken, würde der Absatz steigen."},
{id:"c1-subj:4",m:"The doctor insisted that he ___ smoking immediately.",o:["stop","stops","to stop","stopping"],w:["","Nach insisted that formell: Grundform. stops passt auch zeitlich nicht.","Nach that steht ein ganzer Satz, kein to.","Nach that steht ein ganzer Satz."],de:"Der Arzt bestand darauf, dass er sofort aufhört zu rauchen."},
{id:"c1-subj:5",g:"___ you require assistance, call this number. (formell: Falls)",a:["should"],tr:[["^if$","Formell ohne if: Should you require ..."]]},
{id:"c1-subj:6",g:"We recommend that the client ___ (sign) the contract by Friday. (formell)",a:["sign","should sign"],tr:[["^signs$","Formell nach recommend that: Grundform."]]},
{id:"c1-subj:7",s:"Had we left earlier we would have caught the train",de:"Wären wir früher losgefahren, hätten wir den Zug erwischt."},
{id:"c1-subj:8",e:"Should you needs help, call me.",x:2,f:"need",why:"Nach Should + Subjekt steht die Grundform: need."},
{id:"c1-subj:9",t:"Sollten Sie Fragen haben, melden Sie sich bitte.",a:["Should you have any questions, please let me know","Should you have any questions, please contact me","Should you have any questions, please get in touch","If you have any questions, please let me know","If you have any questions, please contact me","Should you have questions, please contact me"],tr:[["^you should","Should steht am Satzanfang, Bedeutung: falls."]]}
]},
{id:"c1-nominal", lv:"C1", title:"Formell schreiben: Nominalstil",
tip:"Formelles Englisch macht aus Verben oft Nomen: We decided → The decision was made / Our decision. Gut für Berichte, aber sparsam einsetzen.",
rule:`In Berichten und offiziellen Mails ersetzt man Verben oft durch Nomen.
+ The implementation of the system took six months.
+ We implemented the system in six months. (neutraler)
Typische Paare: decide/decision, fail/failure, analyse/analysis, arrive/arrival, reduce/reduction.
+ There has been a significant reduction in costs.
- There has been a significant reduce in costs.
Englisch bevorzugt aber klare Sätze. Zu viele Nomen klingen schwerfällig.
! Faustregel: Für Berichte Nominalstil, für E-Mails an Kollegen lieber Verben.`,
items:[
{id:"c1-nominal:0",m:"The ___ of the new plant is planned for 2027.",o:["opening","open","opened","opens"],w:["","Nach The ... of steht ein Nomen.","Nach The ... of steht ein Nomen.","Nach The ... of steht ein Nomen."],de:"Die Eröffnung des neuen Werks ist für 2027 geplant."},
{id:"c1-nominal:1",m:"There was a sharp ___ in sales last quarter.",o:["decline","declined","declining to","declines of"],w:["","Nach a sharp steht ein Nomen.","Falsche Form.","Falsche Form."],de:"Im letzten Quartal gab es einen starken Umsatzrückgang."},
{id:"c1-nominal:2",m:"The ___ of the project was mainly due to poor planning.",o:["failure","fail","failing to","fails"],w:["","Nomen nötig: failure.","Falsche Form.","Falsche Form."],de:"Das Scheitern des Projekts lag vor allem an schlechter Planung."},
{id:"c1-nominal:3",m:"A detailed ___ of the data is attached.",o:["analysis","analyse","analysing","analytic"],w:["","Verb, kein Nomen.","Falsche Form.","Adjektiv."],de:"Eine detaillierte Analyse der Daten ist angehängt."},
{id:"c1-nominal:4",m:"Upon ___ at the hotel, guests receive a welcome drink.",o:["arrival","arrive","arriving to","arrived"],w:["","Nach upon steht ein Nomen oder -ing (upon arriving). arrive ist das Verb.","Falsche Form.","Falsche Form."],de:"Bei Ankunft im Hotel bekommen Gäste ein Begrüßungsgetränk."},
{id:"c1-nominal:5",g:"We need to make a ___ by Friday. (decide)",a:["decision"],tr:[["^decide$","Nach make a steht das Nomen: decision."]]},
{id:"c1-nominal:6",g:"There has been a 10 % ___ in costs. (reduce)",a:["reduction"],tr:[["^reduce$","Nomen: reduction."]]},
{id:"c1-nominal:7",s:"The approval of the budget is still pending",de:"Die Genehmigung des Budgets steht noch aus."},
{id:"c1-nominal:8",e:"The deliver of the parts was delayed.",x:1,f:"delivery",why:"Nach The ... of steht das Nomen: delivery."},
{id:"c1-nominal:9",t:"Die Einführung des neuen Systems hat Zeit gekostet.",a:["The introduction of the new system took time","The implementation of the new system took time","The introduction of the new system has taken time","The implementation of the new system has taken time"],tr:[["has cost time","Zeit kosten = take time."]]}
]},
{id:"c1-colloc", lv:"C1", title:"Kollokationen: make, do, take und Co.",
tip:"Feste Wortpaare lernt man als Block: make a decision, do business, take a risk, heavy traffic, strong coffee.",
rule:`Englisch kombiniert Wörter fest. Wörtlich aus dem Deutschen klingt oft falsch.
make = etwas herstellen oder bewirken: make a decision, make a mistake, make progress, make an effort.
do = Tätigkeit oder Arbeit allgemein: do business, do research, do someone a favour, do damage.
- make research
take: take a risk, take part, take a break, take responsibility.
Adjektive: heavy traffic / heavy rain, strong coffee, high price, a big mistake.
- strong rain, big traffic
! Im Zweifel: Kollokation nachschlagen statt wörtlich übersetzen.`,
items:[
{id:"c1-colloc:0",m:"We need to ___ a decision today.",o:["make","do","take a","give"],w:["","do a decision ist ein typischer Fehler.","Doppelter Artikel. take a decision ist britisch auch möglich, aber hier steht schon a.","give a decision ist unüblich."],de:"Wir müssen heute eine Entscheidung treffen."},
{id:"c1-colloc:1",m:"She is ___ research on climate change.",o:["doing","making","taking","having"],w:["","make research ist ein typischer Fehler.","take research gibt es nicht.","have research gibt es nicht."],de:"Sie forscht zum Klimawandel."},
{id:"c1-colloc:2",m:"Sorry I'm late. The traffic was really ___.",o:["heavy","strong","big","thick"],w:["","strong traffic sagt man nicht.","big traffic sagt man nicht.","thick traffic ist unüblich."],de:"Entschuldige die Verspätung. Es war viel Verkehr."},
{id:"c1-colloc:3",m:"Could you ___ me a favour?",o:["do","make","give","take"],w:["","make a favour ist falsch.","give a favour ist falsch.","take a favour ist falsch."],de:"Kannst du mir einen Gefallen tun?"},
{id:"c1-colloc:4",m:"Everyone should ___ responsibility for their own mistakes.",o:["take","make","do","carry"],w:["","make responsibility gibt es nicht.","do responsibility gibt es nicht.","carry responsibility ist selten. Standard: take responsibility."],de:"Jeder sollte Verantwortung für seine Fehler übernehmen."},
{id:"c1-colloc:5",g:"We've ___ good progress this week. (machen)",a:["made"],tr:[["^done$","Fortschritte machen = make progress."]]},
{id:"c1-colloc:6",g:"I'd like to ___ part in the workshop. (teilnehmen)",a:["take"],tr:[["^make$","teilnehmen = take part."]]},
{id:"c1-colloc:7",s:"It was a risk we were willing to take",de:"Es war ein Risiko, das wir eingehen wollten."},
{id:"c1-colloc:8",e:"We have to do a decision quickly.",x:3,f:"make",why:"eine Entscheidung treffen = make a decision."},
{id:"c1-colloc:9",t:"Wir machen Geschäfte mit Firmen in Asien.",a:["We do business with companies in Asia","We do business with firms in Asia","We're doing business with companies in Asia"],tr:[["make business","Geschäfte machen = do business."]]}
]}
]
});
