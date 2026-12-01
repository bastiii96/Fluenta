/* Grammatik B1 – Ergänzung (Lernpfad 2.0) */
Fluenta.pack({
id: "grammar-b1-plus", title: "Grammatik B1 Ergänzung",
topics: [
{id:"b1-deduct", lv:"B1", title:"Vermutungen: must, might, can't",
tip:"Ziemlich sicher ja: must. Vielleicht: might/may/could. Ziemlich sicher nein: can't (nicht mustn't!).",
rule:`Mit Modalverben zeigst du, wie sicher du dir bist.
must = muss wohl (fast sicher).
+ She's not answering. She must be busy.
might, may, could = vielleicht.
+ Take an umbrella. It might rain.
can't = kann nicht sein (fast sicher nicht).
+ That can't be true!
- That mustn't be true. (mustn't = darf nicht, ein Verbot)
! Deutsche Falle: muss nicht = don't have to, aber kann nicht sein = can't.`,
items:[
{id:"b1-deduct:0",m:"He has three cars and a big house. He ___ be rich.",o:["must","can't","mustn't","might not"],w:["","can't widerspricht den Hinweisen.","mustn't ist ein Verbot, keine Vermutung.","Die Hinweise sprechen klar für reich, nicht vielleicht nicht."],de:"Er muss wohl reich sein."},
{id:"b1-deduct:1",m:"You've just eaten! You ___ be hungry already.",o:["can't","mustn't","don't have to","must"],w:["","mustn't = darf nicht. Vermutung nein: can't.","don't have to = muss nicht, keine Vermutung.","must würde das Gegenteil bedeuten."],de:"Du kannst doch noch keinen Hunger haben."},
{id:"b1-deduct:2",m:"Where's Tom? — I'm not sure. He ___ be in the garden.",o:["might","must","can't","should to"],w:["","must wäre zu sicher für I'm not sure.","can't schließt es aus, passt nicht zu unsicher.","Kein to nach should."],de:"Er ist vielleicht im Garten."},
{id:"b1-deduct:3",m:"The lights are on. Somebody ___ be at home.",o:["must","can't","mustn't","needn't"],w:["","Licht an spricht dafür, nicht dagegen.","mustn't ist ein Verbot.","needn't = muss nicht, keine Vermutung."],de:"Es muss jemand zu Hause sein."},
{id:"b1-deduct:4",m:"Don't buy it yet. It ___ be cheaper next week.",o:["may","must","can't","has to"],w:["","must wäre zu sicher.","can't schließt es aus.","has to ist eine Pflicht, keine Vermutung."],de:"Es könnte nächste Woche billiger sein."},
{id:"b1-deduct:5",g:"That ___ be Anna. She's in Australia this month. (kann nicht sein)",a:["can't","cannot","can not","couldn't"],tr:[["^mustn't$","mustn't ist ein Verbot. Unmöglichkeit: can't."],["^must not$","must not ist ein Verbot. Unmöglichkeit: can't."]]},
{id:"b1-deduct:6",g:"I'm not sure, but the meeting ___ be cancelled. (vielleicht)",a:["might","may","could","might be"],tr:[["^must$","must = fast sicher. Vielleicht: might."]]},
{id:"b1-deduct:7",s:"You must be tired after your long flight",de:"Du musst nach dem langen Flug müde sein."},
{id:"b1-deduct:8",e:"That mustn't be the right address.",x:1,f:"can't",why:"Vermutung, dass etwas nicht stimmt: can't. mustn't heißt darf nicht."},
{id:"b1-deduct:9",t:"Das kann nicht stimmen.",a:["That can't be right","That can't be true","That cannot be right","That cannot be true","That can't be correct"],tr:[["mustn't","mustn't = darf nicht. Hier: can't."]]}
]},
{id:"b1-tags", lv:"B1", title:"Rückfragen: isn't it, don't you",
tip:"Bejahter Satz → verneinte Rückfrage, verneinter Satz → bejahte Rückfrage. Das Hilfsverb wird wiederholt.",
rule:`Question tags sind kurze Rückfragen am Satzende, wie gell, oder, nicht wahr.
Man nimmt das Hilfsverb aus dem Satz und dreht die Verneinung um.
+ It's cold, isn't it?
+ You aren't tired, are you?
Ohne Hilfsverb im Satz: do, does, did.
+ You live in Berlin, don't you?
+ She called you, didn't she?
- She called you, isn't it?
! I am → aren't I? (I'm right, aren't I?). Let's → shall we?`,
items:[
{id:"b1-tags:0",m:"It's a lovely day, ___?",o:["isn't it","is it","doesn't it","no"],w:["","Bejahter Satz braucht verneinte Rückfrage.","is braucht do nicht.","no ist Deutsch gedacht (oder?), im Englischen klingt das unhöflich."],de:"Ein schöner Tag, nicht wahr?"},
{id:"b1-tags:1",m:"You work in sales, ___?",o:["don't you","aren't you","isn't it","do you"],w:["","Kein be im Satz. work braucht do: don't you.","isn't it passt nicht zu you work.","Bejahter Satz braucht verneinte Rückfrage."],de:"Du arbeitest im Vertrieb, oder?"},
{id:"b1-tags:2",m:"She didn't come to the meeting, ___?",o:["did she","didn't she","was she","does she"],w:["","Verneinter Satz → bejahte Rückfrage: did she.","Zeitform muss passen: did.","Zeitform muss passen: did."],de:"Sie ist nicht zum Meeting gekommen, oder?"},
{id:"b1-tags:3",m:"I'm late, ___?",o:["aren't I","amn't I","isn't it","am not I"],w:["","Die Form amn't gibt es nicht. Merke: aren't I.","Das Subjekt ist I, nicht it.","Falsche Reihenfolge."],de:"Ich bin spät dran, oder?"},
{id:"b1-tags:4",m:"Let's order a pizza, ___?",o:["shall we","don't we","won't we","let we"],w:["","Nach Let's: shall we.","Nach Let's: shall we.","Nach Let's: shall we."],de:"Lass uns Pizza bestellen, ja?"},
{id:"b1-tags:5",g:"They have finished, ___ they? (Rückfrage)",a:["haven't"],tr:[["^didn't$","Das Hilfsverb im Satz ist have: haven't they?"],["^have$","Bejahter Satz: verneinte Rückfrage."]]},
{id:"b1-tags:6",g:"He can swim, ___ he? (Rückfrage)",a:["can't"],tr:[["^doesn't$","Das Hilfsverb ist can: can't he?"]]},
{id:"b1-tags:7",s:"You haven't seen my keys have you",de:"Du hast nicht zufällig meine Schlüssel gesehen, oder?"},
{id:"b1-tags:8",e:"Your sister lives in Hamburg, doesn't he?",x:6,f:"she?",why:"Die Rückfrage übernimmt das Subjekt: your sister = she, also doesn't she?"},
{id:"b1-tags:9",t:"Das Wetter ist schön, oder?",a:["The weather is nice, isn't it","The weather's nice, isn't it","The weather is lovely, isn't it","The weather is beautiful, isn't it"],tr:[[", or\\b","Englisch: isn't it?"]]}
]},
{id:"b1-tooenough", lv:"B1", title:"too, enough, so und such",
tip:"too + Adjektiv = zu. Adjektiv + enough = genug. so + Adjektiv, such + (a) Adjektiv + Nomen.",
rule:`too steht vor dem Adjektiv und heißt zu (mehr als gut ist).
+ This coffee is too hot.
enough steht nach dem Adjektiv, aber vor dem Nomen.
+ He isn't old enough.
- He isn't enough old.
+ We don't have enough time.
so verstärkt ein Adjektiv, such ein Nomen mit Adjektiv.
+ The film was so good.
+ It was such a good film.
- It was so a good film.
! such a bei zählbarem Singular, ohne a bei Plural: such nice people.`,
items:[
{id:"b1-tooenough:0",m:"I can't sleep. It's ___ noisy here.",o:["too","enough","such","too much"],w:["","enough steht nach dem Adjektiv und heißt genug.","such braucht ein Nomen.","too much steht vor Nomen (too much noise), nicht vor Adjektiv."],de:"Ich kann nicht schlafen. Es ist zu laut hier."},
{id:"b1-tooenough:1",m:"Is the room ___ for six people?",o:["big enough","enough big","too big enough","so big"],w:["","enough kommt nach dem Adjektiv.","too und enough nie zusammen.","so big passt nicht zur Frage nach genug."],de:"Ist der Raum groß genug für sechs Personen?"},
{id:"b1-tooenough:2",m:"They are ___ friendly people.",o:["such","so","such a","too"],w:["","so steht ohne Nomen.","Bei Plural kein a.","too friendly people klingt falsch und heißt etwas anderes."],de:"Sie sind so freundliche Leute."},
{id:"b1-tooenough:3",m:"We haven't got ___ to finish today.",o:["enough time","time enough","too time","so much time enough"],w:["","Vor Nomen steht enough: enough time.","too steht nicht vor Nomen.","Doppelt."],de:"Wir haben nicht genug Zeit, um heute fertig zu werden."},
{id:"b1-tooenough:4",m:"The exam was ___ difficult that nobody passed.",o:["so","such","too","enough"],w:["","such braucht ein Nomen.","too ... that geht nicht. too ... to: too difficult to pass.","enough steht nach dem Adjektiv."],de:"Die Prüfung war so schwer, dass niemand bestanden hat."},
{id:"b1-tooenough:5",g:"It was ___ a long day. I'm exhausted. (so ein)",a:["such"],tr:[["^so$","Vor a + Adjektiv + Nomen: such."]]},
{id:"b1-tooenough:6",g:"You're not ___ to drive. (alt genug)",a:["old enough"],tr:[["^enough old$","enough steht nach dem Adjektiv: old enough."]]},
{id:"b1-tooenough:7",s:"The box was too heavy to carry",de:"Die Kiste war zu schwer zum Tragen."},
{id:"b1-tooenough:8",e:"It was so a nice evening.",x:2,f:"such",why:"Vor a + Adjektiv + Nomen steht such: such a nice evening."},
{id:"b1-tooenough:9",t:"Das Wasser ist nicht warm genug.",a:["The water isn't warm enough","The water is not warm enough","The water's not warm enough"],tr:[["enough warm","enough steht nach dem Adjektiv."]]}
]},
{id:"b1-adjed", lv:"B1", title:"bored oder boring",
tip:"-ed beschreibt, wie sich jemand fühlt. -ing beschreibt, was dieses Gefühl auslöst.",
rule:`Adjektive auf -ed beschreiben das Gefühl einer Person.
+ I'm bored. (Mir ist langweilig.)
- I'm boring. (Ich bin ein langweiliger Mensch.)
Adjektive auf -ing beschreiben die Sache oder Person, die das Gefühl auslöst.
+ The film is boring.
+ The news was shocking. We were shocked.
Weitere Paare: interested/interesting, tired/tiring, confused/confusing, embarrassed/embarrassing.
! Typischer Fehler: I'm interesting in ... (richtig: I'm interested in ...).`,
items:[
{id:"b1-adjed:0",m:"I'm very ___ in history.",o:["interested","interesting","interest","interestingly"],w:["","interesting heißt, du selbst bist spannend. Gefühl: interested.","Nomen bzw. Verb, kein Adjektiv.","Adverb passt nicht."],de:"Ich interessiere mich sehr für Geschichte."},
{id:"b1-adjed:1",m:"The lecture was so ___ that I fell asleep.",o:["boring","bored","bore","boredom"],w:["","Der Vortrag löst Langeweile aus: boring.","bored beschreibt ein Gefühl, ein Vortrag fühlt nichts.","Nomen, kein Adjektiv."],de:"Der Vortrag war so langweilig, dass ich eingeschlafen bin."},
{id:"b1-adjed:2",m:"After the long walk we were really ___.",o:["tired","tiring","tire","tiredly"],w:["","tiring = anstrengend (die Sache). Gefühl: tired.","Verb bzw. Reifen.","Adverb."],de:"Nach dem langen Spaziergang waren wir richtig müde."},
{id:"b1-adjed:3",m:"These instructions are really ___.",o:["confusing","confused","confuse","confusion"],w:["","confused fühlen sich Menschen.","Verb.","Nomen."],de:"Diese Anleitung ist wirklich verwirrend."},
{id:"b1-adjed:4",m:"I was so ___ when I forgot his name.",o:["embarrassed","embarrassing","embarrass","embarrassingly"],w:["","embarrassing ist die Situation. Du fühlst dich embarrassed.","Verb.","Adverb."],de:"Es war mir so peinlich, als ich seinen Namen vergaß."},
{id:"b1-adjed:5",g:"The results were ___. (überraschend; surprise)",a:["surprising"],tr:[["^surprised$","Die Ergebnisse lösen Überraschung aus: surprising."]]},
{id:"b1-adjed:6",g:"We were ___ by the news. (schockiert; shock)",a:["shocked"],tr:[["^shocking$","Gefühl der Menschen: shocked."]]},
{id:"b1-adjed:7",s:"I'm not interested in football",de:"Ich interessiere mich nicht für Fußball."},
{id:"b1-adjed:8",e:"I'm boring. Let's do something.",x:1,f:"bored.",why:"Gefühl: I'm bored. I'm boring heißt: Ich bin ein langweiliger Mensch."},
{id:"b1-adjed:9",t:"Die Reise war sehr anstrengend.",a:["The trip was very tiring","The journey was very tiring","The trip was really tiring","The journey was really tiring","The trip was very exhausting","The journey was very exhausting"],tr:[["tired","Die Reise selbst ist anstrengend: tiring."]]}
]}
]
});
