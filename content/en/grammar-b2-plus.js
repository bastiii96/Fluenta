/* Grammatik B2 – Ergänzung (Lernpfad 2.0) */
Fluenta.pack({
id: "grammar-b2-plus", title: "Grammatik B2 Ergänzung",
topics: [
{id:"b2-future", lv:"B2", title:"Future Continuous und Future Perfect",
tip:"Zu einem Zeitpunkt in der Zukunft gerade dabei: will be doing. Bis dahin erledigt: will have done.",
rule:`Future Continuous: will be + -ing. Etwas läuft zu einem Zeitpunkt in der Zukunft.
+ This time tomorrow I'll be sitting on the plane.
Höflich nach Plänen fragen geht auch damit.
+ Will you be using the car tonight?
Future Perfect: will have + 3. Form. Etwas ist bis zu einem Zeitpunkt abgeschlossen.
+ By Friday we will have finished the report.
- By Friday we will finish the report. (klingt unvollständig, by verlangt meist Future Perfect)
! Signalwort für Future Perfect: by (bis spätestens). by the end of the month, by 2030.`,
items:[
{id:"b2-future:0",m:"Don't call at 8. We ___ dinner then.",o:["will be having","will have had","have","are having had"],w:["","will have had = bis 8 schon fertig. Gemeint ist: um 8 gerade dabei.","Present Simple passt nicht für einen Zeitpunkt in der Zukunft.","Die Form gibt es nicht."],de:"Ruf nicht um 8 an. Da essen wir gerade."},
{id:"b2-future:1",m:"By the time you arrive, I ___ the work.",o:["will have finished","will be finishing","finish","am finishing"],w:["","Mit by the time ist Abschluss gemeint: will have finished.","Present Simple passt nicht im Hauptsatz.","Present Continuous drückt hier keinen Abschluss aus."],de:"Bis du ankommst, werde ich die Arbeit erledigt haben."},
{id:"b2-future:2",m:"___ you be using the meeting room this afternoon?",o:["Will","Are","Have","Do"],w:["","Are you be gibt es nicht.","Have you be gibt es nicht.","Do you be gibt es nicht."],de:"Brauchst du heute Nachmittag den Besprechungsraum?"},
{id:"b2-future:3",m:"In ten years, she ___ for the company for 30 years.",o:["will have worked","will work","will be work","works"],w:["","will work sagt nicht, dass die 30 Jahre bis dahin voll sind.","Falsche Form.","Present Simple passt nicht."],de:"In zehn Jahren wird sie 30 Jahre für die Firma gearbeitet haben."},
{id:"b2-future:4",m:"This time next week I ___ on a beach in Portugal.",o:["will be lying","will have lain","lie","will lying"],w:["","Abschluss passt nicht: man liegt gerade.","Present Simple passt nicht.","be fehlt: will be lying."],de:"Nächste Woche um diese Zeit liege ich an einem Strand in Portugal."},
{id:"b2-future:5",g:"By 2030 they ___ (build) the new bridge.",a:["will have built","'ll have built"],tr:[["will build","Mit by ... Abschluss bis dahin: will have built."],["will have builded","build ist unregelmäßig: built."]]},
{id:"b2-future:6",g:"Tomorrow at ten I ___ (drive) to Munich.",a:["will be driving","'ll be driving","am driving"],tr:[["^will drive$","Um zehn gerade dabei: will be driving."]]},
{id:"b2-future:7",s:"I will have left by the time you get home",de:"Ich werde weg sein, bis du nach Hause kommst."},
{id:"b2-future:8",e:"By Monday I will finish the whole project.",x:4,f:"have finished",why:"by Monday = bis Montag abgeschlossen: will have finished."},
{id:"b2-future:9",t:"Bis Ende des Monats werden wir alles erledigt haben.",a:["By the end of the month we will have done everything","By the end of the month we'll have done everything","By the end of the month we will have finished everything","By the end of the month we'll have finished everything","We will have done everything by the end of the month","We'll have finished everything by the end of the month","We will have finished everything by the end of the month","We'll have done everything by the end of the month"],tr:[["until the end","bis (spätestens) = by, nicht until."]]}
]},
{id:"b2-causative", lv:"B2", title:"Etwas machen lassen: have something done",
tip:"Ein anderer macht es für dich: have/get + Objekt + 3. Form. I had my car repaired.",
rule:`Wenn du etwas nicht selbst machst, sondern machen lässt: have + Sache + 3. Form.
+ I had my hair cut. (Der Friseur hat geschnitten.)
- I cut my hair. (Dann hast du es selbst gemacht.)
Die Zeitform steckt in have.
+ We're having the kitchen painted next week.
+ She has had her car repaired.
Umgangssprachlich geht auch get.
+ I need to get my eyes tested.
! Deutsch lassen + Infinitiv wird im Englischen zu have + 3. Form, nicht let.`,
items:[
{id:"b2-causative:0",m:"I ___ my car serviced every year.",o:["have","let","make","am"],w:["","let = erlauben, nicht machen lassen.","make + Person + Grundform heißt jemanden zwingen.","am + serviced wäre Passiv mit falschem Sinn."],de:"Ich lasse mein Auto jedes Jahr warten."},
{id:"b2-causative:1",m:"We had our roof ___ last summer.",o:["repaired","repair","to repair","repairing"],w:["","Nach have + Sache: 3. Form.","Nach have + Sache: 3. Form.","Nach have + Sache: 3. Form."],de:"Wir haben letzten Sommer unser Dach reparieren lassen."},
{id:"b2-causative:2",m:"She's ___ her wedding dress made by a designer.",o:["having","letting","doing","getting to"],w:["","let passt nicht.","doing passt nicht.","get + to bedeutet etwas anderes (dürfen)."],de:"Sie lässt ihr Hochzeitskleid von einer Designerin machen."},
{id:"b2-causative:3",m:"Where do you get your hair ___?",o:["cut","to cut","cutting","cuts"],w:["","3. Form, kein to.","3. Form, kein -ing.","3. Form, kein -s."],de:"Wo lässt du dir die Haare schneiden?"},
{id:"b2-causative:4",m:"You should ___ that tooth checked.",o:["have","let","do","make"],w:["","let = erlauben.","do passt nicht.","make passt nicht."],de:"Du solltest den Zahn untersuchen lassen."},
{id:"b2-causative:5",g:"I'm going to ___ my eyes tested. (lassen, mit have)",a:["have"],tr:[["^let$","Deutsch lassen = have something done, nicht let."]]},
{id:"b2-causative:6",g:"They had the house ___ (paint) white.",a:["painted"],tr:[["^paint$","Nach have + Sache die 3. Form."]]},
{id:"b2-causative:7",s:"We are having a new kitchen installed",de:"Wir lassen eine neue Küche einbauen."},
{id:"b2-causative:8",e:"I let my car repaired yesterday.",x:1,f:"had",why:"machen lassen = have + Sache + 3. Form: I had my car repaired. let heißt erlauben."},
{id:"b2-causative:9",t:"Ich habe meine Brille reparieren lassen.",a:["I had my glasses repaired","I've had my glasses repaired","I have had my glasses repaired","I got my glasses repaired","I had my glasses fixed","I got my glasses fixed"],tr:[["let","lassen = have/get + 3. Form, nicht let."]]}
]},
{id:"b2-nondef", lv:"B2", title:"Relativsätze mit Komma",
tip:"Zusatzinfo mit Komma: who/which, nie that. Ohne Komma bestimmt der Satz, wer gemeint ist.",
rule:`Ein notwendiger Relativsatz sagt, wer oder was gemeint ist. Kein Komma.
+ The man who called you is my boss.
Ein Zusatzsatz liefert nur Extra-Info. Er steht zwischen Kommas.
+ My boss, who lives in Hamburg, called me.
In Zusatzsätzen kein that.
- My car, that is very old, broke down.
+ My car, which is very old, broke down.
which kann sich auch auf den ganzen Satz davor beziehen.
+ He was late, which annoyed everyone.
! Deutsch setzt immer ein Komma. Englisch nur bei Zusatzinfo.`,
items:[
{id:"b2-nondef:0",m:"My sister, ___ lives in Canada, is visiting us.",o:["who","that","which","whose"],w:["","Mit Komma (Zusatzinfo) nie that.","which steht für Sachen.","whose = deren/dessen."],de:"Meine Schwester, die in Kanada lebt, besucht uns."},
{id:"b2-nondef:1",m:"He didn't call back, ___ was really annoying.",o:["which","what","that","who"],w:["","what kann sich nicht auf den Satz davor beziehen.","Mit Komma nie that.","who steht für Personen."],de:"Er hat nicht zurückgerufen, was echt ärgerlich war."},
{id:"b2-nondef:2",m:"Our new office, ___ opened in May, is in the city centre.",o:["which","that","who","where"],w:["","Mit Komma nie that.","who steht für Personen.","where steht für einen Ort im Sinne von wo: where we work."],de:"Unser neues Büro, das im Mai eröffnet hat, liegt im Zentrum."},
{id:"b2-nondef:3",m:"Mr Lee, ___ daughter is in my class, is a doctor.",o:["whose","who's","who","which"],w:["","who's = who is.","Besitz: whose.","which passt nicht zu Personen."],de:"Herr Lee, dessen Tochter in meiner Klasse ist, ist Arzt."},
{id:"b2-nondef:4",m:"The colleague ___ helped me yesterday has left the company.",o:["who","which","whose","what"],w:["","which steht für Sachen.","whose = dessen, passt nicht.","what ist kein Relativpronomen."],de:"Der Kollege, der mir gestern geholfen hat, hat die Firma verlassen."},
{id:"b2-nondef:5",g:"Berlin, ___ is the capital, has 3.7 million people. (Relativpronomen)",a:["which"],tr:[["^that$","Mit Komma nie that."]]},
{id:"b2-nondef:6",g:"Anna, ___ I've known for years, is getting married. (Relativpronomen)",a:["who","whom"],tr:[["^that$","Mit Komma nie that."],["^which$","Für Personen: who."]]},
{id:"b2-nondef:7",s:"My laptop which I bought last year has stopped working",de:"Mein Laptop, den ich letztes Jahr gekauft habe, funktioniert nicht mehr.",alt:["My laptop that I bought last year has stopped working"]},
{id:"b2-nondef:8",e:"Munich, that is in Bavaria, is expensive.",x:1,f:"which",why:"Zusatzinfo zwischen Kommas: which, nie that."},
{id:"b2-nondef:9",t:"Mein Chef, der sehr nett ist, hat mir geholfen.",a:["My boss, who is very nice, helped me","My boss, who is very nice, has helped me","My boss, who's very nice, helped me","My manager, who is very nice, helped me"],tr:[["boss, that","Mit Komma nie that."]]}
]},
{id:"b2-passadv", lv:"B2", title:"Passiv: It is said that ...",
tip:"Man sagt / man glaubt: It is said that ... oder He is said to ... (sehr häufig in Nachrichten und Berichten).",
rule:`Statt man sagt nimmt Englisch oft das Passiv.
+ It is said that the company is in trouble.
+ The company is said to be in trouble.
Gleiche Muster mit believe, think, expect, report, know.
+ The minister is expected to resign.
+ It is believed that he left the country.
Vergangenheit im zweiten Teil: to have + 3. Form.
+ He is thought to have left the country.
- He is thought to leave the country yesterday.
! Deutsch man ... wird nicht zu one says. Das klingt sehr steif.`,
items:[
{id:"b2-passadv:0",m:"___ that the new model will be cheaper.",o:["It is said","One says","It says","Is said"],w:["","one says klingt sehr steif und ist unüblich.","It says = Es steht geschrieben (z. B. auf dem Schild).","Es fehlt das Subjekt it."],de:"Man sagt, dass das neue Modell billiger wird."},
{id:"b2-passadv:1",m:"The CEO is expected ___ next month.",o:["to resign","resign","resigning","that he resigns"],w:["","Nach is expected folgt to + Grundform.","Nach is expected folgt to + Grundform.","that-Satz geht nur mit It is expected that ..."],de:"Es wird erwartet, dass der Chef nächsten Monat zurücktritt."},
{id:"b2-passadv:2",m:"He is believed ___ the country last week.",o:["to have left","to leave","leaving","that he left"],w:["","to leave bezieht sich auf jetzt oder Zukunft.","Falsche Form.","Mit he am Anfang kein that-Satz."],de:"Man glaubt, dass er letzte Woche das Land verlassen hat."},
{id:"b2-passadv:3",m:"It ___ that two people were injured.",o:["has been reported","has reported","reports","is reporting"],w:["","Aktiv: wer hat berichtet? Gemeint ist Passiv.","Aktiv ergibt keinen Sinn.","Aktiv ergibt keinen Sinn."],de:"Es wurde berichtet, dass zwei Menschen verletzt wurden."},
{id:"b2-passadv:4",m:"The castle is thought ___ over 800 years old.",o:["to be","being","that it is","be"],w:["","Nach is thought: to + Grundform.","that-Satz geht nur mit It is thought that ...","to fehlt."],de:"Man nimmt an, dass die Burg über 800 Jahre alt ist."},
{id:"b2-passadv:5",g:"It ___ (know) that smoking causes cancer. (Passiv, Präsens)",a:["is known","'s known"],tr:[["^knows$","Passiv nötig: It is known that ..."]]},
{id:"b2-passadv:6",g:"She is said ___ (be) the best surgeon in the city.",a:["to be"],tr:[["^being$","Nach is said: to + Grundform."]]},
{id:"b2-passadv:7",s:"The suspect is believed to be in Spain",de:"Man vermutet, dass sich der Verdächtige in Spanien aufhält."},
{id:"b2-passadv:8",e:"The company is said to make a loss last year.",x:5,f:"have made",why:"last year ist vorbei. Nach is said steht dann to have + 3. Form: to have made."},
{id:"b2-passadv:9",t:"Man erwartet, dass die Preise steigen.",a:["It is expected that prices will rise","It's expected that prices will rise","Prices are expected to rise","Prices are expected to go up","It is expected that prices will go up"],tr:[["one expects","Englisch nutzt hier das Passiv: Prices are expected to rise."]]}
]}
]
});
